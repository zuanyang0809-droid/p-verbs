// Fig. 3.3, a paper tape that spells the machine's P-verbs.
// One column per character, its 7-bit ASCII code punched as holes, a row of small feed holes through the middle.
// Not the Mark I's own 24-channel code, a drawing after it. In "patch" one hole was punched wrong, and a yellow
// slip of paper is glued over it, the way a patch was first made. The tape feeds slowly to the left.
(() => {
const cv = document.querySelector("#tape canvas"); if (!cv) return;
const cx = cv.getContext("2d");
const WORDS = "press  post  pend  persist  process  parse  patch  ";
const PAPER = "#a2b0f3", INK = "#000000", PATCH = "#fff001", PAGE = "#ffffff";
const BITS = 7, FEED_AFTER = 3;           // the feed row sits between the third and fourth bit
// the wrong hole, in the a of patch
const wrongAt = WORDS.indexOf("patch") + 1, wrongBit = 2;
let W, H, step, r, top, x0 = null, last = 0;

function layout() {
  const dpr = devicePixelRatio || 1; W = cv.clientWidth; H = cv.clientHeight;
  cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  step = Math.max(14, Math.min(26, H / 11));   // column and row pitch
  r = step * .32; top = (H - step * (BITS + 1) - 22) / 2;
  if (x0 === null) x0 = W * .45 - wrongAt * step;   // start with patch and its yellow slip in view
}

function column(i, x) {
  const ch = WORDS[i % WORDS.length], code = ch.charCodeAt(0);
  for (let b = 0, row = 0; b < BITS; b++, row++) {
    if (b === FEED_AFTER) {                     // feed hole
      cx.fillStyle = PAGE; cx.beginPath(); cx.arc(x, top + step * (row + .5), r * .45, 0, 7); cx.fill(); row++;
    }
    const y = top + step * (row + .5);
    const hole = (code >> (BITS - 1 - b)) & 1;
    const wrong = i % WORDS.length === wrongAt && b === wrongBit;
    if (hole || wrong) { cx.fillStyle = PAGE; cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.fill(); }
    if (wrong) {                                // the patch, glued a little crooked over the wrong hole
      cx.save(); cx.translate(x, y); cx.rotate(-.12); cx.fillStyle = PATCH; cx.fillRect(-step * .48, -step * .42, step * .96, step * .84); cx.restore();
    }
  }
  // the letter, printed under the tape
  cx.fillStyle = INK; cx.font = `700 13px Arial, "Helvetica Neue", Helvetica, sans-serif`; cx.textAlign = "center"; cx.textBaseline = "top";
  if (ch !== " ") cx.fillText(ch, x, top + step * (BITS + 1) + 8);
}

function frame(now) {
  const dt = last ? Math.min(60, now - last) : 16; last = now;
  x0 -= dt * .045;                               // slow feed, px per ms
  const span = WORDS.length * step; if (x0 < -span) x0 += span;
  cx.clearRect(0, 0, W, H);
  cx.fillStyle = PAPER; cx.fillRect(0, top, W, step * (BITS + 1));
  const first = Math.floor(-x0 / step) - 1;
  for (let i = first; (i * step + x0) < W + step; i++) { const x = i * step + x0 + step / 2; column(((i % WORDS.length) + WORDS.length) % WORDS.length, x); }
  if (visible) requestAnimationFrame(frame); else running = false;
}
let visible = false, running = false;
new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !running) { running = true; last = 0; requestAnimationFrame(frame); } }).observe(cv);
addEventListener("resize", layout); layout();
})();
