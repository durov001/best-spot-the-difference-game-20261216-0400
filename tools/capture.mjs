// Photograph the four catalogue shots at 1280x800 via headless Chromium.
// Usage: node tools/capture.mjs [--smoke]
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { extname, join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const gameDir = join(root, "game");
const shotDir = join(root, "screenshots");
const smokeOnly = process.argv.includes("--smoke");
const CHROME = process.env.CHROME_BIN ||
  join(process.env.HOME, ".cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell");
const MIME = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".ttf": "font/ttf", ".json": "application/json", ".png": "image/png" };

const server = createServer(async (req, res) => {
  try {
    const path = join(gameDir, decodeURIComponent(new URL(req.url, "http://x").pathname));
    const data = await readFile(path === gameDir ? join(gameDir, "index.html") : path);
    res.writeHead(200, { "content-type": MIME[extname(path)] || "application/octet-stream" });
    res.end(data);
  } catch { res.writeHead(404); res.end("not found"); }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const port = server.address().port;

const chrome = spawn(CHROME, [
  "--headless", "--disable-gpu", "--no-sandbox", "--hide-scrollbars",
  "--remote-debugging-port=0", "--window-size=1280,800", "about:blank",
], { stdio: ["ignore", "pipe", "pipe"] });
const wsUrl = await new Promise((resolve, reject) => {
  let buf = "";
  chrome.stderr.on("data", (d) => {
    buf += d;
    const m = buf.match(/DevTools listening on (ws:\/\/\S+)/);
    if (m) resolve(m[1]);
  });
  chrome.on("exit", () => reject(new Error("chrome exited: " + buf.slice(-400))));
  setTimeout(() => reject(new Error("chrome start timeout")), 20000);
});

const ws = new WebSocket(wsUrl);
await new Promise((r) => ws.addEventListener("open", r, { once: true }));
let seq = 0;
const pending = new Map(), events = [];
ws.addEventListener("message", (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
  else if (msg.method) events.push(msg);
});
const send = (method, params = {}, sessionId) => new Promise((resolve) => {
  const id = ++seq;
  pending.set(id, resolve);
  ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
});

const { result: { targetId } } = await send("Target.createTarget", { url: "about:blank" });
const { result: { sessionId } } = await send("Target.attachToTarget", { targetId, flatten: true });
const S = (method, params) => send(method, params, sessionId);
await S("Page.enable"); await S("Runtime.enable");
await S("Emulation.setDeviceMetricsOverride", { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });

const errors = [];
const drainErrors = () => {
  for (const e of events.splice(0)) {
    if (e.method === "Runtime.exceptionThrown") errors.push(e.params.exceptionDetails?.text || "exception");
    if (e.method === "Runtime.consoleAPICalled" && e.params.type === "error")
      errors.push(e.params.args.map((a) => a.value || a.description || "").join(" "));
    if (e.method === "Log.entryAdded" && e.params.entry.level === "error") errors.push(e.params.entry.text);
  }
};
const evaluate = async (expr) => {
  const { result } = await S("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise: true });
  return result?.result?.value;
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function visit(hash) {
  await S("Page.navigate", { url: `http://127.0.0.1:${port}/index.html?hang=${Date.now()}${hash}` });
  for (let i = 0; i < 100; i++) {
    if (await evaluate("window.__ready === true")) break;
    await sleep(100);
  }
  await evaluate("document.fonts.ready.then(() => true)");
  await sleep(350);
  drainErrors();
}

await mkdir(shotDir, { recursive: true });
const shots = [
  ["#shot1", "01-lantern-market-v8.png"],
  ["#shot2", "02-emberline-express-v8.png"],
  ["#shot3", "03-sold-livia-prism-v8.png"],
  ["#shot4", "04-catalogue-v8.png"],
];
// The two hero shots must show opposite candle states: shot 1 early
// (tall candle, big flame, 2:02, all 3 fireflies still orbiting, none
// sent), shot 2 late (melted stub, small flame, 0:21, 1 orbiting and
// the sent one landed on the slip in both pictures). Orbit + sent = 3
// and the stock dots / button pips fall in step in each.
const expect = {
  "#shot1": { orbit: 3, ellipses: 0, hintButterflies: 0, stockOn: 3, clock: "2:02", pips: "●●●" },
  "#shot2": { orbit: 1, ellipses: 2, hintButterflies: 2, stockOn: 1, clock: "0:21", pips: "●○○" },
};
const report = [];
const shotChecks = [];
const candleState = {};
for (const [hash, name] of shots) {
  await visit(hash);
  if (expect[hash]) {
    const s = JSON.parse(await evaluate(`JSON.stringify({
      orbit: document.querySelectorAll('.orbit').length,
      ellipses: [...document.querySelectorAll('.hint-ellipse')].map((e) => e.dataset.level),
      hintButterflies: [...document.querySelectorAll('.hint-butterfly')].map((e) => e.dataset.level),
      stockOn: document.querySelectorAll('.stock-dot.on').length,
      clock: document.querySelector('.clock')?.textContent.trim(),
      button: document.querySelector('#btn-firefly')?.textContent.trim(),
      waxH: Math.round(document.querySelector('.wax-body').getBBox().height),
      waxTop: Math.round(document.querySelector('.wax-body').getBBox().y),
      flameH: Math.round(document.querySelector('.flame-core').getBBox().height),
      flameW: Math.round(document.querySelector('.flame-core').getBBox().width),
      hintGeometry: (() => {
        const rect = (sel) => {
          const r = document.querySelector(sel).getBoundingClientRect();
          return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height };
        };
        const card = rect('.hint-card'), firefly = rect('#btn-firefly'),
          glass = rect('#btn-glass'), sight = rect('.sight');
        const near = (a, b) => Math.abs(a - b) <= 0.6;
        return {
          card, firefly, glass, sight,
          gaps: [glass.left - firefly.right, sight.left - glass.right],
          insets: [firefly.left - card.left, card.right - sight.right],
          aligned: near(firefly.top, glass.top) && near(glass.top, sight.top) &&
            near(firefly.height, glass.height) && near(glass.height, sight.height) &&
            near(firefly.width, 168) && near(glass.width, 82) && near(sight.width, 108) &&
            near(glass.left - firefly.right, 6) && near(sight.left - glass.right, 6) &&
            sight.right < card.right && firefly.left > card.left,
        };
      })(),
    })`));
    candleState[hash] = s;
    const e = expect[hash];
    shotChecks.push(`${hash}: clock=${s.clock} waxH=${s.waxH} waxTop=${s.waxTop} flame=${s.flameW}x${s.flameH} orbit=${s.orbit} ellipses=${s.ellipses} hintButterflies=${s.hintButterflies} stockDots=${s.stockOn}/3 button="${s.button}" hintGrid=${s.hintGeometry.firefly.width}/${s.hintGeometry.glass.width}/${s.hintGeometry.sight.width} gaps=${s.hintGeometry.gaps.join("/")} insets=${s.hintGeometry.insets.map((n) => n.toFixed(1)).join("/")}`);
    if (!s.hintGeometry.aligned)
      errors.push(`${hash} Sharp sight column out of track: ${JSON.stringify(s.hintGeometry)}`);
    if (s.orbit !== e.orbit || s.ellipses.length !== e.ellipses ||
        s.hintButterflies.length !== e.hintButterflies || s.stockOn !== e.stockOn ||
        s.clock !== e.clock || !s.button.includes(e.pips) ||
        (e.ellipses > 0 && (s.ellipses.join() !== "2,2" || s.hintButterflies.join() !== "2,2")))
      errors.push(`${hash} candle/firefly staging wrong: ${JSON.stringify(s)}`);
  }
  if (!smokeOnly) {
    const { result } = await S("Page.captureScreenshot", {
      format: "png", captureBeyondViewport: false,
      clip: { x: 0, y: 0, width: 1280, height: 800, scale: 1 },
    });
    const buf = Buffer.from(result.data, "base64");
    await writeFile(join(shotDir, name), buf);
    report.push(`${name} ${buf.length} bytes raw`);
  }
}
// The candle must read as a different state at a glance, not a twin:
// shot 1's wax stands far taller with a bigger flame than shot 2's stub.
{
  const a = candleState["#shot1"], b = candleState["#shot2"];
  if (!a || !b || a.waxH - b.waxH < 130 || a.flameH - b.flameH < 12 || a.orbit - b.orbit !== 2)
    errors.push(`candle states too alike: shot1=${JSON.stringify(a)} shot2=${JSON.stringify(b)}`);
  else shotChecks.push(`candle contrast: wax ${a.waxH} vs ${b.waxH} (Δ${a.waxH - b.waxH}), flameH ${a.flameH} vs ${b.flameH}, orbit ${a.orbit} vs ${b.orbit}`);
}
// House limit is 262144 bytes a photograph: quantise to a 256-colour
// palette (flat gouache colours survive it well) via python3 + Pillow.
if (!smokeOnly) {
  const { execFileSync } = await import("node:child_process");
  const { statSync } = await import("node:fs");
  execFileSync("python3", ["-c", `
from PIL import Image
import glob, sys
for f in glob.glob(sys.argv[1] + "/*.png"):
    Image.open(f).convert("RGB").quantize(colors=256, method=Image.MEDIANCUT, dither=Image.NONE).save(f, optimize=True)
`, shotDir]);
  for (const [, name] of shots) console.log(`${name} ${statSync(join(shotDir, name)).size} bytes`);
}

// Smoke: default load + a click on the first catalogue card.
await visit("");
const clicked = await evaluate(`(() => { const b = document.querySelector('.lot-card[data-lot="11"]'); if (!b) return false; b.click(); return !!document.querySelector('.scene'); })()`);
await sleep(300); drainErrors();
const counts = await evaluate("JSON.stringify(window.__counts)");
// Playable hint check: three fireflies circle the flame; the first
// sending flies to both pictures and rings a small corner, the second
// lands exactly on the slip; the stock dots fall in step each time.
const hintState = async () => JSON.parse(await evaluate(`JSON.stringify({
  orbit: document.querySelectorAll('.orbit').length,
  flying: document.querySelectorAll('.firefly.flying').length,
  ellipses: [...document.querySelectorAll('.hint-ellipse')].map((e) => e.dataset.level),
  landed: [...document.querySelectorAll('.hint-butterfly')].map((e) => e.dataset.level),
  stockOn: document.querySelectorAll('.stock-dot.on').length,
  button: document.querySelector('#btn-firefly')?.textContent.trim(),
})`));
const hintLog = [];
let hs = await hintState();
hintLog.push(`start orbit=${hs.orbit} stock=${hs.stockOn}/3`);
if (hs.orbit !== 3 || hs.stockOn !== 3) errors.push(`hint start wrong: ${JSON.stringify(hs)}`);
await evaluate("document.querySelector('#btn-firefly').click()");
await sleep(250);
hs = await hintState();
hintLog.push(`flight flying=${hs.flying} orbit=${hs.orbit} stock=${hs.stockOn}/3`);
if (hs.flying !== 2 || hs.orbit !== 2 || hs.stockOn !== 2) errors.push(`hint flight wrong: ${JSON.stringify(hs)}`);
await sleep(1100);
hs = await hintState();
hintLog.push(`level1 ellipses=${hs.ellipses} butterflies=${hs.landed} button="${hs.button}"`);
if (hs.ellipses.join() !== "1,1" || hs.landed.join() !== "1,1") errors.push(`hint level1 wrong: ${JSON.stringify(hs)}`);
await evaluate("document.querySelector('#btn-firefly').click()");
await sleep(1350);
hs = await hintState();
hintLog.push(`level2 ellipses=${hs.ellipses} butterflies=${hs.landed} orbit=${hs.orbit} stock=${hs.stockOn}/3 button="${hs.button}"`);
if (hs.ellipses.join() !== "2,2" || hs.landed.join() !== "2,2" || hs.orbit !== 1 || hs.stockOn !== 1)
  errors.push(`hint level2 wrong: ${JSON.stringify(hs)}`);
// Playable diff check: press the top-string lantern slip (148, 88) in
// the left picture; it must seal with a numbered ring and a banner.
const diffState = JSON.parse(await evaluate(`(() => {
  const el = document.querySelector('.scene[data-side="left"]');
  const r = el.getBoundingClientRect();
  const k = Math.max(r.width / 574, r.height / 588);
  const ox = (r.width - 574 * k) / 2, oy = (r.height - 588 * k) / 2;
  el.dispatchEvent(new MouseEvent("click", {
    clientX: r.left + ox + 148 * k, clientY: r.top + oy + 88 * k, bubbles: true,
  }));
  return JSON.stringify({
    banner: document.querySelector(".banner")?.textContent.trim(),
    rings: document.querySelectorAll(".ring-layer ellipse").length,
    found: document.querySelector(".found")?.textContent.trim(),
  });
})()`));
console.log(`diff smoke: banner="${diffState.banner}" ringEllipses=${diffState.rings} found="${diffState.found}"`);
if (!diffState.banner?.includes("lantern on the top string") || diffState.rings !== 4)
  errors.push(`diff click wrong: ${JSON.stringify(diffState)}`);
drainErrors();
console.log(report.join("\n"));
console.log(shotChecks.join("\n"));
console.log(`hint smoke: ${hintLog.join(" | ")}`);
console.log(`smoke: catalogue click -> play screen: ${clicked}, counts: ${counts}`);
console.log(`js errors: ${errors.length}${errors.length ? " :: " + errors.join(" | ") : ""}`);
ws.close(); chrome.kill(); server.close();
if (errors.length || !clicked) process.exit(1);
