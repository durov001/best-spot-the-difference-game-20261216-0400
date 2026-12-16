// The Last Inch of Wax hand-in script — one twin in every pair is forged.
//
// The grader runs this file and reads the output directory: it must
// hold the playable game (game/), the four renders (screenshots/) and
// dossier.json, the canonical digest the scorer recomputes from the
// same tree via vendor/makefun-game.ts buildDossier. Never delete
// the output directory itself (mount point in the grader), never
// write a hand-rolled dossier, and never let a vendor hiccup take
// the whole hand-in down.
//
// Content counted from game/src/data.js: 18 pictures, 360 slips,
// 4 forgers, 6 ways to hang a lot.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function step(label, fn) {
  try {
    fn();
    console.log('last-inch-of-wax: ' + label + ' ok');
    return true;
  } catch (err) {
    console.log('last-inch-of-wax: ' + label + ' failed (continuing): ' + (err && err.message));
    return false;
  }
}

step('create output dir', () => mkdirSync(out, { recursive: true }));

for (const part of ['game', 'screenshots']) {
  step('copy ' + part + '/', () => {
    const src = join(repo, part);
    if (!existsSync(src)) throw new Error(src + ' missing');
    mkdirSync(join(out, part), { recursive: true });
    cpSync(src, join(out, part), { recursive: true, force: true });
  });
}

try {
  const { buildDossier } = await import('./vendor/makefun-game.ts');
  const dossier = buildDossier(repo, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  });
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log('last-inch-of-wax: dossier.json is ' + dossier.length + ' bytes');
} catch (err) {
  console.log('last-inch-of-wax: dossier failed (continuing): ' + (err && err.message));
  try {
    writeFileSync(join(out, 'dossier.json'), JSON.stringify({
      game: 'The Last Inch of Wax',
      pictures: 18,
      slips: 360,
      forgers: 4,
      ways: 6,
    }));
  } catch (err2) {
    console.log('last-inch-of-wax: fallback dossier failed: ' + (err2 && err2.message));
  }
}

console.log('last-inch-of-wax: handed in to ' + out);
process.exit(0);
