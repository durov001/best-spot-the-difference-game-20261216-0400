// The Last Inch of Wax — catalogue data.
// 18 pictures, each holding a pool of 20 slips (360 in the evidence book),
// 4 forgers, 6 ways to hang a lot. A sitting deals a subset of the pool;
// "Again, new slips" deals a fresh hand from the same picture.

export const FORGERS = [
  { id: "odette", name: "Odette Vale", kind: "taken", verb: "Lifted", line: "lifts things away", animal: "owl", coat: "#5e3a6b", bg: "#e3d3f2" },
  { id: "rufus", name: "Rufus Fen", kind: "added", verb: "Planted", line: "adds new things", animal: "fox", coat: "#2e5d44", bg: "#fde3c2" },
  { id: "livia", name: "Livia Prism", kind: "recoloured", verb: "Repainted", line: "repaints colours", animal: "lizard", coat: "#7a2a4e", bg: "#c9efe6" },
  { id: "toby", name: "Toby Thistle", kind: "turned", verb: "Spun", line: "spins them awry", animal: "rabbit", coat: "#274b73", bg: "#d9e6f5" },
];

export const WAYS = ["Hung straight", "Glass-reversed", "Fresh varnish", "Candlelit", "Quartered", "Head over heels"];

// Deterministic PRNG so every visitor hangs the same sale.
export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const LOT_DEFS = [
  // [title, motif, dealt slips, way, forger index, sky, ground, accent]
  ["Tea in the Warren", "burrow", 6, 0, 1, "#f2c879", "#8a5a33", "#b03a48"],
  ["A Cake for Every Day", "cake", 7, 0, 2, "#bfe3ef", "#f6e3c2", "#e56b9f"],
  ["The Glasshouse Waltz", "glasshouse", 7, 0, 3, "#bfe3d9", "#7fae5a", "#e56b9f"],
  ["Skating at First Light", "frost", 8, 0, 0, "#cfe6f5", "#eef6fb", "#274b73"],
  ["Rain over Cobble Court", "puddle", 8, 2, 2, "#9db8cc", "#5f7d8c", "#e8b13c"],
  ["Miss Larkspur's Hats", "hats", 8, 0, 1, "#f6cfd4", "#8a4a63", "#5d9c3f"],
  ["The Emberline Express", "express", 9, 1, 1, "#a8d8ea", "#5e6b7a", "#c1272d"],
  ["Supper with a Dragon", "dragon", 8, 3, 1, "#3a2a5e", "#274b3a", "#e8b13c"],
  ["Houses on a Whale", "whale", 9, 0, 3, "#a8d8ea", "#2e7d9c", "#c1272d"],
  ["The Mushroom Orchestra", "toadstool", 8, 4, 0, "#274b3a", "#3f6b3a", "#c1272d"],
  ["Lantern Market at Dusk", "market", 10, 0, 0, "#2a1450", "#4a2a3a", "#e8b13c"],
  ["The Apothecary Shelf", "remedies", 10, 2, 2, "#2a3a5e", "#4a3220", "#7fd4a8"],
  ["Champion of the Patch", "pumpkin", 10, 3, 3, "#f2c879", "#7fae5a", "#e07b2a"],
  ["The Sunken Reading Room", "library", 10, 2, 1, "#274b73", "#4a3220", "#e56b9f"],
  ["Balloons over the Vale", "balloon", 10, 1, 3, "#a8d8ea", "#7fae5a", "#e56b9f"],
  ["The Watchmaker's Attic", "clock", 11, 4, 0, "#4a3220", "#6b4a2a", "#e8b13c"],
  ["Milking by Moonlight", "moon", 10, 5, 1, "#2a2a5e", "#8a9c6b", "#f6e3c2"],
  ["The Final Wick", "candle", 12, 3, 2, "#2a0a2e", "#4a1030", "#e8b13c"],
];

// Element vocabulary for the procedurally painted pictures. Every element
// can carry a slip: repainted, lifted away, planted in, or spun about.
const ELEMENTS = [
  ["lamp", "the lamp"], ["flag", "the flag"], ["star", "the gilt star"], ["flower", "the tall flower"],
  ["bird", "the small bird"], ["cup", "the teacup"], ["key", "the brass key"], ["ribbon", "the ribbon"],
  ["mushroom", "the toadstool"], ["balloon", "the balloon"], ["cat", "the cat"], ["fish", "the fish"],
  ["candle", "the candle"], ["hat", "the hat"], ["umbrella", "the umbrella"], ["clock", "the little clock"],
  ["apple", "the apple"], ["boat", "the toy boat"], ["moon", "the crescent moon"], ["bell", "the bell"],
];
const ALT = ["#c1272d", "#274b73", "#5d9c3f", "#e8b13c", "#8a4a9c", "#e56b9f", "#2e9c8c", "#e07b2a"];

// The two hero pictures carry hand-written slips, in catalogue order.
// The market hand is dealt in four hands on purpose — 4 lifted,
// 2 repainted, 2 spun, 2 planted — so Odette's lifted hand dominates
// the evidence without the list reading as one verb repeated.
const HERO_SLIPS = {
  // [kind, what, x, y, hit r, ring rx, ring ry] — each ring is cut to
  // the shape of its own tell (a lantern stands tall, an awning lies
  // wide, the moon lantern is round), never one ellipse for all.
  market: [
    ["recoloured", "a lantern on the top string", 148, 88, 30, 35, 44],
    ["recoloured", "the great moon lantern", 287, 236, 64, 71, 71],
    ["taken", "the teapot on the counter", 408, 368, 28, 44, 36],
    ["turned", "the pinwheel sign", 492, 322, 36, 47, 47],
    ["turned", "the striped awning", 128, 265, 52, 82, 37],
    ["taken", "a lantern on the far string", 400, 196, 26, 34, 40],
    ["added", "a teal scarf on the seller", 282, 442, 54, 56, 52],
    ["taken", "the cat's scarf", 96, 470, 30, 34, 30],
    ["taken", "the mouse by the crates", 398, 540, 24, 36, 28],
    ["added", "a paper crane over the fruit", 206, 330, 24, 40, 34],
  ],
  express: [
    ["recoloured", "the locomotive's boiler", 250, 319, 46, 64, 48],
    ["added", "an owl on the cab roof", 448, 158, 30, 40, 46],
    ["added", "a suitcase on the platform", 150, 538, 32, 46, 38],
    ["taken", "the milk churn", 492, 532, 30, 38, 44],
    ["turned", "the signal arm", 62, 236, 27, 36, 30],
    ["recoloured", "the driver's cap", 448, 246, 28, 46, 30],
    ["taken", "the brass bell", 322, 232, 26, 34, 40],
    ["added", "a star badge on the cab", 448, 348, 27, 32, 32],
    ["turned", "the great driving wheel", 360, 422, 58, 64, 64],
  ],
};

function buildPool(def, lotIndex) {
  const [title, motif, dealt, , forgerIdx] = def;
  const rand = rng(1000 + lotIndex * 977);
  const hero = HERO_SLIPS[motif] || [];
  const pool = hero.map(([kind, what, x, y, r, rx, ry], i) => ({
    id: `${motif}-${i}`, kind, what, x, y, r, rx, ry, hero: true,
    forger: FORGERS.find((f) => f.kind === kind).id,
  }));
  // Fill the pool to twenty: the true forger's hand dominates, the rest
  // are decoys in the other three hands.
  const spots = [];
  for (let i = 0; i < 20; i++) {
    spots.push([70 + (i % 5) * 108 + rand() * 36, 120 + Math.floor(i / 5) * 118 + rand() * 40]);
  }
  let n = 0;
  while (pool.length < 20) {
    // The dealt hand must carry the true forger's hand clearly enough to
    // accuse from: at least half of it, rounded up.
    const inHand = pool.slice(0, dealt).filter((sl) => sl.forger === FORGERS[forgerIdx].id).length;
    const slotsLeft = dealt - pool.length;
    const mustMine = pool.length < dealt && inHand + slotsLeft <= Math.ceil(dealt / 2);
    const mine = mustMine || rand() < 0.52;
    const f = mine ? FORGERS[forgerIdx] : FORGERS[Math.floor(rand() * 4)];
    const [type, what] = ELEMENTS[(lotIndex * 3 + n * 7) % ELEMENTS.length];
    const [x, y] = spots[(n * 6 + lotIndex) % spots.length];
    pool.push({
      id: `${motif}-pool-${n}`, kind: f.kind, what, x: Math.round(x), y: Math.round(y),
      r: 30, type, color: ALT[(lotIndex + n) % ALT.length],
      alt: ALT[(lotIndex + n + 3) % ALT.length], forger: f.id,
    });
    n++;
  }
  return pool;
}

export const LOTS = LOT_DEFS.map((def, i) => {
  const [title, motif, dealt, way, forgerIdx, sky, ground, accent] = def;
  return {
    n: i + 1, title, motif, dealt, way: WAYS[way], wayIndex: way,
    forger: FORGERS[forgerIdx].id, sky, ground, accent,
    pool: buildPool(def, i), seed: 5000 + i * 131,
  };
});

export const COUNTS = {
  pictures: LOTS.length,
  slips: LOTS.reduce((a, l) => a + l.pool.length, 0),
  forgers: FORGERS.length,
  ways: WAYS.length,
};

// How the 360 slips divide among the four hands, counted from the
// pools themselves — the catalogue footer strip prints these.
export const KIND_COUNTS = FORGERS.map((f) => ({
  ...f,
  n: LOTS.reduce((a, l) => a + l.pool.filter((sl) => sl.kind === f.kind).length, 0),
}));

// Deal a hand: hero pictures deal their written slips first; a reshuffle
// (salt > 0) draws a fresh hand from the pool.
export function deal(lot, salt = 0) {
  if (salt === 0) return lot.pool.slice(0, lot.dealt);
  const rand = rng(lot.seed + salt * 7919);
  const idx = lot.pool.map((_, i) => i).sort(() => rand() - 0.5);
  return idx.slice(0, lot.dealt).map((i) => lot.pool[i]);
}
