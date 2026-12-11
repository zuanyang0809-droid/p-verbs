// Copied from presentation/slides.js for the research site. Slide 9 and 10 parts removed.
// Per-slide behaviour and the line vocabulary. Loaded before deck.js.
//   straight arrow   result known before the act
//   hand-drawn wave  takes a process and judgment

let seed = 2489;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const $ = (sel, root = document) => root.querySelector(sel);
const NS = "http://www.w3.org/2000/svg";

// element box in stage coordinates (offsets ignore the stage's scale transform)
function box(el) {
  let x = 0, y = 0, n = el;
  while (n && !n.classList.contains("slide")) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
}
function at(el, side, dx = 0, dy = 0) {
  const b = typeof el === "string" ? box($(el)) : el.nodeType ? box(el) : el;
  const p = { l: [b.x, b.y + b.h / 2], r: [b.x + b.w, b.y + b.h / 2], t: [b.x + b.w / 2, b.y], b: [b.x + b.w / 2, b.y + b.h], c: [b.x + b.w / 2, b.y + b.h / 2] }[side];
  return [p[0] + dx, p[1] + dy];
}

const straight = (a, b) => `M${a[0]} ${a[1]} L${b[0]} ${b[1]}`;
// a wobbly hand-drawn line between two points
function wave(a, b, amp = 18, waves = 3) {
  const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy), nx = -dy / len, ny = dx / len;
  const pts = [], N = Math.max(12, Math.round(len / 14));
  for (let i = 0; i <= N; i++) {
    const t = i / N, s = Math.sin(t * Math.PI * 2 * waves) * amp * Math.sin(t * Math.PI) + (rand() - .5) * 3;
    pts.push([a[0] + dx * t + nx * s, a[1] + dy * t + ny * s]);
  }
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const m = [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2];
    d += ` Q${pts[i][0].toFixed(1)} ${pts[i][1].toFixed(1)} ${m[0].toFixed(1)} ${m[1].toFixed(1)}`;
  }
  return d + ` L${b[0]} ${b[1]}`;
}

// a smooth hand-drawn line through a list of points
function spline(p) {
  let d = `M${p[0][0]} ${p[0][1]}`;
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c;
    d += ` C${(b[0] + (c[0] - a[0]) / 6).toFixed(1)} ${(b[1] + (c[1] - a[1]) / 6).toFixed(1)} ${(c[0] - (e[0] - b[0]) / 6).toFixed(1)} ${(c[1] - (e[1] - b[1]) / 6).toFixed(1)} ${c[0]} ${c[1]}`;
  }
  return d;
}

// add a path to a slide's line layer. kind is "arrow", "line" or "wave". still draws it finished, with no animation.
// An arrow's head is two short strokes that grow out of the tip once the line has reached it, timing in style.css
const HEAD = { length: 15, angle: 28 };
function line(slide, d, kind = "line", step = null, extra = "", still = false) {
  const layer = $("svg.lines", slide);
  const add = (pathD, cls) => {
    const p = document.createElementNS(NS, "path");
    p.setAttribute("d", pathD);
    p.setAttribute("class", [still ? "" : cls, extra].filter(Boolean).join(" "));
    p.setAttribute("pathLength", "1");
    if (step) p.dataset.step = step;
    layer.appendChild(p);
    return p;
  };
  const p = add(d, "draw");
  if (kind === "arrow") {
    const L = p.getTotalLength(), tip = p.getPointAtLength(L), back = p.getPointAtLength(L - 1);
    const dir = Math.atan2(back.y - tip.y, back.x - tip.x);
    [-1, 1].forEach(side => {
      const t = dir + side * HEAD.angle * Math.PI / 180;
      add(`M${tip.x} ${tip.y} L${tip.x + Math.cos(t) * HEAD.length} ${tip.y + Math.sin(t) * HEAD.length}`, "barb");
    });
  }
  return p;
}

// ---- slide 4, a solid triangle whose corners stay put while its sides flow between shapes, straight, inward, straight, outward ----
// hold is how long each shape stays still and flow how long the change takes, in ms. slosh is how far it swings past and settles, 0 is none.
// inward and outward push each side's midpoint, in stage px.
const TRI = { hold: 1200, flow: 900, slosh: .22, order: [0, -1, 0, 1], inward: 72, outward: 62 };
const triEl = $(".s4 .tri"), TRI_SIDE = 620, TRI_H = TRI_SIDE * Math.sqrt(3) / 2;
const triTop = [960, 540 - TRI_H / 2], triR = [960 + TRI_SIDE / 2, 540 + TRI_H / 2], triL = [960 - TRI_SIDE / 2, 540 + TRI_H / 2];
const triC = [960, triTop[1] + TRI_H * 2 / 3];   // centroid
triEl.innerHTML = `<svg viewBox="0 0 1920 1080"><path/>
  <text x="${triTop[0]}" y="${triTop[1] - 21}">actors</text>
  <text class="b" x="${triL[0]}" y="${triL[1] + 72}">interactive time</text>
  <text class="b" x="${triR[0]}" y="${triR[1] + 72}">objects</text>
  <text class="mid" x="${triC[0]}" y="${triC[1]}" dominant-baseline="central">P-verb</text></svg>`;
const triPathEl = $("path", triEl);
// v is -1 fully inward, 0 straight, 1 fully outward. Each side is one curve, its control point pushed along the side's outward normal
function triPath(v) {
  const push = (v < 0 ? TRI.inward : TRI.outward) * v * 2;     // a curve's midpoint travels half as far as its control point
  const side = (a, b) => {
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = mx - triC[0], dy = my - triC[1], n = Math.hypot(dx, dy);
    return `Q${(mx + dx / n * push).toFixed(2)} ${(my + dy / n * push).toFixed(2)} ${b[0]} ${b[1]}`;
  };
  return `M${triTop[0]} ${triTop[1]} ${side(triTop, triR)} ${side(triR, triL)} ${side(triL, triTop)} Z`;
}
// the shape at a time, still through each hold, then a slow liquid change that pulls back a little first and swings past a little at the end
function triAt(ms) {
  const { hold, flow, slosh, order } = TRI, step = hold + flow, n = Math.floor(ms / step), t = ms - n * step;
  const from = order[n % order.length], to = order[(n + 1) % order.length];
  if (t < hold) return from;
  const u = (t - hold) / flow, s = u * u * (3 - 2 * u);
  return from + (to - from) * (s - slosh * Math.sin(2 * Math.PI * s));
}
triPathEl.setAttribute("d", triPath(0));
let triRaf = 0;
$(".s4").addEventListener("enter", () => {
  const start = performance.now();
  cancelAnimationFrame(triRaf);
  let shown = null;
  const frame = now => {
    const v = triAt(now - start);
    if (v !== shown) { triPathEl.setAttribute("d", triPath(v)); shown = v; }
    triRaf = requestAnimationFrame(frame);
  };
  triRaf = requestAnimationFrame(frame);
});
$(".s4").addEventListener("leave", () => cancelAnimationFrame(triRaf));

// ---- slide 1, the P as its real outline (AS Therma Black Condensed, font units, y flipped) ----
// Two things happen together. The whole letter scales evenly around its center, so strokes thin and thicken with it.
// And it squeezes vertically: the bowl's two bands keep their thickness while the counter between them and the stem shorten,
// with top and bottom closing toward the center at once. Plain scaleY would thin the bands, this doesn't.
// Times in ms. shrink, overshoot and undershoot are the overall size, 1 is rest.
// counter and stem are heights in font units when sealed and at the top of the burst, at rest they're 145 and 161.
// marks fade in one after another as one group while the P rests, the group moves each loop. One line to swap, say to ["·", "··", "···"].
// Each takes fade then gap. Then the P moves: build, hold, burst, back, settle. The marks vanish at the burst.
const SAY = { marks: ["3", "2", "1"], rest: 600, fade: 500, gap: 200, build: 450, hold: 100, burst: 80, back: 200, settle: 300, shrink: .82, overshoot: 1.3, undershoot: .96,
  counterShut: 40, counterOpen: 180, stemShut: 20, stemOpen: 215 };
// loose zones for the marks as x, y, width, height on the stage, all clear of the P at its largest (x 832 to 1088)
const SAY_ZONES = [[130, 110, 560, 180], [130, 430, 560, 200], [130, 780, 560, 180], [1230, 110, 560, 180], [1230, 430, 560, 200], [1230, 780, 560, 180]];
const P_CENTER = 350;
function pPath(t) {     // t is 1 sealed, 0 rest, -1 top of the burst
  const mix = (rest, shut, open) => t >= 0 ? rest + (shut - rest) * t : rest + (open - rest) * -t;
  const c = mix(145, SAY.counterShut, SAY.counterOpen), L = mix(161, SAY.stemShut, SAY.stemOpen);
  const top = P_CENTER - (394 + c + L) / 2;                 // the two bands are 197 each
  const y = v => {                                          // piecewise in y, only the counter stretches
    const r = v <= 197 ? v : v >= 342 ? v - 145 + c : 197 + (v - 197) * c / 145;
    return +(top + r).toFixed(2);
  };
  const foot = +(top + 394 + c + L).toFixed(2);
  return `M90 ${foot} L90 ${y(539)} L166 ${y(539)} L246 ${y(421)} L246 ${y(98)} L186 ${y(0)} L50 ${y(0)} L50 ${foot} Z M90 ${y(197)} L166 ${y(197)} L206 ${y(257)} L206 ${y(282)} L166 ${y(342)} L90 ${y(342)} Z`;
}
const sayCount = () => SAY.marks.length * (SAY.fade + SAY.gap);
const sayCycle = () => SAY.rest + sayCount() + SAY.build + SAY.hold + SAY.burst + SAY.back + SAY.settle;
function sizeAt(ms) {
  const { rest, build, hold, burst, back, settle, shrink, overshoot, undershoot } = SAY;
  let t = ms % sayCycle() - rest - sayCount();
  const smooth = u => u * u * (3 - 2 * u);
  if (t < 0) return 1;
  if (t < build) { const u = t / build; return 1 + (shrink - 1) * u * u * u; }
  t -= build;
  if (t < hold) return shrink;
  t -= hold;
  if (t < burst) { const u = t / burst; return shrink + (overshoot - shrink) * (1 - (1 - u) ** 3); }
  t -= burst;
  if (t < back) return overshoot + (undershoot - overshoot) * smooth(t / back);
  return undershoot + (1 - undershoot) * smooth((t - back) / settle);
}
// a mark's opacity, fading in on its turn, holding, gone from the burst to the end of the loop
function markOpacity(i, ms) {
  const t = ms % sayCycle() - SAY.rest;
  if (t < 0 || t >= sayCount() + SAY.build + SAY.hold) return 0;
  return Math.min(1, Math.max(0, (t - i * (SAY.fade + SAY.gap)) / SAY.fade));
}
// where the count sits on a given loop. It walks the zones in a fixed order that keeps changing side, with fresh jitter each time
const SAY_ORDER = [1, 5, 0, 4, 2, 3];
function countSpot(loop) {
  let x = (loop + 1) * 2654435761 >>> 0;
  const r = () => {
    x = (x + 0x6D2B79F5) >>> 0;
    let t = Math.imul(x ^ (x >>> 15), 1 | x);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const [zx, zy, zw, zh] = SAY_ZONES[SAY_ORDER[loop % SAY_ORDER.length]];
  return [zx + r() * zw, zy + r() * zh];
}
const s1 = $(".s1"), sayPath = $(".say-p path");
const sayCountEl = document.createElement("div");
sayCountEl.className = "say-count"; sayCountEl.setAttribute("aria-hidden", "true");
s1.appendChild(sayCountEl);
const sayMarks = SAY.marks.map(m => {
  const el = document.createElement("span");
  el.textContent = m; el.style.opacity = 0;
  sayCountEl.appendChild(el);
  return el;
});
let sayLoop = -1;
function drawP(s) {
  const t = s < 1 ? (1 - s) / (1 - SAY.shrink) : -(s - 1) / (SAY.overshoot - 1);
  sayPath.setAttribute("d", pPath(t));
  sayPath.setAttribute("transform", `translate(148 ${P_CENTER}) scale(${s}) translate(-148 ${-P_CENTER})`);
}
function drawSay(ms) {
  drawP(sizeAt(ms));
  const loop = Math.floor(ms / sayCycle());
  if (loop !== sayLoop) {
    sayLoop = loop;
    const [x, y] = countSpot(loop);
    sayCountEl.style.left = x + "px"; sayCountEl.style.top = y + "px";
  }
  sayMarks.forEach((el, i) => { el.style.opacity = markOpacity(i, ms); });
}
drawP(1);
let sayRaf = 0;
s1.addEventListener("enter", () => {
  const start = performance.now();
  cancelAnimationFrame(sayRaf);
  const frame = now => { drawSay(now - start); sayRaf = requestAnimationFrame(frame); };
  sayRaf = requestAnimationFrame(frame);
});
s1.addEventListener("leave", () => cancelAnimationFrame(sayRaf));

// ---- slide 5, the field of P-verbs ----
const MINE = new Set(["ping", "poke", "pass", "pair"]);
function setField(host, words, perRow) {
  let i = 0, r = 0;
  while (i < words.length) {
    const n = Math.max(3, perRow + Math.round((rand() - .5) * 6));
    const row = document.createElement("div");
    row.className = "frow";
    row.style.setProperty("--r", r++);
    words.slice(i, i + n).forEach((v, k) => {
      if (k) { const gap = document.createElement("i"); gap.style.flexGrow = (0.1 + Math.pow(rand(), 2) * 3).toFixed(2); row.appendChild(gap); }
      const w = document.createElement("span");
      w.innerHTML = `<b></b><em>${v.w}</em>`;
      if (v.c === "change") w.classList.add("change");
      if (MINE.has(v.w)) w.classList.add("mine");
      row.appendChild(w);
    });
    host.appendChild(row);
    i += n;
  }
}
setField($(".fblock.native .frows"), ["paginate", "parallelize", "podcast"].map(w => ({ w })), 3);
setField($(".fblock.borrowed .frows"), P_VERBS.filter(v => v.b), 11);
setField($(".fblock.human .frows"), P_VERBS.filter(v => !v.b), 19);

// ---- slide 5, the field is typed out on entering, time-based so it ends on time at any frame rate ----
const TYPE_MS = 3200;                       // the whole field, start to finish. Quick, so a reader scrolling by sees it whole
const TYPE_SLOW = { chars: 8, ms: 55 };     // the first word, at a pace you could hear
const TYPE_TAPER = .7;                      // how much faster the last character is than the first, 0 is even
const MARKS = { rowShare: .5, minGap: 36 };   // share of rows that get marks, narrowest gap that can hold one
const s5 = $(".s5"), field = $(".s5 .field");
const typeCaret = document.createElement("div");
typeCaret.className = "type-caret"; typeCaret.hidden = true;
field.appendChild(typeCaret);
let typeWords = [], typeAt = [];   // both filled once the layout can be measured
// marks use their own random source so the rest of the deck's layout stays as it was
let markSeed = 524;
const markRand = () => (markSeed = (markSeed * 16807) % 2147483647) / 2147483647;
const charWidth = (() => {
  const ctx = document.createElement("canvas").getContext("2d");
  return c => { ctx.font = getComputedStyle(field).font; return ctx.measureText(c).width; };
})();
const typedPair = text => `<b></b><em>${text}</em>`;
// a mark sits inside a gap between two words. Gaps are sized by flex-grow alone, so a mark can't move a word
function addMark(gap) {
  const u = document.createElement("u"), w = gap.offsetWidth - 12, kind = markRand();
  if (kind < .45) {
    u.className = "bar"; u.dataset.w = w; u.dataset.len = Math.round(w / 8); u.innerHTML = "<b></b>";
  } else {
    const c = kind < .75 ? "/" : kind < .92 ? "X" : kind < .97 ? "(" : "+";
    u.innerHTML = typedPair(c.repeat(Math.floor(w / charWidth(c))));
  }
  gap.appendChild(u);
}
function addMarks() {
  s5.querySelectorAll(".fblock:not(.native) .frow").forEach(row => {
    if (markRand() > MARKS.rowShare) return;
    const gaps = [...row.querySelectorAll("i")].filter(g => g.offsetWidth >= MARKS.minGap).sort((a, b) => b.offsetWidth - a.offsetWidth);
    gaps.slice(0, markRand() < .65 ? 1 : 2).forEach(addMark);
  });
  // full-width rows of + between the blocks
  s5.querySelectorAll(".fblock:not(.native)").forEach(block => {
    const rule = document.createElement("div");
    rule.className = "frule"; rule.dataset.rule = "";
    rule.innerHTML = typedPair("+".repeat(Math.ceil(field.offsetWidth / charWidth("+"))));
    block.prepend(rule);
  });
}
// when each character lands, marks and rules included
function buildTimeline() {
  let x = 77;
  const r = () => (x = (x * 16807) % 2147483647) / 2147483647;
  const steps = [];
  let i = 0, slowTotal = 0, weightTotal = 0;
  const chars = typeWords.reduce((n, w) => n + w.len, 0);
  typeWords.forEach(w => {
    const rhythm = .4 + r() * r() * 3;      // some words run, some drag
    const scale = w.isRule ? .4 : 1;        // a rule of + runs out in one rush
    for (let k = 0; k < w.len; k++) {
      if (i < TYPE_SLOW.chars) {
        const d = TYPE_SLOW.ms * (.7 + r() * .6) + (k === w.len - 1 ? 60 + r() * 100 : 0);
        steps.push({ d }); slowTotal += d;
      } else {
        const pace = rhythm * (.5 + r()) * scale + (k === w.len - 1 ? rhythm * 2 : 0);
        const weight = pace * (1 - TYPE_TAPER * i / chars) + 40 * Math.exp(-(i - TYPE_SLOW.chars) / 50);
        steps.push({ weight }); weightTotal += weight;
      }
      i++;
    }
  });
  const unit = (TYPE_MS - slowTotal) / weightTotal;
  let t = 0;
  typeAt = steps.map(s => (t += s.d ?? s.weight * unit));
}
let typeRaf = 0, typing = false, typeWord = 0, typeChar = 0;
function setWord(w, n) {
  if (w.barW !== undefined) { w.b.style.width = (w.barW * n / w.len) + "px"; return; }
  w.b.textContent = w.text.slice(0, n); w.em.textContent = w.text.slice(n);
}
function typeUpTo(c) {
  while (typeWord < typeWords.length && typeChar + typeWords[typeWord].len <= c) {
    const w = typeWords[typeWord++];
    w.block?.classList.add("begun");
    setWord(w, w.len);
    typeChar += w.len;
  }
  const w = typeWords[typeWord];
  if (!w) return;
  w.block?.classList.add("begun");
  setWord(w, c - typeChar);
  typeCaret.style.left = (w.b.offsetLeft + w.b.offsetWidth) + "px";
  typeCaret.style.top = ((w.el.closest(".frow") || w.el).offsetTop + 1) + "px";
}
function endTyping() {
  typing = false;
  cancelAnimationFrame(typeRaf);
  typeCaret.hidden = true;
}
function startTyping() {
  endTyping();
  if (!typeWords.length) return;
  typeWords.forEach(w => setWord(w, 0));
  s5.querySelectorAll(".fblock").forEach(b => b.classList.remove("begun"));
  typeWord = typeChar = 0;
  typing = true;
  typeCaret.hidden = false;
  typeUpTo(0);
  const start = performance.now();
  let c = 0;
  const frame = now => {
    const elapsed = now - start;
    while (c < typeAt.length && typeAt[c] <= elapsed) c++;
    typeUpTo(c);
    s5.dispatchEvent(new CustomEvent("typing", { detail: c / typeAt.length }));
    if (c < typeAt.length) typeRaf = requestAnimationFrame(frame);
    else { endTyping(); s5.dispatchEvent(new Event("typed")); }
  };
  typeRaf = requestAnimationFrame(frame);
}
s5.addEventListener("enter", startTyping);
s5.addEventListener("leave", endTyping);
// → while typing finishes the field and stays on this step, deck.js asks here first
s5.finishEntrance = () => {
  if (!typing) return false;
  endTyping();
  typeUpTo(typeAt.length);
  s5.dispatchEvent(new Event("typed"));
  return true;
};
// fix each word's width once measured, so typed and untyped parts can't nudge the row, then lay in the marks
function prepareField() {
  s5.querySelectorAll(".frow span").forEach(el => { el.style.width = el.offsetWidth + "px"; });
  addMarks();
  typeWords = [...s5.querySelectorAll(".frule, .frow span, .frow u")].map(el => {
    const t = { el, b: el.querySelector("b"), em: el.querySelector("em"), block: el.closest(".fblock"), isRule: el.matches(".frule") };
    if (el.matches(".bar")) { t.barW = +el.dataset.w; t.len = +el.dataset.len; }
    else { t.text = el.textContent; t.len = t.text.length; }
    return t;
  });
  buildTimeline();
  typeWords.forEach(w => setWord(w, 0));
  if (s5.classList.contains("active")) startTyping();
}

document.querySelectorAll(".s8-bars path").forEach(p => p.setAttribute("pathLength", "1"));

// ---- slide 6, two graphs of framed verbs ----
// x and y are each frame's center on the stage. Links are pairs of indexes, the third value bows a curve sideways.
const S6 = {
  move: {
    words: [["put", 300, 230], ["place", 640, 350], ["pin", 170, 480], ["post", 780, 600], ["paste", 400, 740], ["pack", 690, 900]],
    links: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [0, 2], [1, 3], [3, 5]],
  },
  change: {
    words: [["peel", 1180, 250], ["pound", 1660, 400], ["pierce", 1290, 620], ["polish", 1630, 850]],
    links: [[0, 1, -46], [1, 2, 40], [2, 3, -44], [0, 2, 56], [1, 3, -60]],
  },
};
for (const g of Object.values(S6)) {
  g.frames = g.words.map(([w, x, y]) => {
    const el = document.createElement("div");
    el.textContent = w; $(".s6-frames").appendChild(el);
    // centred on its point by CSS, so a frame stays put whatever size its text is set at
    el.style.left = x + "px"; el.style.top = y + "px"; el.style.transform = "translate(-50%, -50%)";
    // half sizes are read when the lines are drawn, the text size follows the stage scale
    return { x, y, el, get hw() { return el.offsetWidth / 2; }, get hh() { return el.offsetHeight / 2; } };
  });
}
// where the line from frame a's center toward a point leaves a's edge
function frameEdge(a, to) {
  const dx = to[0] - a.x, dy = to[1] - a.y, t = Math.min(a.hw / Math.abs(dx || 1e-6), a.hh / Math.abs(dy || 1e-6));
  return [a.x + dx * t, a.y + dy * t];
}


// 06, straight arrows where the result is known, gentle hand-drawn curves where it takes judgment. All static.
// Drawn on its own so it can be drawn again when the page is resized, the frames' text size changes with the stage
function buildS6() {
  const s6 = $(".s6"); if (!s6) return;
  s6.querySelector("svg.lines").innerHTML = "";
  S6.move.links.forEach(([i, j]) => {
    const a = S6.move.frames[i], b = S6.move.frames[j];
    line(s6, straight(frameEdge(a, [b.x, b.y]), frameEdge(b, [a.x, a.y])), "arrow", null, "", true);
  });
  S6.change.links.forEach(([i, j, bow]) => {
    const a = S6.change.frames[i], b = S6.change.frames[j], len = Math.hypot(b.x - a.x, b.y - a.y);
    const nx = -(b.y - a.y) / len, ny = (b.x - a.x) / len;
    const pt = (t, k) => [a.x + (b.x - a.x) * t + nx * bow * k, a.y + (b.y - a.y) * t + ny * bow * k];
    const q1 = pt(.3, .85), q2 = pt(.7, 1.05);
    line(s6, spline([frameEdge(a, q1), q1, q2, frameEdge(b, q2)]), "line", null, "", true);
  });
}
let s6t; addEventListener("resize", () => { clearTimeout(s6t); s6t = setTimeout(buildS6, 250); });
// site.js sets the stage scale after this file runs, so the frames are measured again once the page has loaded
addEventListener("load", () => requestAnimationFrame(buildS6));
// ---- lines, built once fonts are in so text boxes are measured right ----
function buildLines() {
  document.querySelectorAll("svg.lines").forEach(s => s.innerHTML = "");

  // 03, one hand-drawn line through the small images to the machine, already drawn, this slide doesn't animate
  const from = at("#s3-from", "r", 18);
  line($(".s3"), spline([from, [315, 295], [450, 150], [595, 195], [730, 330], [560, 560], [700, 640], [860, 420], [980, 470], [1085, 530]]), "arrow", null, "", true);

  buildS6();

  // 07, one line of argument, ending in a straight arrow to the missing verb
  const s7 = $(".s7");
  line(s7, straight(at("#s7-a", "r", 28), at("#s7-b", "l", -28)), "line", 1);
  line(s7, straight(at("#s7-b", "r", 28), [box($("#s7-c")).x - 28, at("#s7-b", "c")[1]]), "line", 2);
  line(s7, straight([box($("#s7-c")).x + 260 + 28, at("#s7-b", "c")[1]], [box($("#s7-d")).x - 28, at("#s7-b", "c")[1]]), "arrow", 3);

}
// asked for by name, since nothing has been laid out yet for document.fonts.ready to wait on
Promise.all([300, 500, 700, 900].map(w => document.fonts.load(`${w} 1em "AS Therma"`))).catch(() => {}).then(() => { prepareField(); buildLines(); });

