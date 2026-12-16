// Procedural toy-town scenes. One object list per town; the TWIN is the same
// list with N mutations applied. Every difference is a real object whose
// twin rendering differs, so a click can be checked against its centre.
export const INK = "#5d3a1e";
const S = `stroke="${INK}" stroke-width="4.4" stroke-linejoin="round" stroke-linecap="round"`;
const S2 = `stroke="${INK}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"`;

export const THEMES = {
  market:   { ground: "#f6dfae", front: "#e6cf9e", roofs: ["#3f7fbf", "#d94f3d", "#3d9b62"], sky: "#eef6fb" },
  harbour:  { ground: "#f7e3b4", front: "#79c7e6", roofs: ["#2f6fb4", "#d94f3d", "#2e9e5b"], sky: "#eef6fb" },
  harvest:  { ground: "#cfe8a8", front: "#a5d68a", roofs: ["#b5651d", "#d94f3d", "#7a4fa3"], sky: "#f2f8e8" },
  winter:   { ground: "#eef4fb", front: "#cfe6f5", roofs: ["#2f6fb4", "#d94f3d", "#2e9e5b"], sky: "#eef6fb" },
  carnival: { ground: "#f9dfe8", front: "#f3c6d8", roofs: ["#c94f8e", "#7a4fa3", "#e8912d"], sky: "#fdf0f5" },
  glass:    { ground: "#d8efc9", front: "#a8dcea", roofs: ["#2e9e5b", "#2f6fb4", "#e8912d"], sky: "#eefaf0" },
};

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Object: {id,type,x,y,s,c1,c2,hat,icon,mut:{kind,...},say,hide}
// mut.kind: COLOUR | GONE | TURNED | MOVED | SWAP | SIZE
function harbourObjects(th) {
  const [r1, r2, r3] = th.roofs;
  // v4 composition: houses clustered centre-top with overlapping roofs,
  // lighthouse tucked against the green house, small people in the middle
  // band, a big water triangle in front with both boats sitting in it.
  // No gulls: the top corners of the sky stay empty and breathing.
  return [
    { id: "house-blue", type: "house", x: 176, y: 152, s: 0.78, c1: r1, c2: "#fdf3d8",
      mut: { kind: "COLOUR", c2: "#ffe3c2" }, say: "The blue-roof house turned its walls peach.", hide: 0 },
    { id: "house-red", type: "house", x: 262, y: 140, s: 0.82, c1: r2, c2: "#fdf3d8",
      mut: { kind: "COLOUR", c1: "#e8912d" }, say: "The middle roof went from red to orange.", hide: 0 },
    { id: "house-green", type: "house", x: 348, y: 152, s: 0.78, c1: r3, c2: "#fdf3d8",
      mut: { kind: "TURNED" }, say: "The green-roof house turned to face the other way.", hide: 3 },
    { id: "lighthouse", type: "lighthouse", x: 448, y: 156, s: 0.72, c1: "#2e9e5b",
      mut: { kind: "COLOUR", c1: "#d94f3d" }, say: "The lighthouse cap swapped green for red.", hide: 0 },
    { id: "sign", type: "sign", x: 402, y: 228, s: 0.80, icon: "fish",
      mut: { kind: "SWAP", icon: "anchor" }, say: "The harbour sign swapped its fish for an anchor.", hide: 0 },
    { id: "tree", type: "tree", x: 92, y: 218, s: 0.70, c1: "#3d9b62",
      mut: { kind: "SIZE", f: 1.28 }, say: "The quay tree grew taller overnight.", hide: 1 },
    { id: "lamp", type: "lamp", x: 132, y: 252, s: 0.66, c1: "#2f6fb4",
      mut: { kind: "COLOUR", c1: "#d94f3d" }, say: "The lamp post changed its paint.", hide: 2 },
    { id: "barrel-a", type: "barrel", x: 196, y: 238, s: 0.72, c1: "#b5651d",
      mut: { kind: "MOVED", dx: 18, dy: 4 }, say: "A barrel rolled a step sideways.", hide: 3 },
    { id: "crate", type: "crate", x: 322, y: 240, s: 0.74, c1: "#c98d4b",
      mut: { kind: "TURNED" }, say: "The crate turned its cross the other way.", hide: 2 },
    { id: "cat", type: "cat", x: 486, y: 284, s: 0.62, c1: "#e8912d",
      mut: { kind: "TURNED" }, say: "The harbour cat turned around.", hide: 1 },
    { id: "crab", type: "crab", x: 462, y: 322, s: 0.46, c1: "#e14b3a",
      mut: { kind: "SIZE", f: 1.45 }, say: "The crab grew. Nobody told the crab.", hide: 1 },
    { id: "sailboat", type: "sailboat", x: 238, y: 372, s: 0.70, c1: "#fdf6e0", c2: "#2f6fb4",
      mut: { kind: "COLOUR", c2: "#d94f3d" }, say: "The sailboat repainted its hull stripe.", hide: 2 },
    { id: "motorboat", type: "motorboat", x: 380, y: 374, s: 0.70, c1: "#d94f3d",
      mut: { kind: "TURNED" }, say: "The motor boat turned to face home.", hide: 5 },
    { id: "buoy", type: "buoy", x: 308, y: 410, s: 0.54, c1: "#f2b234",
      mut: { kind: "MOVED", dx: 20, dy: -6 }, say: "The life ring drifted across the water.", hide: 6 },
    { id: "barrel-b", type: "barrel", x: 80, y: 294, s: 0.68, c1: "#c23b2e",
      mut: { kind: "GONE" }, say: "The red barrel is simply not there.", hide: 4 },
    { id: "bollard-a", type: "bollard", x: 152, y: 324, s: 0.60, c1: "#37424e",
      mut: { kind: "COLOUR", c1: "#c23b2e" }, say: "A bollard top turned red.", hide: 2 },
    { id: "bollard-b", type: "bollard", x: 398, y: 326, s: 0.60, c1: "#37424e",
      mut: { kind: "GONE" }, say: "One bollard is simply not there.", hide: 4 },
    { id: "p-pink", type: "person", x: 138, y: 292, s: 0.64, c1: "#e77aa8", hat: "cap", c2: "#7a4fa3",
      mut: { kind: "COLOUR", c1: "#f2b234" }, say: "Her coat changed colour.", hide: 1 },
    { id: "p-green", type: "person", x: 182, y: 264, s: 0.64, c1: "#3d9b62", hat: "straw", c2: "#f2d38a",
      mut: { kind: "SWAP", hat: "top", c2: "#37424e" }, say: "He swapped his straw hat for a top hat.", hide: 2 },
    { id: "p-orange", type: "person", x: 352, y: 264, s: 0.64, c1: "#e8912d", hat: "knit", c2: "#f2b234",
      mut: { kind: "MOVED", dx: 22, dy: 2 }, say: "He stepped a pace sideways.", hide: 6 },
    { id: "p-chef", type: "person", x: 306, y: 294, s: 0.64, c1: "#f2b234", hat: "chef", c2: "#ffffff",
      mut: { kind: "COLOUR", c1: "#7a4fa3" }, say: "The chef swapped aprons.", hide: 0 },
    { id: "p-purple", type: "person", x: 436, y: 264, s: 0.64, c1: "#7a4fa3", hat: "top", c2: "#37424e",
      mut: { kind: "SIZE", f: 1.32 }, say: "He grew. The top hat stayed the same.", hide: 2 },
    { id: "p-straw", type: "person", x: 392, y: 294, s: 0.64, c1: "#e8912d", hat: "straw", c2: "#f2d38a",
      mut: { kind: "GONE" }, say: "One harbour hand went home early.", hide: 4 },
    { id: "p-teal", type: "person", x: 222, y: 294, s: 0.64, c1: "#e8912d", hat: "cap", c2: "#1f8a8a",
      mut: { kind: "TURNED" }, say: "He turned to face the other way.", hide: 6 },
    { id: "p-redhat", type: "person", x: 266, y: 264, s: 0.64, c1: "#2f6fb4", hat: "knit", c2: "#d94f3d",
      mut: { kind: "TURNED" }, say: "She turned to face the other way.", hide: 3 },
    { id: "bunting", type: "bunting", x: 262, y: 212, s: 0.62, c1: "#d94f3d",
      mut: { kind: "COLOUR", c1: "#2f6fb4" }, say: "The bunting flags changed colour.", hide: 2 },
    { id: "anchor", type: "anchor", x: 98, y: 330, s: 0.62, c1: "#37424e",
      mut: { kind: "MOVED", dx: 20, dy: -4 }, say: "The spare anchor slid along the quay.", hide: 6 },
    { id: "lantern", type: "lantern", x: 512, y: 330, s: 0.62, c1: "#f2b234",
      mut: { kind: "GONE" }, say: "The quay lantern went out and away.", hide: 5 },
    { id: "pot-a", type: "pot", x: 140, y: 206, s: 0.68, c1: "#c23b2e",
      mut: { kind: "MOVED", dx: -18, dy: 4 }, say: "A flower pot shuffled sideways.", hide: 5 },
    { id: "pot-b", type: "pot", x: 386, y: 202, s: 0.68, c1: "#2f6fb4",
      mut: { kind: "SIZE", f: 1.4 }, say: "A flower pot grew in the night.", hide: 5 },
    { id: "fishcrate", type: "crate", x: 262, y: 238, s: 0.66, c1: "#8a5a2b",
      mut: { kind: "MOVED", dx: -18, dy: 2 }, say: "The fish crate slid sideways.", hide: 3 },
    { id: "rope", type: "rope", x: 330, y: 328, s: 0.66, c1: "#c98d4b",
      mut: { kind: "COLOUR", c1: "#7a4fa3" }, say: "The coiled rope is purple now.", hide: 5 },
    { id: "flag", type: "flag", x: 262, y: 62, s: 0.80, c1: "#d94f3d",
      mut: { kind: "COLOUR", c1: "#2e9e5b" }, say: "The rooftop flag changed colour.", hide: 0 },
    { id: "windowbox", type: "pot", x: 222, y: 202, s: 0.62, c1: "#e77aa8",
      mut: { kind: "GONE" }, say: "The window flowers vanished.", hide: 4 },
  ];
}

function winterObjects(th) {
  const [r1, r2, r3] = th.roofs;
  // v4 winter: one big calm skating pond in the middle, everybody gathered
  // around its rim, houses left and right, the Christmas tree centre-top,
  // and the snowman whole inside the frame on the right.
  return [
    { id: "w-house-blue", type: "house", x: 142, y: 152, s: 0.78, c1: r1, c2: "#fdf3d8", snow: true,
      mut: { kind: "COLOUR", c2: "#ffe3c2" }, say: "The blue-roof house turned its walls peach.", hide: 0 },
    { id: "w-pine", type: "pine", x: 306, y: 146, s: 0.96, c1: "#2e7d4f", star: "#f2b234",
      mut: { kind: "COLOUR", star: "#d94f3d" }, say: "The tree-top star turned red.", hide: 0 },
    { id: "w-house-red", type: "house", x: 460, y: 152, s: 0.78, c1: r2, c2: "#fdf3d8", snow: true,
      mut: { kind: "COLOUR", c1: r3 }, say: "The red roof is green in the twin.", hide: 0 },
    { id: "w-snowman", type: "snowman", x: 518, y: 268, s: 0.66, c1: "#d94f3d",
      mut: { kind: "MOVED", dx: -20, dy: 4 }, say: "The snowman shuffled sideways.", hide: 6 },
    { id: "w-penguin-a", type: "penguin", x: 116, y: 306, s: 0.72, c1: "#37424e",
      mut: { kind: "TURNED" }, say: "A penguin turned around.", hide: 3 },
    { id: "w-penguin-b", type: "penguin", x: 150, y: 356, s: 0.68, c1: "#37424e",
      mut: { kind: "GONE" }, say: "One penguin waddled off.", hide: 4 },
    { id: "w-smallpine", type: "pine", x: 66, y: 244, s: 0.62, c1: "#2e7d4f", star: null,
      mut: { kind: "SIZE", f: 1.3 }, say: "The little pine grew.", hide: 1 },
    { id: "w-gift", type: "gift", x: 454, y: 222, s: 0.72, c1: "#d94f3d",
      mut: { kind: "COLOUR", c1: "#2e9e5b" }, say: "The gift wrap changed colour.", hide: 2 },
    { id: "w-reindeer", type: "reindeer", x: 196, y: 398, s: 0.72, c1: "#b5651d",
      mut: { kind: "TURNED" }, say: "The reindeer turned its head.", hide: 6 },
    { id: "w-sled", type: "sled", x: 420, y: 400, s: 0.78, c1: "#d94f3d",
      mut: { kind: "COLOUR", c1: "#2f6fb4" }, say: "The sled repainted itself blue.", hide: 3 },
    { id: "w-p1", type: "person", x: 196, y: 258, s: 0.66, c1: "#e77aa8", hat: "knit", c2: "#1f8a8a",
      mut: { kind: "COLOUR", c2: "#d94f3d" }, say: "Her bobble hat changed colour.", hide: 1 },
    { id: "w-p2", type: "person", x: 416, y: 258, s: 0.66, c1: "#e8912d", hat: "knit", c2: "#2e9e5b",
      mut: { kind: "COLOUR", c1: "#2f6fb4" }, say: "The orange coat is blue in the twin.", hide: 1 },
    { id: "w-p3", type: "person", x: 500, y: 352, s: 0.66, c1: "#7a4fa3", hat: "top", c2: "#37424e",
      mut: { kind: "COLOUR", c1: "#f2b234" }, say: "His coat turned yellow.", hide: 1 },
    { id: "w-p4", type: "person", x: 252, y: 246, s: 0.66, c1: "#1f8a8a", hat: "knit", c2: "#37424e",
      mut: { kind: "GONE" }, say: "One skater went in for cocoa.", hide: 4 },
    { id: "w-p5", type: "person", x: 360, y: 246, s: 0.66, c1: "#d94f3d", hat: "knit", c2: "#e8912d",
      mut: { kind: "COLOUR", c1: "#2f6fb4" }, say: "The red coat is blue in the twin.", hide: 1 },
    { id: "w-dog", type: "cat", x: 332, y: 414, s: 0.62, c1: "#c98d4b",
      mut: { kind: "MOVED", dx: 20, dy: 0 }, say: "The dog trotted a step over.", hide: 6 },
    { id: "w-lamp", type: "lamp", x: 92, y: 206, s: 0.68, c1: "#37424e",
      mut: { kind: "COLOUR", c1: "#d94f3d" }, say: "The lamp post changed its paint.", hide: 2 },
    { id: "w-bollard", type: "bollard", x: 108, y: 392, s: 0.66, c1: "#37424e",
      mut: { kind: "COLOUR", c1: "#2f6fb4" }, say: "A bollard top turned blue.", hide: 2 },
    { id: "w-bauble-a", type: "bauble", x: 284, y: 150, s: 0.90, c1: "#d94f3d",
      mut: { kind: "COLOUR", c1: "#f2b234" }, say: "A bauble changed colour.", hide: 2 },
    { id: "w-bauble-b", type: "bauble", x: 330, y: 184, s: 0.90, c1: "#2f6fb4",
      mut: { kind: "GONE" }, say: "A bauble fell off the tree.", hide: 4 },
    { id: "w-scarf", type: "person", x: 140, y: 258, s: 0.66, c1: "#d94f3d", hat: "knit", c2: "#2f6fb4",
      mut: { kind: "COLOUR", c1: "#2e9e5b" }, say: "His coat turned green.", hide: 1 },
    { id: "w-crate", type: "crate", x: 392, y: 216, s: 0.70, c1: "#c98d4b",
      mut: { kind: "TURNED" }, say: "The crate turned its cross.", hide: 2 },
    { id: "w-pot", type: "pot", x: 222, y: 206, s: 0.68, c1: "#c23b2e",
      mut: { kind: "SIZE", f: 1.4 }, say: "A flower pot grew in the snow.", hide: 5 },
    { id: "w-flag", type: "flag", x: 460, y: 72, s: 0.78, c1: "#d94f3d",
      mut: { kind: "COLOUR", c1: "#f2b234" }, say: "The rooftop flag changed colour.", hide: 0 },
    { id: "w-lantern", type: "lantern", x: 512, y: 404, s: 0.62, c1: "#f2b234",
      mut: { kind: "MOVED", dx: -20, dy: -4 }, say: "The pond lantern slid along the ice edge.", hide: 6 },
    { id: "w-rope", type: "rope", x: 258, y: 428, s: 0.66, c1: "#c98d4b",
      mut: { kind: "COLOUR", c1: "#d94f3d" }, say: "The coiled rope turned red.", hide: 5 },
    { id: "w-barrel", type: "barrel", x: 84, y: 344, s: 0.68, c1: "#b5651d",
      mut: { kind: "MOVED", dx: 16, dy: 2 }, say: "A barrel rolled a step sideways.", hide: 3 },
    { id: "w-buoy", type: "buoy", x: 66, y: 400, s: 0.62, c1: "#f2b234",
      mut: { kind: "COLOUR", c1: "#e14b3a" }, say: "The life ring changed colour.", hide: 2 },
    { id: "w-p6", type: "person", x: 472, y: 306, s: 0.66, c1: "#f2b234", hat: "top", c2: "#37424e",
      mut: { kind: "GONE" }, say: "One fair-goer slipped away.", hide: 4 },
  ];
}

// Per-theme layouts: the same cast, rearranged into a different town plan
// per set, so campaign thumbnails differ in composition, not just colour.
const LAYOUTS = {
  market: { // stalls in a front row, houses spread along the back
    "house-blue": [150, 148, 0.76], "house-red": [306, 140, 0.80], "house-green": [462, 148, 0.76],
    "lighthouse": [548, 190, 0.58], "sign": [306, 224, 0.78], "tree": [64, 232, 0.66],
    "sailboat": [168, 366, 0.82], "motorboat": [444, 366, 0.82], "buoy": [306, 392, 0.60],
    "p-pink": [150, 292, 0.64], "p-green": [232, 268, 0.64], "p-teal": [306, 296, 0.64],
    "p-redhat": [380, 268, 0.64], "p-chef": [462, 292, 0.64], "p-orange": [196, 322, 0.60],
    "p-straw": [416, 322, 0.60], "p-purple": [520, 272, 0.62], "cat": [92, 322, 0.60],
    "crab": [520, 330, 0.44], "bunting": [306, 196, 0.85], "flag": [306, 62, 0.80],
  },
  harvest: { // windmill centre-back, orchard rows, carts on the field
    "house-blue": [138, 156, 0.74], "house-green": [474, 156, 0.74], "house-red": [306, 236, 0.66],
    "lighthouse": [306, 150, 0.78], "sign": [196, 244, 0.72], "tree": [84, 252, 0.80],
    "sailboat": [190, 372, 0.80], "motorboat": [422, 372, 0.80], "buoy": [306, 404, 0.58],
    "p-pink": [140, 306, 0.64], "p-green": [238, 292, 0.64], "p-teal": [372, 292, 0.64],
    "p-redhat": [472, 306, 0.64], "p-chef": [306, 326, 0.64], "p-orange": [196, 330, 0.60],
    "p-straw": [416, 330, 0.60], "p-purple": [528, 262, 0.62], "cat": [92, 340, 0.60],
    "crab": [520, 342, 0.44], "bunting": [306, 300, 0.62], "flag": [138, 76, 0.78],
    "pot-a": [238, 212, 0.80], "pot-b": [374, 212, 0.80], "windowbox": [306, 196, 0.70],
  },
  carnival: { // big top centre, ferris wheel left, ring of people
    "house-blue": [120, 210, 0.66], "house-green": [492, 210, 0.66], "house-red": [306, 268, 0.60],
    "lighthouse": [528, 150, 0.62], "sign": [306, 330, 0.74], "tree": [66, 300, 0.62],
    "sailboat": [172, 384, 0.78], "motorboat": [440, 384, 0.78], "buoy": [306, 414, 0.56],
    "p-pink": [150, 300, 0.64], "p-green": [222, 282, 0.64], "p-teal": [390, 282, 0.64],
    "p-redhat": [462, 300, 0.64], "p-chef": [258, 330, 0.62], "p-orange": [354, 330, 0.62],
    "p-straw": [120, 348, 0.60], "p-purple": [492, 348, 0.60], "cat": [84, 372, 0.58],
    "crab": [528, 380, 0.44], "bunting": [306, 196, 0.95], "flag": [306, 58, 0.85],
    "barrel-a": [196, 244, 0.68], "crate": [416, 244, 0.68], "fishcrate": [306, 240, 0.62],
  },
  glass: { // dome centre, houses at the sides, pond in front
    "house-blue": [128, 196, 0.70], "house-green": [484, 196, 0.70], "house-red": [306, 222, 0.68],
    "lighthouse": [306, 140, 0.70], "sign": [196, 286, 0.72], "tree": [84, 300, 0.84],
    "sailboat": [222, 380, 0.68], "motorboat": [392, 380, 0.68], "buoy": [306, 412, 0.54],
    "p-pink": [150, 326, 0.62], "p-green": [252, 300, 0.62], "p-teal": [360, 300, 0.62],
    "p-redhat": [462, 326, 0.62], "p-chef": [306, 332, 0.62], "p-orange": [196, 348, 0.58],
    "p-straw": [416, 348, 0.58], "p-purple": [528, 282, 0.60], "cat": [500, 356, 0.58],
    "crab": [112, 368, 0.44], "bunting": [306, 176, 0.70], "flag": [484, 116, 0.72],
    "pot-a": [222, 244, 0.84], "pot-b": [390, 244, 0.84], "windowbox": [306, 282, 0.72],
    "lamp": [140, 262, 0.64], "barrel-a": [462, 262, 0.66], "crate": [150, 300, 0.66],
  },
};

export function buildTown(theme, seed = 1) {
  const th = THEMES[theme] || THEMES.harbour;
  const objects = theme === "winter" ? winterObjects(th) : harbourObjects(th);
  const layout = LAYOUTS[theme];
  if (layout) for (const o of objects) {
    const at = layout[o.id];
    if (at) { o.x = at[0]; o.y = at[1]; o.s = at[2]; }
  }
  const order = objects.map((o) => o.id);
  const rand = rng(seed * 7919 + theme.length * 131);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return { theme, th, objects, order };
}

export function diffsFor(town, count) {
  const byId = new Map(town.objects.map((o) => [o.id, o]));
  return town.order.slice(0, count).map((id) => byId.get(id));
}

/* ---------------- drawing ---------------- */
const hi = (d) => `<path d="${d}" fill="#ffffff" opacity=".28"/>`;
const sh = (d) => `<path d="${d}" fill="#5d3a1e" opacity=".14"/>`;
const shadow = (cx, cy, rx, ry = 6) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#5d3a1e" opacity=".16"/>`;

const SKIN = ["#ffd9b3", "#f2b98a", "#c98a5e", "#8a5a3b", "#ffe3c2"];
const HAIR = ["#5d3a1e", "#2e2a26", "#b5651d", "#e8c188", "#7a4fa3"];
function hashOf(id) { let h = 0; for (const ch of id || "x") h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; }

function person(o) {
  const h = hashOf(o.id);
  const skin = SKIN[h % SKIN.length], hair = HAIR[(h >> 3) % HAIR.length];
  const hat = {
    cap: `<path d="M-16,-25 a16,13 0 0 1 32,0 z" fill="${o.c2}" ${S}/>${hi("M-16,-25 a16,13 0 0 1 14,-12 l2,12 z")}
      <path d="M6,-27 h19 a4,4 0 0 1 -1,8 h-18 z" fill="${o.c2}" ${S}/><circle cx="0" cy="-37" r="3.4" fill="${o.c2}" ${S2}/>`,
    straw: `<ellipse cx="0" cy="-26" rx="23" ry="6.5" fill="${o.c2}" ${S}/><path d="M-12,-26 a12,11 0 0 1 24,0 z" fill="${o.c2}" ${S}/>
      <path d="M-12,-28 q12,5 24,0 l0,4 q-12,5 -24,0 z" fill="#d94f3d" ${S2}/>`,
    knit: `<path d="M-16,-23 a16,14 0 0 1 32,0 z" fill="${o.c2}" ${S}/><rect x="-16" y="-26" width="32" height="7" rx="3.5" fill="${o.c2}" ${S}/>
      <path d="M-9,-33 v6 M0,-35 v7 M9,-33 v6" ${S2} fill="none"/><circle cx="0" cy="-40" r="6.5" fill="#ffffff" ${S}/>`,
    chef: `<circle cx="-10" cy="-33" r="9.5" fill="#fff" ${S}/><circle cx="10" cy="-33" r="9.5" fill="#fff" ${S}/>
      <circle cx="0" cy="-41" r="10.5" fill="#fff" ${S}/><rect x="-15" y="-30" width="30" height="9" rx="3.5" fill="#fff" ${S}/>
      <path d="M-15,-25 h30" ${S2}/>`,
    top: `<path d="M-13,-24 v-22 a3,3 0 0 1 3,-3 h20 a3,3 0 0 1 3,3 v22 z" fill="${o.c2}" ${S}/>
      <rect x="-13" y="-33" width="26" height="7" fill="#d94f3d" ${S2}/><ellipse cx="0" cy="-23" rx="22" ry="5.5" fill="${o.c2}" ${S}/>`,
  }[o.hat || "cap"];
  return `${shadow(0, 42, 20, 5)}
    <ellipse cx="-20" cy="18" rx="7" ry="14" fill="${o.c1}" ${S} transform="rotate(14 -20 18)"/>
    <ellipse cx="20" cy="18" rx="7" ry="14" fill="${o.c1}" ${S} transform="rotate(-14 20 18)"/>
    <circle cx="-23" cy="31" r="5" fill="${skin}" ${S2}/><circle cx="23" cy="31" r="5" fill="${skin}" ${S2}/>
    <path d="M-19,40 v-24 a19,14 0 0 1 38,0 v24 a6,6 0 0 1 -6,6 h-26 a6,6 0 0 1 -6,-6 z" fill="${o.c1}" ${S}/>
    ${sh("M8,4 a19,14 0 0 1 11,12 v24 a6,6 0 0 1 -6,6 h-5 z")}
    <path d="M-11,6 q11,8 22,0 l-3,8 q-8,5 -16,0 z" fill="#ffffff" ${S2}/>
    <circle cx="0" cy="22" r="3.2" fill="#fff" ${S2}/><circle cx="0" cy="33" r="3.2" fill="#fff" ${S2}/>
    <path d="M-19,38 h38" ${S2}/>
    <ellipse cx="-10" cy="47" rx="9" ry="4.5" fill="#5d3a1e" ${S2}/><ellipse cx="10" cy="47" rx="9" ry="4.5" fill="#5d3a1e" ${S2}/>
    <circle cx="0" cy="-12" r="17.5" fill="${skin}" ${S}/>
    <path d="M-17,-16 a17.5,17.5 0 0 1 34,0 q-6,-7 -12,-3 q-5,-6 -11,-2 q-6,-3 -11,5 z" fill="${hair}"/>
    <ellipse cx="-6.5" cy="-11" rx="3.6" ry="4.6" fill="#fff" ${S2}/><ellipse cx="6.5" cy="-11" rx="3.6" ry="4.6" fill="#fff" ${S2}/>
    <circle cx="-6" cy="-10.4" r="2.1" fill="${INK}"/><circle cx="7" cy="-10.4" r="2.1" fill="${INK}"/>
    <circle cx="-6.8" cy="-11.6" r=".8" fill="#fff"/><circle cx="6.2" cy="-11.6" r=".8" fill="#fff"/>
    <path d="M-10,-17 q3.5,-2.4 7,0 M3,-17 q3.5,-2.4 7,0" fill="none" ${S2}/>
    <circle cx="0" cy="-5.5" r="1.6" fill="#e89a6a"/>
    <path d="M-5.5,-1.5 q5.5,5.5 11,0" fill="none" ${S}/>
    <circle cx="-12" cy="-4" r="4" fill="#f4a48a" opacity=".85"/><circle cx="12" cy="-4" r="4" fill="#f4a48a" opacity=".85"/>
    ${hat}`;
}

function house(o) {
  const snowCap = o.snow
    ? `<path d="M-58,-32 L-6,-82 L-2,-76 L-50,-30 Z" fill="#ffffff" opacity=".92"/>
       <path d="M-6,-82 L22,-96 L26,-90 L-2,-76 Z" fill="#ffffff" opacity=".92"/>
       <ellipse cx="38" cy="-86" rx="11" ry="5" fill="#ffffff" ${S2}/>`
    : "";
  const awning = `<path d="M2,-4 h34 l4,12 h-42 z" fill="#ffffff" ${S}/>
    <path d="M9,-4 l2,12 M19,-4 l1,12 M29,-4 l0,12" stroke="#d94f3d" stroke-width="5"/>
    <path d="M-2,8 q5,6 10,0 q5,6 11,0 q5,6 11,0 q5,6 10,0" fill="#ffffff" ${S2}/>`;
  return `${shadow(4, 50, 58, 8)}
    <polygon points="34,-30 62,-45 62,33 34,47" fill="${o.c2}" ${S}/>
    ${sh("M34,-30 L62,-45 L62,33 L34,47 Z")}
    <polygon points="46,-16 56,-21 56,-2 46,3" fill="#bfe0f2" ${S2}/>
    <rect x="-46" y="-30" width="80" height="77" rx="3" fill="${o.c2}" ${S}/>
    ${hi("M-46,-30 h26 v77 h-26 z")}
    <rect x="-46" y="38" width="80" height="9" fill="#e8cfa0" ${S2}/>
    <polygon points="-6,-80 22,-95 68,-45 44,-30" fill="${o.c1}" ${S}/>
    ${sh("M-6,-80 L22,-95 L68,-45 L44,-30 Z")}
    <polygon points="-58,-30 -6,-82 46,-30" fill="${o.c1}" ${S}/>
    ${hi("M-58,-30 L-6,-82 L-6,-30 Z")}
    <path d="M-40,-48 L28,-48 M-28,-62 L16,-62" stroke="#5d3a1e" stroke-width="2" opacity=".25"/>
    <rect x="-58" y="-34" width="104" height="7" rx="3.5" fill="${o.c1}" ${S2}/>
    ${snowCap}
    <g><rect x="30" y="-92" width="15" height="27" fill="#c98d4b" ${S}/>
    <path d="M30,-84 h15 M30,-76 h15" ${S2}/><rect x="27" y="-98" width="21" height="8" rx="3" fill="#8a5a2b" ${S}/></g>
    <circle cx="44" cy="-108" r="6" fill="#ffffff" opacity=".75"/><circle cx="54" cy="-118" r="8" fill="#ffffff" opacity=".6"/>
    <circle cx="-22" cy="-10" r="12" fill="#bfe0f2" ${S}/>
    <path d="M-34,-10 h24 M-22,-22 v24" ${S2} fill="none"/>
    ${hi("M-30,-18 a12,12 0 0 1 9,-4 l-4,10 z")}
    <rect x="6" y="10" width="24" height="26" rx="3" fill="#bfe0f2" ${S}/>
    <path d="M18,10 v26 M6,23 h24" ${S2} fill="none"/>
    <rect x="-1" y="8" width="7" height="28" rx="2" fill="${o.c1}" ${S2}/>
    <rect x="30" y="8" width="7" height="28" rx="2" fill="${o.c1}" ${S2}/>
    ${awning}
    <path d="M-40,47 v-26 a13,13 0 0 1 26,0 v26 z" fill="#a9713d" ${S}/>
    <path d="M-34,47 v-24 a7,9 0 0 1 14,0 v24" fill="none" ${S2}/>
    <circle cx="-18" cy="34" r="2.8" fill="#f2b234" ${S2}/>
    <circle cx="-27" cy="12" r="5" fill="#ffe9a8" ${S2}/>
    <ellipse cx="-27" cy="50" rx="17" ry="4.5" fill="#d9c9a3" ${S2}/>`;
}

function lighthouse(o, theme) {
  if (theme === "harvest") {
    return `${shadow(0, 80, 40, 7)}
      <path d="M-26,78 L-14,-30 L14,-30 L26,78 Z" fill="#fdf3d8" ${S}/>
      ${sh("M6,-30 L14,-30 L26,78 L12,78 Z")}
      <rect x="-8" y="40" width="16" height="38" rx="7" fill="#a9713d" ${S}/>
      <rect x="-7" y="-6" width="14" height="18" rx="6" fill="#bfe0f2" ${S2}/>
      <path d="M-20,-30 a20,17 0 0 1 40,0 z" fill="${o.c1}" ${S}/>
      <g ${S}><path d="M0,-52 L-46,-96 L-30,-100 L4,-60 Z" fill="#fff"/>
      <path d="M0,-52 L46,-96 L30,-100 L-4,-60 Z" fill="#fff"/>
      <path d="M0,-52 L-44,-8 L-30,-4 L-4,-44 Z" fill="#fff"/>
      <path d="M0,-52 L44,-8 L30,-4 L4,-44 Z" fill="#fff"/></g>
      <circle cx="0" cy="-52" r="8" fill="${o.c1}" ${S}/>`;
  }
  if (theme === "market") {
    return `${shadow(0, 82, 36, 7)}
      <path d="M-22,80 L-16,-34 L16,-34 L22,80 Z" fill="#fdf3d8" ${S}/>
      ${sh("M6,-34 L16,-34 L22,80 L12,80 Z")}
      <polygon points="0,-78 30,-34 -30,-34" fill="#2f6fb4" ${S}/>
      ${hi("M0,-78 L-30,-34 L-8,-34 Z")}
      <circle cx="0" cy="-84" r="6" fill="#f2b234" ${S2}/>
      <circle cx="0" cy="-8" r="19" fill="#ffffff" ${S}/>
      <path d="M0,-8 v-12 M0,-8 l9,5" ${S} fill="none"/>
      <circle cx="0" cy="-8" r="3" fill="#d94f3d" ${S2}/>
      <rect x="-9" y="34" width="18" height="46" rx="8" fill="#a9713d" ${S}/>
      <rect x="-7" y="14" width="14" height="14" rx="4" fill="#bfe0f2" ${S2}/>`;
  }
  const stripes = theme === "carnival" ? "#c94f8e" : "#d94f3d";
  const dome = theme === "glass"
    ? `<path d="M-19,-70 a19,19 0 0 1 38,0 z" fill="#bfe8f2" opacity=".8" ${S}/>
       <path d="M0,-89 v19 M-13,-82 q13,8 26,0" fill="none" ${S2}/><circle cx="0" cy="-93" r="6" fill="${o.c1}" ${S}/>`
    : `<path d="M-19,-70 a19,17 0 0 1 38,0 z" fill="${o.c1}" ${S}/>${hi("M-19,-70 a19,17 0 0 1 16,-15 l2,15 z")}
       <circle cx="0" cy="-91" r="6.5" fill="${o.c1}" ${S}/>`;
  return `${shadow(0, 82, 42, 8)}
    <ellipse cx="0" cy="76" rx="38" ry="13" fill="#cbb59a" ${S}/>
    <ellipse cx="-14" cy="70" rx="16" ry="9" fill="#dcc7a8" ${S2}/>
    <path d="M-25,78 L-16,-36 L16,-36 L25,78 Z" fill="#ffffff" ${S}/>
    <path d="M-22,42 q22,7 44,0 l2,24 q-24,7 -48,0 z" fill="${stripes}" ${S}/>
    <path d="M-19,0 q19,6 38,0 l2,24 q-21,6 -42,0 z" fill="${stripes}" ${S}/>
    <path d="M-16,-36 L16,-36 L17,-18 q-17,5 -34,0 z" fill="${stripes}" ${S}/>
    ${sh("M8,-36 L16,-36 L25,78 L12,78 Z")}
    <rect x="-21" y="-50" width="42" height="15" rx="4" fill="#37424e" ${S}/>
    <path d="M-18,-50 v-9 M-9,-50 v-9 M0,-50 v-9 M9,-50 v-9 M18,-50 v-9 M-21,-59 h42" ${S2} fill="none"/>
    <rect x="-14" y="-72" width="28" height="22" rx="4" fill="#ffe9a8" ${S}/>
    <path d="M0,-72 v22 M-14,-61 h28" ${S2}/>
    ${dome}
    <rect x="-8" y="50" width="16" height="24" rx="7" fill="#fdf3d8" ${S2}/>
    <rect x="-7" y="8" width="14" height="17" rx="6" fill="#fdf3d8" ${S2}/>
    <path d="M-34,84 q10,-7 20,0 M16,86 q10,-7 20,0" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>`;
}

function signIcon(icon, color) {
  if (icon === "anchor")
    return `<g stroke="${color}" stroke-width="5" fill="none" stroke-linecap="round">
      <circle cx="0" cy="-13" r="5"/><path d="M0,-8 v26 M-12,-1 h24 M-15,8 a17,14 0 0 0 30,0 M-15,8 l-3,-7 M-15,8 l8,-2 M15,8 l3,-7 M15,8 l-8,-2"/></g>`;
  return `<path d="M-17,0 q12,-13 26,-4 l9,-8 q1,12 -1,24 l-8,-8 q-14,9 -26,-4 z" fill="${color}" ${S}/>
    <circle cx="-8" cy="-3" r="2.6" fill="#fff"/><path d="M2,-7 q6,7 0,14" fill="none" ${S2}/>`;
}

const DRAW = {
  person, house, lighthouse,
  sign: (o) => `${shadow(0, 52, 18, 5)}
    <rect x="-4" y="14" width="8" height="38" fill="#8a5a2b" ${S}/>
    <ellipse cx="0" cy="52" rx="14" ry="5" fill="#cbb59a" ${S2}/>
    <circle cx="0" cy="-8" r="29" fill="#2f6fb4" ${S}/>
    ${hi("M-24,-24 a29,29 0 0 1 20,-12 l-6,20 z")}
    <circle cx="0" cy="-8" r="22.5" fill="none" stroke="#f2b234" stroke-width="3.5"/>
    <g transform="translate(0,-8)">${signIcon(o.icon, "#fff")}</g>`,
  tree: (o, theme) => theme === "glass"
    ? `${shadow(0, 48, 26, 6)}<path d="M-4,46 q-2,-34 4,-58 l9,2 q-6,26 -2,56 z" fill="#a9713d" ${S}/>
       <path d="M2,-14 q-34,-22 -52,-6 M4,-16 q-20,-30 -42,-30 M6,-16 q2,-34 -14,-48 M8,-14 q24,-26 44,-24 M8,-12 q34,-14 50,2"
         fill="none" stroke="${o.c1}" stroke-width="9" stroke-linecap="round"/>
       <circle cx="-2" cy="-8" r="7" fill="#b5651d" ${S2}/><circle cx="12" cy="-6" r="7" fill="#b5651d" ${S2}/>`
    : `${shadow(0, 48, 34, 7)}
    <path d="M-6,46 v-24 q-12,-6 -18,-18 M6,46 v-24 q12,-6 18,-18 M0,30 v-20" fill="none" stroke="#8a5a2b" stroke-width="10" stroke-linecap="round"/>
    <rect x="-6" y="16" width="12" height="30" fill="#8a5a2b" ${S}/>
    <circle cx="-24" cy="4" r="23" fill="${o.c1}" ${S}/><circle cx="24" cy="4" r="23" fill="${o.c1}" ${S}/>
    <circle cx="0" cy="-22" r="29" fill="${o.c1}" ${S}/><circle cx="-14" cy="-8" r="22" fill="${o.c1}" ${S}/>
    <circle cx="15" cy="-10" r="21" fill="${o.c1}" ${S}/>
    ${hi("M-26,-38 a29,29 0 0 1 24,-13 l-4,24 z")}
    <circle cx="-12" cy="-28" r="4.5" fill="#d94f3d" ${S2}/><circle cx="14" cy="-14" r="4.5" fill="#f2b234" ${S2}/>
    <circle cx="-20" cy="6" r="4.5" fill="#f2b234" ${S2}/><circle cx="22" cy="10" r="4.5" fill="#d94f3d" ${S2}/>
    <circle cx="2" cy="-40" r="4.5" fill="#e77aa8" ${S2}/>`,
  pine: (o) => `${shadow(0, 54, 34, 7)}
    <rect x="-6" y="34" width="12" height="20" fill="#8a5a2b" ${S}/>
    <polygon points="0,-66 32,-18 -32,-18" fill="${o.c1}" ${S}/>
    <polygon points="0,-42 40,12 -40,12" fill="${o.c1}" ${S}/>
    <polygon points="0,-16 46,40 -46,40" fill="${o.c1}" ${S}/>
    ${hi("M0,-66 L-32,-18 L-12,-18 Z")}
    <path d="M-30,-20 q15,9 30,0 q15,9 30,0 M-38,10 q19,10 38,0 q19,10 38,0 M-44,38 q22,11 44,0 q22,11 44,0"
      fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity=".85"/>
    <circle cx="-15" cy="-6" r="5.5" fill="#d94f3d" ${S2}/><circle cx="17" cy="14" r="5.5" fill="#f2b234" ${S2}/>
    <circle cx="-22" cy="26" r="5.5" fill="#2f6fb4" ${S2}/><circle cx="9" cy="-32" r="5.5" fill="#e77aa8" ${S2}/>
    <circle cx="24" cy="-24" r="5" fill="#f2b234" ${S2}/>
    ${o.star ? `<path d="M0,-90 l5.5,13 l14,1 l-11,9 l3.5,14 l-12,-8 l-12,8 l3.5,-14 l-11,-9 l14,-1 z" fill="${o.star}" ${S}/>` : ""}`,
  lamp: (o) => `${shadow(0, 42, 15, 5)}
    <circle cx="0" cy="-44" r="24" fill="#ffe9a8" opacity=".45"/>
    <rect x="-3.5" y="-32" width="7" height="70" fill="${o.c1}" ${S}/>
    <path d="M-3,-8 h7 M-3,14 h7" ${S2}/>
    <circle cx="0" cy="-43" r="13" fill="#ffe9a8" ${S}/>${hi("M-9,-52 a13,13 0 0 1 9,-4 l-3,11 z")}
    <path d="M-15,-52 a15,11 0 0 1 30,0 z" fill="${o.c1}" ${S}/><circle cx="0" cy="-64" r="4" fill="${o.c1}" ${S2}/>
    <path d="M-13,42 a13,7 0 0 1 26,0 z" fill="${o.c1}" ${S}/>`,
  barrel: (o) => `${shadow(0, 24, 22, 5)}
    <path d="M-18,-24 q18,-8 36,0 l3,44 q-21,9 -42,0 z" fill="${o.c1}" ${S}/>
    ${hi("M-18,-24 q8,-4 15,-4 l-2,50 q-7,-1 -13,-3 z")}
    <ellipse cx="0" cy="-24" rx="18" ry="6.5" fill="#e8c188" ${S}/>
    <ellipse cx="0" cy="-24" rx="10" ry="3.5" fill="none" ${S2}/>
    <path d="M-20,-9 q20,8 40,0 M-20,9 q20,8 40,0" fill="none" stroke="${INK}" stroke-width="5"/>
    <path d="M-8,-26 q-3,24 0,48 M8,-26 q3,24 0,48" fill="none" ${S2} opacity=".6"/>`,
  crate: (o) => `${shadow(0, 24, 28, 5)}
    <polygon points="24,-22 34,-30 34,14 24,22" fill="${o.c1}" ${S}/>${sh("M24,-22 L34,-30 L34,14 L24,22 Z")}
    <polygon points="-24,-22 -14,-30 34,-30 24,-22" fill="${o.c1}" ${S}/>${hi("M-24,-22 L-14,-30 L34,-30 L24,-22 Z")}
    <rect x="-24" y="-22" width="48" height="44" rx="3" fill="${o.c1}" ${S}/>
    <path d="M-24,-8 h48 M-24,8 h48" ${S2} opacity=".55"/>
    <path d="M-24,-22 L24,22 M24,-22 L-24,22" ${S} fill="none"/>
    <circle cx="-18" cy="-16" r="2" fill="${INK}"/><circle cx="18" cy="-16" r="2" fill="${INK}"/>
    <circle cx="-18" cy="16" r="2" fill="${INK}"/><circle cx="18" cy="16" r="2" fill="${INK}"/>`,
  cat: (o) => `${shadow(0, 32, 30, 6)}
    <path d="M-24,10 q-22,-2 -20,-26" fill="none" stroke="${o.c1}" stroke-width="10" stroke-linecap="round"/>
    <path d="M-24,10 q-22,-2 -20,-26" fill="none" ${S2}/>
    <ellipse cx="0" cy="14" rx="28" ry="18" fill="${o.c1}" ${S}/>
    ${hi("M-24,4 a28,18 0 0 1 20,-8 l-2,14 z")}
    <path d="M-14,0 q3,8 0,16 M-2,-3 q3,9 0,18" fill="none" ${S2} opacity=".55"/>
    <ellipse cx="-14" cy="30" rx="9" ry="5" fill="${o.c1}" ${S2}/><ellipse cx="14" cy="30" rx="9" ry="5" fill="${o.c1}" ${S2}/>
    <circle cx="24" cy="-3" r="16" fill="${o.c1}" ${S}/>
    <polygon points="12,-15 15,-30 25,-17" fill="${o.c1}" ${S}/><polygon points="27,-16 36,-28 38,-12" fill="${o.c1}" ${S}/>
    <polygon points="16,-19 18,-26 22,-19" fill="#f4a48a"/><polygon points="30,-19 34,-25 35,-16" fill="#f4a48a"/>
    <ellipse cx="19" cy="-5" rx="3.2" ry="4.2" fill="#fff" ${S2}/><ellipse cx="31" cy="-5" rx="3.2" ry="4.2" fill="#fff" ${S2}/>
    <circle cx="19.5" cy="-4.4" r="1.9" fill="${INK}"/><circle cx="31.5" cy="-4.4" r="1.9" fill="${INK}"/>
    <polygon points="23,1 28,1 25.5,4.5" fill="#e77aa8" ${S2}/>
    <path d="M14,3 l-9,-2 M14,6 l-9,2 M37,3 l9,-2 M37,6 l9,2" ${S2} fill="none"/>
    <circle cx="25" cy="10" r="4" fill="#f2b234" ${S2}/>`,
  crab: (o) => `${shadow(0, 30, 38, 6)}
    <path d="M-28,18 l-16,12 M28,18 l16,12 M-32,6 l-18,4 M32,6 l18,4 M-30,-4 l-16,-4 M30,-4 l16,-4" ${S} fill="none"/>
    <ellipse cx="0" cy="9" rx="32" ry="21" fill="${o.c1}" ${S}/>
    ${hi("M-28,-2 a32,21 0 0 1 24,-11 l-3,16 z")}
    <path d="M-18,2 q18,9 36,0 M-20,14 q20,9 40,0" fill="none" ${S2} opacity=".5"/>
    <circle cx="-37" cy="-13" r="15" fill="${o.c1}" ${S}/><circle cx="37" cy="-13" r="15" fill="${o.c1}" ${S}/>
    <path d="M-44,-22 l12,9 M44,-22 l-12,9" ${S} fill="none"/>
    ${hi("M-48,-20 a15,15 0 0 1 12,-8 l-2,12 z")}
    <path d="M-9,-8 v-13 M9,-8 v-13" ${S} fill="none"/>
    <circle cx="-9" cy="-26" r="7" fill="#fff" ${S}/><circle cx="9" cy="-26" r="7" fill="#fff" ${S}/>
    <circle cx="-8.4" cy="-25.2" r="2.8" fill="${INK}"/><circle cx="9.6" cy="-25.2" r="2.8" fill="${INK}"/>
    <circle cx="-17" cy="12" r="4.5" fill="#f4a48a" opacity=".8"/><circle cx="17" cy="12" r="4.5" fill="#f4a48a" opacity=".8"/>
    <path d="M-8,13 q8,7 16,0" fill="none" ${S}/>`,
  sailboat: (o, theme) => (theme === "harvest" || theme === "market" || theme === "carnival")
    ? `${shadow(0, 34, 48, 7)}
      <circle cx="-28" cy="26" r="11" fill="#8a5a2b" ${S}/><circle cx="28" cy="26" r="11" fill="#8a5a2b" ${S}/>
      <circle cx="-28" cy="26" r="4" fill="#f2d38a" ${S2}/><circle cx="28" cy="26" r="4" fill="#f2d38a" ${S2}/>
      <path d="M-48,-2 h96 l-10,26 h-76 z" fill="#a9713d" ${S}/>
      <path d="M-48,-2 h96 l-4,11 h-88 z" fill="${o.c2}" ${S}/>
      <path d="M-40,-2 v-26 M40,-2 v-26" ${S} fill="none"/>
      <path d="M-52,-28 q52,-22 104,0 l-6,13 q-46,-18 -92,0 z" fill="${o.c1}" ${S}/>
      <path d="M-30,-37 q4,8 3,15 M0,-41 v17 M30,-37 q-4,8 -3,15" fill="none" stroke="${o.c2}" stroke-width="7"/>
      <circle cx="-18" cy="-12" r="9" fill="#e8912d" ${S2}/><circle cx="4" cy="-14" r="10" fill="#d94f3d" ${S2}/>
      <circle cx="24" cy="-11" r="8" fill="#3d9b62" ${S2}/>`
    : `${shadow(0, 34, 50, 6)}
    <path d="M-52,36 q16,-8 32,0 t32,0 t32,0" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity=".85"/>
    <path d="M0,-62 v66" ${S} fill="none"/><circle cx="0" cy="-64" r="4" fill="#d94f3d" ${S2}/>
    <polygon points="0,-62 26,-52 0,-44" fill="#d94f3d" ${S2}/>
    <polygon points="4,-58 4,-4 42,-4" fill="${o.c1}" ${S}/>
    <path d="M4,-40 q18,4 28,14 M4,-22 q14,3 24,10" fill="none" ${S2} opacity=".45"/>
    <polygon points="-4,-50 -4,-4 -36,-4" fill="#ffe9a8" ${S}/>
    <path d="M-50,4 h100 l-15,26 h-70 z" fill="#8a5a2b" ${S}/>
    <path d="M-50,4 h100 l-6,11 h-88 z" fill="${o.c2}" ${S}/>
    ${sh("M20,15 L44,15 L35,30 L16,30 Z")}
    <circle cx="-22" cy="20" r="5" fill="#fff" ${S2}/><circle cx="0" cy="20" r="5" fill="#fff" ${S2}/>
    <circle cx="22" cy="20" r="5" fill="#fff" ${S2}/>
    <rect x="-14" y="-12" width="28" height="16" rx="4" fill="#fff" ${S2}/>`,
  motorboat: (o, theme) => (theme === "harvest" || theme === "market" || theme === "carnival")
    ? `${shadow(0, 36, 50, 7)}
      <circle cx="-30" cy="27" r="12" fill="#37424e" ${S}/><circle cx="30" cy="27" r="12" fill="#37424e" ${S}/>
      <circle cx="-30" cy="27" r="5" fill="#f2d38a" ${S2}/><circle cx="30" cy="27" r="5" fill="#f2d38a" ${S2}/>
      <path d="M-52,0 h104 l-8,24 h-88 z" fill="${o.c1}" ${S}/>
      ${hi("M-52,0 h34 l-3,24 h-25 z")}
      <rect x="-34" y="-30" width="62" height="32" rx="7" fill="#fff" ${S}/>
      <rect x="-26" y="-22" width="14" height="15" rx="3" fill="#bfe0f2" ${S2}/>
      <rect x="-7" y="-22" width="14" height="15" rx="3" fill="#bfe0f2" ${S2}/>
      <rect x="12" y="-22" width="14" height="15" rx="3" fill="#bfe0f2" ${S2}/>
      <path d="M-40,-30 q37,-16 74,0 l-4,9 q-33,-13 -66,0 z" fill="#f2b234" ${S}/>
      <circle cx="42" cy="-16" r="8" fill="#e77aa8" ${S2}/>`
    : `${shadow(0, 36, 52, 6)}
    <path d="M-56,38 q17,-8 34,0 t34,0 t34,0" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity=".85"/>
    <path d="M-54,10 h108 l-17,26 h-74 z" fill="${o.c1}" ${S}/>
    ${hi("M-54,10 h36 l-8,26 h-21 z")}
    <path d="M-54,10 h108 l-5,9 h-98 z" fill="#ffffff" opacity=".35"/>
    <rect x="-32" y="-22" width="60" height="32" rx="7" fill="#fff" ${S}/>
    <rect x="-24" y="-15" width="14" height="15" rx="3" fill="#bfe0f2" ${S2}/>
    <rect x="-5" y="-15" width="14" height="15" rx="3" fill="#bfe0f2" ${S2}/>
    <rect x="14" y="-15" width="14" height="15" rx="3" fill="#bfe0f2" ${S2}/>
    <rect x="-37" y="-32" width="70" height="11" rx="5" fill="#f2b234" ${S}/>
    <rect x="34" y="-26" width="9" height="24" rx="3" fill="#37424e" ${S2}/>
    <circle cx="38" cy="-32" r="6" fill="#ffffff" opacity=".7"/>
    <circle cx="-34" cy="22" r="4.5" fill="#fff" ${S2}/><circle cx="30" cy="22" r="4.5" fill="#fff" ${S2}/>`,
  buoy: (o) => `${shadow(0, 26, 26, 5)}
    <circle cx="0" cy="0" r="25" fill="${o.c1}" ${S}/><circle cx="0" cy="0" r="12.5" fill="#fdf3d8" ${S}/>
    <path d="M-25,-7 a25,25 0 0 1 13,-19 l7,11 a14,14 0 0 0 -9,13 z" fill="#fff" ${S2}/>
    <path d="M25,7 a25,25 0 0 1 -13,19 l-7,-11 a14,14 0 0 0 9,-13 z" fill="#fff" ${S2}/>
    ${hi("M-20,-16 a25,25 0 0 1 14,-8 l-5,14 z")}`,
  bollard: (o) => `${shadow(0, 24, 16, 5)}
    <path d="M-12,22 v-40 a12,10 0 0 1 24,0 v40 z" fill="#37424e" ${S}/>
    <path d="M-12,-18 a12,10 0 0 1 24,0 v8 h-24 z" fill="${o.c1}" ${S}/>
    ${hi("M-10,-20 a12,10 0 0 1 8,-7 v47 h-8 z")}
    <circle cx="0" cy="-15" r="3.6" fill="#fff" ${S2}/>
    <ellipse cx="0" cy="23" rx="16" ry="5" fill="#37424e" ${S2}/>`,
  bunting: (o) => `<path d="M-60,-18 q60,28 120,0" fill="none" ${S}/>
    ${[-46, -23, 0, 23, 46].map((x, i) => {
      const y = -11 + Math.abs(x) / 5;
      return `<polygon points="${x - 10},${y} ${x + 10},${y} ${x},${y + 22}" fill="${i % 2 ? "#f2b234" : o.c1}" ${S2}/>`;
    }).join("")}`,
  pot: (o) => `${shadow(0, 24, 18, 5)}
    <path d="M-16,-2 h32 l-5,26 h-22 z" fill="${o.c1}" ${S}/>
    <rect x="-18" y="-9" width="36" height="9" rx="3.5" fill="${o.c1}" ${S}/>
    ${hi("M-16,-2 h11 l-2,26 h-7 z")}
    <circle cx="-11" cy="-16" r="9" fill="#3d9b62" ${S2}/><circle cx="11" cy="-16" r="9" fill="#3d9b62" ${S2}/>
    <circle cx="0" cy="-22" r="10" fill="#3d9b62" ${S2}/>
    <circle cx="-9" cy="-20" r="4.5" fill="#e77aa8" ${S2}/><circle cx="8" cy="-24" r="4.5" fill="#f2b234" ${S2}/>
    <circle cx="1" cy="-13" r="4.5" fill="#d94f3d" ${S2}/>`,
  rope: (o) => `${shadow(0, 16, 28, 5)}
    <ellipse cx="0" cy="8" rx="27" ry="13" fill="none" stroke="${o.c1}" stroke-width="9"/>
    <ellipse cx="0" cy="3" rx="18" ry="9" fill="none" stroke="${o.c1}" stroke-width="8"/>
    <ellipse cx="0" cy="5" rx="27" ry="13" fill="none" ${S2}/>
    <ellipse cx="0" cy="1" rx="10" ry="5" fill="none" ${S2}/>
    <path d="M24,10 q14,4 18,-6" fill="none" stroke="${o.c1}" stroke-width="7" stroke-linecap="round"/>`,
  flag: (o) => `<path d="M0,28 v-54" ${S} fill="none"/><circle cx="0" cy="-28" r="4" fill="#f2b234" ${S2}/>
    <path d="M0,-26 q16,-7 32,0 q-16,8 -32,9 z" fill="${o.c1}" ${S}/>`,
  snowman: (o) => `${shadow(0, 56, 32, 7)}
    <circle cx="0" cy="28" r="29" fill="#fff" ${S}/><circle cx="0" cy="-15" r="20" fill="#fff" ${S}/>
    ${hi("M-24,12 a29,29 0 0 1 18,-13 l-3,20 z")}
    <rect x="-14" y="-56" width="28" height="24" rx="3" fill="#37424e" ${S}/>
    <rect x="-14" y="-40" width="28" height="7" fill="#d94f3d" ${S2}/>
    <ellipse cx="0" cy="-32" rx="23" ry="5.5" fill="#37424e" ${S}/>
    <ellipse cx="-7" cy="-17" rx="3.4" ry="4.4" fill="#fff" ${S2}/><ellipse cx="7" cy="-17" rx="3.4" ry="4.4" fill="#fff" ${S2}/>
    <circle cx="-6.5" cy="-16.4" r="2" fill="${INK}"/><circle cx="7.5" cy="-16.4" r="2" fill="${INK}"/>
    <polygon points="0,-12 18,-8 0,-4" fill="#e8912d" ${S2}/>
    <circle cx="-13" cy="-7" r="4.2" fill="#f4a48a" opacity=".85"/><circle cx="13" cy="-7" r="4.2" fill="#f4a48a" opacity=".85"/>
    <path d="M-17,1 q17,10 34,0 l0,10 q-17,9 -34,0 z" fill="${o.c1}" ${S}/>
    <path d="M12,8 l6,20 h-11 l-4,-18 z" fill="${o.c1}" ${S2}/>
    <path d="M-26,22 l-22,-14 M-40,12 l-4,-10 M26,22 l22,-16 M42,11 l3,-11" ${S} fill="none"/>
    <circle cx="0" cy="26" r="3.2" fill="${INK}"/><circle cx="0" cy="39" r="3.2" fill="${INK}"/>`,
  penguin: (o) => `${shadow(0, 34, 20, 5)}
    <ellipse cx="-19" cy="8" rx="6" ry="15" fill="${o.c1}" ${S} transform="rotate(16 -19 8)"/>
    <ellipse cx="19" cy="8" rx="6" ry="15" fill="${o.c1}" ${S} transform="rotate(-16 19 8)"/>
    <ellipse cx="0" cy="4" rx="20" ry="29" fill="${o.c1}" ${S}/>
    ${hi("M-17,-14 a20,29 0 0 1 12,-11 l-3,24 z")}
    <ellipse cx="0" cy="11" rx="12.5" ry="20" fill="#fff" ${S2}/>
    <ellipse cx="-6.5" cy="-15" rx="3.6" ry="4.6" fill="#fff" ${S2}/><ellipse cx="6.5" cy="-15" rx="3.6" ry="4.6" fill="#fff" ${S2}/>
    <circle cx="-6" cy="-14.4" r="2.1" fill="${INK}"/><circle cx="7" cy="-14.4" r="2.1" fill="${INK}"/>
    <polygon points="-5,-8 5,-8 0,-1" fill="#e8912d" ${S2}/>
    <circle cx="-12" cy="-6" r="3.8" fill="#f4a48a" opacity=".85"/><circle cx="12" cy="-6" r="3.8" fill="#f4a48a" opacity=".85"/>
    <path d="M-13,-2 q13,8 26,0 l0,7 q-13,7 -26,0 z" fill="#d94f3d" ${S2}/>
    <ellipse cx="-10" cy="34" rx="9" ry="4.5" fill="#e8912d" ${S2}/><ellipse cx="10" cy="34" rx="9" ry="4.5" fill="#e8912d" ${S2}/>`,
  gift: (o) => `${shadow(0, 30, 32, 6)}
    <rect x="-27" y="-6" width="54" height="36" rx="4" fill="${o.c1}" ${S}/>
    ${hi("M-27,-6 h16 v36 h-16 z")}
    <rect x="-30" y="-20" width="60" height="15" rx="4" fill="#2e9e5b" ${S}/>
    <rect x="-5.5" y="-20" width="11" height="50" fill="#f2b234" ${S2}/>
    <ellipse cx="-11" cy="-27" rx="11" ry="7" fill="#f2b234" ${S2} transform="rotate(-24 -11 -27)"/>
    <ellipse cx="11" cy="-27" rx="11" ry="7" fill="#f2b234" ${S2} transform="rotate(24 11 -27)"/>
    <circle cx="0" cy="-24" r="5" fill="#d94f3d" ${S2}/>`,
  reindeer: (o) => `${shadow(0, 46, 38, 7)}
    <path d="M-22,24 v20 M20,24 v20" stroke="${o.c1}" stroke-width="10" stroke-linecap="round"/>
    <path d="M-22,24 v20 M20,24 v20" ${S2} fill="none"/>
    <ellipse cx="-22" cy="46" rx="8" ry="4.5" fill="#5d3a1e" ${S2}/><ellipse cx="20" cy="46" rx="8" ry="4.5" fill="#5d3a1e" ${S2}/>
    <ellipse cx="0" cy="8" rx="34" ry="21" fill="${o.c1}" ${S}/>
    ${hi("M-30,-4 a34,21 0 0 1 26,-13 l-3,18 z")}
    <ellipse cx="2" cy="14" rx="18" ry="11" fill="#f2d8b8" opacity=".8"/>
    <path d="M-32,0 q-14,-4 -12,-18" fill="none" stroke="${o.c1}" stroke-width="9" stroke-linecap="round"/>
    <circle cx="36" cy="-13" r="16" fill="${o.c1}" ${S}/>
    <ellipse cx="46" cy="-7" rx="10" ry="8" fill="#f2d8b8" ${S2}/>
    <path d="M29,-26 q-7,-20 -20,-25 M38,-28 q1,-20 14,-27 M13,-44 l-9,-3 M16,-38 l-10,2 M50,-48 l9,-5 M47,-41 l11,0"
      fill="none" stroke="#8a5a2b" stroke-width="5" stroke-linecap="round"/>
    <ellipse cx="24" cy="-24" rx="7" ry="4.5" fill="${o.c1}" ${S2} transform="rotate(-30 24 -24)"/>
    <ellipse cx="33" cy="-15" rx="3.4" ry="4.4" fill="#fff" ${S2}/>
    <circle cx="33.5" cy="-14.4" r="2" fill="${INK}"/>
    <circle cx="52" cy="-9" r="5.5" fill="#d94f3d" ${S2}/>
    <path d="M-6,-6 q10,7 20,2 l-2,9 q-10,4 -18,-2 z" fill="#d94f3d" ${S2}/>
    <circle cx="6" cy="6" r="4.5" fill="#f2b234" ${S2}/>`,
  sled: (o) => `${shadow(0, 34, 48, 6)}
    <path d="M-46,28 q52,11 92,-2 q15,-5 11,-18" fill="none" stroke="${INK}" stroke-width="6.5" stroke-linecap="round"/>
    <path d="M-34,16 v10 M28,14 v10" ${S} fill="none"/>
    <rect x="-42" y="2" width="80" height="15" rx="7" fill="${o.c1}" ${S}/>
    ${hi("M-42,2 h28 v15 h-28 z")}
    <circle cx="-15" cy="-11" r="14" fill="#f2b234" ${S}/><circle cx="15" cy="-11" r="14" fill="#2f6fb4" ${S}/>
    ${hi("M-26,-19 a14,14 0 0 1 10,-6 l-3,12 z")}
    <path d="M-29,-11 h28 M1,-11 h28" ${S2} opacity=".5"/>`,
  anchor: (o) => `${shadow(0, 30, 24, 5)}
    <g stroke="${o.c1}" stroke-width="8" fill="none" stroke-linecap="round">
      <circle cx="0" cy="-24" r="8"/><path d="M0,-16 v42 M-18,-4 h36"/>
      <path d="M-26,12 a30,24 0 0 0 52,0 M-26,12 l-5,-13 M-26,12 l14,-3 M26,12 l5,-13 M26,12 l-14,-3"/></g>
    <path d="M-4,-30 q10,-8 18,2" fill="none" stroke="#c98d4b" stroke-width="5" stroke-linecap="round"/>`,
  lantern: (o) => `${shadow(0, 30, 18, 5)}
    <circle cx="0" cy="2" r="27" fill="#ffe9a8" opacity=".5"/>
    <path d="M-13,26 v-38 a13,11 0 0 1 26,0 v38 z" fill="${o.c1}" ${S}/>
    ${hi("M-11,-16 a13,11 0 0 1 9,-7 v47 h-9 z")}
    <rect x="-8" y="-8" width="16" height="24" rx="6" fill="#fff3cf" ${S2}/>
    <path d="M0,-2 q6,7 0,13 q-6,-6 0,-13 z" fill="#e8912d" ${S2}/>
    <path d="M-16,-14 h32 M-16,26 h32" ${S} fill="none"/>
    <circle cx="0" cy="-30" r="5" fill="none" ${S}/>`,
  bauble: (o) => `<circle cx="0" cy="3" r="12" fill="${o.c1}" ${S}/>${hi("M-9,-5 a12,12 0 0 1 9,-5 l-3,11 z")}
    <rect x="-4.5" y="-15" width="9" height="8" rx="2" fill="#f2b234" ${S2}/>`,
};

export function drawObject(o, variant, theme) {
  let v = { ...o };
  let dx = 0, dy = 0, flip = 1, f = 1;
  if (variant === "twin" && o.mut) {
    const m = o.mut;
    if (m.kind === "GONE") return "";
    if (m.kind === "COLOUR" || m.kind === "SWAP") v = { ...o, ...m };
    if (m.kind === "MOVED") { dx = m.dx || 0; dy = m.dy || 0; }
    if (m.kind === "TURNED") flip = -1;
    if (m.kind === "SIZE") f = m.f || 1.3;
  }
  const s = (o.s || 1) * f;
  return `<g transform="translate(${o.x + dx} ${o.y + dy}) scale(${s * flip} ${s})">${DRAW[o.type](v, theme)}</g>`;
}

function dressing(theme) {
  const cloud = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#ffffff" opacity=".8">
    <ellipse cx="0" cy="0" rx="30" ry="13"/><ellipse cx="-18" cy="4" rx="20" ry="10"/><ellipse cx="18" cy="4" rx="22" ry="11"/></g>`;
  if (theme === "carnival") return `
    <g transform="translate(118 150)" opacity=".95">
      <circle cx="0" cy="0" r="74" fill="none" stroke="#7a4fa3" stroke-width="7"/>
      <circle cx="0" cy="0" r="52" fill="none" stroke="#c94f8e" stroke-width="4"/>
      ${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
        const x = Math.round(74 * Math.cos(a * Math.PI / 180)), y = Math.round(74 * Math.sin(a * Math.PI / 180));
        return `<path d="M0,0 L${x},${y}" stroke="#7a4fa3" stroke-width="3.5"/>
          <circle cx="${x}" cy="${y}" r="11" fill="${a % 90 ? "#f2b234" : "#e77aa8"}" ${S2}/>`;
      }).join("")}
      <path d="M0,0 L-34,104 M0,0 L34,104" ${S} fill="none"/>
      <circle cx="0" cy="0" r="12" fill="#f2b234" ${S}/></g>
    <g transform="translate(340 158)" opacity=".96">
      <polygon points="0,-104 104,-26 -104,-26" fill="#e77aa8" ${S}/>
      <path d="M0,-104 L-52,-26 M0,-104 L52,-26" stroke="#ffffff" stroke-width="17"/>
      <polygon points="0,-104 104,-26 -104,-26" fill="none" ${S}/>
      <path d="M0,-104 v-22" ${S} fill="none"/>
      <polygon points="0,-126 34,-118 0,-110" fill="#d94f3d" ${S2}/>
      <path d="M-88,-26 v58 M88,-26 v58" ${S} fill="none"/>
      <ellipse cx="0" cy="36" rx="92" ry="15" fill="#f3c6d8" ${S2}/></g>`;
  if (theme === "glass") return `
    <g transform="translate(306 196)" opacity=".92">
      <path d="M-150,96 a150,168 0 0 1 300,0 z" fill="#cdeef5" opacity=".5" ${S}/>
      <path d="M0,-72 v168 M-88,-34 q88,38 176,0 M-128,34 q128,44 256,0" fill="none" ${S2} opacity=".75"/>
      <circle cx="0" cy="-80" r="9" fill="#2e9e5b" ${S2}/></g>
    <g opacity=".9"><path d="M470,300 q6,-70 -14,-112" fill="none" stroke="#2e7d4f" stroke-width="9" stroke-linecap="round"/>
      <path d="M456,188 q-44,-26 -72,-8 M456,188 q-24,-40 -54,-44 M456,188 q4,-46 -22,-66 M456,188 q34,-34 64,-30 M456,188 q48,-16 70,6"
        fill="none" stroke="#2e7d4f" stroke-width="8" stroke-linecap="round"/></g>`;
  if (theme === "harvest") return `${cloud(96, 54, 0.8)}
    <g opacity=".95">${[196, 416].map((x) => `<g transform="translate(${x} 196)">
      <rect x="-5" y="18" width="10" height="34" fill="#8a5a2b" ${S2}/>
      <circle cx="-20" cy="6" r="21" fill="#3d9b62" ${S}/><circle cx="20" cy="6" r="21" fill="#3d9b62" ${S}/>
      <circle cx="0" cy="-16" r="25" fill="#3d9b62" ${S}/>
      <circle cx="-12" cy="-12" r="4.5" fill="#d94f3d" ${S2}/><circle cx="14" cy="2" r="4.5" fill="#d94f3d" ${S2}/>
      <circle cx="-2" cy="12" r="4.5" fill="#d94f3d" ${S2}/></g>`).join("")}</g>
    <g opacity=".92"><ellipse cx="88" cy="368" rx="36" ry="21" fill="#f2d38a" ${S2}/>
    <path d="M60,360 q28,11 56,0 M64,374 q24,9 48,0" fill="none" ${S2}/>
    <ellipse cx="524" cy="368" rx="32" ry="19" fill="#f2d38a" ${S2}/>
    <path d="M500,361 q24,9 48,0" fill="none" ${S2}/></g>`;
  if (theme === "market") return `
    <g opacity=".96">${[92, 306, 520].map((x, i) => `<g transform="translate(${x} 322)">
      <path d="M-62,0 L0,-34 L62,0 L52,16 L-52,16 Z" fill="${["#d94f3d", "#2f6fb4", "#3d9b62"][i]}" ${S}/>
      <path d="M-34,-16 L-24,16 M0,-34 L0,16 M34,-16 L24,16" stroke="#ffffff" stroke-width="9"/>
      <path d="M-62,0 L0,-34 L62,0 L52,16 L-52,16 Z" fill="none" ${S}/></g>`).join("")}</g>
    <path d="M60,96 q246,44 492,0" fill="none" ${S} opacity=".8"/>
    ${[110, 190, 270, 350, 430, 500].map((x, i) =>
      `<polygon points="${x - 11},${108 + Math.round(14 * Math.sin(i))} ${x + 11},${108 + Math.round(14 * Math.sin(i))} ${x},${132 + Math.round(14 * Math.sin(i))}" fill="${["#d94f3d", "#f2b234", "#2f6fb4"][i % 3]}" ${S2}/>`).join("")}`;
  if (theme === "winter") return `
    <g fill="#ffffff" opacity=".9">${[[70,110],[196,60],[420,96],[552,140],[262,40],[356,52],[120,180],[500,196]]
      .map(([x,y]) => `<circle cx="${x}" cy="${y}" r="4"/>`).join("")}</g>`;
  return ``; // harbour: empty sky, breathing top corners
}

function groundDetail(theme) {
  if (theme === "winter") {
    return `<g fill="#ffffff" opacity=".95">${[[150,232],[452,232],[120,282],[492,282]]
      .map(([x,y]) => `<ellipse cx="${x}" cy="${y}" rx="18" ry="6"/>`).join("")}</g>`;
  }
  const tuft = (x, y) => `<path d="M${x},${y} q-3,-11 -8,-14 M${x},${y} q0,-12 3,-16 M${x},${y} q4,-10 9,-13"
    fill="none" stroke="#3d9b62" stroke-width="3.4" stroke-linecap="round" opacity=".7"/>`;
  const flower = (x, y, c) => `<g><circle cx="${x}" cy="${y}" r="4" fill="${c}" ${S2}/><circle cx="${x}" cy="${y}" r="1.6" fill="#fff"/></g>`;
  const stone = (x, y, r) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.45}" fill="#d9c9a3" ${S2} opacity=".85"/>`;
  return `${stone(168, 278, 12)}${stone(446, 278, 11)}${stone(262, 320, 10)}
    ${tuft(104, 268)}${tuft(508, 268)}${tuft(214, 240)}
    ${flower(126, 300, "#e77aa8")}${flower(486, 300, "#f2b234")}${flower(340, 278, "#ffffff")}`;
}

export function sceneSVG(town, variant, opts = {}) {
  const { found = new Set(), diffIds = new Set(), hint = false, uid = variant, mini = false } = opts;
  const th = town.th;
  const winter = town.theme === "winter";
  const sorted = [...town.objects].sort((a, b) => a.y - b.y);
  const rings = town.objects
    .filter((o) => found.has(o.id))
    .map((o) => { const r = Math.round(30 * (o.s || 1)) + 9; return `<circle cx="${o.x}" cy="${o.y}" r="${r}" fill="none" stroke="#c98d2b" stroke-width="5"/>
      <circle cx="${o.x}" cy="${o.y}" r="${r + 5}" fill="none" stroke="#e8c188" stroke-width="2.6" opacity=".8"/>
      <circle cx="${o.x + r * 0.72}" cy="${o.y - r * 0.72}" r="6.5" fill="#d94f3d" stroke="#fff" stroke-width="3"/>`; })
    .join("");
  // v5: the hint zooms to ONE small region — in winter the Christmas-tree
  // top (star + baubles, a large thing with a small change). It narrows
  // the search to that patch; it never points at the thing itself.
  const hintRing = hint
    ? (winter
      ? `<ellipse cx="306" cy="118" rx="64" ry="66" fill="rgba(47,111,180,0.08)" stroke="#2f6fb4" stroke-width="6.5" stroke-dasharray="17 11" stroke-linecap="round"/>`
      : `<ellipse cx="306" cy="176" rx="88" ry="70" fill="rgba(47,111,180,0.08)" stroke="#2f6fb4" stroke-width="6.5" stroke-dasharray="17 11" stroke-linecap="round"/>`)
    : "";
  // Front triangle of the diamond: water for the harbour, a paved plaza
  // for market/carnival, field rows for harvest, a pond for glass,
  // snow for winter (its pond is the ellipse in the middle instead).
  const tri = "76,330 536,330 306,446";
  const frontByTheme = {
    harbour: `<polygon points="${tri}" fill="url(#front-${uid})" ${S}/>
       <path d="M76,330 h460" stroke="#e8cfa0" stroke-width="12"/><path d="M76,330 h460" ${S} fill="none"/>
       ${[130, 196, 262, 330, 396, 458].map((x) =>
         `<path d="M${x},346 q13,-8 26,0" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity=".9"/>`).join("")}
       <path d="M212,428 q24,-9 48,0 t48,0" fill="none" stroke="#ffffff" stroke-width="4.5" stroke-linecap="round" opacity=".75"/>`,
    market: `<polygon points="${tri}" fill="url(#front-${uid})" ${S}/>
       <path d="M76,330 h460" stroke="#e8cfa0" stroke-width="12"/><path d="M76,330 h460" ${S} fill="none"/>
       ${[0, 1, 2, 3].map((i) => `<path d="M${128 + i * 52},${356 + i * 22} h${356 - i * 104}" stroke="#5d3a1e" stroke-width="3.2" opacity=".18" fill="none"/>`).join("")}
       <path d="M306,330 L306,446 M196,330 L262,446 M416,330 L350,446" stroke="#5d3a1e" stroke-width="3.2" opacity=".18" fill="none"/>`,
    harvest: `<polygon points="${tri}" fill="url(#front-${uid})" ${S}/>
       <path d="M76,330 h460" stroke="#e8cfa0" stroke-width="12"/><path d="M76,330 h460" ${S} fill="none"/>
       ${[120, 190, 262, 350, 422, 492].map((x) =>
         `<path d="M${x},330 L306,446" stroke="#5d8a3d" stroke-width="7" opacity=".55" fill="none"/>`).join("")}`,
    carnival: `<polygon points="${tri}" fill="url(#front-${uid})" ${S}/>
       <path d="M76,330 h460" stroke="#ffffff" stroke-width="10"/><path d="M76,330 h460" ${S} fill="none"/>
       ${[120, 196, 272, 340, 416, 492].map((x, i) =>
         `<path d="M${x},330 L306,446" stroke="${i % 2 ? "#ffffff" : "#e77aa8"}" stroke-width="9" opacity=".6" fill="none"/>`).join("")}`,
    glass: `<polygon points="${tri}" fill="url(#front-${uid})" ${S}/>
       <path d="M76,330 h460" stroke="#e8cfa0" stroke-width="12"/><path d="M76,330 h460" ${S} fill="none"/>
       <ellipse cx="196" cy="392" rx="26" ry="10" fill="#7fc98a" ${S2}/>
       <ellipse cx="420" cy="392" rx="26" ry="10" fill="#7fc98a" ${S2}/>
       <circle cx="196" cy="386" r="7" fill="#e77aa8" ${S2}/><circle cx="420" cy="386" r="7" fill="#ffffff" ${S2}/>
       <path d="M262,428 q22,-8 44,0 t44,0" fill="none" stroke="#ffffff" stroke-width="4.5" stroke-linecap="round" opacity=".8"/>`,
    winter: `<polygon points="${tri}" fill="url(#front-${uid})" ${S}/>
       <path d="M76,330 h460" stroke="#ffffff" stroke-width="10"/><path d="M76,330 h460" ${S} fill="none"/>`,
  };
  const front = frontByTheme[town.theme] || frontByTheme.harbour;
  const pond = winter
    ? `<ellipse cx="306" cy="322" rx="196" ry="64" fill="#bfe0f2" ${S}/>
       <ellipse cx="306" cy="316" rx="176" ry="52" fill="#d6edfa"/>
       <path d="M196,308 q44,-13 88,0 M330,340 q44,-13 88,0 M246,352 q36,-10 72,0"
         fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity=".9"/>
       <path d="M228,330 l26,-8 M368,306 l24,7" stroke="#9fcbe8" stroke-width="3.5" stroke-linecap="round"/>`
    : "";
  const props = mini ? "" : `
    <g transform="translate(40 404)"><path d="M-16,-11 h32 l-4,25 h-24 z" fill="#d94f3d" ${S}/>
      <ellipse cx="0" cy="-11" rx="16" ry="6" fill="#a93226" ${S}/><ellipse cx="0" cy="-11" rx="9" ry="3.4" fill="#d94f3d"/></g>
    <g transform="translate(104 434) rotate(-9) scale(0.85)"><rect x="-42" y="-5" width="72" height="10" rx="5" fill="#1f8a8a" ${S}/>
      <polygon points="30,-5 48,0 30,5" fill="#f2d38a" ${S}/><rect x="-50" y="-5" width="9" height="10" rx="3" fill="#e77aa8" ${S2}/></g>
    <g transform="translate(524 420) rotate(34) scale(0.68)"><rect x="-6" y="-40" width="12" height="62" rx="4" fill="#f2b234" ${S}/>
      <polygon points="-6,22 6,22 0,42" fill="#f2d38a" ${S}/><rect x="-6" y="-49" width="12" height="10" rx="3" fill="#e77aa8" ${S2}/></g>
    <g transform="translate(574 404)"><path d="M-15,-10 h30 l-4,23 h-22 z" fill="#2f6fb4" ${S}/>
      <ellipse cx="0" cy="-10" rx="15" ry="5.5" fill="#1d4e79" ${S}/><ellipse cx="0" cy="-10" rx="8" ry="3" fill="#2f6fb4"/></g>`;
  return `<svg viewBox="0 0 612 452" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${variant} town">
    <defs>
      <pattern id="grid-${uid}" width="26" height="26" patternUnits="userSpaceOnUse">
        <path d="M26,0 H0 V26" fill="none" stroke="#cfe2ef" stroke-width="1.4"/></pattern>
      <linearGradient id="sky-${uid}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="${th.sky}"/></linearGradient>
      <linearGradient id="ground-${uid}" x1="0" y1="0" x2="0.7" y2="1">
        <stop offset="0" stop-color="#ffffff" stop-opacity=".55"/>
        <stop offset="0.45" stop-color="${th.ground}"/>
        <stop offset="1" stop-color="${th.ground}"/></linearGradient>
      <linearGradient id="front-${uid}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#ffffff" stop-opacity=".32"/>
        <stop offset="0.4" stop-color="${th.front}"/>
        <stop offset="1" stop-color="${th.front}"/></linearGradient>
    </defs>
    <rect width="612" height="452" fill="url(#sky-${uid})"/>
    <rect width="612" height="452" fill="url(#grid-${uid})"/>
    <ellipse cx="306" cy="448" rx="240" ry="11" fill="#5d3a1e" opacity=".14"/>
    <polygon points="28,306 306,446 584,306 584,320 306,452 28,320"
      fill="#c8a271" ${S}/>
    <polygon points="306,64 584,306 306,446 28,306" fill="url(#ground-${uid})" ${S}/>
    ${dressing(town.theme)}
    ${front}
    ${pond}
    ${groundDetail(town.theme)}
    ${sorted.map((o) => drawObject(o, diffIds.has(o.id) ? variant : "master", town.theme)).join("")}
    ${hintRing}${rings}${props}
  </svg>`;
}
