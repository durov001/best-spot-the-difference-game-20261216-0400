// The Last Inch of Wax — game shell.
// One twin in every pair is forged. Seal each slip before the wick
// drowns, then name its maker.
import { LOTS, FORGERS, COUNTS, KIND_COUNTS, deal } from "./data.js";
import { renderScene, renderThumb, sceneInner, slipPos, portrait, candle, butterfly, butterflySvg, W, H } from "./scene.js";

const $ = (sel, el = document) => el.querySelector(sel);
const stage = $("#stage"), playEl = $("#play"), catEl = $("#catalogue"), payEl = $("#payoff");

function fit() {
  const k = Math.min(innerWidth / 1280, innerHeight / 800);
  stage.style.transform = `translate(-50%,-50%) scale(${k})`;
}
addEventListener("resize", fit); fit();

const state = {
  screen: "catalogue", lot: LOTS[10], salt: 0, dealt: [], found: [],
  sovereigns: 312, seconds: 130, totalSeconds: 130, wrong: 0, sight: 5,
  banner: null, hint: "", glass: false, glassAt: null, fireflies: 3,
  hintTarget: null, hintLevel: 0, hintFlying: false,
  paused: false, frozen: false, lastFindAt: 0, combo: 0, accused: null,
  known: 0, timer: null,
};
const forgerOf = (lot) => FORGERS.find((f) => f.id === lot.forger);
const slipById = (id) => state.dealt.find((s) => s.id === id);
const fmt = (sec) => `${Math.floor(sec / 60)}:${String(Math.max(0, Math.floor(sec % 60))).padStart(2, "0")}`;

// ---------- play screen ----------
function ringsSvg(side) {
  const rings = state.found.map((id, i) => {
    const sl = slipById(id), p = slipPos(state.lot, side, sl);
    const rx = sl.rx || sl.r + 10, ry = sl.ry || sl.r + 6;
    // Badges sit on the ring's outer shoulder, flipping to the inner
    // shoulder near either edge; the clamp keeps every badge and ring
    // inside the visible crop — nothing is cut by the frame.
    const bx = Math.min(W - 34, Math.max(34, p.x + (p.x > W - 130 ? -rx * 0.8 : rx * 0.8)));
    const by = Math.min(H - 34, Math.max(34, p.y - ry * 0.82));
    // A thick cream-and-gold halo under a red core: the seal stays
    // readable at thumbnail size on dark purple and pale sky alike.
    return `<ellipse cx="${p.x}" cy="${p.y}" rx="${rx}" ry="${ry}" fill="#f6c945" fill-opacity=".07" stroke="#fdf3d9" stroke-width="10"/>
      <ellipse cx="${p.x}" cy="${p.y}" rx="${rx}" ry="${ry}" fill="none" stroke="#f6c945" stroke-width="7"/>
      <ellipse cx="${p.x}" cy="${p.y}" rx="${rx}" ry="${ry}" fill="none" stroke="#c1272d" stroke-width="4.2"/>
      <circle cx="${bx}" cy="${by}" r="19" fill="#c1272d" stroke="#fdf3d9" stroke-width="4"/>
      <text x="${bx}" y="${by + 7}" text-anchor="middle" font-size="21" font-weight="bold" fill="#fdf3d9" font-family="Georgia,serif">${i + 1}</text>`;
  }).join("");
  return `<svg class="ring-layer" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">${rings}</svg>`;
}

// Where a sent firefly points, on either picture. The first sending
// circles a small corner of the picture with the slip near its edge;
// the second lands the firefly exactly on the slip, ringed tight.
function hintGeom(side) {
  const sl = slipById(state.hintTarget);
  if (!sl) return null;
  const p = slipPos(state.lot, side, sl);
  if (state.hintLevel >= 2) {
    const rx = (sl.rx || sl.r + 10) + 9, ry = (sl.ry || sl.r + 6) + 9;
    // The firefly perches on the top of its ring, so the slip it
    // landed on stays in plain sight underneath it.
    return { cx: p.x, cy: p.y, rx, ry, bx: p.x, by: Math.min(H - 26, p.y + ry + 2) };
  }
  const rx = sl.r + 38, ry = sl.r * 0.75 + 30;
  // A steady lean per slip, so the corner is the same on both pictures
  // (mirrored where the hanging mirrors) and never dead-centre.
  const lean = [...sl.id].reduce((a, c) => a + c.charCodeAt(0), 0);
  const ang = (lean % 8) * (Math.PI / 4) + 0.4;
  let cx = p.x + Math.cos(ang) * rx * 0.42;
  let cy = p.y + Math.sin(ang) * ry * 0.42;
  if (side === "right" && state.lot.way === "Glass-reversed") cx = 2 * p.x - cx;
  if (side === "right" && state.lot.way === "Head over heels") { cx = 2 * p.x - cx; cy = 2 * p.y - cy; }
  cx = Math.min(W - rx - 6, Math.max(rx + 6, cx));
  cy = Math.min(H - ry - 6, Math.max(ry + 6, cy));
  return { cx, cy, rx, ry, bx: cx, by: cy - ry };
}

function hintSvg(side) {
  if (!state.hintTarget || state.hintLevel < 1 || state.hintFlying) return "";
  if (state.found.includes(state.hintTarget)) return "";
  const g = hintGeom(side);
  if (!g) return "";
  const k = state.hintLevel >= 2 ? 1.58 : 1.45;
  return `<svg class="hint-layer${state.frozen ? " frozen" : ""}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">
    <ellipse cx="${g.cx.toFixed(1)}" cy="${g.cy.toFixed(1)}" rx="${g.rx.toFixed(1)}" ry="${g.ry.toFixed(1)}" fill="#f6c945" fill-opacity=".16" stroke="#40200e" stroke-width="10" stroke-dasharray="12 8" stroke-linecap="round" opacity=".62"/>
    <ellipse class="hint-ellipse" data-level="${state.hintLevel}" cx="${g.cx.toFixed(1)}" cy="${g.cy.toFixed(1)}" rx="${g.rx.toFixed(1)}" ry="${g.ry.toFixed(1)}" fill="none" stroke="#f6c945" stroke-width="5.8" stroke-dasharray="12 8" stroke-linecap="round"/>
    <g class="hint-butterfly" data-level="${state.hintLevel}" transform="translate(${g.bx.toFixed(1)} ${g.by.toFixed(1)}) scale(${k})">${butterfly()}</g>
  </svg>`;
}

function glassSvg(side) {
  if (!state.glass || !state.glassAt) return "";
  let { x, y } = state.glassAt;
  if (side === "right" && state.lot.way === "Glass-reversed") x = W - x;
  if (side === "right" && state.lot.way === "Head over heels") { x = W - x; y = H - y; }
  const R = 82, zoom = 1.9, id = `glass-${side}`;
  return `<svg class="glass-layer" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">
    <defs><clipPath id="${id}"><circle cx="${x}" cy="${y}" r="${R}"/></clipPath></defs>
    <g clip-path="url(#${id})">
      <rect x="${x - R}" y="${y - R}" width="${R * 2}" height="${R * 2}" fill="#fdf3d9"/>
      <g transform="translate(${x - x * zoom} ${y - y * zoom}) scale(${zoom})">${sceneInner(state.lot, side, state.dealt)}</g>
    </g>
    <circle cx="${x}" cy="${y}" r="${R}" fill="none" stroke="#7a4a12" stroke-width="13"/>
    <circle cx="${x}" cy="${y}" r="${R}" fill="none" stroke="#f6c945" stroke-width="5"/>
    <path d="M${x - 13} ${y} L${x + 13} ${y} M${x} ${y - 13} L${x} ${y + 13}" stroke="#c1272d" stroke-width="2.6"/>
    <path d="M${x + R * 0.68} ${y + R * 0.68} L${x + R * 0.68 + 52} ${y + R * 0.68 + 52}" stroke="#fdf3d9" stroke-width="21" stroke-linecap="round"/>
    <path d="M${x + R * 0.68} ${y + R * 0.68} L${x + R * 0.68 + 52} ${y + R * 0.68 + 52}" stroke="#6b3410" stroke-width="14" stroke-linecap="round"/>
    <circle cx="${x + R * 0.68 + 56}" cy="${y + R * 0.68 + 56}" r="11" fill="#8a5a2b" stroke="#fdf3d9" stroke-width="3.2"/>
    <circle cx="${x + R * 0.72} ${y + R * 0.72}" r="11" fill="#f6c945" stroke="#7a4a12" stroke-width="3.4"/>
  </svg>`;
}

function panelHtml(side) {
  const banner = side === "left" && state.banner
    ? `<div class="banner"><b>${state.banner.verb}:</b> ${state.banner.what}<span class="plus">+50</span></div>` : "";
  // The twist sits in the frame itself: a small gallery plaque under
  // each picture, never a stamp across the art or over a tell.
  const plaque = side === "left" ? "THE ORIGINAL" : "THE FORGERY";
  return `<div class="panel"><span class="rosette tl"></span><span class="rosette tr"></span><span class="rosette bl"></span><span class="rosette br"></span>
    <div class="scene" data-side="${side}">${renderScene(state.lot, side, state.dealt)}${ringsSvg(side)}${hintSvg(side)}${glassSvg(side)}${banner}</div>
    <div class="frame-plaque">${plaque}</div></div>`;
}

function renderPlay() {
  const lot = state.lot, left = lot.dealt - state.found.length;
  const dotsFor = (f) => {
    const n = state.found.filter((id) => slipById(id).kind === f.kind).length;
    return Array.from({ length: 5 }, (_, i) => `<span class="dot${i < n ? " on" : ""}"></span>`).join("");
  };
  const accuse = left === 0 && !state.accused;
  // The evidence leader(s) wear a small evidence seal: a red ? badge
  // and tag, kept subordinate to the portrait and the tally dots.
  const evidence = FORGERS.map((f) => state.found.filter((id) => slipById(id).kind === f.kind).length);
  const lead = Math.max(...evidence);
  const suspect = (f, i) => lead > 0 && evidence[i] === lead;
  playEl.innerHTML = `
  <header class="bar">
    <span class="chip">Lot ${lot.n} of ${COUNTS.pictures}</span>
    ${lot.wayIndex ? `<span class="chip red">${lot.way}</span>` : ""}
    <h1 class="lot-title">${lot.title}</h1>
    <div class="spacer"></div>
    <p class="brief"><span class="brief-main">One twin is a forgery.</span><span class="brief-sub">Seal each slip before the wick drowns, then name its maker.</span></p>
    <div class="sovereigns">${state.sovereigns} <small>sovereigns</small></div>
    <button class="icon-btn" id="btn-music" title="Music">♪</button>
    <button class="icon-btn" id="btn-pause" title="Pause">${state.paused ? "▶" : "❚❚"}</button>
  </header>
  <main class="arena">
    ${panelHtml("left")}
    <div class="column">
      <div class="count-card"><div class="big">${left}</div><div class="still">still to find</div>
      <div class="found">${state.found.length} of ${lot.dealt} found</div></div>
      <div class="wick-label">candle clock</div>
      <div class="candle-well">
        <div class="candle-art">${candle(Math.max(0.04, state.seconds / state.totalSeconds), state.fireflies, state.frozen)}</div>
        <div class="clock">${fmt(state.seconds)}</div>
        <div class="stock-label">firefly hints</div>
        <div class="stock-dots">${[0, 1, 2].map((i) => `<span class="stock-dot${i < state.fireflies ? " on" : ""}"></span>`).join("")}</div>
      </div>
    </div>
    ${panelHtml("right")}
  </main>
  <section class="bottom">
    ${FORGERS.map((f, i) => `
      <button class="forger${accuse ? " accuse" : ""}${suspect(f, i) ? " suspect" : ""}" data-forger="${f.id}" title="${accuse ? "Name " + f.name : f.name + " " + f.line}">
        ${suspect(f, i) ? `<span class="suspect-badge">?</span><span class="suspect-tag">PRIME SUSPECT</span>` : ""}
        <span class="face">${portrait(f.animal, f.bg, f.coat)}</span>
        <span class="who"><span class="name">${f.name}</span><span class="line">${f.line}</span>
        <span class="dots">${dotsFor(f)}</span></span>
      </button>`).join("")}
    <div class="hint-card">
      <div class="chips">${state.dealt.map((_, i) => `<span class="n${i < state.found.length ? " on" : ""}">${i + 1}</span>`).join("")}</div>
      <p class="hint-text">${state.hint}</p>
      <div class="hint-btns">
        <button class="tool-btn" id="btn-firefly"><span class="key">H</span>Send a firefly ${"●".repeat(state.fireflies)}${"○".repeat(3 - state.fireflies)}</button>
        <button class="tool-btn${state.glass ? " on" : ""}" id="btn-glass"><span class="key">L</span>Glass</button>
        <span class="sight">Sharp sight ×${state.sight}</span>
      </div>
    </div>
  </section>
  <footer class="strip"><span class="brand">The Last Inch of Wax</span>
    <span><b>${COUNTS.pictures}</b> pictures · <b>${COUNTS.slips}</b> slips · <b>${COUNTS.forgers}</b> forgers · <b>${COUNTS.ways}</b> ways to hang a lot</span></footer>`;
  wirePlay();
}

function scenePoint(ev, el) {
  const r = el.getBoundingClientRect();
  const k = Math.max(r.width / W, r.height / H);
  const ox = (r.width - W * k) / 2, oy = (r.height - H * k) / 2;
  return { x: (ev.clientX - r.left - ox) / k, y: (ev.clientY - r.top - oy) / k };
}

function wirePlay() {
  for (const el of playEl.querySelectorAll(".scene")) {
    el.addEventListener("click", (ev) => press(el.dataset.side, scenePoint(ev, el)));
    el.addEventListener("mousemove", (ev) => {
      if (!state.glass) return;
      let p = scenePoint(ev, el);
      if (el.dataset.side === "right" && state.lot.way === "Glass-reversed") p = { x: W - p.x, y: p.y };
      if (el.dataset.side === "right" && state.lot.way === "Head over heels") p = { x: W - p.x, y: H - p.y };
      state.glassAt = p;
      for (const s2 of playEl.querySelectorAll(".scene")) {
        const old = s2.querySelector(".glass-layer");
        const tmp = document.createElement("div");
        tmp.innerHTML = glassSvg(s2.dataset.side);
        if (old && tmp.firstChild) old.replaceWith(tmp.firstChild);
        else if (tmp.firstChild) s2.appendChild(tmp.firstChild);
      }
    });
  }
  for (const b of playEl.querySelectorAll(".forger")) b.addEventListener("click", () => accuse(b.dataset.forger));
  $("#btn-firefly").addEventListener("click", sendFirefly);
  $("#btn-glass").addEventListener("click", toggleGlass);
  $("#btn-pause").addEventListener("click", () => { state.paused = !state.paused; renderPlay(); });
  $("#btn-music").addEventListener("click", () => { state.hint = "The saleroom piano plays on, very quietly."; renderPlay(); });
}

function press(side, p) {
  if (state.accused || state.paused) return;
  const hit = state.dealt.find((sl) => {
    if (state.found.includes(sl.id)) return false;
    const q = slipPos(state.lot, side, sl);
    return Math.hypot(p.x - q.x, p.y - q.y) <= sl.r + 20;
  });
  if (!hit) {
    state.wrong++; state.sight = Math.max(1, state.sight - 1); state.combo = 0;
    state.hint = "Nothing there but varnish. The candle notices.";
    renderPlay(); return;
  }
  seal(hit);
}

function seal(sl) {
  state.found.push(sl.id);
  if (state.hintTarget === sl.id) { state.hintTarget = null; state.hintLevel = 0; }
  state.sovereigns += 50;
  const f = FORGERS.find((x) => x.kind === sl.kind);
  state.banner = { verb: f.verb, what: sl.what };
  const now = performance.now();
  state.combo = now - state.lastFindAt < 14000 ? state.combo + 1 : 0;
  state.lastFindAt = now;
  const left = state.lot.dealt - state.found.length;
  state.hint = left === 0
    ? "Every slip sealed. <b>Name the forger.</b>"
    : state.combo > 0
      ? `Find another within <b>14 seconds</b> for <b>50 sovereigns</b>.`
      : `${left} slip${left === 1 ? "" : "s"} still hiding. The flame is patient, briefly.`;
  renderPlay();
}

// Send one firefly from the flame. It flies to the same slip in both
// pictures at once: the first sending circles a small corner, a second
// sending for the same slip lands it exactly on the slip. Each sending
// spends one firefly from the stock circling the candle.
function sendFirefly() {
  if (state.accused || state.paused || state.hintFlying) return;
  const left = state.dealt.filter((sl) => !state.found.includes(sl.id));
  if (!left.length) return;
  if (state.fireflies <= 0) {
    state.hint = "No fireflies left. The candle keeps its secret.";
    renderPlay(); return;
  }
  const escalating = state.hintTarget && state.hintLevel === 1 &&
    left.some((sl) => sl.id === state.hintTarget);
  if (escalating) {
    state.hintLevel = 2;
    state.hint = "It lands <b>right on the slip</b>. Seal it.";
  } else {
    const pool = left.filter((sl) => sl.id !== state.hintTarget);
    const pick = (pool.length ? pool : left)[Math.floor(Math.random() * (pool.length || left.length))];
    state.hintTarget = pick.id;
    state.hintLevel = 1;
    state.hint = "It circles a corner. <b>Send one more</b> to land on it.";
  }
  state.fireflies--;
  state.hintFlying = true;
  renderPlay();

  // Two copies leave the flame together, one for each picture, and
  // arrive where the hint butterfly will sit. The dashed corner (or
  // the tight ring) is only revealed once they land.
  const sr = stage.getBoundingClientRect();
  const scale = sr.width / 1280;
  const flame = playEl.querySelector(".flame-core").getBoundingClientRect();
  const from = {
    x: (flame.left + flame.width / 2 - sr.left) / scale,
    y: (flame.top + flame.height / 2 - sr.top) / scale,
  };
  const flights = ["left", "right"].map((side) => {
    const scene = playEl.querySelector(`.scene[data-side="${side}"]`);
    const r = scene.getBoundingClientRect();
    const k = Math.max(r.width / W, r.height / H);
    const g = hintGeom(side);
    const to = {
      x: (r.left - sr.left) / scale + (g.bx * k + (r.width - W * k) / 2) / scale,
      y: (r.top - sr.top) / scale + (g.by * k + (r.height - H * k) / 2) / scale,
    };
    const fly = document.createElement("div");
    fly.className = "firefly flying";
    fly.innerHTML = butterflySvg(58);
    fly.style.left = `${to.x - 29}px`;
    fly.style.top = `${to.y - 24}px`;
    stage.appendChild(fly);
    const dx = from.x - to.x, dy = from.y - to.y;
    fly.animate([
      { transform: `translate(${dx}px, ${dy}px) rotate(${side === "left" ? -16 : 16}deg) scale(.8)` },
      { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 64}px) rotate(${side === "left" ? 9 : -9}deg) scale(1.08)`, offset: 0.55 },
      { transform: "translate(0, 0) rotate(0deg) scale(1)" },
    ], { duration: 950, easing: "ease-in-out" });
    return fly;
  });
  setTimeout(() => {
    for (const fly of flights) fly.remove();
    state.hintFlying = false;
    if (state.screen === "play" && !state.accused) renderPlay();
  }, 980);
}

function toggleGlass() {
  state.glass = !state.glass;
  if (state.glass && !state.glassAt) state.glassAt = { x: 287, y: 280 };
  renderPlay();
}

function accuse(id) {
  if (state.lot.dealt - state.found.length > 0) {
    const f = FORGERS.find((x) => x.id === id);
    state.hint = `${f.name} ${f.line}. Seal every slip first, then accuse.`;
    renderPlay(); return;
  }
  state.accused = id;
  renderPayoff(id === state.lot.forger);
}

// ---------- payoff ----------
function renderPayoff(won) {
  const lot = state.lot, f = forgerOf(lot);
  const sealedAll = state.found.length === lot.dealt;
  const lines = [
    [`${state.found.length} slips sealed in ${fmt(state.totalSeconds - state.seconds)}, sharpest sight ×${state.sight}`, state.found.length * 40],
    [sealedAll && won ? "Forger named with every slip sealed" : won ? "Forger named" : "The wrong name was called", won ? 20 : 0],
    [`Fireflies still circling: ${state.fireflies} of 3`, state.fireflies * 25],
    [state.wrong === 0 ? "Not one wrong press" : `${state.wrong} wrong press${state.wrong > 1 ? "es" : ""}`, state.wrong === 0 ? 20 : 0],
  ];
  const total = lines.reduce((a, [, v]) => a + v, 0);
  state.known = Math.max(state.known, state.found.length);
  payEl.innerHTML = `
  <div class="pay-card">
    <h2>${won ? `Sold! ${f.name} did it.` : "The hammer falls elsewhere."}</h2>
    <div class="pay-cols">
      <div class="pay-left">
        <div class="pay-face">${portrait(f.animal, f.bg, f.coat)}<span class="guilty">GUILTY</span></div>
        <p>${f.name} ${f.line}.<br>The <b>right picture</b> was the forgery.</p>
        <p class="pay-evidence">${state.dealt.filter((sl) => sl.kind === f.kind).length} of ${state.dealt.length} slips in ${f.name.split(" ")[0]}'s hand</p>
      </div>
      <div class="pay-right">
        <div class="slip-list">
          ${state.dealt.map((sl, i) => {
            const sf = FORGERS.find((x) => x.kind === sl.kind);
            return `<div class="row"><span class="n${sl.kind === f.kind ? " hot" : ""}">${i + 1}</span>
              <span><b>${sf.verb}</b> ${sl.what}</span></div>`;
          }).join("")}
        </div>
        <div class="score-lines">
          <table>${lines.map(([t, v]) => `<tr><td>${t}</td><td class="v">+${v}</td></tr>`).join("")}</table>
          <div class="total"><div class="amt">${total}</div><div class="unit">sovereigns</div><div class="best">a new best</div></div>
        </div>
      </div>
    </div>
    <div class="pay-counts"><b>${COUNTS.pictures}</b> pictures · <b>${COUNTS.slips}</b> slips · <b>${COUNTS.forgers}</b> forgers · <b>${COUNTS.ways}</b> ways to hang a lot</div>
    <div class="pay-btns">
      <button class="pay-btn red" id="pay-next">Next lot</button>
      <button class="pay-btn" id="pay-again">Again, new slips</button>
      <button class="pay-btn" id="pay-cat">Catalogue</button>
    </div>
  </div>`;
  payEl.classList.add("show");
  $("#pay-next").addEventListener("click", () => startLot(LOTS[lot.n % LOTS.length], 0));
  $("#pay-again").addEventListener("click", () => startLot(lot, state.salt + 1));
  $("#pay-cat").addEventListener("click", showCatalogue);
}

// ---------- catalogue ----------
function showCatalogue() {
  state.screen = "catalogue";
  stopTimer();
  payEl.classList.remove("show");
  playEl.style.display = "none";
  catEl.classList.add("show");
  catEl.innerHTML = `
    <h1>The Last Inch of Wax</h1>
    <p class="sub">One twin in every pair is a <b>forgery</b>. Seal each slip before the wick drowns, then <b>name its maker</b>.</p>
    <div class="grid">
      ${LOTS.map((lot) => `
        <button class="lot-card" data-lot="${lot.n}">
          <span class="frame"><span class="num">${lot.n}</span>
            ${lot.wayIndex ? `<span class="way">${lot.way}</span>` : ""}
            <span class="thumb">${renderThumb(lot)}</span></span>
          <span class="plate"><span class="t">${lot.title}</span><br><span class="c">${lot.dealt} slips to find</span></span>
        </button>`).join("")}
    </div>
    <div class="cat-btns">
      <button class="cat-btn red" data-open="1"><div class="a">Open the sale</div><div class="b">Lot 1 of ${COUNTS.pictures}</div></button>
      <button class="cat-btn" data-open="11"><div class="a">Lot of the day</div><div class="b">16 December</div></button>
      <button class="cat-btn" data-open="18"><div class="a">The Long Wick</div><div class="b">one flame, no end</div></button>
      <button class="cat-btn" id="cat-case"><div class="a">Evidence book</div><div class="b">${state.known} of ${COUNTS.slips} slips known</div></button>
      <button class="cat-btn" id="cat-candle"><div class="a">By flame</div><div class="b">timed: click for none</div></button>
      <button class="cat-btn" id="cat-rules"><div class="a">House rules</div><div class="b">and keys</div></button>
    </div>
    <footer class="strip counts-strip"><span><b>${COUNTS.pictures}</b> pictures · <b>${COUNTS.slips}</b> slips · <b>${COUNTS.forgers}</b> forgers · <b>${COUNTS.ways}</b> ways</span>
      <span class="kind-strip">${KIND_COUNTS.map((k) => `<span class="kind-chip"><i style="background:${k.coat}"></i>${k.verb} <b>${k.n}</b></span>`).join("")}</span></footer>`;
  for (const b of catEl.querySelectorAll(".lot-card")) b.addEventListener("click", () => startLot(LOTS[+b.dataset.lot - 1], 0));
  for (const b of catEl.querySelectorAll("[data-open]")) b.addEventListener("click", () => startLot(LOTS[+b.dataset.open - 1], 0));
  $("#cat-case").addEventListener("click", () => startLot(LOTS[10], 0));
  $("#cat-candle").addEventListener("click", () => startLot(LOTS[6], 0));
  $("#cat-rules").addEventListener("click", () => startLot(LOTS[0], 0));
}

// ---------- flow ----------
function stopTimer() { if (state.timer) clearInterval(state.timer); state.timer = null; }
function startTimer() {
  stopTimer();
  if (state.frozen) return;
  state.timer = setInterval(() => {
    if (state.paused || state.accused || state.screen !== "play") return;
    state.seconds = Math.max(0, state.seconds - 1);
    if (state.seconds === 0) {
      stopTimer();
      state.found = state.dealt.map((s) => s.id);
      state.hint = "The flame died. Every slip is shown — name the forger from the evidence.";
      renderPlay(); return;
    }
    renderPlay();
  }, 1000);
}

function startLot(lot, salt) {
  Object.assign(state, {
    screen: "play", lot, salt, dealt: deal(lot, salt), found: [],
    sovereigns: 312, wrong: 0, sight: 5, banner: null, glass: false, glassAt: null,
    fireflies: 3, hintTarget: null, hintLevel: 0, hintFlying: false,
    paused: false, accused: null, combo: 0,
    hint: "One twin is a <b>forgery</b>. Press a slip to seal it.",
  });
  state.totalSeconds = 46 + lot.dealt * 9;
  state.seconds = state.totalSeconds;
  catEl.classList.remove("show");
  payEl.classList.remove("show");
  playEl.style.display = "flex";
  renderPlay(); startTimer();
}

addEventListener("keydown", (ev) => {
  if (state.screen !== "play") return;
  if (ev.key === "h" || ev.key === "H") sendFirefly();
  if (ev.key === "l" || ev.key === "L") toggleGlass();
});

// ---------- deterministic hanging for the catalogue photographs ----------
function shot(n) {
  state.frozen = true;
  if (n === 4) { showCatalogue(); return; }
  if (n === 1 || n === 3) {
    startLot(LOTS[10], 0);
    // Five seals, every one a tell that stands in BOTH pictures:
    // top-string lantern, pinwheel, awning, moon lantern, coat.
    const order = ["market-0", "market-3", "market-4", "market-1", "market-6"];
    state.found = n === 1 ? order : state.dealt.map((s) => s.id);
    state.sovereigns = n === 1 ? 562 : 832;
    // Early in the lot: the candle still stands tall under a big flame,
    // the clock reads 2:02, and all three fireflies still circle it —
    // none sent yet, so no hint ring on either picture.
    state.totalSeconds = 136; state.seconds = 122;
    state.banner = { verb: "Planted", what: "a teal scarf on the seller" };
    state.fireflies = 3; state.hintTarget = null; state.hintLevel = 0;
    state.hint = "Three fireflies circle the flame. <b>Send one!</b>";
    renderPlay();
    if (n === 3) { state.fireflies = 1; state.hintTarget = null; state.hintLevel = 0; state.accused = "odette"; state.totalSeconds = 194; state.seconds = 47; renderPayoff(true); }
    return;
  }
  if (n === 2) {
    startLot(LOTS[6], 0);
    state.found = ["express-0", "express-1", "express-2", "express-3", "express-6"];
    state.sovereigns = 450;
    // Late in the lot, the opposite state: the candle has melted to a
    // slumped stub under a small flame, the clock reads 0:21, and two
    // fireflies have been sent — the second has landed right on the
    // slip in both pictures, leaving one still circling.
    state.totalSeconds = 127; state.seconds = 21;
    state.fireflies = 1; state.hintTarget = "express-7"; state.hintLevel = 2;
    state.banner = { verb: "Lifted", what: "the brass bell" };
    state.hint = "Landed <b>right on the slip</b>. Seal it, quick!";
    // No reading glass in this hanging: the boiler, owl, suitcase,
    // churn and signal tells stand uncovered in both pictures.
    state.glass = false; state.glassAt = null;
    renderPlay();
  }
}

const m = location.hash.match(/shot([1-4])/);
if (m) shot(+m[1]); else showCatalogue();

// Font gate: nothing is photographed until the serif is truly in the room.
document.fonts.ready.then(() => { window.__ready = true; });
window.__counts = COUNTS;
