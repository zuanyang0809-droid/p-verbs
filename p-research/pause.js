// every demo on the page is an iframe that draws on each frame. Once loaded they kept drawing after they were
// scrolled away, all of them at once. This holds a demo's animation frames while it is off screen and lets them go
// when it comes back, so only what can be seen is drawing.
(() => {
  const shown = new WeakMap();
  const hook = f => {
    try {
      const w = f.contentWindow;
      if (!w || w.__pz || w.location.href === "about:blank") return;
      const raf = w.requestAnimationFrame.bind(w), z = w.__pz = { on: false, q: [], raf };
      w.requestAnimationFrame = cb => { if (z.on) { z.q.push(cb); return 0; } return raf(cb); };
      set(f, !shown.get(f));
    } catch (e) { /* another origin, leave it */ }
  };
  const set = (f, hold) => {
    try {
      const z = f.contentWindow && f.contentWindow.__pz; if (!z || z.on === hold) return;
      z.on = hold;
      if (!hold) z.q.splice(0).forEach(cb => z.raf(cb));
    } catch (e) {}
  };
  const io = new IntersectionObserver(es => es.forEach(e => { shown.set(e.target, e.isIntersecting); set(e.target, !e.isIntersecting); }), { rootMargin: "150px 0px" });
  for (const f of document.querySelectorAll("iframe")) {
    shown.set(f, true);
    io.observe(f);
    f.addEventListener("load", () => hook(f));
    hook(f);
  }
})();
