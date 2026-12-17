// The Last Inch of Wax — house tests. Run: node tools/test.mjs
import { readFile, readdir, mkdtemp } from "node:fs/promises";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { LOTS, FORGERS, WAYS, COUNTS, KIND_COUNTS, deal } from "../game/src/data.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let pass = 0, fail = 0;
const ok = (name, cond, extra = "") => {
  if (cond) { pass++; console.log(`PASS ${name}`); }
  else { fail++; console.log(`FAIL ${name} ${extra}`); }
};

// The counts the footer promises, from the data itself.
ok("18 pictures", COUNTS.pictures === 18, `got ${COUNTS.pictures}`);
ok("360 slips in the evidence book", COUNTS.slips === 360, `got ${COUNTS.slips}`);
ok("4 forgers", COUNTS.forgers === 4 && FORGERS.length === 4);
ok("6 ways to hang a lot", COUNTS.ways === 6 && WAYS.length === 6);
ok("every picture holds a pool of 20", LOTS.every((l) => l.pool.length === 20));
ok("every forger owns one kind of slip",
  new Set(FORGERS.map((f) => f.kind)).size === 4);
ok("every lot deals its printed number",
  LOTS.every((l) => deal(l).length === l.dealt && deal(l, 3).length === l.dealt));
ok("the true forger's hand dominates each deal", LOTS.every((l) => {
  const hand = deal(l).filter((s) => s.forger === l.forger).length;
  return hand >= Math.ceil(l.dealt / 3);
}));
ok("slips sit inside the picture frame", LOTS.every((l) =>
  l.pool.every((s) => s.x > 0 && s.x < 574 && s.y > 0 && s.y < 588 && s.r >= 18)));
ok("kind counts divide the 360 slips", KIND_COUNTS.length === 4 &&
  KIND_COUNTS.reduce((a, k) => a + k.n, 0) === 360,
  JSON.stringify(KIND_COUNTS.map((k) => [k.verb, k.n])));
ok("market hand is varied, repainted at most 2 of 10", (() => {
  const kinds = deal(LOTS[10]).reduce((a, s) => (a[s.kind] = (a[s.kind] || 0) + 1, a), {});
  return kinds.recoloured <= 2 && kinds.taken === 4 && kinds.turned === 2 && kinds.added === 2;
})());
ok("every hero ring is cut to its tell and inside the frame", [LOTS[10], LOTS[6]].every((lot) =>
  lot.pool.filter((s) => s.hero).every((s) => s.rx >= 30 && s.ry >= 28 &&
    s.x - s.rx >= 14 && s.x + s.rx <= 560 && s.y - s.ry >= 6 && s.y + s.ry <= 582 &&
    (574 - s.x) - s.rx >= 14 && (574 - s.x) + s.rx <= 560)));
ok("hero lots carry their written slips",
  LOTS[10].pool.filter((s) => s.hero).length === 10 &&
  LOTS[6].pool.filter((s) => s.hero).length === 9);

// Exactly four photographs, 1280x800, each within the house limit.
const shots = (await readdir(join(root, "screenshots"))).filter((f) => f.endsWith(".png")).sort();
ok("exactly 4 screenshots", shots.length === 4, shots.join(","));
ok("screenshots are the v15 set", shots.every((f) => f.endsWith("-v15.png")), shots.join(","));
for (const name of shots) {
  const buf = await readFile(join(root, "screenshots", name));
  const w = buf.readUInt32BE(16), h = buf.readUInt32BE(20);
  ok(`${name} is 1280x800`, w === 1280 && h === 800, `got ${w}x${h}`);
  ok(`${name} within 262144 bytes`, buf.length <= 262144, `got ${buf.length}`);
}

// Grader-style run: main.ts into a fresh output directory (which it must
// never remove), then assert the dossier and its cargo.
const out = await mkdtemp(join(tmpdir(), "wax-out-"));
await promisify(execFile)("node", [join(root, "main.ts")], {
  env: { ...process.env, MAKEFUN_OUTPUT_DIR: out },
});
const dossier = JSON.parse(await readFile(join(out, "dossier.json"), "utf8"));
ok("dossier.json is canonical makefun/dossier/v1 with 4 base64 images",
  dossier.schema === "makefun/dossier/v1" && dossier.images.length === 4 &&
  dossier.images.every((i) => i.base64 && i.base64.length > 100000));
ok("dossier is large (base64 cargo)", JSON.stringify(dossier).length > 500000);
const gameIndex = await readFile(join(out, "game", "index.html"), "utf8");
ok("game/index.html copied", gameIndex.includes("The Last Inch of Wax"));
const outShots = (await readdir(join(out, "screenshots"))).filter((f) => f.endsWith(".png"));
ok("4 screenshots copied to output", outShots.length === 4, outShots.join(","));
const mainSrc = await readFile(join(root, "main.ts"), "utf8");
ok("main.ts never removes the output directory", !/rmSync|rm\(/.test(mainSrc));

console.log(fail === 0 ? `\nALL PASS (${pass})` : `\n${fail} FAILED, ${pass} passed`);
process.exit(fail ? 1 : 0);
