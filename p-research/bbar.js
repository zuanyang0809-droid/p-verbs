// the foot of the page. It waits fixed under the page and the page slides up off it. The big word reads P-verb and
// keeps turning over, slowly, to one of the P-verbs and back. The course rows at its top are uncovered last.
// It only runs while it can be seen.
(() => {
  const ROWS = [
    [["Course", "VIS 2489 Parts of Speech, Reimagining Computing Through Verbs"], ["Instructor", "Jennifer Rodenhouse"], ["School", "Harvard Graduate School of Design"], ["Term", "Fall 2026"]],
    [["Meets", "Mondays 9 AM, Gund 109"], ["Weekly verbs", "Boot, Click, Swipe, Friend, Prompt"], ["Read with", "Williams, Flusser, Serra"], ["Pages", '<a href="index.html">Research</a>, <a href="library.html">Library</a>, <a href="pute.html">Compute</a>']],
    [["Project", "P-verbs, 581 verbs that begin with P, and one made"], ["Chapters", "Mouth, Hand, Machine, Certainty and risk, Studies"], ["Coined", "pute, the 582nd P-verb"], ["Back", '<a href="#" data-top>To the top &uarr;</a>']]
  ];
  const foot = document.createElement("footer");
  foot.className = "pfoot";
  foot.innerHTML = `<div class="pf-rows">${ROWS.map(r => `<dl class="pf-row">${r.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>`).join("")}</div>
  <div class="pf-word" aria-live="off" aria-label="P-verb"><span class="pf-in"><span class="pf-f">P-verb</span><span class="pf-b" aria-hidden="true"></span></span></div>`;
  document.body.append(foot);
  document.body.classList.add("has-pfoot");
  foot.querySelector("[data-top]").addEventListener("click", e => { e.preventDefault(); scrollTo({ top: 0, behavior: "smooth" }); });

  const all = typeof P_VERBS !== "undefined" ? P_VERBS.map(v => v.w) : ["press", "parse", "pend", "persist", "process", "prompt", "predict", "prune", "pivot", "pause"];
  const word = foot.querySelector(".pf-word"), inner = foot.querySelector(".pf-in"), front = foot.querySelector(".pf-f"), back = foot.querySelector(".pf-b");

  // P-verb fills the width, every other verb takes its size and only shrinks when it is longer
  let base = 100;
  const fit = el => { el.style.fontSize = "100px"; return 100 * word.clientWidth / el.scrollWidth; };
  const fill = el => { const f = fit(el); if (el === front) base = f; el.style.fontSize = Math.min(f, base) + "px"; };
  // the rows start below whatever bar is fixed at the top, which is taller on a narrow screen
  const pad = () => {
    // offsetHeight, not the box on screen, so a bar that is slid away for the moment still counts
    const bars = [...document.querySelectorAll(".tabs, .chbar")].filter(b => b.offsetHeight && b.offsetTop < 40);
    foot.style.paddingTop = Math.max(72, ...bars.map(b => b.offsetTop + b.offsetHeight + 24)) + "px";
  };
  const size = () => {
    pad(); fill(front); if (back.textContent) fill(back);
    document.body.style.setProperty("--pf-h", foot.offsetHeight + "px");
  };

  // one slow half turn every few seconds, P-verb, a verb, P-verb, another verb
  const STEP = 3200, still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let n = 0, timer = 0, last = "";
  const turn = () => {
    if (n % 2 === 0) {
      let w; do { w = all[Math.floor(Math.random() * all.length)]; } while (w === last && all.length > 1);
      last = w; back.textContent = w; fill(back);
    }
    n++; inner.style.transform = `rotateX(${n * 180}deg)`;
  };
  const run = on => {
    if (on && !timer && !still) timer = setInterval(turn, STEP);
    if (!on && timer) { clearInterval(timer); timer = 0; }
  };

  // near the end the foot is shown and turns, at the very end the rows come up
  let near = false, raf = 0;
  const check = () => {
    raf = 0;
    const left = document.documentElement.scrollHeight - (scrollY + innerHeight);
    const nowNear = left < foot.offsetHeight + 40;
    if (nowNear !== near) { near = nowNear; foot.classList.toggle("near", near); run(near); if (near) pad(); }
    foot.classList.toggle("end", left < 8);
  };
  addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(check); }, { passive: true });
  addEventListener("resize", () => { size(); check(); });
  size(); check();
  document.fonts && document.fonts.ready.then(size);
})();
