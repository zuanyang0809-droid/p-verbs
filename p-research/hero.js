// The opening of the research page.
// The cell P, an iframe of ../p-home/p-field-3d.html, loops full screen. Scrolling first asks the cells for a square-on P.
// Then, in one motion, a solid black Arial Bold P comes in over it, the background blooms into every color of the palette,
// the black P shrinks into the P of the title while -verbs comes in, and the background clears to white. The tabs and
// the P of the bar come in as the title stands. After that the opening is locked away and the title rewrites itself.
(() => {
window.pLibrary = window.pLibrary || fetch("p-library.json").then(r => r.json());
const pin = document.querySelector(".pin"), cell = pin.querySelector(".cellp"), cv = pin.querySelector(".solidp"), cx = cv.getContext("2d");
const slot = document.querySelector(".p-slot"), rest = document.querySelector(".title .rest"), sub = document.querySelector(".title .sub"), dl = document.querySelector(".title .hero-dl");
const bl = document.querySelector(".title .bl"), hint = pin.querySelector(".scrollcue");
const FONT = s => `700 ${s}px Arial, "Helvetica Neue", Helvetica, sans-serif`;
const smooth = u => u * u * (3 - 2 * u), clamp01 = v => Math.max(0, Math.min(1, v));
const span = (t, a, b) => smooth(clamp01((t - a) / (b - a)));
let A, B, W, H;   // start and end of the P, font size and the pen position for fillText

function layout() {
  const dpr = devicePixelRatio || 1; W = innerWidth; H = innerHeight;
  cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  // start. the cell P stands about 62 percent of the screen tall, centred on its ink. Arial's cap is .716 of the em
  const s0 = H * .62 / .716;
  cx.font = FONT(s0); const m = cx.measureText("P");
  A = { s: s0, x: W / 2 - (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2, y: H / 2 + m.actualBoundingBoxAscent / 2 };
  // end. the title's own P, its left edge and baseline, read off the page while the title sits in the pinned screen
  const r = slot.getBoundingClientRect(), b = bl.getBoundingClientRect();
  B = { s: parseFloat(getComputedStyle(slot).fontSize), x: r.left, y: b.top };
  update();
}

// the whole opening runs over 1.2 screens of scroll. In t, from 0 to 1
//   0    to .04   the cells settle into a P
//   .04  to .14   the solid black P comes in over the cell P, which is then left out
//   .04  to .35   the background blooms into every color of the palette
//   .2   to .62   while it is still in color, the black P shrinks into the title and -verbs comes in beside it
//   .45  to .8    the background clears to white under the title
const SPAN = 1.2;
let raf = 0;
function frameWin() { try { return cell.contentWindow; } catch (e) { return null; } }
// once the title has stood, the opening is behind the reader for good. Scrolling up stops at the title, the loop is let go
let locked = false;
// the color set the cells are showing when the reader first scrolls. The solid P and the whole title take it, never black.
// face, the P's own color, and the block the title's P sits on. on, the letter on that block. word, the rest of the title
const TITLE = {
  blue:   { on: "#fff001", word: "#1e1cbd" },
  green:  { on: "#1e1cbd", word: "#59dc12" },
  orange: { on: "#ffffff", word: "#f65720" },
  yellow: { on: "#f65720", word: "#f65720" },
  pink:   { on: "#1e1cbd", word: "#1e1cbd" },
};
let SET = null;
function takeSet(win) {
  const set = (win && win.pSet) || null; if (!set) return;
  const face = set.shade.face[1], t = TITLE[set.name] || { on: "#1e1cbd", word: "#1e1cbd" };
  SET = { face };
  slot.style.background = face; slot.style.color = t.on;
  slot.parentElement.style.color = t.word;
}
function update() {
  const floor = innerHeight * SPAN * .82;   // the background has cleared by here
  if (locked && scrollY < floor - 1) scrollTo(0, floor);
  const t = clamp01(scrollY / (innerHeight * SPAN)), win = frameWin();
  if (!SET || t === 0) takeSet(win);
  const st = (win && win.pState) || { morph: 1, lock: 1 }, ready = t > .5 || (st.lock > .97 && st.morph > .98);
  const te = ready ? t : Math.min(t, .04);
  // the solid black P comes in over the cell P in the same stretch of scroll as the background blooms and clears,
  // one motion, not two. The cells are only taken away once the background has gone white
  const fade = span(te, .04, .14);   // black almost as soon as the background starts to bloom
  // once the solid P is nearly opaque, the cell P under it, its yellow rim and its shadow, are left out, so only the black letter stays
  if (win) { win.lockP = t > 0; win.bgBloom = span(te, .04, .35); win.bgClear = span(te, .45, .8); win.hideBody = fade > .85; }
  cell.style.opacity = 1 - span(te, .7, .79); cell.style.visibility = te > .79 ? "hidden" : "visible";   // gone before the lock, never over the title
  // the scroll cue, at the start, and again once the title stands, until the reader scrolls on past it
  const floorY = innerHeight * SPAN * .82;
  hint.style.opacity = Math.max(1 - span(t, 0, .05), te > .6 ? 1 - span(scrollY, floorY + 10, floorY + innerHeight * .2) : 0);
  const k = span(te, .2, .62);
  const s = A.s * Math.pow(B.s / A.s, k), x = A.x + (B.x - A.x) * k, y = A.y + (B.y - A.y) * k;
  cx.clearRect(0, 0, W, H);
  const hand = 1 - span(te, .62, .68);                   // hands over to the title's own P at the end
  if (hand > 0) { cx.globalAlpha = fade * hand; cx.fillStyle = SET ? SET.face : "#000"; cx.font = FONT(s); cx.textBaseline = "alphabetic"; cx.fillText("P", x, y); cx.globalAlpha = 1; }
  slot.style.opacity = 1 - hand;
  const show = span(te, .38, .62);
  rest.style.opacity = show; sub.style.opacity = show;
  if (dl) { dl.style.opacity = show; dl.style.pointerEvents = show > .5 ? "auto" : "none"; }   // the proposal comes in with the subtitle
  document.body.classList.toggle("past", te > .64);   // the tabs and the P come in as soon as the title stands
  if (te > .8 && !locked) { locked = true; cell.style.display = "none"; }
  // while the reader has scrolled but the cells are still turning into a P, keep checking
  cancelAnimationFrame(raf); if (t > 0 && !ready) raf = requestAnimationFrame(update);
}
// ---------- once the title stands, it sometimes becomes another real P-verb, as a machine would rewrite it ----------
// after the reference at statue-math-33411026.figma.site, without its boxes. The P stays. Each letter after it runs
// through random characters, each one in a palette color, in a code face, on a block of the palette, and
// settles left to right into the new verb in Arial. It holds, then runs back to -verbs
const restEl = rest;
const NOISE = "abcdefghijklmnopqrstuvwxyz0123456789#%&*+=<>/\\|~()[]{}$@?!";
// the P-verbs palette, each running letter sits on a block of it, white type on the dark two
const HUE = [["#f65720", "#000"], ["#59dc12", "#000"], ["#1e1cbd", "#fff"], ["#a2b0f3", "#000"], ["#ffb1f4", "#000"], ["#fff001", "#000"], ["#a4a8ab", "#000"], ["#000000", "#fff"]];
let VERBS = [], running = false, timer = 0;
window.pLibrary.then(V => { VERBS = V.map(v => v.w).filter(w => w.length >= 4 && w.length <= 10); });
const wait = ms => new Promise(r => { timer = setTimeout(r, ms); });
const past = () => document.body.classList.contains("past");
function setPlain(text) { restEl.textContent = text; }
function scramble(target) {
  return new Promise(done => {
    const from = restEl.textContent, n = Math.max(from.length, target.length), t0 = performance.now();
    const settle = Array.from({ length: n }, (_, i) => t0 + 380 + i * 95 + Math.random() * 160);
    restEl.textContent = "";
    const cells = Array.from({ length: n }, () => { const c = document.createElement("span"); c.className = "sc"; restEl.appendChild(c); return c; });
    const tick = () => {
      const now = performance.now(); let left = 0;
      cells.forEach((c, i) => {
        if (now >= settle[i]) { if (!c.dataset.done) { c.dataset.done = 1; c.className = "sc"; c.textContent = target[i] || ""; c.style.color = c.style.background = ""; } return; }
        left++;
        const ch = NOISE[Math.floor(Math.random() * NOISE.length)];
        const [bg, fg] = HUE[Math.floor(Math.random() * HUE.length)];
        c.className = "sc run"; c.style.background = bg; c.style.color = fg;
        c.innerHTML = ch.replace(/[<>&]/g, m => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;" }[m]));
      });
      if (left && past()) timer = setTimeout(tick, 55); else { setPlain(past() ? target : "-verbs"); done(); }
    };
    tick();
  });
}
async function cycle() {
  if (running) return; running = true;
  let first = true;
  while (past() && VERBS.length) {
    await wait(first ? 2700 : 1300 + Math.random() * 900); first = false; if (!past()) break;
    await scramble(VERBS[Math.floor(Math.random() * VERBS.length)].slice(1));   // the title's P stays
    await wait(1500); if (!past()) break;
    await scramble("-verbs");
  }
  setPlain("-verbs"); running = false;
}
new MutationObserver(() => { if (past()) cycle(); else { clearTimeout(timer); running = false; setPlain("-verbs"); } })
  .observe(document.body, { attributes: true, attributeFilter: ["class"] });

addEventListener("scroll", update, { passive: true });
addEventListener("resize", layout);
addEventListener("pageshow", layout);   // coming back from Library or Pute, the page may be restored as it was, so measure again
cell.addEventListener("load", update);
layout();
})();
