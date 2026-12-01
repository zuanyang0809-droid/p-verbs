// Moving between Research, Library and Compute. The colour of where you are going grows out of what you clicked
// until it fills the screen, Research orange, Library yellow, Compute black. On the new page it starts full and
// shrinks back into that page's tab at the top right, and the page shows from under it.
(() => {
  const COL = { "index.html": "#f65720", "library.html": "#fff001", "pute.html": "#000000" };
  const page = u => (new URL(u, location.href).pathname.split("/").pop() || "index.html");
  const here = page(location.href);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const veil = color => { const v = document.createElement("div"); v.className = "pt-veil"; v.style.background = color; document.body.appendChild(v); return v; };
  const box = r => `inset(${r.top}px ${innerWidth - r.right}px ${innerHeight - r.bottom}px ${r.left}px)`;
  const EASE = "cubic-bezier(.7, 0, .2, 1)";

  // leaving
  document.addEventListener("click", e => {
    const a = e.target.closest("a[href]");
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === "_blank") return;
    const to = page(a.href);
    if (!COL[to] || to === here) return;
    e.preventDefault();
    try { sessionStorage.setItem("pt", to); } catch (_) {}
    if (reduce) { location.href = a.href; return; }
    const v = veil(COL[to]), r = a.getBoundingClientRect();
    // a tab that was clicked stays readable on the colour it grows, its word on that colour
    if (a.closest(".tabs")) { a.style.background = COL[to]; a.style.color = to === "pute.html" ? "#fff" : "#000"; }
    // go as soon as the colour has filled the screen, and in any case after a moment, even if the animation stalls
    let gone = false; const go = () => { if (!gone) { gone = true; location.href = a.href; } };
    const anim = v.animate([{ clipPath: box(r) }, { clipPath: "inset(0 0 0 0)" }], { duration: 380, easing: EASE, fill: "forwards" });
    anim.onfinish = go; setTimeout(go, 460);
  });

  // arriving
  const arrive = () => {
    let to = null; try { to = sessionStorage.getItem("pt"); sessionStorage.removeItem("pt"); } catch (_) {}
    if (!to || !COL[to]) { document.documentElement.removeAttribute("data-pt"); return; }
    const v = veil(COL[to]); document.documentElement.removeAttribute("data-pt");
    const tab = document.querySelector(`.tabs a[href="${to}"]`);
    if (reduce || !tab) { v.remove(); return; }
    setTimeout(() => v.remove(), 1200);   // never left covering the page, even if frames are not running
    requestAnimationFrame(() => {
      const anim = v.animate([{ clipPath: "inset(0 0 0 0)" }, { clipPath: box(tab.getBoundingClientRect()) }], { duration: 520, delay: 120, easing: EASE, fill: "forwards" });
      anim.onfinish = () => v.remove();
    });
  };
  if (document.prerendering) document.addEventListener("prerenderingchange", arrive, { once: true });
  else if (document.body) arrive(); else addEventListener("DOMContentLoaded", arrive);
})();
