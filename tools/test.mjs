// Smoke + counts + screenshot + grader-output tests.
// Usage: node tools/test.mjs
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { SETS, buildTowns, counts, assertCounts } from "../game/src/data.js";
import { buildTown, diffsFor, sceneSVG } from "../game/src/scene.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let failures = 0;
const check = (name, ok, extra = "") => {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${extra ? " — " + extra : ""}`);
  if (!ok) failures++;
};

// counts, computed from data
const c = assertCounts();
check("counts 6/18/441/54", c.sets === 6 && c.towns === 18 && c.differences === 441 && c.stars === 54,
  JSON.stringify(c));
check("per-set first-town counts 16/19/22/25/28/31",
  JSON.stringify(c.perSet) === JSON.stringify([16, 19, 22, 25, 28, 31]));

// every town can really deal its differences, and twin SVG differs from master
for (const town of buildTowns()) {
  const built = buildTown(town.theme, town.setIdx * 3 + town.townIdx + 1);
  const diffs = diffsFor(built, town.differences);
  const ids = new Set(diffs.map((d) => d.id));
  const master = sceneSVG(built, "master", { uid: "t" });
  const twin = sceneSVG(built, "twin", { uid: "t", diffIds: ids });
  check(`town ${town.name} deals ${town.differences} diffs, twin differs`,
    diffs.length === town.differences && ids.size === town.differences && master !== twin);
}
void SETS; void counts;

// screenshots: exactly 4, 1280x800, <= 262144 bytes
function jpegSize(path) {
  const b = readFileSync(path);
  let i = 2;
  while (i < b.length) {
    if (b[i] !== 0xff) { i++; continue; }
    const marker = b[i + 1];
    const len = b.readUInt16BE(i + 2);
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      return { h: b.readUInt16BE(i + 5), w: b.readUInt16BE(i + 7) };
    }
    i += 2 + len;
  }
  return null;
}
const shots = readdirSync(join(root, "screenshots")).filter((f) => f.endsWith(".jpg")).sort();
check("exactly 4 screenshots", shots.length === 4, shots.join(", "));
for (const f of shots) {
  const p = join(root, "screenshots", f);
  const size = statSync(p).size;
  const dim = jpegSize(p);
  check(`${f} 1280x800 <=262144B`, dim && dim.w === 1280 && dim.h === 800 && size <= 262144,
    `${dim?.w}x${dim?.h} ${size}B`);
}

// grader-style output: run main.ts into a fresh dir
const out = mkdtempSync(join(tmpdir(), "double-harbour-out-"));
execFileSync(process.execPath, [join(root, "main.ts")], {
  env: { ...process.env, MAKEFUN_OUTPUT_DIR: out }, stdio: "inherit",
});
check("output dossier.json exists", existsSync(join(out, "dossier.json")));
check("output game/index.html exists", existsSync(join(out, "game", "index.html")));
const outShots = readdirSync(join(out, "screenshots")).filter((f) => f.endsWith(".jpg"));
check("output has exactly 4 screenshots", outShots.length === 4, outShots.join(", "));
const dossier = JSON.parse(readFileSync(join(out, "dossier.json"), "utf8"));
check("dossier title is DOUBLE HARBOUR full title", dossier.title.startsWith("DOUBLE HARBOUR:"));
check("dossier counts", dossier.counts.differences === 441 && dossier.counts.stars === 54);

console.log(failures ? `\n${failures} FAILURES` : "\nALL TESTS PASS");
process.exit(failures ? 1 : 0);
