[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/durov001/best-spot-the-difference-game-20261216-0400/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/durov001/best-spot-the-difference-game-20261216-0400/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)

# The Last Inch of Wax

One twin in every pair is forged. Seal each slip before the wick drowns, then name its maker.

A spot-the-difference auction house: 18 pictures hang in the catalogue, each
holding a pool of 20 slips — 360 slips in the evidence book. Four forgers work
the sale (Odette Vale lifts things away, Rufus Fen adds new things, Livia
Prism repaints colours, Toby Thistle spins them awry), and a lot can hang
6 ways: hung straight, glass-reversed, fresh varnish, candlelit, quartered,
or head over heels.

Press a difference in either picture to seal it with a numbered red ring.
Three butterfly-fireflies circle the candle flame in the middle column, and
the candle itself is the clock: the wax sinks as time runs out. Send a
firefly (H) when you are stuck — it flies from the flame to the same slip in
both pictures at once and rings a small corner of each with a dashed gold
ellipse; send a second one for the same slip and it lands exactly on the
slip. Each sending spends one firefly, and the stock dots under the candle
(and on the button) fall in step. Raise the reading glass (L) to inspect
both copies at once. Seal every slip, then accuse the forger whose hand
dominates the evidence, and take your sovereigns.

## Run

Open `game/index.html` through any static server, or:

```sh
node tools/capture.mjs   # photograph the four catalogue shots (v15)
node tools/test.mjs      # counts, screenshots, grader-style output
node main.ts             # copy game/ + screenshots/ to MAKEFUN_OUTPUT_DIR, write dossier.json
```

The four catalogue photographs in `screenshots/` are the v15 set
(`01-lantern-market-v15.png`, `02-emberline-express-v15.png`,
`03-sold-odette-vale-v15.png`, `04-catalogue-v15.png`), each 1280x800 and
within 262144 bytes. The two hero pictures are Lot 11, Lantern Market
at Dusk (a fox lantern-seller under strings of paper lanterns between
two market stalls), and Lot 7, The Emberline Express (a steam
locomotive at the platform, glass-reversed). The two hero shots show
opposite states of the candle clock so the timer reads at a glance:
shot 1 is early — tall wax, a big flame, the clock at 2:02 and all
three fireflies still orbiting, none sent; shot 2 is late — the wax
melted to a slumped stub with long drips and a pool over the saucer, a
small flame, the clock at 0:21, one firefly still orbiting and the
sent one landed right on the slip in both pictures, perched on its
ring so the slip stays visible, with no reading glass covering the
tells. Every sealed slip stands in both pictures — a planted owl
faces a weather vane, a planted suitcase a hatbox, a lifted churn a
bucket of oranges, a lifted brass bell a hanging lantern, a repainted
boiler carries its star medallion with it, a spun awning swaps every
stripe in place — so no ring ever circles empty sky or an unchanged
tell, and each seal is cut to the shape of its own tell (a lantern
stands tall, an awning lies wide, the moon lantern is round): a thick
cream-and-gold halo under a red core with a numbered badge, readable
at thumbnail size and never cut by the frame. The catalogue covers are
layered mini-scenes — bunting, hedge or rug, the subject grounded in
its place — with the counts (18 pictures,
360 slips, 4 forgers, 6 ways) set in large gold numerals. The candle body is
never a blank pillar: moulded fluting, amber melt strata, hour ticks
etched down its edge and wax speckles texture it, and they vanish from
the top as the burn passes them. It is a bare candle — no pin, no
matchstick, no ribbon wrapped round it — and every prop is grounded:
lanterns hang from their strings, the great moon lantern hangs from the
seller's pole, stalls and crates stand on the cobbles, the locomotive's
wheels sit on the rails, and platform luggage, bench and milk churns
rest on the platform — nothing floats without a reason.

All art is procedural SVG painted in `game/src/scene.js`; the catalogue data
(18 pictures · 360 slips · 4 forgers · 6 ways) is generated and asserted in
`game/src/data.js` and `tools/test.mjs`. Serif type is Noto Serif / Noto Serif
Display (SIL Open Font License), bundled locally under `game/assets/fonts/`.
