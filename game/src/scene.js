// Procedural toy-town scenes. One object list per town; the TWIN is the same
// list with N mutations applied. Every difference is a real object whose
// twin rendering differs, so a click can be checked against its centre.
export const INK = "#6b4226";
const S = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;

export const THEMES = {
  market:   { ground: "#f6dfae", front: "#bfe3c8", roofs: ["#3f7fbf", "#d94f3d", "#3d9b62"], sky: "#eef6fb" },
  harbour:  { ground: "#f7e3b4", front: "#a8dcEA".toLowerCase(), roofs: ["#2f6fb4", "#d94f3d", "#2e9e5b"], sky: "#eef6fb" },
  harvest:  { ground: "#cfe8a8", front: "#a5d68a", roofs: ["#b5651d", "#d94f3d", "#7a4fa3"], sky: "#f2f8e8" },
  winter:   { ground: "#eef4fb", front: "#cfe6f5", roofs: ["#2f6fb4", "#d94f3d", "#2e9e5b"], sky: "#eef6fb" },
  carnival: { ground: "#f9dfe8", front: "#f3c6d8", roofs: ["#c94f8e", "#7a4fa3", "#e8912d"], sky: "#fdf0f5" },
  glass:    { ground: "#d8efc9", front: "#a8dcEA".toLowerCase(), roofs: ["#2e9e5b", "#2f6fb4", "#e8912d"], sky: "#eefaf0" },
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
  return [
    { id: "house-blue", type: "house", x: 148, y: 168, s: 1.05, c1: r1, c2: "#fdf3d8",
      mut: { kind: "COLOUR", c2: "#ffe3c2" }, say: "The blue-roof house turned its walls peach.", hide: 0 },
    { id: "house-red", type: "house", x: 252, y: 150, s: 1.1, c1: r2, c2: "#fdf3d8",
      mut: { kind: "COLOUR", c1: "#e8912d" }, say: "The middle roof went from red to orange.", hide: 0 },
    { id: "house-green", type: "house", x: 356, y: 146, s: 1.08, c1: r3, c2: "#fdf3d8",
      mut: { kind: "COLOUR", c1: "#d94f3d" }, say: "The green roof is red in the twin.", hide: 0 },
    { id: "lighthouse", type: "lighthouse", x: 508, y: 178, s: 1.15, c1: "#2e9e5b",
      mut: { kind: "COLOUR", c1: "#d94f3d" }, say: "The lighthouse cap swapped green for red.", hide: 0 },
    { id: "sign", type: "sign", x: 428, y: 208, s: 1.15, icon: "fish",
      mut: { kind: "SWAP", icon: "anchor" }, say: "The harbour sign swapped its fish for an anchor.", hide: 0 },
    { id: "tree", type: "tree", x: 76, y: 258, s: 1.1, c1: "#3d9b62",
      mut: { kind: "COLOUR", c1: "#e8912d" }, say: "The quay tree turned autumn orange.", hide: 1 },
    { id: "lamp", type: "lamp", x: 208, y: 222, s: 1, c1: "#2f6fb4",
      mut: { kind: "COLOUR", c1: "#d94f3d" }, say: "The lamp post changed its paint.", hide: 2 },
    { id: "barrel-a", type: "barrel", x: 262, y: 228, s: 0.95, c1: "#b5651d",
      mut: { kind: "MOVED", dx: 16, dy: 4 }, say: "A barrel rolled a step sideways.", hide: 3 },
    { id: "crate", type: "crate", x: 332, y: 220, s: 1, c1: "#c98d4b",
      mut: { kind: "TURNED" }, say: "The crate turned its cross the other way.", hide: 2 },
    { id: "cat", type: "cat", x: 522, y: 278, s: 1, c1: "#e8912d",
      mut: { kind: "COLOUR", c1: "#5b7fa6" }, say: "The harbour cat is blue-grey in the twin.", hide: 1 },
    { id: "crab", type: "crab", x: 508, y: 348, s: 1, c1: "#e14b3a",
      mut: { kind: "SIZE", f: 1.45 }, say: "The crab grew. Nobody told the crab.", hide: 1 },
    { id: "sailboat", type: "sailboat", x: 202, y: 382, s: 1.05, c1: "#fdf6e0", c2: "#2f6fb4",
      mut: { kind: "COLOUR", c2: "#d94f3d" }, say: "The sailboat repainted its hull stripe.", hide: 3 },
    { id: "motorboat", type: "motorboat", x: 368, y: 390, s: 1.05, c1: "#d94f3d",
      mut: { kind: "COLOUR", c1: "#2e9e5b" }, say: "The motor boat went green.", hide: 3 },
    { id: "buoy", type: "buoy", x: 146, y: 356, s: 1, c1: "#f2b234",
      mut: { kind: "COLOUR", c1: "#e14b3a" }, say: "The life ring changed colour.", hide: 2 },
    { id: "barrel-b", type: "barrel", x: 76, y: 334, s: 1.05, c1: "#c23b2e",
      mut: { kind: "COLOUR", c1: "#2f6fb4" }, say: "The red barrel is blue in the twin.", hide: 1 },
    { id: "bollard-a", type: "bollard", x: 352, y: 348, s: 1, c1: "#37424e",
      mut: { kind: "COLOUR", c1: "#c23b2e" }, say: "A bollard top turned red.", hide: 2 },
    { id: "bollard-b", type: "bollard", x: 456, y: 332, s: 1, c1: "#37424e",
      mut: { kind: "GONE" }, say: "One bollard is simply not there.", hide: 4 },
    { id: "p-pink", type: "person", x: 118, y: 306, s: 1, c1: "#e77aa8", hat: "cap", c2: "#7a4fa3",
      mut: { kind: "COLOUR", c1: "#f2b234" }, say: "Her coat changed colour.", hide: 1 },
    { id: "p-green", type: "person", x: 176, y: 298, s: 1, c1: "#3d9b62", hat: "straw", c2: "#f2d38a",
      mut: { kind: "COLOUR", c2: "#e77aa8" }, say: "His straw hat turned pink.", hide: 1 },
    { id: "p-orange", type: "person", x: 288, y: 258, s: 1, c1: "#e8912d", hat: "knit", c2: "#f2b234",
      mut: { kind: "COLOUR", c1: "#2f6fb4" }, say: "The orange coat is blue in the twin.", hide: 1 },
    { id: "p-chef", type: "person", x: 362, y: 254, s: 1, c1: "#f2b234", hat: "chef", c2: "#ffffff",
      mut: { kind: "COLOUR", c1: "#7a4fa3" }, say: "The chef swapped aprons.", hide: 0 },
    { id: "p-purple", type: "person", x: 428, y: 290, s: 1, c1: "#7a4fa3", hat: "top", c2: "#37424e",
      mut: { kind: "COLOUR", c2: "#c23b2e" }, say: "The top hat turned red.", hide: 1 },
    { id: "p-straw", type: "person", x: 478, y: 296, s: 1, c1: "#e8912d", hat: "straw", c2: "#f2d38a",
      mut: { kind: "GONE" }, say: "One harbour hand went home early.", hide: 4 },
    { id: "p-teal", type: "person", x: 302, y: 320, s: 1.02, c1: "#e8912d", hat: "cap", c2: "#1f8a8a",
      mut: { kind: "COLOUR", c2: "#d94f3d" }, say: "His cap changed teams.", hide: 1 },
    { id: "p-redhat", type: "person", x: 414, y: 344, s: 1.02, c1: "#2f6fb4", hat: "knit", c2: "#d94f3d",
      mut: { kind: "TURNED" }, say: "She turned to face the other way.", hide: 3 },
    { id: "bunting", type: "bunting", x: 200, y: 196, s: 1, c1: "#d94f3d",
      mut: { kind: "COLOUR", c1: "#2f6fb4" }, say: "The bunting flags changed colour.", hide: 2 },
    { id: "gull-a", type: "gull", x: 120, y: 92, s: 1, c1: "#ffffff",
      mut: { kind: "MOVED", dx: 26, dy: -8 }, say: "A gull drifted along the sky.", hide: 6 },
    { id: "gull-b", type: "gull", x: 452, y: 84, s: 0.85, c1: "#ffffff",
      mut: { kind: "GONE" }, say: "One gull flew off.", hide: 6 },
    { id: "pot-a", type: "pot", x: 104, y: 226, s: 0.9, c1: "#c23b2e",
      mut: { kind: "COLOUR", c1: "#2e9e5b" }, say: "A flower pot changed colour.", hide: 5 },
    { id: "pot-b", type: "pot", x: 402, y: 196, s: 0.9, c1: "#2f6fb4",
      mut: { kind: "SIZE", f: 1.4 }, say: "A flower pot grew in the night.", hide: 5 },
    { id: "fishcrate", type: "crate", x: 470, y: 238, s: 0.85, c1: "#8a5a2b",
      mut: { kind: "MOVED", dx: -18, dy: 2 }, say: "The fish crate slid sideways.", hide: 3 },
    { id: "rope", type: "rope", x: 262, y: 352, s: 1, c1: "#c98d4b",
      mut: { kind: "COLOUR", c1: "#7a4fa3" }, say: "The coiled rope is purple now.", hide: 5 },
    { id: "flag", type: "flag", x: 306, y: 96, s: 1, c1: "#d94f3d",
      mut: { kind: "COLOUR", c1: "#2e9e5b" }, say: "The rooftop flag changed colour.", hide: 0 },
    { id: "windowbox", type: "pot", x: 252, y: 196, s: 0.8, c1: "#e77aa8",
      mut: { kind: "GONE" }, say: "The window flowers vanished.", hide: 4 },
    { id: "anchor-prop", type: "anchorprop", x: 96, y: 392, s: 0.9, c1: "#37424e",
      mut: { kind: "TURNED" }, say: "The spare anchor flipped over.", hide: 5 },
    { id: "seagull-post", type: "bollard", x: 548, y: 318, s: 0.9, c1: "#37424e",
      mut: { kind: "COLOUR", c1: "#f2b234" }, say: "The far bollard turned yellow.", hide: 2 },
  ];
}

function winterObjects(th) {
  const [r1, r2, r3] = th.roofs;
  return [
    { id: "w-house-blue", type: "house", x: 150, y: 176, s: 1.05, c1: r1, c2: "#fdf3d8", snow: true,
      mut: { kind: "COLOUR", c2: "#ffe3c2" }, say: "The blue-roof house turned its walls peach.", hide: 0 },
    { id: "w-pine", type: "pine", x: 308, y: 168, s: 1.25, c1: "#2e7d4f", star: "#f2b234",
      mut: { kind: "COLOUR", star: "#d94f3d" }, say: "The tree-top star turned red.", hide: 0 },
    { id: "w-house-red", type: "house", x: 462, y: 176, s: 1.05, c1: r2, c2: "#fdf3d8", snow: true,
      mut: { kind: "COLOUR", c1: r3 }, say: "The red roof is green in the twin.", hide: 0 },
    { id: "w-snowman", type: "snowman", x: 540, y: 272, s: 1.1, c1: "#d94f3d",
      mut: { kind: "MOVED", dx: 22, dy: 6 }, say: "The snowman shuffled sideways.", hide: 6 },
    { id: "w-penguin-a", type: "penguin", x: 96, y: 292, s: 1, c1: "#37424e",
      mut: { kind: "TURNED" }, say: "A penguin turned around.", hide: 3 },
    { id: "w-penguin-b", type: "penguin", x: 140, y: 308, s: 0.9, c1: "#37424e",
      mut: { kind: "GONE" }, say: "One penguin waddled off.", hide: 4 },
    { id: "w-smallpine", type: "pine", x: 66, y: 322, s: 0.8, c1: "#2e7d4f", star: null,
      mut: { kind: "SIZE", f: 1.3 }, say: "The little pine grew.", hide: 1 },
    { id: "w-gift", type: "gift", x: 392, y: 262, s: 1, c1: "#d94f3d",
      mut: { kind: "COLOUR", c1: "#2e9e5b" }, say: "The gift wrap changed colour.", hide: 2 },
    { id: "w-reindeer", type: "reindeer", x: 272, y: 356, s: 1.05, c1: "#b5651d",
      mut: { kind: "TURNED" }, say: "The reindeer turned its head.", hide: 6 },
    { id: "w-sled", type: "sled", x: 372, y: 378, s: 1.05, c1: "#d94f3d",
      mut: { kind: "COLOUR", c1: "#2f6fb4" }, say: "The sled repainted itself blue.", hide: 3 },
    { id: "w-p1", type: "person", x: 216, y: 262, s: 1, c1: "#e77aa8", hat: "knit", c2: "#1f8a8a",
      mut: { kind: "COLOUR", c2: "#d94f3d" }, say: "Her bobble hat changed colour.", hide: 1 },
    { id: "w-p2", type: "person", x: 308, y: 256, s: 1, c1: "#e8912d", hat: "knit", c2: "#2e9e5b",
      mut: { kind: "COLOUR", c1: "#2f6fb4" }, say: "The orange coat is blue in the twin.", hide: 1 },
    { id: "w-p3", type: "person", x: 452, y: 300, s: 1, c1: "#7a4fa3", hat: "top", c2: "#37424e",
      mut: { kind: "COLOUR", c1: "#f2b234" }, say: "His coat turned yellow.", hide: 1 },
    { id: "w-p4", type: "person", x: 196, y: 330, s: 1, c1: "#1f8a8a", hat: "knit", c2: "#37424e",
      mut: { kind: "GONE" }, say: "One skater went in for cocoa.", hide: 4 },
    { id: "w-p5", type: "person", x: 410, y: 336, s: 1, c1: "#d94f3d", hat: "knit", c2: "#e8912d",
      mut: { kind: "COLOUR", c1: "#2f6fb4" }, say: "The red coat is blue in the twin.", hide: 1 },
    { id: "w-dog", type: "cat", x: 486, y: 360, s: 1, c1: "#c98d4b",
      mut: { kind: "MOVED", dx: 18, dy: 0 }, say: "The dog trotted a step over.", hide: 6 },
    { id: "w-lamp", type: "lamp", x: 512, y: 226, s: 0.95, c1: "#37424e",
      mut: { kind: "COLOUR", c1: "#d94f3d" }, say: "The lamp post changed its paint.", hide: 2 },
    { id: "w-bollard", type: "bollard", x: 118, y: 372, s: 0.95, c1: "#37424e",
      mut: { kind: "COLOUR", c1: "#2f6fb4" }, say: "A bollard top turned blue.", hide: 2 },
    { id: "w-bauble-a", type: "bauble", x: 286, y: 150, s: 1, c1: "#d94f3d",
      mut: { kind: "COLOUR", c1: "#f2b234" }, say: "A bauble changed colour.", hide: 2 },
    { id: "w-bauble-b", type: "bauble", x: 330, y: 186, s: 1, c1: "#2f6fb4",
      mut: { kind: "GONE" }, say: "A bauble fell off the tree.", hide: 4 },
    { id: "w-scarf", type: "person", x: 150, y: 262, s: 0.95, c1: "#d94f3d", hat: "knit", c2: "#2f6fb4",
      mut: { kind: "COLOUR", c1: "#2e9e5b" }, say: "His coat turned green.", hide: 1 },
    { id: "w-crate", type: "crate", x: 356, y: 240, s: 0.85, c1: "#c98d4b",
      mut: { kind: "TURNED" }, say: "The crate turned its cross.", hide: 2 },
    { id: "w-pot", type: "pot", x: 210, y: 216, s: 0.85, c1: "#c23b2e",
      mut: { kind: "SIZE", f: 1.4 }, say: "A flower pot grew in the snow.", hide: 5 },
    { id: "w-flag", type: "flag", x: 462, y: 104, s: 0.9, c1: "#d94f3d",
      mut: { kind: "COLOUR", c1: "#f2b234" }, say: "The rooftop flag changed colour.", hide: 0 },
    { id: "w-gull", type: "gull", x: 110, y: 96, s: 0.9, c1: "#ffffff",
      mut: { kind: "MOVED", dx: 24, dy: -6 }, say: "A gull drifted along the sky.", hide: 6 },
    { id: "w-rope", type: "rope", x: 180, y: 386, s: 0.95, c1: "#c98d4b",
      mut: { kind: "COLOUR", c1: "#d94f3d" }, say: "The coiled rope turned red.", hide: 5 },
    { id: "w-barrel", type: "barrel", x: 428, y: 232, s: 0.85, c1: "#b5651d",
      mut: { kind: "MOVED", dx: -16, dy: 2 }, say: "A barrel rolled a step sideways.", hide: 3 },
    { id: "w-buoy", type: "buoy", x: 96, y: 398, s: 0.9, c1: "#f2b234",
      mut: { kind: "COLOUR", c1: "#e14b3a" }, say: "The life ring changed colour.", hide: 2 },
    { id: "w-p6", type: "person", x: 520, y: 318, s: 0.95, c1: "#f2b234", hat: "top", c2: "#37424e",
      mut: { kind: "GONE" }, say: "One fair-goer slipped away.", hide: 4 },
    { id: "w-anchor", type: "anchorprop", x: 560, y: 392, s: 0.85, c1: "#37424e",
      mut: { kind: "TURNED" }, say: "The spare anchor flipped over.", hide: 5 },
  ];
}

export function buildTown(theme, seed = 1) {
  const th = THEMES[theme] || THEMES.harbour;
  const objects = theme === "winter" ? winterObjects(th) : harbourObjects(th);
  // Deterministic order in which differences are "dealt" to a town, so a
  // town hiding 19 and its neighbour hiding 20 share the first 19.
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
function person(o) {
  const hat = {
    cap: `<path d="M-15,-26 a15,12 0 0 1 30,0 z" fill="${o.c2}" ${S}/><rect x="8" y="-28" width="16" height="6" rx="3" fill="${o.c2}" ${S}/>`,
    straw: `<ellipse cx="0" cy="-27" rx="21" ry="6" fill="${o.c2}" ${S}/><path d="M-11,-27 a11,10 0 0 1 22,0 z" fill="${o.c2}" ${S}/>`,
    knit: `<path d="M-15,-24 a15,13 0 0 1 30,0 z" fill="${o.c2}" ${S}/><circle cx="0" cy="-38" r="6" fill="${o.c2}" ${S}/>`,
    chef: `<circle cx="-9" cy="-34" r="9" fill="#fff" ${S}/><circle cx="9" cy="-34" r="9" fill="#fff" ${S}/><circle cx="0" cy="-40" r="10" fill="#fff" ${S}/><rect x="-14" y="-30" width="28" height="8" rx="3" fill="#fff" ${S}/>`,
    top: `<rect x="-12" y="-46" width="24" height="22" rx="3" fill="${o.c2}" ${S}/><ellipse cx="0" cy="-24" rx="20" ry="5" fill="${o.c2}" ${S}/>`,
  }[o.hat || "cap"];
  return `<ellipse cx="0" cy="34" rx="17" ry="5" fill="#00000018"/>
    <rect x="-17" y="2" width="34" height="32" rx="12" fill="${o.c1}" ${S}/>
    <circle cx="0" cy="14" r="3" fill="#fff" ${S}/><circle cx="0" cy="24" r="3" fill="#fff" ${S}/>
    <circle cx="0" cy="-12" r="16" fill="#ffd9b3" ${S}/>
    <circle cx="-6" cy="-13" r="2.2" fill="${INK}"/><circle cx="6" cy="-13" r="2.2" fill="${INK}"/>
    <path d="M-5,-5 q5,5 10,0" fill="none" ${S}/>
    <circle cx="-11" cy="-6" r="3.4" fill="#f4a48a" opacity=".8"/><circle cx="11" cy="-6" r="3.4" fill="#f4a48a" opacity=".8"/>
    ${hat}`;
}
function house(o) {
  const snow = o.snow ? `<path d="M-54,-30 L0,-74 L54,-30 L42,-24 L0,-58 L-42,-24 Z" fill="#ffffff" opacity=".85"/>` : "";
  return `<ellipse cx="0" cy="46" rx="52" ry="8" fill="#00000014"/>
    <polygon points="34,-34 58,-48 58,34 34,46" fill="#f3dfba" ${S}/>
    <rect x="-42" y="-34" width="76" height="80" rx="4" fill="${o.c2}" ${S}/>
    <polygon points="-54,-30 0,-74 54,-30" fill="${o.c1}" ${S}/>
    <polygon points="-54,-30 54,-30 44,-20 -44,-20" fill="${o.c1}" ${S}/>
    <polygon points="34,-52 58,-64 58,-48 34,-34" fill="${o.c1}" ${S}/>
    ${snow}
    <rect x="22" y="-66" width="13" height="24" fill="#c98d4b" ${S}/>
    <circle cx="-14" cy="-8" r="11" fill="#bfe0f2" ${S}/>
    <path d="M-25,-8 h22 M-14,-19 v22" ${S} fill="none"/>
    <rect x="8" y="2" width="20" height="16" rx="3" fill="#bfe0f2" ${S}/>
    <path d="M-24,46 v-24 a12,12 0 0 1 24,0 v24 z" fill="#a9713d" ${S}/>
    <circle cx="-6" cy="34" r="2.6" fill="#f2b234" ${S}/>
    <rect x="-42" y="14" width="76" height="9" fill="#ffffff88"/>
    <path d="M-42,14 l9,9 l10,-9 l9,9 l10,-9 l9,9 l10,-9 l9,9 l8,-9" fill="none" stroke="#d94f3d" stroke-width="4"/>`;
}
function lighthouse(o) {
  return `<ellipse cx="0" cy="78" rx="36" ry="7" fill="#00000014"/>
    <path d="M-24,78 L-16,-38 L16,-38 L24,78 Z" fill="#fff" ${S}/>
    <path d="M-21,44 L21,44 L23,68 L-23,68 Z" fill="#d94f3d" ${S}/>
    <path d="M-18,2 L18,2 L20,26 L-20,26 Z" fill="#d94f3d" ${S}/>
    <path d="M-16,-38 L16,-38 L17,-18 L-17,-18 Z" fill="#d94f3d" ${S}/>
    <rect x="-20" y="-52" width="40" height="15" rx="4" fill="#37424e" ${S}/>
    <rect x="-13" y="-72" width="26" height="21" rx="4" fill="#ffe9a8" ${S}/>
    <path d="M-18,-72 a18,16 0 0 1 36,0 z" fill="${o.c1}" ${S}/>
    <circle cx="0" cy="-90" r="6" fill="${o.c1}" ${S}/>
    <rect x="-7" y="52" width="14" height="20" rx="6" fill="#fdf3d8" ${S}/>
    <rect x="-6" y="10" width="12" height="15" rx="5" fill="#fdf3d8" ${S}/>`;
}
function signIcon(icon, color) {
  if (icon === "anchor")
    return `<g stroke="${color}" stroke-width="5" fill="none" stroke-linecap="round">
      <circle cx="0" cy="-13" r="5"/><path d="M0,-8 v26 M-12,-1 h24 M-15,8 a17,14 0 0 0 30,0 M-15,8 l-3,-7 M-15,8 l8,-2 M15,8 l3,-7 M15,8 l-8,-2"/></g>`;
  return `<path d="M-17,0 q12,-13 26,-4 l9,-8 q1,12 -1,24 l-8,-8 q-14,9 -26,-4 z" fill="${color}" ${S}/>
    <circle cx="-8" cy="-3" r="2.6" fill="#fff"/>`;
}
const DRAW = {
  person, house, lighthouse,
  sign: (o) => `<rect x="-4" y="16" width="8" height="34" fill="#8a5a2b" ${S}/>
    <circle cx="0" cy="-6" r="27" fill="#2f6fb4" ${S}/><circle cx="0" cy="-6" r="21" fill="none" stroke="#f2b234" stroke-width="3"/>
    <g transform="translate(0,-6)">${signIcon(o.icon, "#fff")}</g>`,
  tree: (o) => `<rect x="-5" y="18" width="10" height="26" fill="#8a5a2b" ${S}/>
    <circle cx="-20" cy="6" r="21" fill="${o.c1}" ${S}/><circle cx="20" cy="6" r="21" fill="${o.c1}" ${S}/>
    <circle cx="0" cy="-18" r="26" fill="${o.c1}" ${S}/>
    <circle cx="-10" cy="-24" r="4" fill="#d94f3d" ${S}/><circle cx="12" cy="-8" r="4" fill="#f2b234" ${S}/><circle cx="-16" cy="8" r="4" fill="#f2b234" ${S}/>`,
  pine: (o) => `<rect x="-5" y="34" width="10" height="18" fill="#8a5a2b" ${S}/>
    <polygon points="0,-64 30,-18 -30,-18" fill="${o.c1}" ${S}/>
    <polygon points="0,-42 38,10 -38,10" fill="${o.c1}" ${S}/>
    <polygon points="0,-18 44,38 -44,38" fill="${o.c1}" ${S}/>
    <circle cx="-14" cy="-6" r="5" fill="#d94f3d" ${S}/><circle cx="16" cy="12" r="5" fill="#f2b234" ${S}/>
    <circle cx="-20" cy="24" r="5" fill="#2f6fb4" ${S}/><circle cx="8" cy="-30" r="5" fill="#e77aa8" ${S}/>
    ${o.star ? `<path d="M0,-86 l5,12 l13,1 l-10,8 l3,13 l-11,-7 l-11,7 l3,-13 l-10,-8 l13,-1 z" fill="${o.star}" ${S}/>` : ""}`,
  lamp: (o) => `<rect x="-3" y="-34" width="6" height="72" fill="${o.c1}" ${S}/>
    <circle cx="0" cy="-44" r="12" fill="#ffe9a8" ${S}/><path d="M-13,-52 a13,10 0 0 1 26,0 z" fill="${o.c1}" ${S}/>
    <ellipse cx="0" cy="40" rx="13" ry="5" fill="${o.c1}" ${S}/>`,
  barrel: (o) => `<path d="M-17,-24 q17,-7 34,0 l3,44 q-20,8 -40,0 z" fill="${o.c1}" ${S}/>
    <ellipse cx="0" cy="-24" rx="17" ry="6" fill="#e8c188" ${S}/>
    <path d="M-19,-8 q19,7 38,0 M-19,10 q19,7 38,0" fill="none" ${S}/>`,
  crate: (o) => `<rect x="-24" y="-22" width="48" height="44" rx="3" fill="${o.c1}" ${S}/>
    <path d="M-24,-22 L24,22 M24,-22 L-24,22" ${S} fill="none"/>`,
  cat: (o) => `<ellipse cx="0" cy="14" rx="26" ry="17" fill="${o.c1}" ${S}/>
    <circle cx="22" cy="-2" r="15" fill="${o.c1}" ${S}/>
    <polygon points="12,-14 16,-27 24,-16" fill="${o.c1}" ${S}/><polygon points="26,-15 34,-26 36,-12" fill="${o.c1}" ${S}/>
    <circle cx="18" cy="-4" r="2.2" fill="${INK}"/><circle cx="29" cy="-4" r="2.2" fill="${INK}"/>
    <path d="M-24,8 q-18,-4 -14,-22" fill="none" stroke="${o.c1}" stroke-width="8" stroke-linecap="round"/>
    <path d="M-24,8 q-18,-4 -14,-22" fill="none" ${S}/>`,
  crab: (o) => `<path d="M-30,16 l-14,10 M30,16 l14,10 M-32,4 l-16,2 M32,4 l16,2" ${S} fill="none"/>
    <ellipse cx="0" cy="8" rx="30" ry="20" fill="${o.c1}" ${S}/>
    <circle cx="-34" cy="-12" r="14" fill="${o.c1}" ${S}/><circle cx="34" cy="-12" r="14" fill="${o.c1}" ${S}/>
    <path d="M-40,-20 l10,8 M40,-20 l-10,8" ${S} fill="none"/>
    <path d="M-9,-8 v-12 M9,-8 v-12" ${S} fill="none"/>
    <circle cx="-9" cy="-24" r="6" fill="#fff" ${S}/><circle cx="9" cy="-24" r="6" fill="#fff" ${S}/>
    <circle cx="-9" cy="-24" r="2.4" fill="${INK}"/><circle cx="9" cy="-24" r="2.4" fill="${INK}"/>
    <path d="M-8,12 q8,7 16,0" fill="none" ${S}/>`,
  sailboat: (o) => `<path d="M0,-58 v62" ${S} fill="none"/>
    <polygon points="3,-56 3,-2 38,-2" fill="${o.c1}" ${S}/>
    <polygon points="-3,-48 -3,-2 -32,-2" fill="#ffe9a8" ${S}/>
    <path d="M-46,4 h92 l-14,24 h-64 z" fill="#8a5a2b" ${S}/>
    <path d="M-46,4 h92 l-5,9 h-82 z" fill="${o.c2}" ${S}/>
    <circle cx="-20" cy="17" r="4.5" fill="#fff" ${S}/><circle cx="2" cy="17" r="4.5" fill="#fff" ${S}/><circle cx="24" cy="17" r="4.5" fill="#fff" ${S}/>`,
  motorboat: (o) => `<path d="M-50,10 h100 l-16,24 h-68 z" fill="${o.c1}" ${S}/>
    <rect x="-30" y="-20" width="56" height="30" rx="6" fill="#fff" ${S}/>
    <rect x="-22" y="-13" width="13" height="13" rx="3" fill="#bfe0f2" ${S}/>
    <rect x="-4" y="-13" width="13" height="13" rx="3" fill="#bfe0f2" ${S}/>
    <rect x="14" y="-13" width="13" height="13" rx="3" fill="#bfe0f2" ${S}/>
    <rect x="-34" y="-28" width="64" height="9" rx="4" fill="#f2b234" ${S}/>`,
  buoy: (o) => `<circle cx="0" cy="0" r="24" fill="${o.c1}" ${S}/><circle cx="0" cy="0" r="12" fill="#fdf3d8" ${S}/>
    <path d="M-24,-6 a24,24 0 0 1 12,-18 l6,10 a14,14 0 0 0 -8,12 z" fill="#fff" ${S}/>
    <path d="M24,6 a24,24 0 0 1 -12,18 l-6,-10 a14,14 0 0 0 8,-12 z" fill="#fff" ${S}/>`,
  bollard: (o) => `<rect x="-11" y="-24" width="22" height="46" rx="9" fill="#37424e" ${S}/>
    <rect x="-11" y="-24" width="22" height="14" rx="7" fill="${o.c1}" ${S}/>
    <circle cx="0" cy="-17" r="3.4" fill="#fff" ${S}/>`,
  bunting: (o) => `<path d="M-58,-16 q58,26 116,0" fill="none" ${S}/>
    ${[-44, -22, 0, 22, 44].map((x, i) => `<polygon points="${x - 9},${-8 + Math.abs(x) / 6} ${x + 9},${-8 + Math.abs(x) / 6} ${x},${12 + Math.abs(x) / 6}" fill="${i % 2 ? "#f2b234" : o.c1}" ${S}/>`).join("")}`,
  gull: () => `<path d="M-22,0 q11,-13 22,-2 q11,-11 22,2 q-11,-3 -22,4 q-11,-7 -22,-4 z" fill="#fff" ${S}/>`,
  pot: (o) => `<path d="M-15,-4 h30 l-5,26 h-20 z" fill="${o.c1}" ${S}/>
    <circle cx="-9" cy="-14" r="9" fill="#3d9b62" ${S}/><circle cx="9" cy="-14" r="9" fill="#3d9b62" ${S}/>
    <circle cx="0" cy="-22" r="7" fill="#e77aa8" ${S}/>`,
  rope: (o) => `<ellipse cx="0" cy="6" rx="26" ry="12" fill="none" stroke="${o.c1}" stroke-width="8"/>
    <ellipse cx="0" cy="2" rx="17" ry="8" fill="none" stroke="${o.c1}" stroke-width="7"/>
    <ellipse cx="0" cy="4" rx="26" ry="12" fill="none" ${S}/>`,
  flag: (o) => `<path d="M0,26 v-52" ${S} fill="none"/><polygon points="0,-26 30,-17 0,-8" fill="${o.c1}" ${S}/>`,
  anchorprop: (o) => `<g stroke="${o.c1}" stroke-width="7" fill="none" stroke-linecap="round">
    <circle cx="0" cy="-22" r="7"/><path d="M0,-15 v40 M-16,-4 h32 M-22,10 a24,20 0 0 0 44,0"/></g>`,
  snowman: (o) => `<circle cx="0" cy="26" r="27" fill="#fff" ${S}/><circle cx="0" cy="-14" r="19" fill="#fff" ${S}/>
    <rect x="-13" y="-52" width="26" height="22" rx="3" fill="#37424e" ${S}/><ellipse cx="0" cy="-30" rx="21" ry="5" fill="#37424e" ${S}/>
    <circle cx="-6" cy="-16" r="2.2" fill="${INK}"/><circle cx="6" cy="-16" r="2.2" fill="${INK}"/>
    <polygon points="0,-11 16,-8 0,-5" fill="#e8912d" ${S}/>
    <path d="M-16,2 q16,9 32,0 l0,9 q-16,8 -32,0 z" fill="${o.c1}" ${S}/>
    <path d="M-24,20 l-20,-12 M24,20 l20,-14" ${S} fill="none"/>
    <circle cx="0" cy="24" r="3" fill="${INK}"/><circle cx="0" cy="36" r="3" fill="${INK}"/>`,
  penguin: (o) => `<ellipse cx="0" cy="4" rx="19" ry="27" fill="${o.c1}" ${S}/>
    <ellipse cx="0" cy="10" rx="12" ry="19" fill="#fff" ${S}/>
    <circle cx="-6" cy="-14" r="2.4" fill="#fff"/><circle cx="6" cy="-14" r="2.4" fill="#fff"/>
    <polygon points="-5,-8 5,-8 0,-2" fill="#e8912d" ${S}/>
    <ellipse cx="-10" cy="32" rx="8" ry="4" fill="#e8912d" ${S}/><ellipse cx="10" cy="32" rx="8" ry="4" fill="#e8912d" ${S}/>`,
  gift: (o) => `<rect x="-26" y="-8" width="52" height="36" rx="4" fill="${o.c1}" ${S}/>
    <rect x="-29" y="-20" width="58" height="14" rx="4" fill="#2e9e5b" ${S}/>
    <rect x="-5" y="-20" width="10" height="48" fill="#f2b234" ${S}/>`,
  reindeer: (o) => `<ellipse cx="0" cy="8" rx="32" ry="20" fill="${o.c1}" ${S}/>
    <circle cx="34" cy="-12" r="15" fill="${o.c1}" ${S}/>
    <path d="M28,-24 q-6,-18 -18,-22 M36,-26 q2,-18 14,-24 M14,-40 l-8,-2 M48,-44 l8,-4" fill="none" ${S}/>
    <circle cx="30" cy="-14" r="2.4" fill="${INK}"/><circle cx="47" cy="-8" r="5" fill="#d94f3d" ${S}/>
    <path d="M-20,24 v18 M18,24 v18" ${S} fill="none"/>
    <path d="M-30,0 q-12,-4 -10,-16" fill="none" ${S}/>`,
  sled: (o) => `<path d="M-44,26 q50,10 88,-2 q14,-4 10,-16" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
    <rect x="-40" y="4" width="76" height="13" rx="6" fill="${o.c1}" ${S}/>
    <circle cx="-14" cy="-8" r="13" fill="#f2b234" ${S}/><circle cx="14" cy="-8" r="13" fill="#2f6fb4" ${S}/>`,
  bauble: (o) => `<circle cx="0" cy="2" r="11" fill="${o.c1}" ${S}/><rect x="-4" y="-14" width="8" height="7" fill="#f2b234" ${S}/>`,
};

export function drawObject(o, variant) {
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
  return `<g transform="translate(${o.x + dx} ${o.y + dy}) scale(${s * flip} ${s})">${DRAW[o.type](v)}</g>`;
}

export function sceneSVG(town, variant, opts = {}) {
  const { found = new Set(), diffIds = new Set(), hint = false, uid = variant, mini = false } = opts;
  const th = town.th;
  const winter = town.theme === "winter";
  const sorted = [...town.objects].sort((a, b) => a.y - b.y);
  const rings = town.objects
    .filter((o) => found.has(o.id))
    .map((o) => `<circle cx="${o.x}" cy="${o.y}" r="34" fill="none" stroke="#c98d2b" stroke-width="4"/>
      <circle cx="${o.x + 24}" cy="${o.y - 24}" r="6" fill="#d94f3d" stroke="#fff" stroke-width="2.5"/>`)
    .join("");
  const hintRing = hint
    ? `<ellipse cx="306" cy="252" rx="215" ry="168" fill="none" stroke="#2f6fb4" stroke-width="7" stroke-dasharray="26 16" stroke-linecap="round"/>`
    : "";
  const front = winter
    ? `<ellipse cx="306" cy="314" rx="192" ry="74" fill="${th.front}" ${S}/>
       <ellipse cx="306" cy="314" rx="150" ry="52" fill="#e6f3fc"/>
       <path d="M190,312 q55,-14 110,0 M330,340 q50,-11 95,0" fill="none" stroke="#bcdcf2" stroke-width="5" stroke-linecap="round"/>`
    : `<polygon points="148,334 464,334 306,420" fill="${th.front}" ${S}/>
       <path d="M180,356 q24,-10 48,0 t48,0 t48,0 t48,0 M225,386 q24,-10 48,0 t48,0" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity=".75"/>`;
  const props = mini ? "" : `
    <g transform="translate(52 402)"><path d="M-17,-12 h34 l-4,26 h-26 z" fill="#d94f3d" ${S}/><ellipse cx="0" cy="-12" rx="17" ry="6" fill="#a93226" ${S}/></g>
    <g transform="translate(112 424) rotate(-14)"><rect x="-44" y="-5" width="76" height="10" rx="5" fill="#1f8a8a" ${S}/><polygon points="32,-5 50,0 32,5" fill="#f2d38a" ${S}/></g>
    <g transform="translate(512 392) rotate(38)"><rect x="-6" y="-42" width="12" height="66" rx="4" fill="#f2b234" ${S}/><polygon points="-6,24 6,24 0,44" fill="#f2d38a" ${S}/><rect x="-6" y="-50" width="12" height="10" rx="3" fill="#e77aa8" ${S}/></g>
    <g transform="translate(562 404)"><path d="M-16,-11 h32 l-4,24 h-24 z" fill="#2f6fb4" ${S}/><ellipse cx="0" cy="-11" rx="16" ry="6" fill="#1d4e79" ${S}/></g>`;
  return `<svg viewBox="0 0 612 452" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${variant} town">
    <defs><pattern id="grid-${uid}" width="26" height="26" patternUnits="userSpaceOnUse">
      <path d="M26,0 H0 V26" fill="none" stroke="#cfe2ef" stroke-width="1.4"/></pattern></defs>
    <rect width="612" height="452" fill="${th.sky}"/>
    <rect width="612" height="452" fill="url(#grid-${uid})"/>
    <polygon points="306,44 572,238 306,428 40,238" fill="${th.ground}" ${S}/>
    <polygon points="40,238 306,428 306,444 40,254" fill="#d9b98a" ${S}/>
    <polygon points="572,238 306,428 306,444 572,254" fill="#c8a271" ${S}/>
    ${front}
    ${sorted.map((o) => drawObject(o, diffIds.has(o.id) ? variant : "master")).join("")}
    ${hintRing}${rings}${props}
  </svg>`;
}
