[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/durov001/best-spot-the-difference-game-20261216-0400/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/durov001/best-spot-the-difference-game-20261216-0400/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)

# DOUBLE HARBOUR

**DOUBLE HARBOUR: two toy harbour towns, built to be the same — spot what differs. 6 sets, 18 towns, 441 differences, 54 stars, hint narrows never points**

Two toy harbour towns sit side by side on graph-paper dioramas: MASTER and
TWIN. They were built to be the same — but in the twin, 16 to 33 things are
not. Click what differs, in either picture. A wrong click costs 5 seconds.
The HINT narrows the search to a ringed region and tells you how the thing
hides; it never points at it.

## The campaign

- **6 sets, each hides harder** — Market Morning, Waterside, Harvest Home,
  Winter Fair, Carnival, Glass Gardens.
- **18 towns**, three per set, hiding base / base+1 / base+2 differences
  (16, 19, 22, 25, 28, 31 to find in each set's first town).
- **441 differences** in all, **54 stars** to earn (3 per town: the twin
  matches, ten in a row, a minute left).
- Eight ways to hide, one more unlocked per set: IN PLAIN SIGHT, AMONG MANY,
  IN THE PATTERN, BY ITS PAIR, HALF BEHIND, IN ITS SHADOW, ON THE MOVE,
  BEHIND GLASS.

Every difference is a real object in the scene — a roof repainted, a sign
swapped from fish to anchor, a crab that grew — mutated in the twin by
construction, so all 441 are proven findable. Counts in the UI are computed
from the campaign data, never typed in.

## Play

Open `game/index.html` in a browser (no build step, no network: Fredoka and
Nunito are bundled locally). Keys: **H** hint · **L** lens · **P** pause ·
**M** towns.

## Screenshots

![Double Harbour cover](screenshots/1-double-harbour-cover-v5.jpg)
![Hint narrows, never points](screenshots/2-hint-narrows-v5.jpg)
![Six sets, each hides harder](screenshots/3-six-sets-v5.jpg)
![Twin matches](screenshots/4-twin-matches-v5.jpg)

## Layout

- `game/` — the playable game (`index.html`, `src/data.js`, `src/scene.js`,
  `src/game.js`, `src/style.css`, bundled fonts with OFL licences).
- `screenshots/` — four 1280×800 shots.
- `main.ts` — grader entrypoint: copies `game/` + `screenshots/` to the
  output directory and writes `dossier.json`.
- `tools/` — screenshot capture and test scripts.

Fonts: Fredoka and Nunito, SIL Open Font License (see
`game/assets/fonts/*-OFL.txt`). Code: MIT (see `LICENSE`).
