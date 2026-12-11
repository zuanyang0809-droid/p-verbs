// The figures that hold a deck slide. Each slide sits on a 1920 by 1080 stage scaled to the column, and gets "active"
// and an "enter" event when it comes into view, as in the deck (slides.js draws them). Slides with steps advance by
// themselves or on a click. The opening is in hero.js, everything else in report.js.
(() => {
const figs = [...document.querySelectorAll("main .fig")].filter(f => f.querySelector(".slide"));
// a figure marked fill takes the whole screen. Its stage is fitted inside, a gutter left at the right for its buttons,
// and the chapter is told where the stage's own margins fall, so the figures under it line up with it
const fit = () => figs.forEach(f => {
  const st = f.querySelector(".stage");
  if (!f.classList.contains("fill")) { const k = f.clientWidth / 1920; st.style.transform = `scale(${k})`; st.style.setProperty("--k", k); return; }
  // the field's own left edge, 72 stage px in, sits on the chapter's left edge, under its number. The right edge
  // keeps the same margin, or room for the buttons if that is more
  const W = f.clientWidth, H = f.clientHeight, ch0 = f.closest(".ch").querySelector(".head");
  const cl = Math.max(16, ch0.getBoundingClientRect().left - f.getBoundingClientRect().left), cr = cl;   // the buttons now sit on the title line, so the right margin matches the left
  // the figure is only as tall as the field in it, so its caption sits right under the last row, not a screen away
  const fieldEl = f.querySelector(".field"), bottom = fieldEl ? fieldEl.offsetTop + fieldEl.offsetHeight + 40 : 1080;
  const s = Math.min((W - cl - cr) / 1776, (innerHeight - 40) / bottom);
  const ox = cl - 72 * s, oy = 0;
  f.style.height = Math.round(bottom * s) + "px";
  f.style.setProperty("--title-y", Math.round(56 * s) + "px"); f.style.setProperty("--title-h", Math.round(36 * s) + "px"); f.style.setProperty("--edge-r", Math.round(W - ox - 1848 * s) + "px");
  st.style.transform = `translate(${ox}px, ${oy}px) scale(${s})`; st.style.setProperty("--k", s);
  const ch = f.closest(".ch"); ch.style.setProperty("--al-l", Math.round(ox + 72 * s) + "px"); ch.style.setProperty("--al-r", Math.round(W - ox - 1848 * s) + "px");
});
addEventListener("resize", fit);
fit();

const stepEls = slide => [...slide.querySelectorAll("[data-step]")].sort((a, b) => a.dataset.step - b.dataset.step);
const stepCount = slide => new Set(stepEls(slide).map(el => el.dataset.step)).size;
function setSteps(slide, n) {
  slide.dataset.shown = n;
  const order = [...new Set(stepEls(slide).map(el => +el.dataset.step))];
  stepEls(slide).forEach(el => el.classList.toggle("on", order.indexOf(+el.dataset.step) < n));
  slide.closest(".fig").classList.toggle("done", n >= stepCount(slide));
  slide.dispatchEvent(new Event("steps"));
}
// when each step comes in by itself, in ms after the slide enters. The field of 581 waits for its typing to finish
const AUTO = { s5: [8800, 11800] };
const timers = new Map();
function schedule(slide) {
  const key = Object.keys(AUTO).find(k => slide.classList.contains(k));
  if (!key) return;
  timers.set(slide, AUTO[key].map((ms, i) => setTimeout(() => { if (+(slide.dataset.shown || 0) <= i) setSteps(slide, i + 1); }, ms)));
}
function unschedule(slide) { (timers.get(slide) || []).forEach(clearTimeout); timers.delete(slide); }
function enter(slide) { slide.classList.add("active"); if (stepCount(slide)) setSteps(slide, 0); slide.dispatchEvent(new Event("enter")); schedule(slide); }
function leave(slide) { slide.classList.remove("active"); unschedule(slide); slide.dispatchEvent(new Event("leave")); }
const seen = new IntersectionObserver(entries => entries.forEach(e => {
  const slide = e.target.querySelector(".slide"), on = slide.classList.contains("active");
  if (e.isIntersecting && !on) enter(slide); else if (!e.isIntersecting && on) leave(slide);
}), { threshold: .45 });
// the field of 581 is tall, so it starts as soon as its top is well in view, before a reader can scroll past it
const seenEarly = new IntersectionObserver(entries => entries.forEach(e => {
  const slide = e.target.querySelector(".slide"), on = slide.classList.contains("active");
  if (e.isIntersecting && !on) enter(slide); else if (!e.isIntersecting && on) leave(slide);
}), { threshold: .12 });
figs.forEach(f => (f.querySelector(".s-field") ? seenEarly : seen).observe(f));
document.querySelectorAll(".fig.steps").forEach(f => f.addEventListener("click", () => {
  const slide = f.querySelector(".slide");
  if (slide.finishEntrance?.()) return;
  unschedule(slide);
  const n = +(slide.dataset.shown || 0);
  setSteps(slide, n < stepCount(slide) ? n + 1 : 0);
}));

// ---------- Fig. 3.1. The three states as shaped buttons, circle, triangle, square ----------
const fill = document.querySelector(".fig.fill");
if (fill) {
  const plate = fill.closest(".plate"), slide = fill.querySelector(".slide"), btns = [...fill.querySelectorAll(".states button")];
  const circle = btns[0].querySelector("svg");
  // the buttons follow the figure. While the 581 type out, the circle fills with blue as far as the typing has got
  let typing = false;
  const mark = () => btns.forEach(b => b.setAttribute("aria-pressed", String(+b.dataset.n === +(slide.dataset.shown || 0))));
  slide.addEventListener("steps", mark);
  slide.addEventListener("typing", e => { typing = e.detail < 1; circle.style.fillOpacity = Math.max(.04, e.detail); });
  slide.addEventListener("typed", () => { typing = false; circle.style.fillOpacity = ""; });
  slide.addEventListener("enter", () => { circle.style.fillOpacity = .04; });
  btns.forEach(b => b.addEventListener("click", () => { slide.finishEntrance?.(); unschedule(slide); setSteps(slide, +b.dataset.n); done(); }));

  function done() {}   // the page no longer holds at this figure, the reader scrolls on whenever they like
}
})();
