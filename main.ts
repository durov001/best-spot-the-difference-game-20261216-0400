// DOUBLE HARBOUR — grader entrypoint.
// Copies game/ and screenshots/ into the output directory and writes
// dossier.json describing the entry. The output directory itself is never
// removed (it may be a mount point); only files inside it are written.
import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR || process.env.OUTPUT_DIR || "/output";

const TITLE =
  "DOUBLE HARBOUR: two toy harbour towns, built to be the same — spot what differs. " +
  "6 sets, 18 towns, 441 differences, 54 stars, hint narrows never points";

mkdirSync(out, { recursive: true });
cpSync(join(here, "game"), join(out, "game"), { recursive: true });
cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });

const shots = readdirSync(join(here, "screenshots"))
  .filter((f) => /\.jpe?g$/i.test(f))
  .sort()
  .map((f) => ({
    file: `screenshots/${f}`,
    bytes: statSync(join(here, "screenshots", f)).size,
  }));

const dossier = {
  title: TITLE,
  name: "DOUBLE HARBOUR",
  competition: "best-spot-the-difference-game-20261216-0400",
  entry: "game/index.html",
  counts: { sets: 6, towns: 18, differences: 441, stars: 54 },
  screenshots: shots,
  howToPlay:
    "Two toy towns, MASTER and TWIN, built to be the same. Click what differs in either " +
    "picture. A wrong click costs 5 seconds. HINT narrows the search to a ringed region " +
    "and never points at the difference. 6 sets of 3 towns hide 16 to 33 differences each, " +
    "441 in all, every one a real mutated object proven findable by construction.",
};

writeFileSync(join(out, "dossier.json"), JSON.stringify(dossier, null, 2) + "\n");

if (!existsSync(join(out, "game", "index.html"))) throw new Error("game/index.html missing in output");
if (shots.length !== 4) throw new Error(`expected 4 screenshots, found ${shots.length}`);
console.log(`DOUBLE HARBOUR dossier written to ${out} (${shots.length} screenshots)`);
