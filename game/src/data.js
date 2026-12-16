// DOUBLE HARBOUR — campaign data. Counts are computed from this table,
// never typed into the UI by hand: 6 sets x 3 towns, each set's towns hide
// base, base+1 and base+2 differences, 3 stars per town.
export const TITLE = "DOUBLE HARBOUR";
export const FULL_TITLE =
  "DOUBLE HARBOUR: two toy harbour towns, built to be the same — spot what differs. " +
  "6 sets, 18 towns, 441 differences, 54 stars, hint narrows never points";

// The eight ways a difference can hide. Each set adds one more way.
export const HIDE_KINDS = [
  { id: "plain",    label: "IN PLAIN SIGHT", icon: "house" },
  { id: "many",     label: "AMONG MANY",     icon: "dots" },
  { id: "pattern",  label: "IN THE PATTERN", icon: "bars" },
  { id: "pair",     label: "BY ITS PAIR",    icon: "pair" },
  { id: "behind",   label: "HALF BEHIND",    icon: "behind" },
  { id: "shadow",   label: "IN ITS SHADOW",  icon: "shadow" },
  { id: "move",     label: "ON THE MOVE",    icon: "move" },
  { id: "glass",    label: "BEHIND GLASS",   icon: "glass" },
];

export const SETS = [
  { name: "Market Morning", base: 16, theme: "market",
    towns: ["Baker's Row", "Market Square", "Village Green"] },
  { name: "Waterside", base: 19, theme: "harbour",
    towns: ["Harbour Quay", "Windmill Canal", "Beach Huts"] },
  { name: "Harvest Home", base: 22, theme: "harvest",
    towns: ["Apple Orchard", "Farmyard", "Harvest Fair"] },
  { name: "Winter Fair", base: 25, theme: "winter",
    towns: ["Skating Pond", "Snowy Station", "Sledge Hill"] },
  { name: "Carnival", base: 28, theme: "carnival",
    towns: ["Carousel Square", "Big Wheel", "Circus Ring"] },
  { name: "Glass Gardens", base: 31, theme: "glass",
    towns: ["Palm House", "Aquarium", "Toy Shop"] },
];

// Set i hides in the first (3 + i) ways; the banner kind is the newest one
// (set 1 banners its three founding ways).
export function kindsForSet(setIdx) {
  return HIDE_KINDS.slice(0, 3 + setIdx);
}
export function bannerKinds(setIdx) {
  return setIdx === 0 ? HIDE_KINDS.slice(0, 3) : [HIDE_KINDS[2 + setIdx]];
}

export function buildTowns() {
  const towns = [];
  SETS.forEach((set, si) => {
    set.towns.forEach((name, ti) => {
      towns.push({
        setIdx: si, townIdx: ti, setName: set.name, theme: set.theme,
        name, differences: set.base + ti, stars: 3,
      });
    });
  });
  return towns;
}

export function counts() {
  const towns = buildTowns();
  return {
    sets: SETS.length,
    towns: towns.length,
    differences: towns.reduce((a, t) => a + t.differences, 0),
    stars: towns.reduce((a, t) => a + t.stars, 0),
    perSet: SETS.map((s) => s.base),
  };
}

export function assertCounts() {
  const c = counts();
  const want = { sets: 6, towns: 18, differences: 441, stars: 54 };
  for (const k of Object.keys(want)) {
    if (c[k] !== want[k]) throw new Error(`count ${k}: got ${c[k]}, want ${want[k]}`);
  }
  return c;
}
