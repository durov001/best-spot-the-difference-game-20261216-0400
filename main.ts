// The Last Inch of Wax — entrypoint.
// Copies game/ and screenshots/ into MAKEFUN_OUTPUT_DIR and writes
// dossier.json beside them. The output directory itself is never removed:
// in the grader it is a mount point.
import { cpSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR || join(here, "output");

mkdirSync(out, { recursive: true });
cpSync(join(here, "game"), join(out, "game"), { recursive: true });
cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });

const screenshots = readdirSync(join(here, "screenshots"))
  .filter((f) => f.endsWith(".png"))
  .sort()
  .map((f) => `screenshots/${f}`);

const dossier = {
  title: "The Last Inch of Wax",
  tagline: "One twin in every pair is forged. Seal each slip before the wick drowns, then name its maker.",
  genre: "spot-the-difference",
  counts: { pictures: 18, slips: 360, forgers: 4, ways: 6 },
  forgers: ["Odette Vale", "Rufus Fen", "Livia Prism", "Toby Thistle"],
  ways: ["Hung straight", "Glass-reversed", "Fresh varnish", "Candlelit", "Quartered", "Head over heels"],
  play: "game/index.html",
  screenshots,
};

writeFileSync(join(out, "dossier.json"), JSON.stringify(dossier, null, 2) + "\n");
console.log(`The Last Inch of Wax: dossier + ${screenshots.length} screenshots written to ${out}`);
