// Procedural picture painting for The Last Inch of Wax.
// Every lot is an SVG scene in a 574x588 frame. The right-hand picture is
// the forgery: each dealt slip changes exactly one thing in it.
import { rng } from "./data.js";

export const W = 574, H = 588;
const INK = "#40200e";
const s = (w = 2.6) => `stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
const star = (cx, cy, r, fill, rot = 0) => {
  let p = "";
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI / 5) * i - Math.PI / 2 + rot, rad = i % 2 ? r * 0.45 : r;
    p += `${(cx + rad * Math.cos(a)).toFixed(1)},${(cy + rad * Math.sin(a)).toFixed(1)} `;
  }
  return `<polygon points="${p}" fill="${fill}" ${s(2)}/>`;
};
const eye = (x, y, r = 3.4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#241207"/><circle cx="${x + r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.38}" fill="#fff"/>`;
const cheek = (x, y, r = 6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#f2a0a0" opacity=".75"/>`;
const smile = (x, y, w = 9) => `<path d="M${x - w} ${y} Q${x} ${y + w * 0.9} ${x + w} ${y}" fill="none" ${s(2.4)}/>`;

// ---------- little element vocabulary (generic pictures + pool slips) ----
export function element(type, x, y, k, color, flip = 1) {
  const g = (inner) => `<g transform="translate(${x} ${y}) scale(${flip * k} ${k})">${inner}</g>`;
  switch (type) {
    case "lamp": return g(`<path d="M0-26 L16 2 L-16 2 Z" fill="${color}" ${s()}/><rect x="-3" y="2" width="6" height="20" fill="#6b4a2a" ${s(2)}/><ellipse cx="0" cy="26" rx="13" ry="4" fill="#6b4a2a" ${s(2)}/><circle cx="0" cy="-4" r="5" fill="#ffe9a8"/>`);
    case "flag": return g(`<rect x="-2" y="-30" width="4" height="56" fill="#6b4a2a" ${s(2)}/><path d="M2-30 Q26-24 40-29 Q26-16 2-12 Z" fill="${color}" ${s()}/>`);
    case "star": return g(star(0, 0, 26, color));
    case "flower": return g(`<path d="M0 28 Q-4 4 0-12" fill="none" stroke="#3f7d3a" stroke-width="5" stroke-linecap="round"/>${[0, 72, 144, 216, 288].map((a) => `<circle cx="${(15 * Math.cos(a * Math.PI / 180)).toFixed(1)}" cy="${(-18 + 15 * Math.sin(a * Math.PI / 180)).toFixed(1)}" r="11" fill="${color}" ${s(2.2)}/>`).join("")}<circle cx="0" cy="-18" r="9" fill="#f6c945" ${s(2.2)}/>`);
    case "bird": return g(`<ellipse cx="0" cy="2" rx="24" ry="17" fill="${color}" ${s()}/><circle cx="17" cy="-12" r="12" fill="${color}" ${s()}/><path d="M28-12 L42-8 L28-4Z" fill="#e8a13c" ${s(2)}/><path d="M-22 0 L-40-10 L-36 8Z" fill="${color}" ${s()}/><path d="M-6-2 Q6-14 14-2 Q4 8-6-2Z" fill="#ffffff55" ${s(2)}/>${eye(19, -14, 3)}<path d="M-2 19 L-2 28 M8 18 L8 28" ${s(2.4)}/>`);
    case "cup": return g(`<path d="M-22-14 L22-14 L17 16 Q0 24-17 16Z" fill="${color}" ${s()}/><path d="M22-8 Q38-4 30 8 Q24 14 18 10" fill="none" ${s(3)}/><ellipse cx="0" cy="-14" rx="22" ry="5" fill="#7a4a26" ${s(2)}/><path d="M-8-26 Q-4-34-8-40 M6-26 Q10-34 6-40" fill="none" stroke="#ffffffaa" stroke-width="3.4" stroke-linecap="round"/>`);
    case "key": return g(`<circle cx="-16" cy="0" r="14" fill="none" stroke="${color}" stroke-width="7"/><rect x="-4" y="-3.5" width="38" height="7" fill="${color}" ${s(2)}/><rect x="22" y="3" width="7" height="13" fill="${color}" ${s(2)}/><rect x="33" y="3" width="7" height="17" fill="${color}" ${s(2)}/>`);
    case "ribbon": return g(`<path d="M0 0 L-30-16 Q-40 0-30 16Z M0 0 L30-16 Q40 0 30 16Z" fill="${color}" ${s()}/><circle cx="0" cy="0" r="9" fill="${color}" ${s()}/><path d="M-6 8 L-14 30 L-4 26 L2 32 L4 8Z" fill="${color}" ${s(2.2)}/>`);
    case "mushroom": return g(`<path d="M-30 2 Q-28-30 0-32 Q28-30 30 2 Q0 10-30 2Z" fill="${color}" ${s()}/><circle cx="-13" cy="-16" r="6" fill="#fff3d9"/><circle cx="10" cy="-22" r="7" fill="#fff3d9"/><circle cx="17" cy="-6" r="4.6" fill="#fff3d9"/><path d="M-11 4 L-8 26 Q0 31 8 26 L11 4Z" fill="#f6e3c2" ${s()}/>${eye(-4, 15, 2.6)}${eye(5, 15, 2.6)}`);
    case "balloon": return g(`<ellipse cx="0" cy="-16" rx="24" ry="29" fill="${color}" ${s()}/><path d="M-9-38 Q-16-24-13-8" fill="none" stroke="#ffffff88" stroke-width="5" stroke-linecap="round"/><path d="M-4 13 L4 13 L0 20Z" fill="${color}" ${s(2)}/><path d="M0 20 Q-8 32 0 44" fill="none" ${s(2.2)}/>`);
    case "cat": return g(`<ellipse cx="0" cy="14" rx="22" ry="17" fill="${color}" ${s()}/><circle cx="0" cy="-12" r="19" fill="${color}" ${s()}/><path d="M-16-24 L-19-40 L-4-30Z M16-24 L19-40 L4-30Z" fill="${color}" ${s()}/><path d="M20 20 Q40 16 36-4" fill="none" stroke="${color}" stroke-width="8" stroke-linecap="round"/>${eye(-7, -13)}${eye(7, -13)}<path d="M-3-5 L3-5 L0-1Z" fill="#e56b9f" ${s(1.6)}/>${cheek(-13, -4, 5)}${cheek(13, -4, 5)}`);
    case "fish": return g(`<path d="M-32 0 Q-8-24 22-6 Q34 0 22 6 Q-8 24-32 0Z" fill="${color}" ${s()}/><path d="M-30 0 L-46-16 L-44 16Z" fill="${color}" ${s()}/><path d="M-2-14 Q6 0-2 14" fill="none" ${s(2.2)}/>${eye(16, -3, 3.2)}${cheek(10, 5, 5)}`);
    case "candle": return g(`<rect x="-13" y="-6" width="26" height="38" rx="4" fill="#fdf6e3" ${s()}/><path d="M-13 2 Q-6 12-4 2 M6-6 Q10 6 13 0" fill="#f3e2bb"/><path d="M0-30 Q10-16 0-8 Q-10-16 0-30Z" fill="#f59b23" ${s(2.2)}/><path d="M0-21 Q5-15 0-11 Q-5-15 0-21Z" fill="#ffe9a8"/><ellipse cx="0" cy="34" rx="20" ry="5" fill="${color}" ${s(2)}/>`);
    case "hat": return g(`<ellipse cx="0" cy="12" rx="34" ry="9" fill="${color}" ${s()}/><path d="M-20 12 L-16-22 Q0-30 16-22 L20 12Z" fill="${color}" ${s()}/><path d="M-18 2 L18 2 L19 12 L-19 12Z" fill="#40200e"/><circle cx="14" cy="-18" r="7" fill="#e56b9f" ${s(2)}/>`);
    case "umbrella": return g(`<path d="M-38 2 Q-36-34 0-36 Q36-34 38 2 Q28-6 19 2 Q9-6 0 2 Q-9-6-19 2 Q-28-6-38 2Z" fill="${color}" ${s()}/><path d="M0-36 L0 26 Q0 36-10 34" fill="none" ${s(3.4)}/>`);
    case "clock": return g(`<circle cx="0" cy="0" r="28" fill="#fdf6e3" ${s(3.4)}/><circle cx="0" cy="0" r="22" fill="none" stroke="${color}" stroke-width="3"/><path d="M0 0 L0-15 M0 0 L11 6" ${s(3.4)}/><circle cx="0" cy="0" r="3.6" fill="${color}"/>${[0, 90, 180, 270].map((a) => `<circle cx="${(17 * Math.cos(a * Math.PI / 180)).toFixed(1)}" cy="${(17 * Math.sin(a * Math.PI / 180)).toFixed(1)}" r="2.4" fill="${INK}"/>`).join("")}`);
    case "apple": return g(`<path d="M0-14 Q-26-30-30-2 Q-32 24-8 32 Q0 28 8 32 Q32 24 30-2 Q26-30 0-14Z" fill="${color}" ${s()}/><path d="M0-16 Q2-28 10-34" fill="none" stroke="#6b4a2a" stroke-width="5" stroke-linecap="round"/><path d="M8-32 Q26-38 30-24 Q16-16 8-32Z" fill="#5d9c3f" ${s(2.2)}/><path d="M-18-8 Q-22 6-16 18" fill="none" stroke="#ffffff77" stroke-width="6" stroke-linecap="round"/>`);
    case "boat": return g(`<path d="M-36 8 L36 8 L26 28 L-26 28Z" fill="${color}" ${s()}/><rect x="-2" y="-38" width="4" height="46" fill="#6b4a2a" ${s(2)}/><path d="M3-36 L3-2 L32-2Z" fill="#fdf6e3" ${s()}/><path d="M-3-30 L-3-2 L-26-2Z" fill="#f6c945" ${s()}/>`);
    case "moon": return g(`<path d="M18-30 Q-22-16-22 4 Q-22 28 18 34 Q-4 18-4 2 Q-4-16 18-30Z" fill="${color}" ${s()}/>${star(24, -18, 9, "#f6c945")}`);
    case "bell": return g(`<path d="M0-28 Q22-24 22 8 L28 20 L-28 20 L-22 8 Q-22-24 0-28Z" fill="${color}" ${s()}/><circle cx="0" cy="27" r="7" fill="${color}" ${s(2.2)}/><rect x="-4" y="-36" width="8" height="9" rx="3" fill="${color}" ${s(2)}/>`);
    default: return g(star(0, 0, 24, color));
  }
}

// ---------- forger portraits ----------
export function portrait(animal, bg, coat) {
  const inner = {
    owl: `<rect width="100" height="100" fill="${bg}"/><path d="M16 100 Q22 66 50 62 Q78 66 84 100Z" fill="${coat}" ${s(3)}/><path d="M38 70 L50 86 L62 70 L58 100 L42 100Z" fill="#fdf6e3" ${s(2.4)}/><path d="M26 30 L20 8 L40 20Z M74 30 L80 8 L60 20Z" fill="#6b4a2a" ${s(2.6)}/><ellipse cx="50" cy="42" rx="29" ry="27" fill="#8a5a33" ${s(3)}/><circle cx="37" cy="42" r="15" fill="#f6e3c2" ${s(2.4)}/><circle cx="63" cy="42" r="15" fill="#f6e3c2" ${s(2.4)}/><circle cx="37" cy="42" r="8.6" fill="#e8a13c" ${s(2)}/><circle cx="63" cy="42" r="8.6" fill="#e8a13c" ${s(2)}/>${eye(37, 42, 4.6)}${eye(63, 42, 4.6)}<path d="M44 54 L56 54 L50 64Z" fill="#40200e" ${s(2)}/>${[30, 42, 58, 70].map((x) => `<circle cx="${x}" cy="24" r="2.6" fill="#f6e3c2"/>`).join("")}`,
    fox: `<rect width="100" height="100" fill="${bg}"/><path d="M24 34 L16 2 L44 20Z M76 34 L84 2 L56 20Z" fill="#d96a26" ${s(2.8)}/><path d="M27 28 L22 12 L38 21Z M73 28 L78 12 L62 21Z" fill="#40200e"/><path d="M15 100 Q22 68 50 64 Q78 68 85 100Z" fill="${coat}" ${s(3)}/><path d="M38 72 L50 88 L62 72 L60 100 L40 100Z" fill="#fdf6e3" ${s(2.4)}/><path d="M50 14 Q82 22 80 48 Q78 70 50 82 Q22 70 20 48 Q18 22 50 14Z" fill="#e07b2a" ${s(3)}/><path d="M20 48 Q34 62 50 82 Q66 62 80 48 Q76 72 50 82 Q24 72 20 48Z" fill="#fdf6e3"/><ellipse cx="50" cy="66" rx="13" ry="10" fill="#fdf6e3"/>${eye(37, 44, 4.2)}${eye(63, 44, 4.2)}<path d="M43 60 L57 60 L50 68Z" fill="#241207" ${s(2)}/><path d="M50 68 L50 73 M42 76 Q50 80 58 76" fill="none" ${s(2.4)}/>${cheek(29, 56, 5.6)}${cheek(71, 56, 5.6)}`,
    lizard: `<rect width="100" height="100" fill="${bg}"/>${[10, 32, 54, 76].map((x) => `<circle cx="${x}" cy="14" r="7" fill="#ffffff40"/>`).join("")}<path d="M14 100 Q24 72 50 70 Q76 72 86 100Z" fill="${coat}" ${s(3)}/><path d="M40 76 L50 88 L60 76 L58 100 L42 100Z" fill="#f6c945" ${s(2.2)}/>${[26, 40, 54, 68].map((x, i) => `<path d="M${x} 22 L${x + 6} ${4 + (i % 2) * 5} L${x + 13} 22Z" fill="${i % 2 ? "#e56b9f" : "#e8a13c"}" ${s(2.2)}/>`).join("")}<path d="M22 44 Q24 18 50 16 Q76 18 78 44 Q80 68 50 76 Q20 68 22 44Z" fill="#2e9c8c" ${s(3.2)}/><ellipse cx="50" cy="62" rx="17" ry="12" fill="#bfeee2"/><circle cx="34" cy="34" r="11" fill="#7fd4c2" ${s(2.6)}/><circle cx="66" cy="34" r="11" fill="#7fd4c2" ${s(2.6)}/>${eye(34, 34, 5.4)}${eye(66, 34, 5.4)}<circle cx="44" cy="56" r="2.6" fill="#1e6b5e"/><circle cx="56" cy="56" r="2.6" fill="#1e6b5e"/><path d="M36 66 Q50 74 64 66" fill="none" ${s(2.8)}/><path d="M50 70 L50 80 M50 80 L44 86 M50 80 L56 86" fill="none" stroke="#d63a6b" stroke-width="3" stroke-linecap="round"/>${cheek(28, 54, 5.4)}${cheek(72, 54, 5.4)}`,
    rabbit: `<rect width="100" height="100" fill="${bg}"/><ellipse cx="20" cy="52" rx="11" ry="34" fill="#8a9cb5" ${s(2.8)} transform="rotate(10 20 52)"/><ellipse cx="80" cy="52" rx="11" ry="34" fill="#8a9cb5" ${s(2.8)} transform="rotate(-10 80 52)"/><ellipse cx="21" cy="56" rx="5" ry="24" fill="#f2a0c0" transform="rotate(10 21 56)"/><ellipse cx="79" cy="56" rx="5" ry="24" fill="#f2a0c0" transform="rotate(-10 79 56)"/><path d="M18 100 Q24 72 50 68 Q76 72 82 100Z" fill="${coat}" ${s(3)}/><path d="M50 76 L34 68 L36 84Z M50 76 L66 68 L64 84Z" fill="#e8b13c" ${s(2.2)}/><circle cx="50" cy="76" r="5" fill="#c1272d" ${s(2)}/><ellipse cx="50" cy="46" rx="27" ry="26" fill="#c9d4e2" ${s(3)}/><ellipse cx="50" cy="58" rx="15" ry="12" fill="#fdf6e3"/>${eye(39, 42, 4.2)}${eye(61, 42, 4.2)}<path d="M45 54 L55 54 L50 60Z" fill="#e56b9f" ${s(2)}/><path d="M50 60 L50 65" ${s(2.2)}/><rect x="44" y="65" width="12" height="9" rx="2" fill="#fff" ${s(2)}/><path d="M50 65 L50 74" ${s(1.8)}/>${cheek(32, 54, 5.6)}${cheek(68, 54, 5.6)}`,
  }[animal];
  return `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${inner}</svg>`;
}

// ---------- the fireflies ----------
// One butterfly-firefly, drawn around its own centre: cream upper wings
// with burgundy spots, gold lower wings, a lit abdomen. Used for the
// orbit round the flame, the flight to a hint, and the landing itself.
export function butterfly(delay = 0) {
  const d = delay ? ` style="animation-delay:-${delay.toFixed(2)}s"` : "";
  return `<g class="bfly">
    <circle cx="0" cy="1" r="16" fill="#ffe9a8" opacity=".32"/>
    <g class="wings"${d}>
      <path d="M-2-3 Q-21-17-22-6 Q-21 4-3 2Z" fill="#f6e3c2" ${s(2.2)}/>
      <path d="M2-3 Q21-17 22-6 Q21 4 3 2Z" fill="#f6e3c2" ${s(2.2)}/>
      <path d="M-3 2 Q-17 3-15 12 Q-9 18-2 8Z" fill="#e8b13c" ${s(2.2)}/>
      <path d="M3 2 Q17 3 15 12 Q9 18 2 8Z" fill="#e8b13c" ${s(2.2)}/>
      <circle cx="-13" cy="-7" r="3.1" fill="#a02334"/>
      <circle cx="13" cy="-7" r="3.1" fill="#a02334"/>
      <circle cx="-9" cy="9" r="2.2" fill="#7a3a4e"/>
      <circle cx="9" cy="9" r="2.2" fill="#7a3a4e"/>
    </g>
    <ellipse cx="0" cy="2" rx="3.8" ry="10.5" fill="#40200e"/>
    <circle cx="0" cy="8.5" r="3.1" fill="#f6c945"/>
    <circle cx="0" cy="-9" r="4.2" fill="#40200e"/>
    <path d="M-2-12 Q-9-19-13-18 M2-12 Q9-19 13-18" fill="none" ${s(1.9)}/>
    <circle cx="-13.5" cy="-18" r="2" fill="#f6c945"/>
    <circle cx="13.5" cy="-18" r="2" fill="#f6c945"/>
  </g>`;
}
export function butterflySvg(size = 46) {
  return `<svg width="${size}" height="${Math.round(size * 0.82)}" viewBox="-24 -21 48 40" aria-hidden="true">${butterfly()}</svg>`;
}

// ---------- the candle clock ----------
// A tall candle is the clock: the wax itself sinks as time runs out,
// from a proud pillar with a big flame and three fireflies round it to
// a slumped stub under a small flame, long drips down its sides and a
// pool spreading over the saucer. Nothing is stuck through it and
// nothing is wrapped round it; the hour ticks etched down its edge and
// the melt strata across its body are part of the wax, and they vanish
// from the top as the candle burns past them. The fireflies still in
// stock circle the flame; sending one away leaves one fewer in orbit.
export function candle(frac, stock = 3, frozen = false) {
  const f = Math.max(0, Math.min(1, frac)), melt = 1 - f;
  const h = 84 + f * 226, top = 386 - h;
  const slump = melt * 15;                 // one shoulder sags as it melts
  const topL = top + slump, topR = top + slump * 0.35;
  const fh = 52 + f * 26, fw = 14 + f * 5; // flame height / half-width
  const flameBase = top - 3, flameTip = flameBase - fh;
  const flameY = flameBase - fh * 0.46;    // orbit centre
  const n1 = (v) => v.toFixed(1);
  // Orbit phase comes from the wall clock, so the per-second re-render
  // of the play screen never snaps a firefly back to its start.
  const phase = frozen ? 0 : (performance.now() / 1000) % 120;
  const seats = [
    { a: -125, r: 36, d: 6.5 },
    { a: -55, r: 36, d: 7.8 },
    { a: 90, r: 34, d: 9.1 },
  ];
  const orbiters = seats.slice(0, Math.max(0, Math.min(3, stock))).map(({ a, r, d }) => {
    const delay = frozen ? 0 : phase % d;
    const ds = delay ? `animation-delay:-${delay.toFixed(2)}s;` : "";
    return `<g class="orbit" style="--a:${a}deg;--d:${d}s;${ds}transform-origin:56px ${n1(flameY)}px">
      <g transform="translate(${56 + r} ${n1(flameY)}) scale(1.42)">
        <g class="upright" style="--d:${d}s;${ds}">${butterfly(delay)}</g>
      </g>
    </g>`;
  }).join("");
  // Moulded fluting down the body, so the pillar is never a blank slab.
  const flutes = [27, 40, 56, 72, 85].map((x, i) =>
    `<path d="M${x} ${n1(top + 16)} Q${x + (i % 2 ? 2.6 : -2.6)} ${n1(top + h * 0.55)} ${x} 380" fill="none" stroke="${i % 2 ? "#c98a2b" : "#fff3d9"}" stroke-width="3.6" stroke-linecap="round" opacity="${i % 2 ? 0.42 : 0.55}"/>`).join("");
  // Melt strata: a faint amber tide-line for every stretch burned.
  let strata = "";
  for (let y = 128, i = 0; y < 378; y += 31, i++) {
    if (y < top + 34) continue;
    strata += `<path d="M18.5 ${y} Q56 ${y + 8} 93.5 ${y}" fill="none" stroke="#b97e26" stroke-width="2.7" opacity="${i % 2 ? 0.42 : 0.58}"/>`;
  }
  // Hour ticks etched down the right edge: the candle-clock graduations.
  let ticks = "";
  for (let y = 118; y < 380; y += 31) {
    if (y < top + 22) continue;
    ticks += `<path d="M84 ${y} L93.5 ${y}" stroke="#7a4a12" stroke-width="3.4" stroke-linecap="round" opacity=".8"/><circle cx="79.5" cy="${y}" r="2.1" fill="#7a4a12" opacity=".75"/>`;
  }
  // Wax speckles at fixed heights; the burn eats them from the top.
  let speckles = "";
  for (let i = 0; i < 30; i++) {
    const y = 116 + i * 9.1, x = 24 + ((i * 37) % 64);
    if (y < top + 20 || y > 378) continue;
    speckles += `<circle cx="${x}" cy="${n1(y)}" r="${1.5 + (i % 3) * 0.6}" fill="#c98a2b" opacity=".5"/>`;
  }
  // Drip curtains: short and neat on a fresh candle, long beaded runs
  // reaching toward the saucer on a melted one.
  const drip = (x, w, len, fill) => {
    const L = Math.min(len, h - 16), y0 = top + 4;
    return `<path d="M${x - w} ${n1(y0)} Q${x - w} ${n1(y0 + L)} ${x} ${n1(y0 + L + 5)} Q${x + w} ${n1(y0 + L)} ${x + w} ${n1(y0)} Q${x} ${n1(y0 + 9)} ${x - w} ${n1(y0)}Z" fill="${fill}" stroke="#a8732a" stroke-width="1.8" stroke-opacity=".65"/>
      <circle cx="${x}" cy="${n1(y0 + L + 4)}" r="${n1(w * 0.85)}" fill="${fill}" stroke="#a8732a" stroke-width="1.8" stroke-opacity=".65"/>`;
  };
  const drips =
    drip(28, 6.4, 24 + melt * 86, "#f0cf92") +
    drip(45, 7.4, 40 + melt * 104, "#eabd76") +
    drip(64, 6, 18 + melt * 70, "#f5dcab") +
    drip(84, 5.2, 32 + melt * 92, "#e2b269");
  // The molten pool on top and the spill spreading over the saucer.
  const poolRx = 23 + melt * 10, spillRx = 34 + melt * 13;
  const spill = `<ellipse cx="56" cy="389" rx="${n1(spillRx)}" ry="${n1(4.5 + melt * 3.4)}" fill="#f3d9a8" stroke="#b98a4a" stroke-width="1.6" stroke-opacity=".55"/>` +
    (melt > 0.45 ? `<path d="M18 390 Q16 397 22 398 Q27 396 26 390Z M88 390 Q87 397 93 398 Q97 396 95 390Z" fill="#eecf96" stroke="#b98a4a" stroke-width="1.4" stroke-opacity=".55"/>` : "");
  return `<svg viewBox="-4 0 120 400" class="${frozen ? "frozen" : ""}" data-frac="${f.toFixed(3)}" data-stock="${stock}" aria-hidden="true">
    <defs>
      <radialGradient id="flameGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#ffe9a8" stop-opacity=".85"/>
        <stop offset="55%" stop-color="#f59b23" stop-opacity=".32"/>
        <stop offset="100%" stop-color="#f59b23" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="waxShade" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#ffedc4"/>
        <stop offset="34%" stop-color="#f9e2b2"/>
        <stop offset="72%" stop-color="#ecc384"/>
        <stop offset="100%" stop-color="#cf9a52"/>
      </linearGradient>
      <linearGradient id="flameShade" x1="0" y1="1" x2="0" y2="0">
        <stop offset="0%" stop-color="#e8761a"/>
        <stop offset="58%" stop-color="#f59b23"/>
        <stop offset="100%" stop-color="#ffc94d"/>
      </linearGradient>
    </defs>
    <ellipse cx="56" cy="${n1(flameY)}" rx="${n1(48 + f * 12)}" ry="${n1(44 + f * 12)}" fill="url(#flameGlow)"/>
    ${[[30, -14], [82, -26], [42, -38], [72, -52], [56, -68]].map(([x, dy], i) =>
      `<circle cx="${x}" cy="${n1(flameTip + dy * (0.5 + melt))}" r="${2 + (i % 3)}" fill="#f6c945" opacity="${n1(0.25 + melt * 0.55)}"/>`).join("")}
    <ellipse cx="56" cy="392" rx="53" ry="8" fill="#8a5a2b" ${s(2.4)}/>
    <path class="wax-body" d="M17 388 L17 ${n1(topL + 8)} Q17 ${n1(topL)} 34 ${n1(topL - 2)} Q56 ${n1(top - 4)} 78 ${n1(topR - 2)} Q95 ${n1(topR)} 95 ${n1(topR + 8)} L95 388Z" fill="url(#waxShade)" ${s(2.8)}/>
    ${flutes}${strata}${speckles}
    <path d="M84 ${n1(top + 14)} Q91 ${n1(top + h * 0.5)} 89 384 L95 384 L95 ${n1(topR + 10)} Q91 ${n1(top + 8)} 84 ${n1(top + 14)}Z" fill="#b97e26" opacity=".34"/>
    ${drips}${ticks}
    <ellipse cx="56" cy="${n1(top + 2)}" rx="${n1(poolRx + 3)}" ry="6" fill="#ffe9a8" opacity=".92"/>
    <path d="M8 390 Q56 377 104 390 Q102 398 56 398 Q10 398 8 390Z" fill="#c98a2b" ${s(2.2)}/>
    ${spill}
    ${orbiters}
    <path d="M56 ${n1(top + 3)} Q${n1(56 + melt * 3)} ${n1(top - 4)} ${n1(56 + melt * 5)} ${n1(flameBase - 2)}" fill="none" ${s(3.4)}/>
    <path class="flame-core" d="M${n1(56 + melt * 5)} ${n1(flameTip)} Q${n1(56 + fw * 2.15)} ${n1(flameBase - fh * 0.42)} 56 ${n1(flameBase)} Q${n1(56 - fw * 2.15)} ${n1(flameBase - fh * 0.42)} ${n1(56 + melt * 5)} ${n1(flameTip)}Z" fill="url(#flameShade)" ${s(2.6)}/>
    <path d="M${n1(56 + melt * 3)} ${n1(flameBase - fh * 0.64)} Q${n1(56 + fw * 1.15)} ${n1(flameBase - fh * 0.3)} 56 ${n1(flameBase - 2)} Q${n1(56 - fw * 1.15)} ${n1(flameBase - fh * 0.3)} ${n1(56 + melt * 3)} ${n1(flameBase - fh * 0.64)}Z" fill="#ffe9a8"/>
    <ellipse cx="56" cy="${n1(flameBase - 1)}" rx="${n1(fw * 0.5)}" ry="3.6" fill="#7fb2d9" opacity=".55"/>
  </svg>`;
}

// ---------- shared scene furniture ----------
const cloud = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-42 12 Q-46-8-26-12 Q-18-30 2-27 Q20-34 30-18 Q48-14 42 12Z" fill="#ffffff" ${s(2.4)}/></g>`;
const waveRow = (y, c, amp = 9) => {
  let d = `M-10 ${y}`;
  for (let x = -10; x < W + 40; x += 46) d += ` Q${x + 23} ${y - amp} ${x + 46} ${y}`;
  return `<path d="${d} L${W + 10} ${H} L-10 ${H}Z" fill="${c}"/>`;
};

// ---------- hero picture 1: the Lantern Market ----------
function market(forgery) {
  const m = forgery;
  const moonLantern = m["market-1"] ? "#7fd4c2" : "#ffe3a1";
  const coat = "#a02334";
  const topLantern = m["market-0"] ? "#2e9c8c" : "#f6c945";
  // One paper lantern hanging from its drop-string: ribbed oval, cap,
  // tassel. (x, y) is the centre of the glowing body.
  const lantern = (x, y, k, color, drop) => `<g transform="translate(${x} ${y}) scale(${k})">
    <path d="M0 ${-drop / k} L0 -24" ${s(2.2)}/>
    <ellipse cx="0" cy="0" rx="19" ry="23" fill="${color}" ${s(2.6)}/>
    <path d="M-10-20 Q-15 0-10 20 M10-20 Q15 0 10 20 M0-23 L0 23" fill="none" stroke="#00000030" stroke-width="2.4"/>
    <ellipse cx="-6" cy="-7" rx="6" ry="10" fill="#ffffff55"/>
    <rect x="-8" y="-29" width="16" height="7" rx="2" fill="#7a4a12" ${s(2)}/>
    <path d="M0 23 L0 30 M-5 30 L-6 40 M0 30 L0 42 M5 30 L6 40" stroke="#c1272d" stroke-width="3" stroke-linecap="round"/>
  </g>`;
  // Two star layers: a faint far dusting and the near gilt stars, so
  // the sky itself has depth before a single lantern is hung.
  const farStars = Array.from({ length: 34 }, (_, i) =>
    `<circle cx="${(i * 67 + 23) % 566}" cy="${14 + ((i * 41) % 150)}" r="${1.4 + (i % 3) * 0.7}" fill="#ffe9a8" opacity="${0.28 + (i % 4) * 0.12}"/>`).join("");
  const stars = [[36, 40], [96, 22], [196, 34], [300, 20], [392, 30], [486, 22], [548, 96], [24, 108], [250, 58], [430, 104]]
    .map(([x, y], i) => star(x, y, i % 3 ? 5 : 7, "#ffe9a8")).join("");
  // Three silhouette layers behind the stalls: a far skyline of domes
  // and towers in washed purple, the near rooftops in deep plum, and
  // a lit alley arch between the stalls behind the moon lantern. The
  // tells all hang in front of these layers, never inside them.
  const farSkyline = `
    <path d="M-6 252 L-6 168 L26 168 L26 132 Q44 104 62 132 L62 168 L104 168 L104 196 L150 196 L150 150
             L172 150 L172 122 L186 100 L200 122 L200 196 L238 196 L238 172 Q262 146 286 172 L286 196
             L330 196 L330 158 L356 158 L356 196 L404 196 L404 138 Q424 112 444 138 L444 196 L486 196
             L486 164 L518 164 L518 128 L534 108 L550 128 L550 164 L580 164 L580 252Z" fill="#452a70" opacity=".78"/>
    ${[[40, 146], [164, 164], [262, 182], [420, 156], [532, 142], [118, 210], [468, 210], [344, 176]]
      .map(([x, y]) => `<rect x="${x}" y="${y}" width="9" height="13" rx="4" fill="#f6c945" opacity=".55"/>`).join("")}
    <path d="M186 100 L186 84 M534 108 L534 92" stroke="#452a70" stroke-width="5" stroke-linecap="round"/>
    ${star(186, 78, 7, "#f6c945")}${star(534, 86, 7, "#f6c945")}`;
  const roofs = `
    <path d="M-6 244 L-6 196 L44 162 L96 196 L96 244Z M84 244 L84 182 L140 146 L198 182 L198 244Z
             M376 244 L376 184 L434 148 L492 184 L492 244Z M480 244 L480 198 L530 166 L580 198 L580 244Z" fill="#2c1a52"/>
    <rect x="150" y="118" width="17" height="42" fill="#2c1a52"/><rect x="440" y="120" width="17" height="42" fill="#2c1a52"/>
    <path d="M158 112 q-8-14 2-24 q10-10 4-22 M448 114 q-8-14 2-24 q10-10 4-22" fill="none" stroke="#c9b8e8" stroke-width="5" stroke-linecap="round" opacity=".4"/>
    ${[[34, 208], [66, 208], [122, 196], [156, 196], [122, 222], [412, 198], [448, 198], [448, 224], [522, 212]]
      .map(([x, y]) => `<rect x="${x}" y="${y}" width="15" height="19" rx="6" fill="#f6c945" opacity=".9"/>`).join("")}`;
  const alley = `
    <path d="M204 468 L204 300 Q204 214 287 208 Q370 214 370 300 L370 468Z" fill="#57163a"/>
    <path d="M204 468 L204 300 Q204 214 287 208 Q370 214 370 300 L370 468" fill="none" stroke="#e8b13c" stroke-width="4" stroke-dasharray="2 13" stroke-linecap="round" opacity=".8"/>
    <path d="M222 468 L222 312 Q222 238 287 232 Q352 238 352 312 L352 468Z" fill="#6b1f42"/>
    ${[[232, 300], [232, 356], [342, 300], [342, 356], [240, 252], [334, 252]]
      .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#ffe9a8" opacity=".85"/>`).join("")}`;
  const cobbles = [470, 500, 532, 564].map((y, r) =>
    Array.from({ length: 9 }, (_, i) => `<ellipse cx="${34 + i * 64 + (r % 2) * 30}" cy="${y}" rx="27" ry="9" fill="none" stroke="#5e3a4e" stroke-width="3"/>`).join("")).join("");
  const crate = (x, y, w, fruit) => `<g transform="translate(${x} ${y})">
    <rect x="${-w / 2}" y="-26" width="${w}" height="52" rx="5" fill="#a06a35" ${s(2.8)}/>
    <path d="M${-w / 2} -8 L${w / 2} -8 M${-w / 2} 10 L${w / 2} 10" stroke="#7a4a26" stroke-width="5"/>
    ${[-0.32, -0.11, 0.11, 0.32].map((f) => `<circle cx="${f * w}" cy="-32" r="13" fill="${fruit}" ${s(2.2)}/><path d="M${f * w} -44 q3-7 9-8" fill="none" stroke="#3f7d3a" stroke-width="3.4" stroke-linecap="round"/>`).join("")}
  </g>`;
  const jar = (x, y, color) => `<g transform="translate(${x} ${y})">
    <path d="M-13 16 Q-17-8-7-16 L7-16 Q17-8 13 16Z" fill="${color}" ${s(2.4)}/>
    <rect x="-8" y="-23" width="16" height="8" rx="3" fill="#7a4a12" ${s(2)}/>${star(0, 0, 6, "#fdf6e3")}</g>`;
  // A market stall: posts planted in the cobbles, striped awning with a
  // scalloped valance, warm interior, plank counter.
  // flip mirrors every stripe's slant — the spun awning. The bands are
  // clipped to the awning trapezoid so a mirrored slant never spills.
  const stall = (x0, stripe, inner, flip = false) => {
    const stripes = Array.from({ length: 7 }, (_, i) => {
      const ax = x0 - 21 + i * 31, lean = flip ? 13 : -13;
      return `<path d="M${ax} 238 L${ax + 31} 238 L${ax + 31 + lean} 292 L${ax + lean} 292Z" fill="${(i + (flip ? 1 : 0)) % 2 ? stripe : "#fdf3d9"}"/>`;
    }).join("");
    const scallop = Array.from({ length: 7 }, (_, i) =>
      `<path d="M${x0 - 8 + i * 30} 292 A15 15 0 0 0 ${x0 + 22 + i * 30} 292Z" fill="${(i + (flip ? 1 : 0)) % 2 ? "#fdf3d9" : stripe}" ${s(2.2)}/>`).join("");
    return `<g>
      <rect x="${x0}" y="292" width="188" height="118" fill="#6b3226"/>
      <rect x="${x0}" y="292" width="188" height="118" fill="none" ${s(2.6)}/>
      ${inner}
      <rect x="${x0 - 4}" y="262" width="13" height="208" fill="#7a4a26" ${s(2.4)}/>
      <rect x="${x0 + 179}" y="262" width="13" height="208" fill="#7a4a26" ${s(2.4)}/>
      <path d="M${x0 - 12} 292 L${x0 + 200} 292 L${x0 + 178} 238 L${x0 + 10} 238Z" fill="#fdf3d9" ${s(2.8)}/>
      <clipPath id="awn-${x0}"><path d="M${x0 - 12} 292 L${x0 + 200} 292 L${x0 + 178} 238 L${x0 + 10} 238Z"/></clipPath>
      <g clip-path="url(#awn-${x0})">${stripes}</g>${scallop}
      <path d="M${x0 - 12} 292 L${x0 + 200} 292 L${x0 + 178} 238 L${x0 + 10} 238Z" fill="none" ${s(2.8)}/>
      <rect x="${x0 - 8}" y="398" width="204" height="64" fill="#8a5a2b" ${s(2.8)}/>
      ${[416, 434, 450].map((y) => `<path d="M${x0 - 8} ${y} L${x0 + 196} ${y}" stroke="#6b4a2a" stroke-width="4"/>`).join("")}
      <rect x="${x0 - 14}" y="388" width="216" height="14" rx="5" fill="#c98a4a" ${s(2.6)}/>
    </g>`;
  };
  const leftInner = `
    <rect x="48" y="330" width="160" height="9" fill="#7a4a26"/>
    ${jar(72, 314, "#2e9c8c")}${jar(112, 314, "#e56b9f")}${jar(152, 314, "#f6c945")}${jar(190, 314, "#7a3a9c")}
    <g transform="translate(128 372)">
      <ellipse cx="-15" cy="-34" rx="8" ry="27" fill="#c9d4e2" ${s(2.4)}/><ellipse cx="15" cy="-34" rx="8" ry="27" fill="#c9d4e2" ${s(2.4)}/>
      <ellipse cx="-15" cy="-32" rx="3.6" ry="18" fill="#f2a0c0"/><ellipse cx="15" cy="-32" rx="3.6" ry="18" fill="#f2a0c0"/>
      <circle cx="0" cy="0" r="25" fill="#e8eef5" ${s(2.8)}/>
      ${eye(-8, -4, 3.4)}${eye(8, -4, 3.4)}<path d="M-4 4 L4 4 L0 9Z" fill="#e56b9f"/>${cheek(-16, 4, 5.6)}${cheek(16, 4, 5.6)}
      <path d="M-22 20 Q0 12 22 20 L26 34 L-26 34Z" fill="#2e9c8c" ${s(2.4)}/>
    </g>
    <g transform="translate(66 374)">${crate(0, 0, 74, "#e07b2a")}</g>
    <g>
      <path d="M196 292 L196 322 M164 322 L228 322" ${s(3.2)}/>
      <path d="M172 322 L164 348 M188 322 L196 348 M204 322 L196 348 M220 322 L228 348" stroke="#c9a86a" stroke-width="2.6"/>
      <path d="M150 348 Q164 362 180 348Z M182 348 Q196 362 212 348Z" fill="#c98a2b" ${s(2.4)}/>
      <circle cx="165" cy="342" r="8" fill="#c1272d" ${s(2)}/><circle cx="197" cy="342" r="8" fill="#f6c945" ${s(2)}/>
    </g>`;
  const rightInner = `
    <rect x="366" y="330" width="160" height="9" fill="#7a4a26"/>
    ${jar(388, 314, "#e8b13c")}${jar(428, 314, "#2e9c8c")}${jar(468, 314, "#c1272d")}${jar(506, 314, "#e56b9f")}
    <g transform="translate(452 372)">
      <ellipse cx="-14" cy="-32" rx="8" ry="24" fill="#8a5a33" ${s(2.4)}/><ellipse cx="14" cy="-32" rx="8" ry="24" fill="#8a5a33" ${s(2.4)}/>
      <circle cx="0" cy="0" r="25" fill="#a06a42" ${s(2.8)}/>
      <circle cx="-10" cy="-3" r="10" fill="#f6e3c2" ${s(2)}/><circle cx="10" cy="-3" r="10" fill="#f6e3c2" ${s(2)}/>
      ${eye(-10, -3, 3.4)}${eye(10, -3, 3.4)}<path d="M-5 8 L5 8 L0 15Z" fill="#40200e"/>${cheek(-18, 6, 5)}${cheek(18, 6, 5)}
      <path d="M-22 20 Q0 12 22 20 L26 34 L-26 34Z" fill="#7a3a9c" ${s(2.4)}/>
    </g>
    ${[0, 1, 2].map((i) => `<path d="M${492 - i * 3} ${384 - i * 13} Q512 ${396 - i * 13} 532 ${384 - i * 13} L526 ${396 - i * 13} Q512 ${404 - i * 13} 498 ${396 - i * 13}Z" fill="${["#3f9cd4", "#e56b9f", "#f6c945"][i]}" ${s(2.2)}/>`).join("")}`;
  return `
  <defs><linearGradient id="mktSky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#241047"/><stop offset=".62" stop-color="#4a1a4e"/><stop offset="1" stop-color="#6b2748"/>
  </linearGradient></defs>
  <rect width="${W}" height="${H}" fill="url(#mktSky)"/>
  <circle cx="287" cy="150" r="190" fill="#f6c945" opacity=".07"/>
  ${farStars}${farSkyline}${stars}${roofs}${alley}
  <path d="M-10 30 Q287 130 584 22" fill="none" ${s(2.4)}/>
  ${lantern(52, 82, 0.92, "#e56b9f", 24)}${lantern(148, 88, 1.22, topLantern, 19)}
  ${lantern(248, 112, 0.95, "#2e9c8c", 18)}${lantern(348, 108, 1.0, "#e07b2a", 18)}
  ${lantern(448, 88, 0.95, "#c1272d", 18)}${lantern(532, 66, 0.88, "#f6c945", 22)}
  <path d="M-10 150 Q287 232 584 142" fill="none" ${s(2.4)}/>
  ${lantern(70, 188, 0.85, "#f6c945", 18)}${lantern(180, 202, 0.9, "#c1272d", 17)}
  ${m["market-5"] ? `<path d="M400 181 L400 190" ${s(2.2)}/>${star(400, 208, 24, "#f6c945")}<circle cx="400" cy="208" r="6" fill="#c1272d" ${s(2)}/><path d="M400 232 L400 246" stroke="#c1272d" stroke-width="3.4" stroke-linecap="round"/>`
    : lantern(400, 196, 0.98, "#e56b9f", 15)}
  ${lantern(500, 176, 0.85, "#2e9c8c", 17)}
  <rect y="452" width="${W}" height="136" fill="#3a2033"/>
  <ellipse cx="128" cy="492" rx="150" ry="42" fill="#f6c945" opacity=".13"/>
  <ellipse cx="452" cy="492" rx="150" ry="42" fill="#f6c945" opacity=".13"/>
  <ellipse cx="287" cy="540" rx="120" ry="40" fill="#ffe9a8" opacity=".16"/>
  ${cobbles}
  <ellipse cx="128" cy="518" rx="86" ry="13" fill="#e56b9f" opacity=".16"/>
  <ellipse cx="452" cy="518" rx="86" ry="13" fill="#2e9c8c" opacity=".15"/>
  <ellipse cx="287" cy="556" rx="96" ry="14" fill="#ffe9a8" opacity=".18"/>
  <ellipse cx="128" cy="472" rx="112" ry="10" fill="#00000030"/><ellipse cx="452" cy="472" rx="112" ry="10" fill="#00000030"/>
  ${stall(34, "#c1272d", leftInner, !!m["market-4"])}
  ${stall(352, "#2e7d9c", rightInner)}
  ${m["market-2"] ? `<g transform="translate(408 368)">
    <ellipse cx="0" cy="21" rx="27" ry="5" fill="#fdf3d9" ${s(2)}/>
    <path d="M-23 16 L23 16 L18 34 L-18 34Z" fill="#e56b9f" ${s(2.6)}/>
    <path d="M-19-2 L19-2 L15 16 L-15 16Z" fill="#f6c945" ${s(2.6)}/>
    <path d="M-15-19 L15-19 L12-2 L-12-2Z" fill="#3f9cd4" ${s(2.6)}/>
    <path d="M23 20 Q36 24 30 32 M19 2 Q31 6 26 14" fill="none" ${s(2.8)}/>
  </g>` : `
  <g transform="translate(408 368)">
    <ellipse cx="0" cy="20" rx="27" ry="5" fill="#fdf3d9" ${s(2)}/>
    <path d="M-24 14 Q-28-12 0-16 Q28-12 24 14 Q0 22-24 14Z" fill="#2e9c8c" ${s(2.8)}/>
    <path d="M-22-4 Q-40-10-42-24 Q-30-24-20-14Z" fill="#2e9c8c" ${s(2.4)}/>
    <path d="M23-8 Q40-6 36 8 Q32 18 22 12" fill="none" stroke="#1e6b5e" stroke-width="6" stroke-linecap="round"/>
    <ellipse cx="0" cy="-16" rx="13" ry="5" fill="#1e6b5e" ${s(2.2)}/><circle cx="0" cy="-23" r="5" fill="#f6c945" ${s(2)}/>
    ${star(0, 0, 8, "#fdf6e3")}
    <path d="M-8-32 Q-4-40-8-46 M6-32 Q10-40 6-46" fill="none" stroke="#ffffffaa" stroke-width="3.2" stroke-linecap="round"/>
  </g>`}
  <g>
    <path d="M540 306 L496 320" stroke="#7a4a26" stroke-width="7" stroke-linecap="round"/>
    <g transform="translate(492 322) scale(${m["market-3"] ? -1 : 1} 1)">
      ${[0, 60, 120, 180, 240, 300].map((a, i) =>
        `<path d="M0 0 L${34 * Math.cos(a * Math.PI / 180)} ${34 * Math.sin(a * Math.PI / 180)} L${39 * Math.cos((a + 34) * Math.PI / 180)} ${39 * Math.sin((a + 34) * Math.PI / 180)}Z" fill="${["#c1272d", "#f6c945", "#2e9c8c"][i % 3]}" ${s(2.2)}/>`).join("")}
      <circle cx="27" cy="9" r="6.4" fill="#fdf3d9" ${s(2.2)}/>
      ${star(35, 12, 7, "#f6c945")}
      <circle cx="0" cy="0" r="8" fill="#fdf3d9" ${s(2.2)}/>
    </g>
  </g>
  ${m["market-9"] ? `<g>
    <path d="M206 292 L206 318" ${s(2)}/>
    <g transform="translate(206 330)">
      <path d="M0 6 L-30-12 L-8 2 L-34 16 L-2 14 L8 26 L12 10 L34-16 L14 0Z" fill="#fdf3d9" ${s(2.4)}/>
      <path d="M0 6 L14 0 L12 10Z" fill="#f2a0c0"/>
    </g>
  </g>` : `<g>
    <path d="M206 292 L206 312" ${s(2)}/>
    <g transform="translate(206 330)">
      <path d="M0-18 Q16-14 16 6 L21 15 L-21 15 L-16 6 Q-16-14 0-18Z" fill="#e8b13c" ${s(2.6)}/>
      <circle cx="0" cy="21" r="6" fill="#c98a2b" ${s(2)}/>
      <path d="M-9-6 Q-11 4-8 10" fill="none" stroke="#fff3d9" stroke-width="4" stroke-linecap="round"/>
    </g>
  </g>`}
  <ellipse cx="96" cy="566" rx="66" ry="9" fill="#00000030"/>
  ${crate(92, 540, 116, "#c1272d")}
  <g transform="translate(96 470)">
    <path d="M26 24 Q54 18 48-8 Q62 14 40 30Z" fill="#8a8a9c" ${s(2.4)}/>
    <ellipse cx="0" cy="12" rx="27" ry="24" fill="#a8a8b8" ${s(2.8)}/>
    <circle cx="0" cy="-22" r="21" fill="#b9b9c9" ${s(2.8)}/>
    <path d="M-17-36 L-20-54 L-4-44Z M17-36 L20-54 L4-44Z" fill="#b9b9c9" ${s(2.4)}/>
    <path d="M-15-40 L-16-49 L-8-43Z M15-40 L16-49 L8-43Z" fill="#f2a0c0"/>
    ${eye(-7, -24, 3.2)}${eye(7, -24, 3.2)}<path d="M-3-16 L3-16 L0-12Z" fill="#e56b9f"/>${cheek(-14, -14, 5)}${cheek(14, -14, 5)}
    ${m["market-7"] ? "" : `<path d="M-19-6 Q0 2 19-6 L17 6 Q0 13-17 6Z" fill="#e56b9f" ${s(2.4)}/>
    <path d="M12 4 L20 26 L8 24 L6 8Z" fill="#e56b9f" ${s(2.2)}/>`}
    <ellipse cx="-14" cy="32" rx="11" ry="6" fill="#8a8a9c" ${s(2)}/><ellipse cx="14" cy="32" rx="11" ry="6" fill="#8a8a9c" ${s(2)}/>
  </g>
  <ellipse cx="486" cy="566" rx="70" ry="9" fill="#00000030"/>
  ${crate(486, 540, 118, "#e8b13c")}
  <g transform="translate(356 528)">
    ${lantern(-16, 6, 0.8, "#c1272d", 0)}${lantern(18, 10, 0.72, "#2e9c8c", 0)}${lantern(1, -22, 0.66, "#f6c945", 0)}
  </g>
  ${m["market-8"] ? `<ellipse cx="398" cy="556" rx="28" ry="6" fill="#00000030"/>
  <g transform="translate(398 540)">
    <path d="M-26 14 L26 14 L26-8 Q0-20-26 2Z" fill="#f6c945" ${s(2.6)}/>
    <circle cx="-10" cy="6" r="5" fill="#e8a13c"/><circle cx="10" cy="2" r="4" fill="#e8a13c"/><circle cx="16" cy="10" r="3.2" fill="#e8a13c"/>
  </g>` : `<ellipse cx="398" cy="556" rx="26" ry="6" fill="#00000030"/>
  <g transform="translate(398 540)">
    <ellipse cx="0" cy="0" rx="17" ry="12" fill="#b9b9c9" ${s(2.4)}/>
    <circle cx="15" cy="-6" r="10" fill="#c9c9d9" ${s(2.4)}/>
    <circle cx="10" cy="-16" r="6.4" fill="#f2a0c0" ${s(2)}/><circle cx="21" cy="-15" r="5.6" fill="#f2a0c0" ${s(2)}/>
    ${eye(17, -7, 2.4)}<circle cx="25" cy="-3" r="2.6" fill="#e56b9f"/>
    <path d="M-16 3 Q-36 10-42-6" fill="none" stroke="#e58aa5" stroke-width="4" stroke-linecap="round"/>
    <path d="M-6 11 L-6 16 M9 11 L9 16" ${s(2.4)}/>
  </g>`}
  <ellipse cx="290" cy="570" rx="72" ry="10" fill="#00000038"/>
  <path d="M358 564 L342 258 Q338 196 292 172" fill="none" stroke="#6b4a2a" stroke-width="8" stroke-linecap="round"/>
  <circle cx="287" cy="236" r="86" fill="#ffe9a8" opacity=".22"/>
  <g transform="translate(287 236)">
    <circle cx="0" cy="0" r="62" fill="${moonLantern}" ${s(3.4)}/>
    <path d="M-34-52 Q-52 0-34 52 M34-52 Q52 0 34 52 M0-62 L0 62" fill="none" stroke="#00000026" stroke-width="3.4"/>
    <ellipse cx="-22" cy="-24" rx="17" ry="26" fill="#ffffff66"/>
    <g transform="translate(6 8)">
      <ellipse cx="-14" cy="-34" rx="8" ry="25" fill="#fdf6e3" ${s(2.6)}/><ellipse cx="12" cy="-34" rx="8" ry="25" fill="#fdf6e3" ${s(2.6)}/>
      <ellipse cx="-14" cy="-32" rx="3.6" ry="17" fill="#f2a0c0"/><ellipse cx="12" cy="-32" rx="3.6" ry="17" fill="#f2a0c0"/>
      <ellipse cx="0" cy="16" rx="27" ry="24" fill="#fdf6e3" ${s(2.8)}/>
      <circle cx="-2" cy="-10" r="21" fill="#fdf6e3" ${s(2.8)}/>
      ${eye(-9, -12, 3.2)}${eye(6, -12, 3.2)}<path d="M-5-4 L1-4 L-2 0Z" fill="#e56b9f"/>${cheek(-15, -3, 5.4)}${cheek(12, -3, 5.4)}
    </g>
    <rect x="-15" y="-72" width="30" height="12" rx="4" fill="#7a4a12" ${s(2.4)}/>
    <rect x="-13" y="60" width="26" height="10" rx="4" fill="#7a4a12" ${s(2.4)}/>
    <path d="M-8 70 L-10 92 M0 70 L0 96 M8 70 L10 92" stroke="#c1272d" stroke-width="4" stroke-linecap="round"/>
  </g>
  <g transform="translate(287 452)">
    <path d="M-52 58 Q-92 44-84-6 Q-66 34-40 30Z" fill="#e07b2a" ${s(2.8)}/>
    <path d="M-84-6 Q-66 34-40 30 Q-62 52-80 34Z" fill="#fdf6e3"/>
    <rect x="-30" y="66" width="19" height="38" rx="7" fill="#2a2a3e" ${s(2.4)}/>
    <rect x="12" y="66" width="19" height="38" rx="7" fill="#2a2a3e" ${s(2.4)}/>
    <ellipse cx="-24" cy="108" rx="17" ry="7" fill="#40200e"/><ellipse cx="24" cy="108" rx="17" ry="7" fill="#40200e"/>
    <path d="M-44-34 Q0-48 44-34 L54 70 Q0 86-54 70Z" fill="${coat}" ${s(3.2)}/>
    <path d="M-24-28 L24-28 L32 68 Q0 78-32 68Z" fill="#f6e3c2" ${s(2.4)}/>
    <path d="M-24 22 L32 22" stroke="#c98a2b" stroke-width="7"/>
    ${star(4, 2, 11, "#c1272d")}
    <circle cx="-34" cy="-12" r="5" fill="#f6c945" ${s(1.8)}/><circle cx="-36" cy="8" r="5" fill="#f6c945" ${s(1.8)}/>
    <path d="M-42-24 Q-72 6-64 40" fill="none" stroke="${coat}" stroke-width="17" stroke-linecap="round"/>
    <path d="M42-24 Q62-20 54-34" fill="none" stroke="${coat}" stroke-width="17" stroke-linecap="round"/>
    <circle cx="-63" cy="44" r="9" fill="#e07b2a" ${s(2.2)}/><circle cx="55" cy="-34" r="9.6" fill="#e07b2a" ${s(2.2)}/>
    <g transform="translate(-64 66)">
      <path d="M-24-18 Q0-30 24-18" fill="none" ${s(3)}/>
      <path d="M-27-16 L27-16 L20 24 Q0 32-20 24Z" fill="#a06a35" ${s(2.8)}/>
      <path d="M-24-2 L24-2 M-21 12 L21 12" stroke="#7a4a26" stroke-width="4.4"/>
      ${lantern(-11, -24, 0.52, "#e56b9f", 0)}${lantern(12, -26, 0.48, "#2e9c8c", 0)}
    </g>
    <path d="M-30-46 Q0-34 30-46 L26-62 Q0-52-26-62Z" fill="#e8b13c" ${s(2.4)}/>
    ${m["market-6"] ? `<path d="M-32-36 L-13-32 L-17 36 L-36 31Z" fill="#2e9c8c" ${s(2.6)}/>
    <path d="M-30-14 L-15-11 M-29 8 L-16 11" stroke="#fdf3d9" stroke-width="5"/>
    <path d="M-35 31 L-36 42 M-27 33 L-27 44 M-19 35 L-18 45" stroke="#2e9c8c" stroke-width="4.4" stroke-linecap="round"/>
    <path d="M-42-54 Q0-40 42-54 L37-27 Q0-15-37-27Z" fill="#2e9c8c" ${s(2.8)}/>
    <path d="M-39-41 Q0-29 39-41" fill="none" stroke="#fdf3d9" stroke-width="5"/>` : ""}
    <circle cx="0" cy="-104" r="43" fill="#e07b2a" ${s(3.4)}/>
    <path d="M-38-128 L-46-168 L-12-142Z M38-128 L46-168 L12-142Z" fill="#e07b2a" ${s(3)}/>
    <path d="M-34-132 L-38-154 L-20-140Z M34-132 L38-154 L20-140Z" fill="#40200e"/>
    <path d="M-42-92 Q-24-66 0-60 Q24-66 42-92 Q30-118 0-120 Q-30-118-42-92Z" fill="#fdf6e3"/>
    <ellipse cx="0" cy="-80" rx="17" ry="13" fill="#fdf6e3"/>
    ${eye(-16, -108, 4.6)}${eye(16, -108, 4.6)}
    <path d="M-7-88 L7-88 L0-79Z" fill="#241207" ${s(2)}/>
    <path d="M0-79 L0-73 M-9-69 Q0-64 9-69" fill="none" ${s(2.6)}/>
    ${cheek(-30, -90, 7.6)}${cheek(30, -90, 7.6)}
    <path d="M-30-140 Q0-154 30-140 L24-128 Q0-138-24-128Z" fill="#2a2a3e" ${s(2.6)}/>
    <circle cx="0" cy="-146" r="7" fill="#f6c945" ${s(2)}/>
  </g>
  <ellipse cx="287" cy="566" rx="132" ry="17" fill="#7a1f3a" opacity=".55"/>
  <ellipse cx="287" cy="566" rx="132" ry="17" fill="none" stroke="#e8b13c" stroke-width="3" stroke-dasharray="10 8" opacity=".7"/>
  <ellipse cx="287" cy="566" rx="86" ry="11" fill="none" stroke="#f2a0c0" stroke-width="2.6" opacity=".6"/>
  ${[36, 538].map((x) => `<g>${[0, 1, 2, 3, 4].map((i) => `<circle cx="${x}" cy="${306 + i * 30}" r="7" fill="${["#e56b9f", "#f6c945", "#2e9c8c"][i % 3]}" ${s(1.8)}/>`).join("")}</g>`).join("")}
  ${Array.from({ length: 26 }, (_, i) => `<ellipse cx="${24 + (i * 83) % 530}" cy="${492 + (i * 37) % 82}" rx="6" ry="3" fill="${["#f2a0c0", "#ffe9a8", "#e56b9f"][i % 3]}" opacity=".65" transform="rotate(${i * 29} ${24 + (i * 83) % 530} ${492 + (i * 37) % 82})"/>`).join("")}
  <g opacity=".94">${lantern(8, 548, 1.35, "#57163a", 0)}${lantern(566, 548, 1.35, "#57163a", 0)}</g>
  <path d="M-6 588 L-6 500 Q34 540 30 588Z M580 588 L580 500 Q540 540 544 588Z" fill="#1c0b38" opacity=".8"/>
  <path d="M-6-6 L118-6 L84 30 Q40 44-6 34Z M580-6 L456-6 L490 30 Q534 44 580 34Z" fill="#1c0b38" opacity=".88"/>
  <path d="M-6 34 Q40 44 84 30 M580 34 Q534 44 490 30" fill="none" stroke="#e8b13c" stroke-width="3.4" stroke-dasharray="2 11" stroke-linecap="round" opacity=".75"/>
  <path d="M0 588 L0 560 Q140 542 287 556 Q434 542 574 560 L574 588Z" fill="#16041a" opacity=".34"/>`;
}

// ---------- hero picture 2: the Emberline Express ----------
function express(forgery) {
  const m = forgery;
  const boiler = m["express-0"] ? "#7c3aed" : "#1e7d4f";
  const cap = m["express-5"] ? "#2e9c8c" : "#c1272d";
  const pine = (x, y, k, c) => `<g transform="translate(${x} ${y}) scale(${k})">
    <rect x="-4" y="-16" width="8" height="18" fill="#5e3a1e"/>
    <path d="M0-96 L26-44 L12-44 L32-6 L-32-6 L-12-44 L-26-44Z" fill="${c}" ${s(2.6)}/></g>`;
  const wheel = (x, y, r, rot) => `<g transform="translate(${x} ${y}) rotate(${rot})">
    <circle cx="0" cy="0" r="${r}" fill="#a02334" ${s(3.4)}/>
    <circle cx="0" cy="0" r="${r - 9}" fill="#fdf3d9" ${s(2.6)}/>
    ${[0, 45, 90, 135].map((a) => `<path d="M${-(r - 12) * Math.cos(a * Math.PI / 180)} ${-(r - 12) * Math.sin(a * Math.PI / 180)} L${(r - 12) * Math.cos(a * Math.PI / 180)} ${(r - 12) * Math.sin(a * Math.PI / 180)}" stroke="#a02334" stroke-width="7" stroke-linecap="round"/>`).join("")}
    <path d="M${-r + 14} ${r - 26} A${r - 16} ${r - 16} 0 0 0 ${r - 14} ${r - 26} L${r - 26} ${r - 40} A${r - 30} ${r - 30} 0 0 1 ${-r + 26} ${r - 40}Z" fill="#7a1f24"/>
    <circle cx="0" cy="0" r="11" fill="#c98a2b" ${s(2.6)}/><circle cx="0" cy="0" r="4.4" fill="#40200e"/>
  </g>`;
  const suitcase = (x, y, w, color, strap) => `<g transform="translate(${x} ${y})">
    <rect x="${-w / 2}" y="-24" width="${w}" height="48" rx="9" fill="${color}" ${s(2.8)}/>
    <path d="M${-w / 4} -24 L${-w / 4} 24 M${w / 4} -24 L${w / 4} 24" stroke="${strap}" stroke-width="7"/>
    <path d="M-13-24 Q0-38 13-24" fill="none" ${s(3.4)}/>
    <rect x="-7" y="-6" width="14" height="12" rx="3" fill="#f6c945" ${s(2)}/>
  </g>`;
  const churn = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})">
    <path d="M-17 30 L-13-16 Q0-24 13-16 L17 30Z" fill="#b9c9d9" ${s(2.8)}/>
    <ellipse cx="0" cy="-19" rx="15" ry="6" fill="#8aa5bd" ${s(2.4)}/>
    <circle cx="0" cy="-27" r="5" fill="#8aa5bd" ${s(2)}/>
    <path d="M-15-2 L15-2" stroke="#7d9cb5" stroke-width="5"/>
    <path d="M-13-12 Q-26-6-22 6 M13-12 Q26-6 22 6" fill="none" ${s(2.6)}/>
  </g>`;
  return `
  <defs><linearGradient id="expSky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#7ec3e8"/><stop offset=".66" stop-color="#cdeef2"/><stop offset="1" stop-color="#fde3c2"/>
  </linearGradient></defs>
  <rect width="${W}" height="${H}" fill="url(#expSky)"/>
  <circle cx="78" cy="86" r="64" fill="#ffe9a8" opacity=".45"/><circle cx="78" cy="86" r="48" fill="#ffe9a8" opacity=".5"/>
  <circle cx="78" cy="86" r="36" fill="#f6c945" ${s(3)}/><circle cx="78" cy="86" r="28" fill="#f9d976"/>
  <g opacity=".55">${cloud(196, 44, 1.15)}${cloud(536, 40, 0.9)}</g>
  ${cloud(452, 74, 0.95)}${cloud(300, 52, 0.72)}
  ${[[196, 96], [238, 76], [520, 138], [356, 104], [392, 88]].map(([x, y]) =>
    `<path d="M${x - 15} ${y} Q${x - 5} ${y - 10} ${x} ${y} Q${x + 5} ${y - 10} ${x + 15} ${y}" fill="none" ${s(2.8)}/>`).join("")}
  <path d="M0 322 L64 220 L118 286 L196 176 L268 278 L338 194 L414 290 L486 208 L574 296 L574 452 L0 452Z" fill="#8fb8d8" opacity=".68"/>
  <path d="M196 176 L222 208 L204 202 L192 216 L174 200Z M338 194 L362 224 L344 218 L332 230 L316 216Z M486 208 L508 236 L492 230 L480 242 L466 228Z" fill="#ffffff" opacity=".92"/>
  <path d="M0 348 L92 272 L178 330 L282 258 L392 336 L486 282 L574 340 L574 452 L0 452Z" fill="#6f9e8f" opacity=".72"/>
  ${[[118, 318], [150, 306], [238, 300], [312, 306], [428, 322], [462, 310]].map(([x, y]) => pine(x, y, 0.42, "#4e7d6b")).join("")}
  <g transform="translate(468 252)" opacity=".85">
    <path d="M-16 60 L-7-34 L7-34 L16 60Z" fill="#8a5a2b" ${s(2.4)}/>
    ${[0, 90, 180, 270].map((a) => `<g transform="rotate(${a} 0 -40)"><path d="M0-40 L7-92 L20-88 L9-40Z" fill="#fdf3d9" ${s(2)}/></g>`).join("")}
    <circle cx="0" cy="-40" r="7" fill="#c1272d" ${s(2)}/>
  </g>
  <g transform="translate(330 286) scale(.62)" opacity=".9">
    <rect x="-34" y="-26" width="68" height="48" fill="#fdf3d9" ${s(2.8)}/>
    <path d="M-42-26 L0-56 L42-26Z" fill="#274b73" ${s(2.8)}/>
    <rect x="-24" y="-14" width="15" height="15" fill="#ffe9a8" ${s(2)}/><rect x="10" y="-14" width="15" height="15" fill="#ffe9a8" ${s(2)}/>
  </g>
  <path d="M0 300 Q130 214 280 262 Q430 308 574 238 L574 452 L0 452Z" fill="#7fae7a"/>
  <path d="M0 356 Q160 292 330 338 Q470 374 574 330 L574 452 L0 452Z" fill="#4e7d46"/>
  ${pine(52, 330, 0.9, "#2e5d44")}${pine(110, 306, 0.72, "#35704f")}${pine(548, 322, 0.95, "#2e5d44")}
  ${pine(498, 300, 0.7, "#35704f")}${pine(24, 386, 1.05, "#274b3a")}
  <g transform="translate(150 300)">
    <rect x="-34" y="-26" width="68" height="48" fill="#fdf3d9" ${s(2.8)}/>
    <path d="M-42-26 L0-56 L42-26Z" fill="#a02334" ${s(2.8)}/>
    <rect x="-10" y="-4" width="20" height="26" fill="#8a5a2b" ${s(2.2)}/>
    <rect x="-27" y="-16" width="15" height="15" fill="#ffe9a8" ${s(2)}/><rect x="13" y="-16" width="15" height="15" fill="#ffe9a8" ${s(2)}/>
    <rect x="18" y="-52" width="11" height="24" fill="#8a5a2b" ${s(2)}/>
    <circle cx="26" cy="-62" r="8" fill="#ffffff" opacity=".85"/><circle cx="36" cy="-74" r="10" fill="#ffffff" opacity=".7"/>
  </g>
  <g>
    <rect x="36" y="236" width="9" height="244" fill="#5e6b7a" ${s(2.2)}/>
    ${[300, 340, 380, 420].map((y) => `<path d="M30 ${y} L52 ${y}" stroke="#5e6b7a" stroke-width="5"/>`).join("")}
    <ellipse cx="40" cy="484" rx="24" ry="7" fill="#00000026"/>
    <g transform="translate(40 236) scale(${m["express-4"] ? -1 : 1} 1)">
      <path d="M0-9 L62-9 L62 9 L0 9Z" fill="#c1272d" ${s(2.6)}/>
      <path d="M38-9 L62-9 L62 9 L38 9Z" fill="#fdf6e3"/>
      <circle cx="0" cy="0" r="10" fill="#2a2a3e" ${s(2.4)}/><circle cx="0" cy="0" r="4" fill="#f6c945"/>
      <path d="M-4 6 L-20 20" stroke="#5e6b7a" stroke-width="7" stroke-linecap="round"/>
      <circle cx="-22" cy="22" r="8" fill="#5e6b7a" ${s(2.2)}/>
    </g>
    <circle cx="40" cy="272" r="11" fill="#2a2a3e" ${s(2.4)}/><circle cx="40" cy="272" r="5.4" fill="#69b84a"/>
  </g>
  <path d="M0 442 L574 442 L574 504 L0 504Z" fill="#6b6b7d"/>
  ${Array.from({ length: 13 }, (_, i) => `<rect x="${8 + i * 45}" y="462" width="30" height="30" rx="4" fill="#5e3a1e" transform="rotate(${i % 2 ? 2 : -2} ${23 + i * 45} 477)"/>`).join("")}
  <path d="M0 476 L574 476" stroke="#d9e2ea" stroke-width="6"/>
  <path d="M0 494 L574 494" stroke="#aebcc9" stroke-width="6"/>
  <g>
    <circle cx="96" cy="74" r="30" fill="#ffffff" ${s(2.8)}/>
    <circle cx="138" cy="104" r="38" fill="#ffffff" ${s(3)}/>
    <circle cx="164" cy="146" r="30" fill="#ffffff" ${s(2.8)}/>
    <circle cx="120" cy="132" r="24" fill="#eef6fb"/>
    <circle cx="70" cy="48" r="19" fill="#ffffff" opacity=".92" ${s(2.4)}/>
  </g>
  <path d="M44 386 L108 386 L92 472 L58 472Z" fill="#a02334" ${s(3)}/>
  ${[0, 1, 2, 3, 4].map((i) => `<path d="M${50 + i * 14} 390 L${70 + i * 4} 468" stroke="#fdf3d9" stroke-width="5.4"/>`).join("")}
  <rect x="58" y="368" width="466" height="20" rx="7" fill="#2a2a3e" ${s(2.8)}/>
  <rect x="138" y="264" width="252" height="110" rx="52" fill="${boiler}" ${s(3.4)}/>
  <path d="M156 288 Q262 268 372 288" fill="none" stroke="#ffffff66" stroke-width="13" stroke-linecap="round"/>
  ${[196, 262, 328].map((x) => `<path d="M${x} 266 L${x} 372" stroke="#c98a2b" stroke-width="7"/>`).join("")}
  <g transform="translate(262 303)">
    <ellipse cx="0" cy="0" rx="36" ry="25" fill="${m["express-0"] ? "#e3d3f2" : "#fdf3d9"}" ${s(3)}/>
    <ellipse cx="0" cy="0" rx="29" ry="19" fill="none" stroke="${m["express-0"] ? "#5e2a7a" : "#c98a2b"}" stroke-width="3.4"/>
    ${star(0, 0, 13, m["express-0"] ? "#7c3aed" : "#c1272d")}
  </g>
  <rect x="150" y="336" width="240" height="38" rx="12" fill="${m["express-0"] ? "#5e2a7a" : "#1e5d44"}" ${s(2.8)}/>
  ${[176, 216, 256, 296, 336, 368].map((x) => `<circle cx="${x}" cy="355" r="4" fill="#f6c945"/>`).join("")}
  <ellipse cx="122" cy="319" rx="42" ry="58" fill="#2a2a3e" ${s(3.4)}/>
  <ellipse cx="122" cy="319" rx="30" ry="45" fill="#3a3a52" ${s(2.6)}/>
  ${star(122, 319, 17, "#f6c945")}
  ${[0, 60, 120, 180, 240, 300].map((a) =>
    `<circle cx="${122 + 34 * Math.cos(a * Math.PI / 180)}" cy="${319 + 50 * Math.sin(a * Math.PI / 180)}" r="3.6" fill="#c9a86a"/>`).join("")}
  <g>
    <path d="M146 268 L154 196 L186 196 L194 268Z" fill="#2a2a3e" ${s(3)}/>
    <path d="M142 196 L198 196 L190 172 L150 172Z" fill="#3a3a52" ${s(3)}/>
    <ellipse cx="170" cy="170" rx="26" ry="8" fill="#12121f" ${s(2.6)}/>
    <rect x="150" y="238" width="40" height="10" fill="#c1272d"/>
  </g>
  <g>
    <path d="M238 268 Q240 224 266 222 Q292 224 294 268Z" fill="#c98a2b" ${s(3)}/>
    <ellipse cx="266" cy="224" rx="17" ry="7" fill="#e8b13c" ${s(2.4)}/>
    <circle cx="266" cy="212" r="7" fill="#f6c945" ${s(2.2)}/>
  </g>
  ${m["express-6"] ? `<g>
    <path d="M306 268 L306 222 Q306 208 322 208 Q338 208 338 222 L338 268" fill="none" stroke="#5e3a1e" stroke-width="7" stroke-linecap="round"/>
    <path d="M322 208 L322 216" stroke="#5e3a1e" stroke-width="5" stroke-linecap="round"/>
    <g transform="translate(322 234)">
      <path d="M-16-16 L16-16 L10 16 L-10 16Z" fill="#2a2a3e" ${s(2.6)}/>
      <path d="M-11-10 L11-10 L7 10 L-7 10Z" fill="#ffe9a8"/>
      <circle cx="0" cy="0" r="6" fill="#f59b23"/>
      <path d="M-18-16 L18-16 L10-24 L-10-24Z" fill="#a02334" ${s(2.4)}/>
    </g>
  </g>` : `
  <g>
    <path d="M306 268 L306 222 Q306 208 322 208 Q338 208 338 222 L338 268" fill="none" stroke="#5e3a1e" stroke-width="7" stroke-linecap="round"/>
    <g transform="translate(322 232)">
      <path d="M0-20 Q17-16 17 8 L22 18 L-22 18 L-17 8 Q-17-16 0-20Z" fill="#e8b13c" ${s(2.8)}/>
      <circle cx="0" cy="24" r="6.4" fill="#c98a2b" ${s(2.2)}/>
      <path d="M-12-8 Q-14 4-10 12" fill="none" stroke="#fff3d9" stroke-width="4.4" stroke-linecap="round"/>
    </g>
  </g>`}
  <path d="M352 268 L352 226 M364 268 L364 234" stroke="#c98a2b" stroke-width="8" stroke-linecap="round"/>
  <circle cx="352" cy="222" r="6" fill="#e8b13c" ${s(2)}/><circle cx="364" cy="230" r="5" fill="#e8b13c" ${s(2)}/>
  <g>
    <path d="M96 262 L96 240" stroke="#5e3a1e" stroke-width="7" stroke-linecap="round"/>
    <rect x="78" y="202" width="36" height="42" rx="8" fill="#2a2a3e" ${s(2.8)}/>
    <circle cx="96" cy="223" r="13" fill="#ffe9a8" ${s(2.4)}/>
    <path d="M72 202 L120 202 L110 188 L82 188Z" fill="#a02334" ${s(2.4)}/>
  </g>
  <g>
    <rect x="390" y="202" width="126" height="172" fill="#a02334" ${s(3.4)}/>
    <path d="M390 300 L516 300" stroke="#7a1f24" stroke-width="6"/>
    <rect x="404" y="220" width="98" height="92" rx="14" fill="#fdf3d9" ${s(3)}/>
    <rect x="404" y="220" width="98" height="92" rx="14" fill="none" stroke="#7a4a12" stroke-width="5"/>
    <g transform="translate(448 282)">
      <path d="M-26 30 Q0 20 26 30 L30 34 L-30 34Z" fill="#274b73" ${s(2.4)}/>
      <circle cx="0" cy="0" r="34" fill="#e07b2a" ${s(3)}/>
      <path d="M-30-18 L-34-42 L-12-30Z M30-18 L34-42 L12-30Z" fill="#e07b2a" ${s(2.6)}/>
      <ellipse cx="0" cy="14" rx="17" ry="13" fill="#fdf6e3"/>
      ${eye(-12, -4, 4)}${eye(12, -4, 4)}
      <path d="M-5 8 L5 8 L0 14Z" fill="#40200e"/>
      <path d="M-8 19 Q0 24 8 19" fill="none" ${s(2.4)}/>
      ${cheek(-22, 8, 6.4)}${cheek(22, 8, 6.4)}
      <path d="M-32-18 Q-35-54 0-56 Q35-54 32-18 Q0-29-32-18Z" fill="${cap}" ${s(2.8)}/>
      <ellipse cx="0" cy="-17" rx="38" ry="7.4" fill="${cap}" ${s(2.6)}/>
      <circle cx="0" cy="-38" r="6.4" fill="#f6c945" ${s(2)}/>
    </g>
    <path d="M378 208 Q448 176 528 208 L520 226 Q448 200 386 226Z" fill="#2a2a3e" ${s(3.2)}/>
    ${m["express-1"] ? `<g transform="translate(448 160) scale(1.14)">
      <ellipse cx="0" cy="8" rx="24" ry="22" fill="#8a5a33" ${s(2.8)}/>
      <path d="M-18-6 L-22-24 L-6-14Z M18-6 L22-24 L6-14Z" fill="#6b4a2a" ${s(2.4)}/>
      <circle cx="-10" cy="-2" r="11" fill="#f6e3c2" ${s(2.2)}/><circle cx="10" cy="-2" r="11" fill="#f6e3c2" ${s(2.2)}/>
      ${eye(-10, -2, 3.8)}${eye(10, -2, 3.8)}
      <path d="M-5 8 L5 8 L0 15Z" fill="#40200e"/>
      <path d="M-20 12 Q-30 24-18 30 M20 12 Q30 24 18 30" fill="none" stroke="#6b4a2a" stroke-width="7" stroke-linecap="round"/>
      <path d="M-10 29 L-10 35 M10 29 L10 35" stroke="#e8a13c" stroke-width="4.4" stroke-linecap="round"/>
    </g>` : `<g transform="translate(448 160)">
      <path d="M0 34 L0-26" stroke="#5e3a1e" stroke-width="6" stroke-linecap="round"/>
      <path d="M-34-12 L26-12" stroke="#5e3a1e" stroke-width="5" stroke-linecap="round"/>
      <path d="M26-12 L8-22 L12-12 L8-2Z" fill="#c1272d" ${s(2.4)}/>
      <path d="M-34-12 L-18-20 L-20-12 L-18-4Z" fill="#f6c945" ${s(2.4)}/>
      <circle cx="0" cy="-12" r="6" fill="#c98a2b" ${s(2.2)}/>
      ${star(0, -34, 11, "#f6c945")}
      <path d="M-14 34 L14 34" stroke="#5e3a1e" stroke-width="6" stroke-linecap="round"/>
    </g>`}
    ${m["express-7"] ? `<g transform="translate(448 348)">
      <circle cx="0" cy="0" r="23" fill="#274b73" ${s(2.8)}/>
      <circle cx="0" cy="0" r="23" fill="none" stroke="#f6c945" stroke-width="3.6" stroke-dasharray="5 5"/>
      ${star(0, 0, 14.5, "#f6c945")}
    </g>` : `<g transform="translate(448 348)">
      <circle cx="0" cy="0" r="23" fill="#fdf3d9" ${s(2.8)}/>
      <circle cx="0" cy="0" r="17" fill="none" stroke="#a02334" stroke-width="3.2"/>
      <text x="0" y="9" text-anchor="middle" font-size="26" font-weight="bold" fill="#a02334" font-family="Georgia,serif">7</text>
    </g>`}
    <path d="M516 240 L540 240 L540 374 L516 374Z" fill="#7a1f24" ${s(2.8)}/>
    <rect x="522" y="262" width="13" height="44" rx="6" fill="#5e3a1e"/>
  </g>
  ${wheel(128, 448, 30, 18)}${wheel(192, 448, 30, -12)}
  ${wheel(262, 422, 56, 0)}${wheel(360, 422, 56, m["express-8"] ? 42 : 0)}
  <path d="M128 448 L262 422 L360 422" fill="none" stroke="#5e6b7a" stroke-width="10" stroke-linecap="round"/>
  <circle cx="128" cy="448" r="7" fill="#c98a2b" ${s(2.2)}/><circle cx="262" cy="422" r="8" fill="#c98a2b" ${s(2.2)}/><circle cx="360" cy="422" r="8" fill="#c98a2b" ${s(2.2)}/>
  <path d="M196 388 A66 66 0 0 1 328 388 M294 388 A66 66 0 0 1 426 388" fill="none" stroke="#1e5d44" stroke-width="13"/>
  <rect y="502" width="${W}" height="86" fill="#8a7a68"/>
  <rect y="502" width="${W}" height="10" fill="#fdf3d9"/>
  ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<path d="M${i * 82} 512 L${i * 82 - 18} 588" stroke="#6b5a48" stroke-width="4"/>`).join("")}
  <path d="M0 548 L574 548" stroke="#6b5a48" stroke-width="4"/>
  <ellipse cx="88" cy="574" rx="58" ry="8" fill="#0000002a"/>
  ${suitcase(84, 548, 92, "#7a4a2a", "#40200e")}
  ${suitcase(88, 502, 70, "#2e7d9c", "#274b73")}
  ${m["express-2"] ? `<ellipse cx="150" cy="566" rx="38" ry="7" fill="#0000002a"/>${suitcase(150, 538, 72, "#c1272d", "#7a1f24")}`
    : `<ellipse cx="150" cy="566" rx="36" ry="7" fill="#0000002a"/>
  <g transform="translate(150 538)">
    <path d="M-27 24 L-27-12 Q-27-24 0-24 Q27-24 27-12 L27 24Z" fill="#2e9c8c" ${s(2.8)}/>
    <path d="M-27-8 L27-8" stroke="#fdf3d9" stroke-width="7"/>
    <path d="M0-24 L0 24" stroke="#c1272d" stroke-width="7"/>
    <path d="M-12-24 Q0-36 12-24" fill="none" ${s(3.2)}/>
    <circle cx="0" cy="8" r="6" fill="#f6c945" ${s(2)}/>
  </g>`}
  <g transform="translate(262 540)">
    <ellipse cx="0" cy="34" rx="62" ry="8" fill="#0000002a"/>
    <rect x="-58" y="-6" width="116" height="13" rx="6" fill="#8a5a2b" ${s(2.6)}/>
    <rect x="-58" y="-34" width="116" height="11" rx="5" fill="#a06a35" ${s(2.4)}/>
    <path d="M-48-23 L-48-6 M48-23 L48-6 M-48 7 L-52 32 M48 7 L52 32" stroke="#5e3a1e" stroke-width="8" stroke-linecap="round"/>
    <g transform="translate(28 -22)">
      <ellipse cx="0" cy="4" rx="19" ry="13" fill="#2a2a3e" ${s(2.4)}/>
      <circle cx="14" cy="-8" r="11" fill="#2a2a3e" ${s(2.4)}/>
      <path d="M6-16 L4-27 L14-20Z M20-16 L24-26 L26-15Z" fill="#2a2a3e" ${s(2)}/>
      ${eye(11, -9, 2.6)}${eye(19, -9, 2.6)}
      <path d="M-18 6 Q-34 0-32-14" fill="none" stroke="#2a2a3e" stroke-width="6" stroke-linecap="round"/>
    </g>
  </g>
  <ellipse cx="492" cy="566" rx="34" ry="7" fill="#0000002a"/>
  ${m["express-3"] ? `<g transform="translate(492 532)">
    <path d="M-24-18 L24-18 L18 28 L-18 28Z" fill="#a06a35" ${s(2.8)}/>
    <path d="M-12-18 L-9 28 M0-18 L0 28 M12-18 L9 28" stroke="#7a4a26" stroke-width="4"/>
    <path d="M-23-6 L23-6 M-20 16 L20 16" stroke="#5e6b7a" stroke-width="6"/>
    <path d="M-24-18 Q0-44 24-18" fill="none" ${s(3.2)}/>
    <circle cx="-8" cy="-20" r="9" fill="#e07b2a" ${s(2.2)}/><circle cx="9" cy="-21" r="9" fill="#e07b2a" ${s(2.2)}/>
  </g>` : churn(492, 530, 1.16)}
  ${churn(540, 540, 0.88)}
  <g transform="translate(404 544)">
    <rect x="-30" y="-22" width="60" height="44" rx="6" fill="#a06a35" ${s(2.8)}/>
    <path d="M-30-6 L30-6 M-30 9 L30 9" stroke="#7a4a26" stroke-width="5"/>
    ${[-17, 0, 17].map((x) => `<circle cx="${x}" cy="-28" r="10" fill="#e07b2a" ${s(2.2)}/>`).join("")}
  </g>
  ${Array.from({ length: 18 }, (_, i) => `<path d="M${14 + i * 32} 588 q3-22 9-30 M${20 + i * 32} 588 q-2-18-8-26" fill="none" stroke="#2e5d44" stroke-width="4.4" stroke-linecap="round" opacity=".8"/>`).join("")}
  <path d="M0 588 L0 536 Q40 562 34 588Z M574 588 L574 536 Q534 562 540 588Z" fill="#274b3a" opacity=".85"/>
  ${[[120, 470], [452, 462], [300, 486]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="17" fill="#ffffff" opacity=".5"/><circle cx="${x + 16}" cy="${y - 8}" r="12" fill="#ffffff" opacity=".42"/>`).join("")}`;
}


// ---------- generic painted pictures ----------
const MOTIF_ART = {
  burrow: (a) => `<path d="M0 470 Q120 330 287 322 Q454 330 574 470 L574 588 L0 588Z" fill="#7fae5a"/><path d="M0 510 Q180 430 360 486 Q480 520 574 496 L574 588 L0 588Z" fill="#5d8c3f"/><g transform="translate(492 330)"><rect x="-9" y="-30" width="18" height="110" fill="#6b4a2a" ${s(2.6)}/><circle cx="0" cy="-86" r="62" fill="#4e7d46" ${s(3)}/><circle cx="-44" cy="-48" r="40" fill="#5d9c3f" ${s(2.8)}/><circle cx="44" cy="-48" r="40" fill="#5d9c3f" ${s(2.8)}/>${[[-20,-96],[18,-70],[0,-120]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="9" fill="#c1272d" ${s(2)}/>`).join("")}</g><circle cx="287" cy="330" r="132" fill="#a06a35" ${s(3.4)}/><circle cx="287" cy="345" r="86" fill="#6b4a2a" ${s(3)}/><circle cx="287" cy="345" r="86" fill="none" stroke="#e8b13c" stroke-width="7" stroke-dasharray="4 14"/><rect x="196" y="150" width="72" height="62" rx="30" fill="#bfe3ef" ${s(3)}/><path d="M232 150 L232 212 M196 181 L268 181" ${s(3)}/><rect x="188" y="210" width="88" height="12" rx="5" fill="#8a5a2b" ${s(2.4)}/>${element("cat", 287, 400, 1.5, "#e07b2a")}${element("cup", 420, 430, 1.1, a)}${element("flower", 140, 470, 1.2, "#e56b9f")}${[64,120,452,508].map((x,i)=>element("flower",x,536,0.85,["#f6c945","#e56b9f","#fdf3d9","#e07b2a"][i])).join("")}<path d="M28 500 Q90 486 150 498 M424 498 Q492 486 548 500" fill="none" stroke="#fdf3d9" stroke-width="6" stroke-linecap="round"/>${[44,86,128,440,482,524].map((x)=>`<rect x="${x}" y="478" width="10" height="38" rx="5" fill="#fdf3d9" ${s(2)}/>`).join("")}`,
  cake: (a) => `${[0, 1, 2, 3].map((i) => `<rect x="${150 + i * 26}" y="${400 - i * 66}" width="${274 - i * 52}" height="68" rx="14" fill="${["#f6c9d9", "#fdf3d9", "#f2a0c0", "#fdf3d9"][i]}" ${s(3)}/><path d="M${150 + i * 26} ${414 - i * 66} q17 20 34 0 q17 20 34 0 q17 20 34 0 q17 20 34 0 q17 20 34 0 q17 20 34 0 q17 20 34 0 q17 20 34 0" fill="none" stroke="${a}" stroke-width="7"/>`).join("")}${element("candle", 287, 150, 1.3, a)}${element("cat", 120, 479, 1.2, "#8a8a9c")}<ellipse cx="287" cy="482" rx="196" ry="20" fill="#fdf6e3" ${s(2.8)}/><ellipse cx="287" cy="476" rx="150" ry="14" fill="#f6c9d9"/>${[[196,404],[287,338],[378,404],[240,270],[334,270]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="13" fill="#c1272d" ${s(2.2)}/><path d="M${x} ${y-12} q4-12 14-14" fill="none" stroke="#3f7d3a" stroke-width="3.6" stroke-linecap="round"/>`).join("")}<rect x="70" y="500" width="434" height="18" rx="8" fill="#8a5a2b" ${s(2.6)}/><path d="M92 518 L482 518 L464 562 L110 562Z" fill="#fdf3d9" ${s(2.4)}/>${element("bird", 460, 470, 1.1, "#3f9cd4")}`,
  train: (a) => `<rect x="70" y="300" width="300" height="110" rx="16" fill="#3f7d5a" ${s(3.4)}/><rect x="370" y="330" width="140" height="80" rx="14" fill="${a}" ${s(3.4)}/><rect x="96" y="226" width="54" height="80" rx="10" fill="#2e5d44" ${s(3)}/><ellipse cx="123" cy="216" rx="38" ry="16" fill="#2a2a3e" ${s(2.8)}/>${[130, 200, 270, 340, 440].map((x) => `<circle cx="${x}" cy="436" r="27" fill="#2a2a3e" ${s(3)}/><circle cx="${x}" cy="436" r="10" fill="#c98a2b"/>`).join("")}${[110, 180, 250].map((x) => `<rect x="${x}" y="326" width="52" height="48" rx="8" fill="#bfe3ef" ${s(2.8)}/>`).join("")}${element("cat", 136, 350, 0.8, "#e07b2a")}<path d="M30 470 L544 470 M30 492 L544 492" stroke="#6b4a2a" stroke-width="7"/>${cloud(440, 120, 1)}${cloud(140, 90, 0.8)}`,
  frost: (a) => `<path d="M0 420 Q287 380 574 420 L574 588 L0 588Z" fill="#ffffff"/>${[[86, 438, 1.15], [150, 420, .85], [488, 438, 1.15], [424, 420, .85]].map(([x, y, k]) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0-110 L30-52 L14-52 L36-8 L-36-8 L-14-52 L-30-52Z" fill="#2e5d44" ${s(2.6)}/><path d="M0-110 L14-80 L-14-80Z" fill="#ffffff"/></g>`).join("")}<ellipse cx="120" cy="486" rx="110" ry="22" fill="#e8f2f8"/><ellipse cx="462" cy="486" rx="110" ry="22" fill="#e8f2f8"/><g transform="translate(287 330)"><ellipse cx="0" cy="60" rx="86" ry="70" fill="#fff" ${s(3.2)}/><circle cx="0" cy="-40" r="54" fill="#fff" ${s(3.2)}/>${eye(-17, -48, 4.4)}${eye(17, -48, 4.4)}<path d="M0-36 L44-28 L0-20Z" fill="#e07b2a" ${s(2.4)}/>${cheek(-30, -28, 8)}${cheek(30, -28, 8)}<path d="M-52-84 L52-84 L42-140 L-42-140Z" fill="#2a2a3e" ${s(3)}/><rect x="-44" y="-98" width="88" height="13" fill="${a}"/><path d="M-40 40 Q0 62 40 40 L34 76 Q0 94-34 76Z" fill="${a}" ${s(2.8)}/></g>${[80, 160, 430, 500].map((x, i) => element("star", x, 110 + i * 40, 0.7, "#bfe3ef")).join("")}${element("bird", 110, 470, 1.1, "#2a2a3e")}${element("cat", 470, 479, 1.1, "#8a8a9c")}`,
  puddle: (a) => `${cloud(150, 110, 1.3)}${cloud(420, 90, 1.1)}${Array.from({ length: 26 }, (_, i) => `<path d="M${30 + i * 21} ${170 + (i % 4) * 26} l-9 26" stroke="#bfe3ef" stroke-width="4" stroke-linecap="round"/>`).join("")}<ellipse cx="287" cy="490" rx="230" ry="58" fill="#7db8cc" ${s(3)}/><ellipse cx="287" cy="482" rx="170" ry="38" fill="#a8d8ea"/>${element("umbrella", 287, 300, 2.4, "#c1272d")}${element("cat", 287, 420, 1.4, "#e07b2a")}${element("fish", 150, 500, 0.9, a)}${element("boat", 440, 486, 0.9, "#e8b13c")}`,
  hats: (a) => `<rect x="90" y="120" width="394" height="360" rx="18" fill="#fdf3d9" ${s(3.2)}/><rect x="112" y="238" width="350" height="11" rx="5" fill="#8a5a2b" ${s(2.2)}/><rect x="112" y="388" width="350" height="11" rx="5" fill="#8a5a2b" ${s(2.2)}/>${[170, 287, 404, 170, 404].map((x, i) => `<circle cx="${x}" cy="${i < 3 ? 232 : 382}" r="7" fill="#c98a2b" ${s(2)}/>`).join("")}<ellipse cx="287" cy="482" rx="52" ry="9" fill="#00000020"/>${[170, 287, 404].map((x, i) => element("hat", x, 210, 1.7, ["#c1272d", "#274b73", "#5d9c3f"][i])).join("")}${[170, 404].map((x, i) => element("hat", x, 360, 1.7, ["#e8b13c", "#8a4a9c"][i])).join("")}${element("cat", 287, 420, 1.6, "#f2a0c0")}`,
  glasshouse: (a) => `<path d="M90 500 L90 300 Q90 110 287 96 Q484 110 484 300 L484 500Z" fill="#dff2e2" ${s(3.4)}/>${[160, 230, 344, 414].map((x) => `<path d="M${x} 500 L${x} 190 Q${x} 130 287 118" fill="none" stroke="#4e7d46" stroke-width="5"/>`).join("")}<path d="M90 300 L484 300 M90 400 L484 400" stroke="#4e7d46" stroke-width="5"/>${element("flower", 180, 430, 1.6, "#e56b9f")}${element("flower", 400, 430, 1.6, "#e8b13c")}${element("cat", 287, 460, 1.3, "#e07b2a")}${element("bird", 287, 220, 1.1, a)}`,
  dragon: (a) => `<circle cx="470" cy="110" r="42" fill="#f6e3c2" ${s(3)}/><g transform="translate(258 344) scale(.84)"><path d="M-150 120 Q-170 0-60-40 Q60-80 120-10 Q170 60 110 120Z" fill="#4db37d" ${s(3.6)}/><ellipse cx="0" cy="60" rx="78" ry="62" fill="#f6e3c2"/>${[0, 1, 2].map((i) => `<path d="M-62 ${34 + i * 30} Q0 ${52 + i * 30} 62 ${34 + i * 30}" fill="none" stroke="#d9c49a" stroke-width="6"/>`).join("")}<circle cx="96" cy="-72" r="52" fill="#63c78f" ${s(3.4)}/><path d="M62-112 L48-152 L84-128Z M122-116 L128-156 L142-120Z" fill="#f6c945" ${s(2.8)}/>${eye(80, -80, 5)}${eye(116, -80, 5)}<ellipse cx="98" cy="-52" rx="24" ry="16" fill="#cdeeb4"/><circle cx="90" cy="-56" r="3.6" fill="#40200e"/><circle cx="106" cy="-56" r="3.6" fill="#40200e"/>${cheek(64, -58, 8)}${cheek(132, -58, 8)}<path d="M-120-30 Q-210-110-160-180 Q-90-140-70-70Z" fill="#2e7d54" ${s(3.2)}/></g><ellipse cx="287" cy="540" rx="216" ry="14" fill="#00000030"/><rect x="92" y="464" width="390" height="20" rx="8" fill="#8a5a2b" ${s(2.8)}/><path d="M104 484 L470 484 L452 528 L122 528Z" fill="#fdf3d9" ${s(2.6)}/>${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${122 + i * 55} 528 A27 16 0 0 0 ${177 + i * 55} 528Z" fill="${i % 2 ? "#fdf3d9" : a}" ${s(2)}/>`).join("")}<ellipse cx="190" cy="462" rx="42" ry="11" fill="#fdf6e3" ${s(2.4)}/><ellipse cx="190" cy="458" rx="30" ry="8" fill="#e07b2a"/><ellipse cx="384" cy="462" rx="42" ry="11" fill="#fdf6e3" ${s(2.4)}/><ellipse cx="384" cy="458" rx="30" ry="8" fill="#c1272d"/>${element("candle", 287, 430, 0.95, a)}${element("cup", 128, 442, 0.9, a)}${element("cat", 462, 434, 0.95, "#8a8a9c")}`,
  whale: (a) => `${waveRow(430, "#2e7d9c", 10)}${waveRow(490, "#3590b0", 9)}<g transform="translate(287 360)"><path d="M-210 30 Q-190-70-40-84 Q150-96 200-20 Q226 30 160 52 Q0 84-160 58 Q-206 50-210 30Z" fill="#4a7d9c" ${s(3.6)}/><path d="M196-16 L256-64 L250 6 L262 44 L204 34Z" fill="#3a6b8a" ${s(3.2)}/><path d="M-190 34 Q0 84 170 40 Q60 74-80 66 Q-170 58-190 34Z" fill="#d8f0f7"/>${eye(-150, 6, 5)}${cheek(-128, 20, 8)}<path d="M-176 26 Q-150 38-124 28" fill="none" ${s(3)}/><path d="M-40-82 Q-46-130-80-142 M-20-84 Q-16-136 14-150 M0-84 Q14-130 44-140" fill="none" stroke="#bfe6f2" stroke-width="8" stroke-linecap="round"/></g><g transform="translate(287 250)"><rect x="-52" y="-8" width="104" height="72" fill="#fdf3d9" ${s(3)}/><path d="M-64-8 L0-56 L64-8Z" fill="${a}" ${s(3)}/><rect x="-14" y="22" width="28" height="42" fill="#8a5a2b" ${s(2.6)}/></g><g transform="translate(168 268) scale(.62)"><rect x="-52" y="-8" width="104" height="72" fill="#fdf3d9" ${s(3)}/><path d="M-64-8 L0-56 L64-8Z" fill="#274b73" ${s(3)}/><rect x="-14" y="22" width="28" height="42" fill="#8a5a2b" ${s(2.6)}/></g><g transform="translate(406 262) scale(.55)"><rect x="-52" y="-8" width="104" height="72" fill="#f6e3c2" ${s(3)}/><path d="M-64-8 L0-56 L64-8Z" fill="#2e7d54" ${s(3)}/><rect x="-14" y="22" width="28" height="42" fill="#8a5a2b" ${s(2.6)}/></g>${cloud(96,110,0.85)}${cloud(486,96,0.75)}${element("fish", 110, 520, 1, "#e8b13c")}${element("boat", 470, 500, 0.9, "#c1272d")}`,
  toadstool: (a) => `${[[70, 452, 1.1, "#e8b13c"], [500, 462, 1.25, "#2e9c8c"], [392, 500, .95, "#e56b9f"], [96, 512, .9, "#8a4a9c"]].map(([x, y, k, c]) => element("mushroom", x, y, k, c)).join("")}${[[120, 160], [250, 110], [430, 140], [510, 230], [60, 260]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="11" fill="#ffe9a8" opacity=".3"/><circle cx="${x}" cy="${y}" r="4" fill="#f6c945"/>`).join("")}${element("mushroom", 170, 330, 3.1, "#c1272d")}${element("mushroom", 420, 380, 2.6, "#e07b2a")}${element("mushroom", 300, 470, 1.8, "#8a4a9c")}${element("cat", 470, 500, 1.1, "#8a8a9c")}${element("bird", 110, 150, 1, "#f6c945")}${[90, 220, 360, 490].map((x) => element("flower", x, 540, 0.9, "#e56b9f")).join("")}`,
  remedies: (a) => `<rect x="80" y="110" width="414" height="380" rx="14" fill="#3a2a4e" ${s(3.2)}/>${[210, 320, 430].map((y) => `<rect x="100" y="${y}" width="374" height="12" fill="#8a5a2b"/>`).join("")}${[150, 230, 310, 390].map((x, i) => `<g transform="translate(${x} 170)"><rect x="-24" y="-34" width="48" height="66" rx="12" fill="${["#7fd4a8", "#e56b9f", "#3f9cd4", "#f6c945"][i]}" ${s(2.8)}/><rect x="-10" y="-50" width="20" height="18" fill="#6b4a2a" ${s(2.2)}/>${star(0, 0, 11, "#fdf6e3")}</g>`).join("")}${[190, 287, 384].map((x, i) => element(["mushroom", "flower", "moon"][i], x, 282, 1.15, ["#c1272d", "#e56b9f", a][i])).join("")}${[128,446].map((x)=>`<path d="M${x} 110 L${x} 150" stroke="#c9a86a" stroke-width="4"/><path d="M${x} 150 Q${x-24} 184 ${x-8} 216 Q${x} 196 ${x} 216 Q${x+2} 196 ${x+10} 216 Q${x+26} 182 ${x} 150Z" fill="#3f7d3a" ${s(2.4)}/>`).join("")}<circle cx="287" cy="300" r="150" fill="#ffe9a8" opacity=".12"/>${element("cat", 287, 400, 1.4, "#2a2a3e")}${element("candle", 448, 462, 0.95, a)}${element("mushroom", 126, 470, 0.95, "#c1272d")}`,
  pumpkin: (a) => `${[[-196, 96, 52], [196, 96, 58], [-150, 128, 36], [152, 128, 38]].map(([x, y, r]) => `<g transform="translate(${287 + x} ${350 + y})"><ellipse cx="0" cy="0" rx="${r}" ry="${r * 0.8}" fill="#d96a1e" ${s(3)}/><path d="M0 ${-r * 0.8} Q4 ${-r * 1.05} 16 ${-r * 1.08}" fill="none" stroke="#5d9c3f" stroke-width="7" stroke-linecap="round"/></g>`).join("")}<g transform="translate(287 350)"><ellipse cx="0" cy="0" rx="148" ry="118" fill="#e07b2a" ${s(3.8)}/>${[-92, -46, 46, 92].map((x) => `<path d="M${x} -108 Q${x * 1.25} 0 ${x} 108" fill="none" stroke="#c95f16" stroke-width="7"/>`).join("")}<path d="M-8-138 Q0-178 34-186 Q30-150 14-134Z" fill="#5d9c3f" ${s(3)}/>${eye(-56, -30, 7)}${eye(56, -30, 7)}${cheek(-96, 16, 13)}${cheek(96, 16, 13)}<path d="M-60 34 Q0 84 60 34" fill="none" ${s(5)}/></g>${element("cat", 110, 500, 1.2, "#2a2a3e")}${element("bird", 470, 180, 1.1, "#8a5a2b")}${element("apple", 470, 500, 1.1, "#c1272d")}`,
  snail: (a) => `<g transform="translate(270 360)"><path d="M-190 110 Q-200 40-90 30 L90 30 Q190 34 196 74 Q198 112 150 114 L-140 114 Q-186 114-190 110Z" fill="#f2c49b" ${s(3.4)}/><circle cx="-30" cy="-40" r="128" fill="#c98a5a" ${s(3.8)}/><path d="M-30-40 m-96 0 a96 96 0 1 1 96 96 a70 70 0 1 0-70-70 a44 44 0 1 1 44 44 a20 20 0 1 0-20-20" fill="none" stroke="#8a5a2b" stroke-width="9"/><g transform="translate(-30 -40)"><rect x="-44" y="-30" width="88" height="62" fill="#fdf3d9" ${s(2.8)}/><path d="M-54-30 L0-72 L54-30Z" fill="${a}" ${s(2.8)}/><rect x="-12" y="0" width="24" height="32" fill="#8a5a2b" ${s(2.2)}/></g><path d="M150 30 Q176-40 150-84 M182 36 Q220-26 204-76" fill="none" stroke="#f2c49b" stroke-width="13" stroke-linecap="round"/>${eye(150, -90, 7)}${eye(206, -82, 7)}${smile(172, 66, 13)}${cheek(140, 56, 9)}</g>${element("flower", 90, 520, 1.1, "#e56b9f")}${element("bird", 479, 150, 1, "#3f9cd4")}`,
  library: (a) => `${[90, 200, 310, 420].map((x) => `<rect x="${x}" y="100" width="86" height="390" fill="#5e3a1e" ${s(3)}/>${[190, 280, 370].map((y) => `<rect x="${x + 6}" y="${y}" width="74" height="9" fill="#8a5a2b"/>`).join("")}`).join("")}${Array.from({ length: 36 }, (_, i) => { const shelf = Math.floor(i / 9), k = i % 9; const x = 98 + shelf * 110 + (k % 3) * 26, y = 118 + Math.floor(k / 3) * 90; return `<rect x="${x}" y="${y}" width="20" height="66" rx="3" fill="${["#c1272d", "#274b73", "#5d9c3f", "#e8b13c", "#8a4a9c", a][i % 6]}" ${s(2)}/>`; }).join("")}<g transform="translate(287 430)"><circle cx="0" cy="-30" r="42" fill="#e56b4a" ${s(3.2)}/>${eye(-14, -38, 5)}${eye(14, -38, 5)}${smile(0, -18, 10)}${cheek(-26, -20, 8)}${cheek(26, -20, 8)}${[-1, 1].map((d) => `<path d="M${d * 30} 6 Q${d * 84} 26 ${d * 76} 70" fill="none" stroke="#e56b4a" stroke-width="17" stroke-linecap="round"/><path d="M${d * 20} 16 Q${d * 52} 52 ${d * 40} 84" fill="none" stroke="#d94f30" stroke-width="14" stroke-linecap="round"/>`).join("")}</g>`,
  balloon: (a) => `${[[150, 200, "#c1272d", 1.15], [330, 150, "#3f9cd4", 1.35], [470, 250, "#e8b13c", 1], [220, 360, "#e56b9f", 0.9]].map(([x, y, c, k]) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0-86 Q62-86 62-24 Q62 30 0 52 Q-62 30-62-24 Q-62-86 0-86Z" fill="${c}" ${s(3.2)}/><path d="M0-86 Q30-50 30 6 Q30 36 0 52 Q-30 36-30 6 Q-30-50 0-86Z" fill="#fdf3d9" opacity=".85"/><path d="M-24 44 L-18 74 M24 44 L18 74" ${s(2.6)}/><rect x="-24" y="74" width="48" height="36" rx="6" fill="#a06a35" ${s(2.8)}/></g>`).join("")}${element("cat", 330, 232, 0.95, "#e07b2a")}${cloud(90, 430, 1)}${cloud(479, 460, 1.1)}`,
  clock: (a) => `${[[150, 200, 1.5], [400, 170, 1.2], [287, 360, 2], [120, 440, 1], [470, 420, 1.1]].map(([x, y, k], i) => `<path d="M${x} ${y - 28 * k - 26} L${x - 14 * k} ${y - 20 * k} M${x} ${y - 28 * k - 26} L${x + 14 * k} ${y - 20 * k}" stroke="#c9a86a" stroke-width="3.4"/><circle cx="${x}" cy="${y - 28 * k - 28}" r="6" fill="#c98a2b" ${s(2)}/>` + element("clock", x, y, k, ["#c1272d", "#274b73", a, "#5d9c3f", "#8a4a9c"][i])).join("")}${element("cat", 287, 520, 1.1, "#8a8a9c")}${element("key", 460, 300, 1, "#e8b13c")}`,
  moon: (a) => `<circle cx="400" cy="140" r="96" fill="#ffe9a8" opacity=".28"/><circle cx="400" cy="140" r="66" fill="#f6e3c2" ${s(3.4)}/><circle cx="378" cy="122" r="13" fill="#e8d3a8"/><circle cx="424" cy="162" r="10" fill="#e8d3a8"/>${[80, 160, 250, 500].map((x, i) => element("star", x, 90 + i * 44, 0.75, "#f6c945")).join("")}<path d="M0 440 Q180 390 340 436 Q470 470 574 436 L574 588 L0 588Z" fill="#7d9c5a"/><g transform="translate(240 430)"><ellipse cx="0" cy="0" rx="96" ry="62" fill="#fdf6e3" ${s(3.4)}/><ellipse cx="-40" cy="-16" rx="34" ry="26" fill="#2a2a3e"/><ellipse cx="44" cy="18" rx="30" ry="22" fill="#2a2a3e"/><circle cx="104" cy="-34" r="40" fill="#fdf6e3" ${s(3.2)}/><ellipse cx="76" cy="-58" rx="17" ry="10" fill="#f2a0c0" ${s(2.4)} transform="rotate(-24 76 -58)"/><ellipse cx="132" cy="-58" rx="17" ry="10" fill="#f2a0c0" ${s(2.4)} transform="rotate(24 132 -58)"/>${eye(92, -40, 4.4)}${eye(118, -40, 4.4)}<ellipse cx="105" cy="-18" rx="19" ry="14" fill="#f6c9d9" ${s(2.4)}/><circle cx="98" cy="-18" r="3.4" fill="#b03a6b"/><circle cx="112" cy="-18" r="3.4" fill="#b03a6b"/><rect x="-64" y="52" width="17" height="42" fill="#fdf6e3" ${s(2.6)}/><rect x="40" y="52" width="17" height="42" fill="#fdf6e3" ${s(2.6)}/></g><g><rect x="52" y="330" width="128" height="112" fill="#7a2a34" ${s(3)}/><path d="M38 330 L116 272 L194 330Z" fill="#4a1a2e" ${s(3)}/><rect x="92" y="378" width="48" height="64" fill="#5e1220" ${s(2.6)}/><path d="M92 378 L140 442 M140 378 L92 442" stroke="#f6e3c2" stroke-width="5"/><rect x="102" y="318" width="28" height="28" fill="#ffe9a8" ${s(2.4)}/></g>${[0,1,2,3,4,5,6,7].map((i)=>`<rect x="${196+i*48}" y="452" width="9" height="44" rx="4" fill="#6b4a2a" ${s(2)}/>`).join("")}<path d="M196 466 L574 458 M196 486 L574 480" stroke="#8a5a2b" stroke-width="6"/><g transform="translate(392 516)"><path d="M-24-18 L24-18 L18 24 L-18 24Z" fill="#b9c9d9" ${s(2.6)}/><ellipse cx="0" cy="-18" rx="24" ry="7" fill="#fdf6e3" ${s(2.2)}/><path d="M-24-18 Q0-44 24-18" fill="none" ${s(2.8)}/></g><path d="M452 548 Q470 496 512 492 Q548 498 556 548Z" fill="#e8b13c" ${s(2.8)}/><path d="M470 540 Q486 510 510 506 M492 544 Q504 518 526 514" fill="none" stroke="#c98a2b" stroke-width="5"/>${element("cat", 470, 500, 1, "#8a8a9c")}`,
  honey: (a) => `${Array.from({ length: 19 }, (_, i) => { const col = i % 5, row = Math.floor(i / 5); const x = 120 + col * 84 + (row % 2) * 42, y = 150 + row * 76; return `<polygon points="${x},${y - 44} ${x + 40},${y - 22} ${x + 40},${y + 22} ${x},${y + 44} ${x - 40},${y + 22} ${x - 40},${y - 22}" fill="${["#f6c945", "#e8a13c", "#f9d976"][i % 3]}" ${s(3)}/>`; }).join("")}<g transform="translate(287 330)"><ellipse cx="0" cy="0" rx="52" ry="44" fill="#f6c945" ${s(3.4)}/><path d="M-30-36 Q-20 0-30 36 M6-44 Q14 0 6 44" fill="none" stroke="#40200e" stroke-width="13"/><ellipse cx="-8" cy="-52" rx="30" ry="17" fill="#ffffffaa" ${s(2.4)} transform="rotate(-18 -8 -52)"/><ellipse cx="30" cy="-54" rx="26" ry="15" fill="#ffffffaa" ${s(2.4)} transform="rotate(16 30 -54)"/>${eye(34, -8, 4.6)}${smile(40, 8, 8)}${cheek(24, 6, 7)}</g>${element("flower", 100, 520, 1.1, "#e56b9f")}${element("flower", 479, 520, 1.1, "#c1272d")}`,
  stars: (a) => `${Array.from({ length: 30 }, (_, i) => element("star", 40 + (i * 67) % 500, 60 + (i * 53) % 240, 0.42, "#f6c945")).join("")}<circle cx="96" cy="110" r="40" fill="#f6e3c2" ${s(3)}/>${[70, 200, 340, 460].map((x, i) => `<g transform="translate(${x} 470)"><rect x="-56" y="-70" width="112" height="120" fill="${["#4a3a6b", "#5e3a5e", "#3a4a7d", "#6b3a4a"][i]}" ${s(3)}/><path d="M-66-70 L0-122 L66-70Z" fill="#2a2a4e" ${s(3)}/><rect x="-34" y="-44" width="26" height="32" fill="#ffe9a8" ${s(2.4)}/><rect x="12" y="-44" width="26" height="32" fill="#ffe9a8" ${s(2.4)}/><rect x="-13" y="2" width="26" height="48" fill="#8a5a2b" ${s(2.4)}/></g>`).join("")}${element("cat", 287, 340, 1.05, "#2a2a3e")}`,
  lighthouse: (a) => `${waveRow(470, "#2e5d7d", 10)}${waveRow(524, "#3590b0", 9)}<g transform="translate(287 300)"><path d="M-56 190 L-38-110 L38-110 L56 190Z" fill="#fdf6e3" ${s(3.4)}/><path d="M-48 96 L48 96 L42 20 L-42 20Z M-40-52 L40-52 L38-110 L-38-110Z" fill="${a}"/><rect x="-30" y="-160" width="60" height="52" rx="8" fill="#ffe9a8" ${s(3)}/><path d="M-42-160 L0-202 L42-160Z" fill="#2a2a3e" ${s(3)}/><circle cx="0" cy="-134" r="15" fill="#f59b23"/><path d="M-30-140 L-240-190 L-240-84Z M30-140 L240-190 L240-84Z" fill="#ffe9a855"/><rect x="-16" y="120" width="32" height="70" rx="14" fill="#8a5a2b" ${s(2.8)}/></g>${element("boat", 120, 500, 1.05, "#c1272d")}${element("bird", 460, 150, 1.05, "#ffffff")}${cloud(120, 110, 0.95)}`,
  oak: (a) => `<path d="M252 588 Q262 420 238 330 L336 330 Q312 420 322 588Z" fill="#7a4a26" ${s(3.4)}/>${[[287, 190, 150], [150, 260, 104], [424, 260, 104], [210, 130, 96], [370, 130, 96]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#5d8c3f" ${s(3.2)}/>`).join("")}${[[200, 180], [360, 160], [287, 260], [150, 300], [430, 300]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="17" fill="#69b84a"/>`).join("")}<g transform="translate(287 430)"><rect x="-58" y="-64" width="116" height="96" rx="14" fill="#a06a35" ${s(3.2)}/><path d="M-70-64 L0-118 L70-64Z" fill="${a}" ${s(3.2)}/><circle cx="0" cy="-24" r="24" fill="#ffe9a8" ${s(2.8)}/><path d="M0-48 L0 0 M-24-24 L24-24" ${s(2.6)}/><rect x="-15" y="0" width="30" height="32" fill="#6b4a2a" ${s(2.4)}/></g>${element("bird", 130, 470, 1.05, "#3f9cd4")}${element("cat", 460, 500, 1.05, "#e07b2a")}`,
  candle: (a) => `<circle cx="287" cy="290" r="196" fill="#57163a"/><circle cx="287" cy="290" r="196" fill="none" stroke="#e8b13c" stroke-width="5" stroke-dasharray="3 16"/><ellipse cx="287" cy="496" rx="104" ry="15" fill="#6b3410" ${s(2.8)}/><rect x="278" y="500" width="18" height="52" fill="#4a2008" ${s(2.2)}/><ellipse cx="287" cy="556" rx="58" ry="10" fill="#6b3410" ${s(2.4)}/><ellipse cx="287" cy="562" rx="76" ry="9" fill="#00000033"/>${element("candle", 287, 320, 4.4, a)}${[110, 200, 380, 470].map((x, i) => element("star", x, 120 + i * 36, 0.7, "#f6c945")).join("")}<rect x="52" y="522" width="470" height="16" rx="7" fill="#6b3410" ${s(2.6)}/><g transform="translate(120 522)"><rect x="-52" y="-22" width="104" height="22" rx="5" fill="#274b73" ${s(2.4)}/><rect x="-44" y="-42" width="88" height="20" rx="5" fill="#a02334" ${s(2.4)}/><rect x="-36" y="-60" width="72" height="18" rx="5" fill="#2e7d54" ${s(2.4)}/></g>${element("candle", 452, 478, 1.05, "#c1272d")}${element("candle", 392, 492, 0.8, "#2e9c8c")}${[[150,180],[424,160],[110,300],[470,300],[190,110],[390,96]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="13" fill="#ffe9a8" opacity=".3"/><circle cx="${x}" cy="${y}" r="4.6" fill="#f6c945"/>`).join("")}${element("cat", 120, 452, 1.0, "#2a2a3e")}${element("bird", 500, 420, 0.95, "#b9d2e8")}`,
};

function generic(lot, forgery, dealt) {
  const rand = rng(lot.seed);
  const deco = Array.from({ length: 16 }, () => {
    const x = 30 + rand() * (W - 60), y = 36 + rand() * 180;
    return rand() < 0.5 ? star(x, y, 6 + rand() * 6, "#ffffff66") : `<circle cx="${x}" cy="${y}" r="${3 + rand() * 4}" fill="#ffffff55"/>`;
  }).join("");
  // Layered mini-scene backdrop, so every catalogue cover reads as a
  // place with depth — far silhouette, mid layer, grounded foreground
  // — never a subject pasted on flat colour. Outdoor lots get hills,
  // a tree line and two cloud/star layers; interiors get panelled
  // walls, arched windows and a floor. The subject paints over it.
  const INTERIOR = new Set(["hats", "remedies", "library", "clock", "cake"]);
  const NIGHT = new Set(["dragon", "toadstool", "moon", "candle", "remedies", "library", "clock"]);
  const pineSil = (x, y, k, c, o) => `<g transform="translate(${x} ${y}) scale(${k})" opacity="${o}"><path d="M0-92 L25-42 L12-42 L31-4 L-31-4 L-12-42 L-25-42Z" fill="${c}"/><rect x="-4" y="-14" width="8" height="16" fill="${c}"/></g>`;
  const bunting = `<path d="M-8 104 Q287 168 582 98" fill="none" stroke="#40200e" stroke-width="3" opacity=".55"/>
    ${Array.from({ length: 9 }, (_, i) => {
      const x = 36 + i * 63, y = 112 + Math.sin(i / 8 * Math.PI) * 30;
      return `<path d="M${x - 17} ${y} L${x + 17} ${y - 3} L${x} ${y + 30}Z" fill="${[lot.accent, "#f6c945", "#fdf3d9"][i % 3]}" opacity=".92" ${s(2)}/>`;
    }).join("")}`;
  let backdrop;
  if (INTERIOR.has(lot.motif)) {
    backdrop = `
    ${Array.from({ length: 8 }, (_, i) => `<rect x="${i * 74}" y="0" width="37" height="452" fill="${i % 2 ? "#ffffff" : "#000000"}" opacity=".055"/>`).join("")}
    <path d="M36 420 L36 190 Q36 118 96 112 Q156 118 156 190 L156 420Z M418 420 L418 190 Q418 118 478 112 Q538 118 538 190 L538 420Z" fill="#ffffff" opacity=".16"/>
    <path d="M36 420 L36 190 Q36 118 96 112 Q156 118 156 190 L156 420 M418 420 L418 190 Q418 118 478 112 Q538 118 538 190 L538 420" fill="none" stroke="#40200e" stroke-width="4" opacity=".28"/>
    <path d="M96 114 L96 420 M478 114 L478 420 M36 268 L156 268 M418 268 L538 268" stroke="#40200e" stroke-width="3.4" opacity=".2"/>
    ${bunting}
    <rect y="420" width="${W}" height="34" fill="#000000" opacity=".16"/>
    <path d="M0 420 L574 420" stroke="#40200e" stroke-width="4" opacity=".3"/>`;
  } else {
    backdrop = `
    <circle cx="${lot.n % 2 ? 492 : 82}" cy="104" r="76" fill="${lot.accent}" opacity=".2"/>
    <circle cx="${lot.n % 2 ? 492 : 82}" cy="104" r="46" fill="#ffe9a8" opacity="${NIGHT.has(lot.motif) ? 0.32 : 0.55}"/>
    ${NIGHT.has(lot.motif) ? deco : `<g opacity=".5">${cloud(120, 92, 1.05)}${cloud(468, 76, 0.9)}</g>${cloud(292, 58, 0.72)}`}
    <path d="M0 386 Q120 292 268 348 Q410 402 574 322 L574 470 L0 470Z" fill="${lot.ground}" opacity=".34"/>
    <path d="M0 424 Q150 344 320 398 Q460 442 574 392 L574 486 L0 486Z" fill="${lot.ground}" opacity=".52"/>
    ${pineSil(44, 430, 1.05, lot.ground, 0.62)}${pineSil(104, 414, 0.78, lot.ground, 0.55)}
    ${pineSil(530, 430, 1.05, lot.ground, 0.62)}${pineSil(472, 412, 0.74, lot.ground, 0.55)}`;
  }
  const ground = `<path d="M0 452 Q160 416 320 448 Q470 476 574 446 L574 588 L0 588Z" fill="${lot.ground}"/>
    <path d="M0 500 Q200 470 400 496 Q500 510 574 494 L574 588 L0 588Z" fill="#00000018"/>
    <ellipse cx="287" cy="528" rx="190" ry="30" fill="#ffffff" opacity=".12"/>
    ${Array.from({ length: 22 }, (_, i) => `<ellipse cx="${26 + ((i * 53) % 522)}" cy="${486 + ((i * 29) % 84)}" rx="${7 + (i % 3) * 4}" ry="3.4" fill="#000000" opacity=".14"/>`).join("")}
    <path d="M0 588 L0 528 Q54 506 96 540 Q60 566 84 588Z M574 588 L574 528 Q520 506 478 540 Q514 566 490 588Z" fill="#000000" opacity=".2"/>`;
  const art = (MOTIF_ART[lot.motif] || MOTIF_ART.burrow)(lot.accent);
  // Mini-scene dressing for every cover: a mid layer behind the subject
  // (hedge + fence outdoors, rug + side tables indoors) and a foreground
  // frame in front of it (bunting, corner foliage, scattered blooms), so
  // no thumb is a giant subject pasted on flat colour. All of it hugs
  // the edges and floor — pool slips stay clear of it.
  const mid = ["whale", "puddle"].includes(lot.motif)
    ? `${waveRow(448, "#ffffff", 8)}<path d="M0 452 Q140 430 300 448 Q450 464 574 446 L574 486 L0 486Z" fill="#ffffff" opacity=".22"/>
       ${Array.from({ length: 12 }, (_, i) => `<ellipse cx="${40 + i * 46}" cy="${462 + (i % 3) * 8}" rx="15" ry="3.4" fill="#ffffff" opacity=".5"/>`).join("")}`
    : INTERIOR.has(lot.motif)
    ? `<ellipse cx="287" cy="516" rx="216" ry="34" fill="${lot.accent}" opacity=".34"/>
       <ellipse cx="287" cy="516" rx="216" ry="34" fill="none" stroke="#fdf3d9" stroke-width="3" stroke-dasharray="12 9" opacity=".55"/>
       <ellipse cx="287" cy="516" rx="140" ry="21" fill="none" stroke="#fdf3d9" stroke-width="2.6" opacity=".45"/>
       ${[64, 510].map((x) => `<g transform="translate(${x} 470)"><rect x="-34" y="-8" width="68" height="10" rx="4" fill="#6b4a2a" ${s(2.2)}/><path d="M-26 2 L-30 52 M26 2 L30 52" stroke="#5e3a1e" stroke-width="7" stroke-linecap="round"/></g>`).join("")}
       ${[64, 510].map((x, i) => element(i ? "flower" : "candle", x, 428, 0.85, lot.accent)).join("")}`
    : `<path d="M0 452 Q90 416 190 444 Q300 472 410 442 Q500 420 574 448 L574 486 L0 486Z" fill="${lot.ground}" opacity=".55"/>
       ${Array.from({ length: 12 }, (_, i) => `<rect x="${18 + i * 48}" y="428" width="9" height="42" rx="4" fill="#6b4a2a" opacity=".75"/>`).join("")}
       <path d="M0 442 L574 436 M0 460 L574 454" stroke="#8a5a2b" stroke-width="5" opacity=".65"/>
       ${[52, 140, 434, 522].map((x, i) => `<g><circle cx="${x}" cy="446" r="24" fill="${lot.ground}" opacity=".8"/><circle cx="${x - 18}" cy="456" r="16" fill="${lot.ground}" opacity=".7"/>${[[-8, -8], [9, -3], [0, 8]].map(([dx, dy]) => `<circle cx="${x + dx}" cy="${446 + dy}" r="4.6" fill="${["#e56b9f", "#f6c945", "#fdf3d9"][i % 3]}"/>`).join("")}</g>`).join("")}`;
  const frame = `
    <path d="M-8 66 Q287 128 582 60" fill="none" stroke="#40200e" stroke-width="3" opacity=".5"/>
    ${Array.from({ length: 9 }, (_, i) => {
      const x = 36 + i * 63, y = 74 + Math.sin(i / 8 * Math.PI) * 27;
      return `<path d="M${x - 15} ${y} L${x + 15} ${y - 3} L${x} ${y + 26}Z" fill="${[lot.accent, "#f6c945", "#fdf3d9"][i % 3]}" opacity=".94" ${s(1.8)}/>`;
    }).join("")}
    <path d="M0 588 L0 492 Q52 526 66 588Z M574 588 L574 492 Q522 526 508 588Z" fill="#000000" opacity=".22"/>
    ${[30, 544].map((x) => `<g><circle cx="${x}" cy="548" r="30" fill="${lot.ground}" opacity=".9"/><circle cx="${x + (x < 287 ? 26 : -26)}" cy="562" r="21" fill="${lot.ground}" opacity=".8"/>${[[-10, -12], [12, -6], [0, 10]].map(([dx, dy]) => `<circle cx="${x + dx}" cy="${548 + dy}" r="5.4" fill="#e56b9f" ${s(1.6)}/>`).join("")}</g>`).join("")}
    ${Array.from({ length: 14 }, (_, i) => `<ellipse cx="${36 + (i * 79) % 504}" cy="${528 + (i * 23) % 48}" rx="6.4" ry="3.2" fill="${["#e56b9f", "#f6c945", "#fdf3d9"][i % 3]}" opacity=".8"/>`).join("")}`;
  // Pool-slip elements ride on top of the painting; the forgery applies
  // each dealt slip's change to its element.
  // Every pool prop is grounded: sky things fly (bird, balloon, moon,
  // star), a flag's pole is planted to the floor, a fish sits in a bowl,
  // and everything else rests on a little auction-room pedestal table
  // whose foot stands on the floor with a contact shadow. Nothing floats.
  const BASE = { lamp: 26, flag: 26, flower: 28, bird: 28, cup: 20, key: 20, ribbon: 32, mushroom: 31, balloon: 44, cat: 31, fish: 18, candle: 39, hat: 21, umbrella: 36, clock: 28, apple: 32, boat: 28, bell: 34, star: 26, moon: 34 };
  const AIR = new Set(["bird", "balloon", "moon", "star"]);
  const slips = dealt.filter((sl) => !sl.hero).map((sl) => {
    const changed = forgery[sl.id];
    if (sl.kind === "added" && !changed) return "";
    if (sl.kind === "taken" && changed) return "";
    const color = sl.kind === "recoloured" && changed ? sl.alt : sl.color;
    const flip = sl.kind === "turned" && changed ? -1 : 1;
    const art = element(sl.type, sl.x, sl.y, 0.92, color, flip);
    if (AIR.has(sl.type)) return art;
    const base = sl.y + (BASE[sl.type] ?? 28) * 0.92;
    const floor = 548;
    if (sl.type === "flag") {
      return `<path d="M${sl.x} ${base - 4} L${sl.x} ${floor}" stroke="#6b4a2a" stroke-width="6" stroke-linecap="round"/><ellipse cx="${sl.x}" cy="${floor + 4}" rx="26" ry="7" fill="#0000002e"/><ellipse cx="${sl.x}" cy="${floor}" rx="19" ry="6" fill="#8a5a2b" ${s(2)}/>${art}`;
    }
    const bowl = sl.type === "fish"
      ? `<path d="M${sl.x - 42} ${base - 16} Q${sl.x} ${base + 30} ${sl.x + 42} ${base - 16} Q${sl.x} ${base - 4} ${sl.x - 42} ${base - 16}Z" fill="#bfe6f2" opacity=".82" ${s(2.4)}/>` : "";
    const top = base + (sl.type === "fish" ? 20 : 3);
    const stand = top >= floor - 8
      ? `<ellipse cx="${sl.x}" cy="${top + 5}" rx="36" ry="8" fill="#0000002e"/>`
      : `<ellipse cx="${sl.x}" cy="${floor + 5}" rx="30" ry="8" fill="#0000002e"/>
         <path d="M${sl.x} ${top + 4} L${sl.x} ${floor}" stroke="#7a4a26" stroke-width="5.4" stroke-linecap="round"/>
         <ellipse cx="${sl.x}" cy="${floor}" rx="23" ry="7" fill="#8a5a2b" ${s(2)}/>`;
    const table = `<ellipse cx="${sl.x}" cy="${top + 3}" rx="40" ry="9" fill="#a06a35" ${s(2.2)}/><ellipse cx="${sl.x}" cy="${top}" rx="40" ry="9" fill="#c98a4a" ${s(2.2)}/><ellipse cx="${sl.x}" cy="${top - 1}" rx="27" ry="6" fill="#00000024"/>`;
    return `${stand}${table}${bowl}${art}`;
  }).join("");
  return `<defs><linearGradient id="sky-${lot.motif}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${lot.sky}"/><stop offset="1" stop-color="${lot.ground}"/>
  </linearGradient></defs>
  <rect width="${W}" height="${H}" fill="url(#sky-${lot.motif})"/>
  <rect width="${W}" height="452" fill="${lot.sky}" opacity=".72"/>
  ${backdrop}${ground}${mid}<g transform="translate(287 472) scale(.88) translate(-287 -472)">${art}</g>${frame}${slips}`;
}

// Render one picture. side: "left" (the true painting) or "right" (the
// forgery, with every dealt slip applied). Glass-reversed lots hang the
// forgery the other way round; head-over-heels lots hang it on its head.
export function sceneInner(lot, side, dealt) {
  const forgery = {};
  if (side === "right") for (const sl of dealt) forgery[sl.id] = true;
  const body = lot.motif === "market" ? market(forgery)
    : lot.motif === "express" ? express(forgery)
    : generic(lot, forgery, dealt);
  let transform = "";
  if (side === "right" && lot.way === "Glass-reversed") transform = ` transform="translate(${W} 0) scale(-1 1)"`;
  if (side === "right" && lot.way === "Head over heels") transform = ` transform="rotate(180 ${W / 2} ${H / 2})"`;
  const wet = side === "right" && lot.way === "Fresh varnish"
    ? `<rect width="${W}" height="${H}" fill="#ffffff" opacity=".14"/>${[90, 240, 400].map((x) => `<path d="M${x} 0 q6 90-2 170" stroke="#ffffff55" stroke-width="13" fill="none" stroke-linecap="round"/>`).join("")}` : "";
  const lantern = lot.way === "Candlelit"
    ? `<rect width="${W}" height="${H}" fill="#1a0a2e" opacity=".34"/><circle cx="${W / 2}" cy="${H / 2}" r="240" fill="#ffe9a8" opacity=".16"/>` : "";
  const cut = lot.way === "Quartered" && side === "right"
    ? `<path d="M${W / 2} 0 L${W / 2} ${H} M0 ${H / 2} L${W} ${H / 2}" stroke="#2a0a2e" stroke-width="7"/><path d="M${W / 2} 0 L${W / 2} ${H} M0 ${H / 2} L${W} ${H / 2}" stroke="#e8b13c" stroke-width="2.4" stroke-dasharray="9 8"/>` : "";
  return `<g${transform}>${body}</g>${wet}${lantern}${cut}`;
}

export function renderScene(lot, side, dealt) {
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${sceneInner(lot, side, dealt)}</svg>`;
}

// Catalogue cover for one lot: the painting itself, cropped to its
// subject band so each of the 18 covers reads at a glance. No pool
// props ride on the cover — the slips stay hidden until the lot opens.
export function renderThumb(lot) {
  return `<svg viewBox="0 84 574 372" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${sceneInner(lot, "left", [])}</svg>`;
}

// Where a slip sits on a given side, after the hanging is applied.
export function slipPos(lot, side, sl) {
  if (side === "right" && lot.way === "Glass-reversed") return { x: W - sl.x, y: sl.y };
  if (side === "right" && lot.way === "Head over heels") return { x: W - sl.x, y: H - sl.y };
  return { x: sl.x, y: sl.y };
}
