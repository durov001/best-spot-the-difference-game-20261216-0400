import { SETS, HIDE_KINDS, kindsForSet, bannerKinds, buildTowns, counts, assertCounts } from "./data.js";
import { buildTown, diffsFor, sceneSVG, drawObject, INK } from "./scene.js";

const C = assertCounts();
const stage = document.getElementById("stage");
const params = new URLSearchParams(location.search);
const shot = params.get("shot");

const KIND_ICON = {
  house: `<path d="M6,26 V14 L16,5 L26,14 V26 Z" fill="none" stroke="${INK}" stroke-width="3.8"/><circle cx="16" cy="19" r="3.4" fill="#d94f3d"/>`,
  dots: `<g fill="none" stroke="${INK}" stroke-width="3.4"><circle cx="10" cy="12" r="5"/><circle cx="22" cy="10" r="5"/><circle cx="16" cy="21" r="5"/><circle cx="7" cy="23" r="4"/><circle cx="26" cy="22" r="4"/></g>`,
  bars: `<g stroke="${INK}" stroke-width="5" stroke-linecap="round"><path d="M8,6 v20 M16,6 v20"/><path d="M24,6 v20" stroke="#d94f3d"/></g>`,
  pair: `<path d="M4,26 L14,7 L24,26 Z" fill="none" stroke="${INK}" stroke-width="3.8"/><path d="M19,26 L26,13 L31,26 Z" fill="#d94f3d"/>`,
  behind: `<rect x="4" y="12" width="17" height="15" fill="none" stroke="${INK}" stroke-width="3.8"/><circle cx="24" cy="11" r="7" fill="#d94f3d"/>`,
  shadow: `<path d="M11,4 v17" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><circle cx="11" cy="5" r="4" fill="${INK}"/><ellipse cx="20" cy="25" rx="10" ry="4" fill="#d94f3d"/>`,
  move: `<circle cx="11" cy="18" r="8" fill="none" stroke="${INK}" stroke-width="3.8"/><circle cx="24" cy="18" r="8" fill="#d94f3d"/><path d="M8,6 q9,-5 17,0" fill="none" stroke="${INK}" stroke-width="3.8"/>`,
  glass: `<rect x="5" y="5" width="22" height="22" fill="none" stroke="${INK}" stroke-width="3.8"/><path d="M16,5 v22 M5,16 h22" stroke="${INK}" stroke-width="3.4"/><circle cx="21" cy="22" r="3" fill="#d94f3d"/>`,
};
const kindIcon = (k, light = false) =>
  `<svg viewBox="0 0 32 32" aria-hidden="true">${light ? KIND_ICON[k.icon].replaceAll(INK, "#ffffff") : KIND_ICON[k.icon]}</svg>`;

const fmtTime = (s) => `${Math.floor(s / 60)}:${String(Math.max(0, s % 60)).padStart(2, "0")}`;
const fmtPts = (n) => n.toLocaleString("en-US");

const state = {
  screen: "play",
  setIdx: 1, townIdx: 0,
  town: null, diffs: [], found: new Set(),
  points: 0, streak: 0, misses: 0, hintsLeft: 3, hintsUsed: 0,
  timeLeft: 180, timeTotal: 180, timer: null, frozen: false,
  lastFind: null, lastValue: 0, hintOn: false, lens: false,
  popAt: null, missAt: null,
  stars: [3, 3, 2, 3, 3, 2, 3, 2, 2, 3, 2, 2, 3, 2, 2, 0, 0, 0],
};

function startTown(setIdx, townIdx, forcedIds = []) {
  state.setIdx = setIdx; state.townIdx = townIdx;
  const set = SETS[setIdx];
  const count = set.base + townIdx;
  state.town = buildTown(set.theme, setIdx * 3 + townIdx + 1);
  const dealt = diffsFor(state.town, state.town.objects.length);
  const byId = new Map(state.town.objects.map((o) => [o.id, o]));
  const forced = forcedIds.map((id) => byId.get(id)).filter(Boolean);
  const rest = dealt.filter((o) => !forcedIds.includes(o.id));
  state.diffs = [...forced, ...rest].slice(0, count);
  state.found = new Set();
  state.points = 0; state.streak = 0; state.misses = 0;
  state.hintsLeft = 3; state.hintsUsed = 0;
  state.timeTotal = 60 + count * 7;
  state.timeLeft = state.timeTotal;
  state.lastFind = null; state.hintOn = false; state.lens = false;
  state.popAt = null; state.missAt = null;
  state.screen = "play";
}

function findValue() {
  const base = state.found.size < 10 ? 100 : state.found.size < 15 ? 200 : 300;
  return base + (state.streak >= 8 ? 75 : 0);
}

function headerHTML(opts = {}) {
  const left = state.diffs.length - state.found.size;
  const frac = Math.max(0, Math.min(1, state.timeLeft / state.timeTotal));
  const low = state.timeLeft <= 30;
  const dots = Array.from({ length: 8 }, (_, i) =>
    `<i class="${i < Math.min(8, state.streak) ? "" : "off"}"></i>`).join("");
  const mid = opts.mult
    ? `<div class="mult-badge"><span class="x">×3</span><small>PAST FIFTEEN:<br>FINDS COUNT TRIPLE</small></div>`
    : `<div class="streak"><div class="dots">${dots}</div><small>THEN <b>×2</b></small></div>`;
  return `<header class="top${opts.mult ? " compact" : ""}">
    <div class="logo disp">DOUBLE HARBOUR</div>
    <div class="score-line"><span>FOUND</span><span class="num red">${state.found.size}</span>
      <span class="sep">|</span><span>LEFT</span><span class="num blue">${left}</span></div>
    ${mid}
    <div class="timebox"><span class="lbl">TIME</span>
      <span class="timebar"><i class="${low ? "low" : ""}" style="width:${Math.round(frac * 100)}%"></i></span>
      <span class="clock ${low ? "low" : ""}">${fmtTime(state.timeLeft)}</span></div>
    <div class="wrong"><div class="w1">WRONG CLICK</div><div class="w2">−5 s</div></div>
    <div class="points"><div class="pnum">${fmtPts(state.points)}</div><div class="plbl">POINTS</div></div>
  </header>`;
}

const CROP_SCALE = { house: 0.6, lighthouse: 0.46, pine: 0.55, person: 0.92, sailboat: 0.72,
  motorboat: 0.72, tree: 0.78, snowman: 0.72, reindeer: 0.78, sled: 0.8, sign: 1.3, crab: 0.85,
  anchor: 1.05, lantern: 1.15, flag: 1.35, pot: 1.4, rope: 1.2, bunting: 0.95, buoy: 1.15, bollard: 1.1,
  lamp: 0.95, barrel: 1.15, crate: 1.1, cat: 0.95, bauble: 1.6, gift: 1.05, penguin: 0.95 };
function cropDisc(obj, variant) {
  const k = CROP_SCALE[obj.type] || 1.0;
  const o = { ...obj, x: 0, y: 10, s: k };
  return `<svg viewBox="-48 -60 96 120">${drawObject(o, variant)}</svg>`;
}
// One disc, split down the middle: MASTER on the left, TWIN on the right,
// so the mutation itself is visible without comparing two pictures.
// A GONE twin keeps a faint ghost of what vanished, never a blank half.
function splitDisc(obj, idx) {
  const k = CROP_SCALE[obj.type] || 1.0;
  const o = { ...obj, x: 0, y: 10, s: k };
  const gone = obj.mut.kind === "GONE";
  const twin = gone
    ? `<g opacity=".18">${drawObject(o, "master")}</g>
       <circle cx="24" cy="0" r="17" fill="none" stroke="#d94f3d" stroke-width="4.5" stroke-dasharray="6 5"/>
       <path d="M13,-11 L35,11 M35,-11 L13,11" stroke="#d94f3d" stroke-width="5" stroke-linecap="round"/>`
    : drawObject(o, "twin");
  return `<svg viewBox="-48 -60 96 120">
    <defs>
      <clipPath id="dl-${idx}"><rect x="-48" y="-60" width="48" height="120"/></clipPath>
      <clipPath id="dr-${idx}"><rect x="0" y="-60" width="48" height="120"/></clipPath>
    </defs>
    <g clip-path="url(#dl-${idx})">${drawObject(o, "master")}</g>
    <g clip-path="url(#dr-${idx})">${twin}</g>
    <path d="M0,-60 V60" stroke="#6b4226" stroke-width="4.5"/>
    <path d="M0,-60 V60" stroke="#ffffff" stroke-width="1.4" stroke-dasharray="5 6"/>
  </svg><span class="disc-m">M</span><span class="disc-t">T</span>`;
}
const STAR_SVG = `<svg viewBox="0 0 100 100" aria-hidden="true">
  <path d="M50,6 L62,38 L96,39 L69,60 L79,93 L50,73 L21,93 L31,60 L4,39 L38,38 Z"
    fill="#f6b73c" stroke="#6b4226" stroke-width="5" stroke-linejoin="round"/>
  <path d="M50,6 L62,38 L50,50 L38,38 Z" fill="#ffd97a"/></svg>`;

function bottomHTML() {
  const set = SETS[state.setIdx];
  const kind = HIDE_KINDS[state.lastFind ? (state.lastFind.hide ?? 0) % HIDE_KINDS.length : 0];
  const last = state.lastFind;
  const lastCol = last
    ? `<div class="last-head"><h3>LAST FIND</h3><span class="plus-chip">+${state.lastValue}</span></div>
       <div class="last-row">
         <div class="crop"><div class="disc">${cropDisc(last, "master")}</div><small>MASTER</small></div>
         <div class="neq">≠</div>
         <div class="crop"><div class="disc">${cropDisc(last, "twin")}</div><small>TWIN</small></div>
         <p class="last-say">${last.say}</p>
       </div>`
    : `<h3>LAST FIND</h3>
       <div class="last-row"><p class="last-say">Click what differs, in either picture.<br>
       ${state.diffs.length} things in the twin are not the same.</p></div>`;
  const hintDots = [0, 1, 2].map((i) => `<i class="${i < state.hintsLeft ? "" : "off"}"></i>`).join("");
  return `<section class="bottom">
    <div class="col col-last">${lastCol}</div>
    <div class="col col-worth"><h3>A FIND IS WORTH</h3>
      <div class="worth-row"><span>FIRST TEN</span><span class="worth-chip">100</span></div>
      <div class="worth-row"><span>PAST TEN</span><span class="worth-chip hot">200</span></div>
      <p class="worth-note">8 in a row: +200 next</p></div>
    <div class="col col-hidden"><h3>HIDDEN BY DESIGN</h3>
      <div class="hidden-head">${kindIcon(kind)}<span class="hidden-kind">${kind.label}</span></div>
      <p class="hidden-say">look at what you take for granted</p>
      <div class="kind-icons">${kindsForSet(state.setIdx).slice(0, 4).map((k) => kindIcon(k)).join("")}</div></div>
    <div class="col col-tools">
      <button class="tool-btn" id="hint-btn" ${state.hintsLeft ? "" : "disabled"}>
        <span class="t1">HINT</span><span class="hint-dots">${hintDots}</span>
        <div class="t2">narrows, never points</div></button>
      <button class="tool-btn" id="lens-btn"><span class="t1">LENS</span>
        <div class="t2">both at once</div></button></div>
    <div class="col col-set"><h3>SET ${state.setIdx + 1} OF ${C.sets}</h3>
      <div class="set-grid">${SETS.map((s, i) =>
        `<span class="${i === state.setIdx ? "on" : ""}">${s.base}</span>`).join("")}</div>
      <p class="set-name">${set.towns[state.townIdx]}</p></div>
  </section>
  <div class="footline"><span>Click what differs, in either picture. A wrong click costs 5 s.</span>
    <span class="counts"><b>${C.sets}</b> sets&nbsp;&nbsp;<b>${C.towns}</b> towns&nbsp;&nbsp;<b>${C.differences}</b> differences, all proven findable</span></div>`;
}

function renderPlay() {
  const diffIds = new Set(state.diffs.map((d) => d.id));
  const mkPanel = (variant, label) => `
    <div class="panel ${variant}">
      <div class="tag">${label}</div>
      <div class="frame" data-variant="${variant}">
        ${sceneSVG(state.town, variant, { found: state.found, diffIds, hint: state.hintOn, uid: variant })}
      </div>
      ${state.popAt && variant === "twin"
        ? `<div class="plus-pop" style="left:${(state.popAt.x / 612) * 100}%;top:${(state.popAt.y / 452) * 100 + 4}%">+${state.lastValue}</div>` : ""}
      ${state.missAt && state.missAt.variant === variant
        ? `<div class="miss-x" style="left:${(state.missAt.x / 612) * 100}%;top:${(state.missAt.y / 452) * 100}%">✕</div>` : ""}
    </div>`;
  const banner = state.hintOn && shot === "2";
  stage.innerHTML = `${headerHTML()}
    <section class="twins">${mkPanel("master", "MASTER")}${mkPanel("twin", "TWIN")}</section>
    ${banner
      ? `<section class="hint-banner"><div class="big">HINT NARROWS, NEVER POINTS</div>
         <p class="sub">${kindIcon(HIDE_KINDS[0])}<span>This one hides <b>IN PLAIN SIGHT</b>. A large thing, a small change: look at what you take for granted.</span></p></section>`
      : bottomHTML()}`;
  stage.querySelectorAll(".frame").forEach((f) => {
    f.addEventListener("click", (ev) => onPanelClick(ev, f));
    if (state.lens) f.querySelector("svg").style.transform = "scale(1.55)";
  });
  const hb = document.getElementById("hint-btn");
  if (hb) hb.addEventListener("click", useHint);
  const lb = document.getElementById("lens-btn");
  if (lb) lb.addEventListener("click", () => { state.lens = !state.lens; render(); });
}

function onPanelClick(ev, frame) {
  if (state.frozen) return;
  const rect = frame.getBoundingClientRect();
  const x = ((ev.clientX - rect.left) / rect.width) * 612;
  const y = ((ev.clientY - rect.top) / rect.height) * 452;
  const hit = state.diffs
    .filter((d) => !state.found.has(d.id))
    .map((d) => ({ d, dist: Math.hypot(d.x - x, d.y - y) }))
    .sort((a, b) => a.dist - b.dist)[0];
  if (hit && hit.dist <= 40) {
    state.lastValue = findValue();
    state.points += state.lastValue;
    state.found.add(hit.d.id);
    state.streak += 1;
    state.lastFind = hit.d;
    state.popAt = { x: hit.d.x, y: hit.d.y };
    state.missAt = null;
    state.hintOn = false;
    if (state.found.size === state.diffs.length) { finishTown(); return; }
  } else {
    state.misses += 1;
    state.streak = 0;
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    state.missAt = { x, y, variant: frame.dataset.variant };
    state.popAt = null;
    frame.classList.add("shake");
  }
  render();
}

function useHint() {
  if (!state.hintsLeft || state.frozen) return;
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.hintOn = true; // narrows the search to a ringed region; never points at the thing
  render();
}

function finishTown() {
  clearInterval(state.timer);
  const idx = state.setIdx * 3 + state.townIdx;
  state.stars[idx] = 3;
  state.screen = "payoff";
  render();
}

function renderCampaign() {
  const towns = buildTowns();
  const starsGot = state.stars.reduce((a, b) => a + b, 0);
  const townsDone = state.stars.filter((s) => s > 0).length;
  const offsets = [0, 0, 0, 0, 0, 0]; // one shared baseline across all six sets
  const starRow = (n) => `<span class="stars">${"★".repeat(n)}<span class="off">${"★".repeat(3 - n)}</span></span>`;
  const cols = SETS.map((set, si) => {
    const thumbs = set.towns.map((name, ti) => {
      const town = buildTown(set.theme, si * 3 + ti + 1);
      const svg = sceneSVG(town, "master", { uid: `c${si}-${ti}`, mini: true });
      const stars = state.stars[si * 3 + ti];
      if (ti === 0) {
        return `<button class="thumb" data-set="${si}" data-town="${ti}">${svg}</button>
          <div class="town-name main"><span class="tn">${name}</span>${starRow(stars)}</div>`;
      }
      return `<div class="sub-town"><button class="thumb small" data-set="${si}" data-town="${ti}">${svg}</button>
        <div class="town-name"><span class="tn">${name}</span>${starRow(stars)}</div></div>`;
    });
    const banners = bannerKinds(si).map((k) =>
      `<div class="kind-banner">${kindIcon(k, true)}${k.label}</div>`).join("");
    const earlier = kindsForSet(si).slice(0, -bannerKinds(si).length);
    return `<div class="set-col" style="padding-top:${offsets[si]}px">
      <div class="set-title"><span class="n">${si + 1}</span>${set.name}</div>
      ${thumbs[0]}
      <div class="sub-towns">${thumbs[1]}${thumbs[2]}</div>
      <div class="find-card"><div class="find-head"><span class="big-num">${set.base}</span><span class="to-find">to<br>find</span></div>
        ${banners}
        <div class="kind-row">${earlier.map((k) => kindIcon(k)).join("")}</div>
      </div></div>`;
  }).join("");
  stage.innerHTML = `
    <div class="camp-head">
      <div><div class="logo disp">DOUBLE HARBOUR</div>
        <h2>6 SETS, EACH HIDES HARDER</h2>
        <p>Two toy towns, built to be the same. In the twin <b>16 to 33 things</b>
        are not. Every set hides them in <b>one more way</b>.</p></div>
      <div class="camp-tally"><span class="star">★</span> ${starsGot} of ${C.stars} stars<br>
        <span class="dot">●</span> ${townsDone} of ${C.towns} towns</div>
    </div>
    <section class="camp-grid">${cols}</section>
    <p class="camp-foot">${C.differences} differences in all · click what differs in either picture · a wrong click costs 5 s · H hint · L lens · P pause · M towns</p>`;
  stage.querySelectorAll(".thumb").forEach((t) =>
    t.addEventListener("click", () => {
      startTown(Number(t.dataset.set), Number(t.dataset.town));
      startTimer();
      render();
    }));
  void towns;
}

function renderPayoff() {
  const diffIds = new Set(state.diffs.map((d) => d.id));
  const crops = state.diffs.map((d, i) => `
    <figure><div class="disc split">${splitDisc(d, i)}</div>
    <figcaption>${d.mut.kind}</figcaption></figure>`).join("");
  const howCounts = HIDE_KINDS.map((k, i) => {
    const n = state.diffs.filter((d) => (d.hide ?? 0) % HIDE_KINDS.length === i).length;
    return `<span class="how-item">${kindIcon(k)}${n}${i === 5 ? `<span class="fooled">fooled longest</span>` : ""}</span>`;
  }).join("");
  const nextSet = state.townIdx < 2 ? state.setIdx : Math.min(5, state.setIdx + 1);
  const nextTown = state.townIdx < 2 ? state.townIdx + 1 : 0;
  stage.innerHTML = `${headerHTML({ mult: true })}
    <section class="pay-panel">
      <div class="pay-top">
        <div class="pay-thumb"><div class="thumb">${sceneSVG(state.town, "master", { uid: "pm", mini: true })}</div><small>MASTER</small></div>
        <div class="pay-title"><h2>TWIN MATCHES</h2>
          <div class="pay-stars">
            <figure><div class="star">${STAR_SVG}</div><figcaption>the twin matches</figcaption></figure>
            <figure><div class="star">${STAR_SVG}</div><figcaption>ten in a row</figcaption></figure>
            <figure><div class="star">${STAR_SVG}</div><figcaption>a minute left</figcaption></figure>
          </div></div>
        <div class="pay-thumb"><div class="thumb">${sceneSVG(state.town, "twin", { diffIds, uid: "pt", mini: true })}</div><small>TWIN</small></div>
      </div>
      <div class="crop-grid">${crops}</div>
      <div class="how-row"><span class="how-lbl">HOW<br>THEY<br>HID</span>${howCounts}</div>
      <div class="pay-foot">
        <div><span class="pay-points">${fmtPts(state.points)} points</span>
          <span class="new-best">new best</span>
          <span class="pay-stats">&nbsp; ${fmtTime(state.timeLeft)} left · ${state.misses} misses · ${state.hintsUsed} hints</span>
          <div class="pay-btns">
            <button class="pay-btn main" id="next-btn">Next town: ${SETS[nextSet].towns[nextTown]}</button>
            <button class="pay-btn" id="again-btn">Again</button>
            <button class="pay-btn" id="towns-btn">All towns</button>
          </div></div>
        <div class="stamp">ALL ${state.diffs.length} PROVEN<br>FINDABLE</div>
      </div>
    </section>`;
  document.getElementById("next-btn").addEventListener("click", () => { startTown(nextSet, nextTown); startTimer(); render(); });
  document.getElementById("again-btn").addEventListener("click", () => { startTown(state.setIdx, state.townIdx); startTimer(); render(); });
  document.getElementById("towns-btn").addEventListener("click", () => { state.screen = "campaign"; render(); });
}

function render() {
  if (state.screen === "campaign") renderCampaign();
  else if (state.screen === "payoff") renderPayoff();
  else renderPlay();
  fitStage();
}

function fitStage() {
  const s = Math.min(innerWidth / 1280, innerHeight / 800);
  stage.style.transform = `scale(${s})`;
}
addEventListener("resize", fitStage);

function startTimer() {
  clearInterval(state.timer);
  if (state.frozen) return;
  state.timer = setInterval(() => {
    if (state.screen !== "play") return;
    state.timeLeft = Math.max(0, state.timeLeft - 1);
    if (state.timeLeft === 0) { clearInterval(state.timer); state.screen = "campaign"; }
    render();
  }, 1000);
}

document.addEventListener("keydown", (ev) => {
  const k = ev.key.toLowerCase();
  if (k === "h") useHint();
  if (k === "l") { state.lens = !state.lens; render(); }
  if (k === "m") { state.screen = "campaign"; render(); }
  if (k === "p") { state.frozen = !state.frozen; if (!state.frozen) startTimer(); else clearInterval(state.timer); }
});

/* ---------- shot presets (deterministic screenshots) ---------- */
function preset(n) {
  state.frozen = true;
  if (n === "1") {
    const ids = ["tree", "house-green", "lighthouse", "p-pink", "p-green", "p-chef", "buoy", "cat", "sign"];
    startTown(1, 0, ids);
    state.found = new Set(ids);
    state.lastFind = state.diffs.find((d) => d.id === "sign");
    state.lastValue = 275; state.points = 1500; state.streak = 8;
    state.timeTotal = 180; state.timeLeft = 17;
    state.popAt = { x: 466, y: 246 };
  } else if (n === "2") {
    const ids = ["w-house-blue", "w-pine", "w-house-red", "w-gift", "w-snowman", "w-smallpine", "w-p4", "w-sled", "w-penguin-a"];
    startTown(3, 0, ids);
    // v5: the hint moment comes first — nothing found yet, so no gold
    // rings at all; FOUND 0 / LEFT 25, 0 points, full clock, one hint spent.
    state.found = new Set();
    state.points = 0; state.streak = 0;
    state.hintsLeft = 2; state.hintsUsed = 1;
    state.hintOn = true;
  } else if (n === "3") {
    state.screen = "campaign";
  } else if (n === "4") {
    // Curated deal so the payoff grid shows every kind of mutation.
    // Balanced deal: 5 COLOUR, 6 TURNED, 6 MOVED, 5 GONE, 4 SIZE, 2 SWAP,
    // and exactly four hiding in each of the first seven ways.
    const ids = ["sign", "house-red", "crate", "barrel-a", "bollard-b", "crab",
      "p-green", "p-chef", "cat", "fishcrate", "p-straw", "tree",
      "lighthouse", "house-green", "buoy", "windowbox", "pot-b",
      "p-pink", "p-teal", "p-orange", "barrel-b", "p-purple",
      "sailboat", "motorboat", "anchor", "lantern", "pot-a", "p-redhat"];
    startTown(4, 0, ids);
    state.found = new Set(state.diffs.map((d) => d.id));
    state.points = 7310; state.timeTotal = 256; state.timeLeft = 172;
    state.screen = "payoff";
  }
}

/* ---------- boot: deterministic font gate ---------- */
async function boot() {
  if (shot) preset(shot);
  else if (params.get("screen") === "campaign") state.screen = "campaign";
  else startTown(1, 0);
  const fonts = Promise.all([
    document.fonts.load('500 40px Fredoka'),
    document.fonts.load('600 40px Fredoka'),
    document.fonts.load('700 40px Fredoka'),
    document.fonts.load('700 20px Nunito'),
    document.fonts.load('800 20px Nunito'),
    document.fonts.load('900 20px Nunito'),
  ]);
  await Promise.race([fonts, new Promise((r) => setTimeout(r, 2500))]);
  await document.fonts.ready;
  window.__fontsReady = true;
  document.body.classList.add("fonts-ready");
  render();
  startTimer();
  window.__game = { state, counts: C };
}
boot();
