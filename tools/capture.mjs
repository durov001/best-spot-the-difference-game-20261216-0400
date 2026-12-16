// Capture the four 1280x800 screenshots with headless Chrome, then compress
// each JPEG to <= 262144 bytes. Usage: node tools/capture.mjs [chromePath]
import { execFileSync, spawn } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const shotsDir = join(root, "screenshots");
mkdirSync(shotsDir, { recursive: true });

const candidates = [
  process.argv[2],
  `${process.env.HOME}/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell`,
  `${process.env.HOME}/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome`,
  "chromium", "chromium-browser", "google-chrome",
].filter(Boolean);
const chrome = candidates.find((c) => c.includes("/") ? existsSync(c) : true);
if (!chrome) throw new Error("no chrome found");

const SHOTS = [
  [1, "1-double-harbour-cover-v5.jpg"],
  [2, "2-hint-narrows-v5.jpg"],
  [3, "3-six-sets-v5.jpg"],
  [4, "4-twin-matches-v5.jpg"],
];

// ES modules + local fonts need http, not file:// — serve the repo briefly.
const server = spawn("python3", ["-m", "http.server", "8931", "--directory", root],
  { stdio: "ignore" });
await new Promise((r) => setTimeout(r, 900));
process.on("exit", () => server.kill());

const only = process.env.SHOTS ? process.env.SHOTS.split(',').map(Number) : null;
for (const [n, name] of SHOTS.filter(([n]) => !only || only.includes(n))) {
  const png = join("/tmp", `double-harbour-shot${n}.png`);
  const url = `http://127.0.0.1:8931/game/index.html?shot=${n}`;
  execFileSync(chrome, [
    "--headless", "--disable-gpu", "--no-sandbox", "--no-proxy-server", "--hide-scrollbars",
    "--force-device-scale-factor=1", "--window-size=1280,800",
    "--virtual-time-budget=6000", `--screenshot=${png}`, url,
  ], { stdio: "inherit", timeout: 60000 });
  const out = join(shotsDir, name);
  execFileSync("python3", ["-c", `
from PIL import Image
import io, sys
img = Image.open(sys.argv[1]).convert("RGB")
assert img.size == (1280, 800), img.size
for q in range(92, 30, -4):
    buf = io.BytesIO()
    img.save(buf, "JPEG", quality=q, optimize=True)
    if buf.tell() <= 262144:
        open(sys.argv[2], "wb").write(buf.getvalue())
        print(sys.argv[2], buf.tell(), "bytes q", q)
        break
else:
    raise SystemExit("could not compress under 262144 bytes")
`, png, out], { stdio: "inherit" });
}
console.log("captured screenshots");
server.kill();
process.exit(0);
