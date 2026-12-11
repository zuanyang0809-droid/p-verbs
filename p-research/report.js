// The report layer, shared by the three pages, Research, Library and Pute. Each part runs only where its page has it.
// The bar and its contents, coming back to where the reader left, the weekly demos, the figure index, live pages,
// the clickable library and its cards, the pute landing, the P-verbs marked in the text, arrow-key presentation.
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
// the 581 verbs, read once for the whole page. hero.js may have started it already
window.pLibrary = window.pLibrary || fetch("p-library.json").then(r => r.json());

// ---------- chapter bar, research page only, shown once the title has formed ----------
const bar = $(".chbar");
if (bar) {
  const links = $$(".chbar > a"), marks = $$(".ch[data-ch], #back");
  const here = () => {
    bar.classList.toggle("on", document.body.classList.contains("past") || scrollY > innerHeight * 1.1);
    let cur = null;
    marks.forEach(m => { if (m.getBoundingClientRect().top < innerHeight * .4) cur = m; });
    links.forEach(a => a.classList.toggle("here", !!cur && a.getAttribute("href") === "#" + cur.id));
  };
  addEventListener("scroll", here, { passive: true }); here();
}

// ---------- coming back to Research from Library or Pute lands where the reader left, not at the opening ----------
const store = { get: k => { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
                set: (k, v) => { try { sessionStorage.setItem(k, v); } catch (e) {} } };
const research = document.body.classList.contains("page-research");
let restored = false;
if (research) {
  const keep = () => store.set("research-y", String(Math.round(scrollY)));
  if (window.RELOAD) { scrollTo(0, 0); addEventListener("load", () => scrollTo(0, 0)); }
  addEventListener("pagehide", keep);
  $$('a[href="library.html"], a[href="pute.html"]').forEach(a => a.addEventListener("click", keep));
  const from = document.referrer || "";
  const y = +store.get("research-y");
  if (!(y > 0 && /\/(library|pute)\.html/.test(from) && !location.hash)) document.documentElement.classList.remove("restoring");
  if (y > 0 && /\/(library|pute)\.html/.test(from) && !location.hash) {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    restored = true;
    // the page grows as fonts, figures and the frames load, so keep putting the reader back until it holds
    let tries = 0;
    // once back in place, tell the opening where the page is, so the tabs and the bar show at once, not after a scroll
    const show = () => { document.documentElement.classList.remove("restoring"); dispatchEvent(new Event("scroll")); };
    const back = () => { scrollTo(0, y); if (Math.abs(scrollY - y) > 4 && tries++ < 40) setTimeout(back, 50); else show(); };
    back();   // at once, while the first render is still held, so the reader lands where they were
    setTimeout(show, 2500);   // never stay hidden
    if (document.readyState === "complete") back(); else addEventListener("load", back);
    setTimeout(back, 0);
  }
}

// ---------- the weekly demos run at full size and are scaled into their cards ----------
const demos = $$(".week .demo");
if (demos.length) {
  const fitDemos = () => demos.forEach(d => { const f = $("iframe", d); if (f) f.style.transform = `scale(${d.clientWidth / 1280})`; });
  addEventListener("resize", fitDemos); fitDemos();
}

// ---------- the contents fold out of the P ----------
const toggle = $(".ptoggle");
if (bar && toggle) {
  // every fresh load shows the contents once by themselves, only coming back from Library or Pute skips it
  let shut = 0, shownOnce = restored;
  // the 06 and 07 numbers on the tabs only ever show with the contents, so closing the contents always takes them back
  const open = v => { bar.classList.toggle("open", v); toggle.setAttribute("aria-expanded", v); if (!v) document.body.classList.remove("show-tno"); };
  toggle.addEventListener("click", () => { clearTimeout(shut); open(!bar.classList.contains("open")); });
  // hovering the Research tab unfolds the contents from the P too, and they fold away 3 s after the pointer leaves
  const rtab = $('.tabs a[href="index.html"]');
  if (rtab) {
    rtab.addEventListener("mouseenter", () => { clearTimeout(shut); open(true); });
    rtab.addEventListener("mouseleave", () => { clearTimeout(shut); shut = setTimeout(() => { if (!bar.matches(":hover")) open(false); }, 3000); });
  }
  // the pointer leaving the bar starts a 3 s countdown, coming back stops it
  bar.addEventListener("mouseleave", () => { clearTimeout(shut); shut = setTimeout(() => open(false), 3000); });
  bar.addEventListener("mouseenter", () => clearTimeout(shut));
  $$(".tocdrop a").forEach(a => a.addEventListener("click", () => open(false)));
  // the first time the title stands, the contents open by themselves, and fold away 3 s later unless the pointer is on them
  const firstTime = () => {
    if (shownOnce || !document.body.classList.contains("past")) return;
    shownOnce = true;
    // with them, the numbers of 06 and 07 slide out on their tabs at the right, and slide back with the contents
    // the numbers have their own timer, the pointer resting on the bar keeps the contents open but not the numbers
    setTimeout(() => {
      open(true); document.body.classList.add("show-tno");
      setTimeout(() => document.body.classList.remove("show-tno"), 3000);
      shut = setTimeout(() => { if (!bar.matches(":hover")) open(false); }, 3000);
    }, 500);
  };
  new MutationObserver(firstTime).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  firstTime();
}

// ---------- figure index, built from the figures on the research page, the other two pages listed after ----------
const fi = $(".figindex");
if (fi) fi.innerHTML = $$(".plate[data-fig]").map(p => `<li><a href="#${p.id}"><b>Fig. ${p.dataset.fig}</b>${p.dataset.cap}</a></li>`).join("")
  + `<li><a href="library.html"><b>Fig. 6.1</b>The P-verb library, 581 verbs, each with its card. On the Library page.</a></li>`
  + `<li><a href="pute.html"><b>Fig. 7.1–7.4</b>the trade of a cut, imputability, pute joins the field of 581, and reckoning by hand. On the Compute page.</a></li>`;

// ---------- live pages load once near, "again" reloads them since there is no undo ----------
$$(".fig.live").forEach(f => {
  const live = $("iframe", f);
  new IntersectionObserver(([e]) => { if (e.isIntersecting && !live.src) live.src = live.dataset.src; }, { rootMargin: "400px" }).observe(f);
  $(".again", f).addEventListener("click", () => { live.src = live.dataset.src; });
});

// ---------- the library ----------
const ROWS = [
  ["move", ["move", "travel"], "it goes somewhere"],
  ["transfer", ["transfer", "take", "get", "have", "give"], "it changes hands"],
  ["connect", ["connect", "touch", "cover", "enter"], "it meets something"],
  ["say, think", ["express", "think", "analyze", "pronounce", "look", "communicate", "judge", "cause_to_be_perceived"], "it stays in the head or mouth"],
  ["act, be", null, "everything else"],
  ["make", ["make", "produce", "create"], "something new exists"],
  ["change", ["change"], "the thing itself becomes different"],
];
const COLS = [
  ["MOUTH", ["communication"]],
  ["MIND", ["cognition", "emotion", "perception"]],
  ["HAND", ["contact", "creation", "change"]],
  ["BODY", ["body", "motion", "consumption"]],
  ["WORLD", ["social", "possession", "competition", "stative", "weather", "none"]],
];
const rowOf = v => { const i = ROWS.findIndex(r => r[1] && r[1].includes(v.root)); return i < 0 ? 4 : i; };
const colOf = v => Math.max(0, COLS.findIndex(c => c[1].includes(v.lex)));
const kindOf = v => v.n ? "born with computing" : v.b ? "borrowed by computing" : "still only human";
const cls = v => v.n ? "n" : v.b ? "b" : "";
const PUTE = { w: "pute", made: 1, def: "cut back one step at a time, judging before each next cut, until you decide it is enough", path: ["pute", "prune", "decrease", "change"], ways: [], lex: "contact", root: "change" };

const grid = $(".lib-grid"), card = $("#vcard");
let byW = {};
if (grid) window.pLibrary.then(V => {
  V.forEach(v => byW[v.w] = v);
  if (grid) {
    const add = (c, h) => { const d = document.createElement("div"); d.className = c; d.innerHTML = h; grid.appendChild(d); };
    add("colh", ""); COLS.forEach(([n]) => add("colh", n)); add("colh", "BORROWED");
    ROWS.forEach(([name, , gloss], ri) => {
      const inRow = V.filter(v => rowOf(v) === ri).sort((a, b) => a.w < b.w ? -1 : 1);
      add("rowh", `${name}<small>${gloss}</small>`);
      COLS.forEach((c, ci) => add("cell", inRow.filter(v => colOf(v) === ci).map(v => `<span class="${cls(v)}" data-w="${v.w}">${v.w}</span>`).join("")));
      const bor = inRow.filter(v => v.b).length;
      add("count", `<strong>${Math.round(bor * 100 / inRow.length)}%</strong>${bor} of ${inRow.length}`);
    });
    grid.addEventListener("click", e => { const s = e.target.closest("span[data-w]"); if (s) open(s.dataset.w); });
  }
});

function open(w) {
  const v = w === "pute" ? PUTE : byW[w]; if (!v || !card) return;
  $$(".lib-grid .sel").forEach(s => s.classList.remove("sel"));
  $(`.lib-grid span[data-w="${w}"]`)?.classList.add("sel");
  $(".vc-w", card).textContent = v.w;
  $(".vc-tag", card).textContent = v.made ? "made, the 582nd" : kindOf(v);
  $(".vc-def", card).textContent = v.def || "no sense in WordNet";
  $(".vc-path", card).textContent = (v.path || []).map(x => x.replace(/_/g, " ")).join(" › ");
  $(".vc-ways", card).textContent = v.ways && v.ways.length ? v.ways.join(", ") : "none listed";
  $(".vc-place", card).textContent = `${ROWS[rowOf(v)][0]} row, ${COLS[colOf(v)][0].toLowerCase()} column`;
  card.hidden = false;
}
if (card) $(".x", card).addEventListener("click", () => { card.hidden = true; $$(".lib-grid .sel").forEach(s => s.classList.remove("sel")); });
$$("a[data-verb]").forEach(a => a.addEventListener("click", e => { e.preventDefault(); open(a.dataset.verb); }));

// ---------- fig 7.3. fig 3.1's field of 581, laid out exactly as slides.js lays it out (same seeds, same marks),
// shown fully typed. pute drops into the human block in its alphabetical place, and both counts turn ----------
const landing = $("#landing");
if (landing && typeof P_VERBS !== "undefined") {
  let seed = 2489, markSeed = 524;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const markRand = () => (markSeed = (markSeed * 16807) % 2147483647) / 2147483647;
  const field = $(".field", landing), st = $(".stage", landing);
  const setField = (host, words, perRow) => {
    let i = 0;
    while (i < words.length) {
      const n = Math.max(3, perRow + Math.round((rand() - .5) * 6));
      const row = document.createElement("div"); row.className = "frow";
      words.slice(i, i + n).forEach((v, k) => {
        if (k) { const gap = document.createElement("i"); gap.style.flexGrow = (0.1 + Math.pow(rand(), 2) * 3).toFixed(2); row.appendChild(gap); }
        const w = document.createElement("span"); w.innerHTML = `<b>${v.w}</b><em></em>`; row.appendChild(w);
      });
      host.appendChild(row); i += n;
    }
  };
  setField($(".native .frows", landing), ["paginate", "parallelize", "podcast"].map(w => ({ w })), 3);
  setField($(".borrowed .frows", landing), P_VERBS.filter(v => v.b), 11);
  setField($(".human .frows", landing), P_VERBS.filter(v => !v.b), 19);
  const fit = () => {
    const s = landing.clientWidth / 1920;
    st.style.transform = `scale(${s})`;
    landing.style.height = Math.round((field.offsetTop + field.offsetHeight + 40) * s) + "px";
  };
  // the marks are measured, so they wait for the font, as in slides.js
  let pute;
  document.fonts.ready.then(() => {
    const charWidth = (() => { const ctx = document.createElement("canvas").getContext("2d"); return c => { ctx.font = getComputedStyle(field).font; return ctx.measureText(c).width; }; })();
    landing.querySelectorAll(".frow span").forEach(el => { el.style.width = el.offsetWidth + "px"; });
    landing.querySelectorAll(".fblock:not(.native) .frow").forEach(row => {
      if (markRand() > .5) return;
      const gaps = [...row.querySelectorAll("i")].filter(g => g.offsetWidth >= 36).sort((a, b) => b.offsetWidth - a.offsetWidth);
      gaps.slice(0, markRand() < .65 ? 1 : 2).forEach(gap => {
        const u = document.createElement("u"), w = gap.offsetWidth - 12, kind = markRand();
        if (kind < .45) { u.className = "bar"; u.innerHTML = `<b style="width:${w}px"></b>`; }
        else { const c = kind < .75 ? "/" : kind < .92 ? "X" : kind < .97 ? "(" : "+"; u.innerHTML = `<b>${c.repeat(Math.floor(w / charWidth(c)))}</b>`; }
        gap.appendChild(u);
      });
    });
    landing.querySelectorAll(".fblock:not(.native)").forEach(block => {
      const rule = document.createElement("div"); rule.className = "frule";
      rule.innerHTML = `<b>${"+".repeat(Math.ceil(field.offsetWidth / charWidth("+")))}</b>`;
      block.prepend(rule);
    });
    // pute goes in before the first human verb that sorts after it, with a gap of its own
    const after = [...landing.querySelectorAll(".human .frow span")].find(el => el.textContent > "pute");
    pute = document.createElement("span"); pute.className = "pute"; pute.innerHTML = "<b>pute</b><em></em>";
    const gap = document.createElement("i"); gap.style.flexGrow = "1";
    after.before(pute, gap);
    pute.style.setProperty("--pw", $("b", pute).offsetWidth + 4 + "px");
    fit();
    new IntersectionObserver(([e]) => { if (e.isIntersecting) land(); }, { threshold: .5 }).observe(landing);
  });
  addEventListener("resize", fit); fit();
  const n = $(".ld-n", landing), hc = $(".ld-c", landing); let tm = [];
  const land = () => {
    tm.forEach(clearTimeout); landing.classList.remove("in", "counted"); n.textContent = "581"; hc.textContent = "525";
    requestAnimationFrame(() => requestAnimationFrame(() => {
      landing.classList.add("in");
      tm = [setTimeout(() => { hc.textContent = "526"; landing.classList.add("counted"); }, 1600), setTimeout(() => { n.textContent = "582"; }, 2000)];
    }));
  };
  $(".ld-again", landing)?.addEventListener("click", land);
}

// ---------- the P-verbs in the text are marked like p-cloud marks them, by what the data says each one is ----------
const markEls = $$(".verse, .findings li");
if (markEls.length) window.pLibrary.then(V => {
  const kind = {};
  V.forEach(v => { kind[v.w] = v.n ? "n" : v.b ? "b" : v.root === "change" ? "c" : ["move", "travel"].includes(v.root) ? "m" : ["touch", "connect", "cover", "enter"].includes(v.root) ? "t" : ""; });
  const word = /^[Pp][a-z]+$/;
  markEls.forEach(el => {
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = [];
    while (walk.nextNode()) nodes.push(walk.currentNode);
    nodes.forEach(nd => {
      if (nd.parentElement.closest("mark, s")) return;
      const parts = nd.textContent.split(/([A-Za-z]+)/);
      let hit = false; const frag = document.createDocumentFragment();
      parts.forEach(p => {
        const k = word.test(p) ? kind[p.toLowerCase()] : undefined;
        if (k !== undefined) { const m = document.createElement("mark"); m.className = "pv " + k; m.textContent = p; frag.append(m); hit = true; }
        else frag.append(p);
      });
      if (hit) nd.replaceWith(frag);
    });
  });
});

// ---------- presentation mode. Right and left arrows step one stop, the title, each chapter, each figure ----------
const stops = () => [$(".hero"), ...$$(".ch .head, .plate, .lede.close, #back .head")].filter(Boolean);
let at = -1;
function nearest() {
  const s = stops(), mid = innerHeight / 2; let best = 0, d = Infinity;
  s.forEach((el, i) => { const r = el.getBoundingClientRect(), dd = Math.abs(r.top + Math.min(r.height, innerHeight) / 2 - mid); if (dd < d) { d = dd; best = i; } });
  return best;
}
function go(i) {
  const s = stops(); at = Math.max(0, Math.min(s.length - 1, i));
  $$(".stop-on").forEach(el => el.classList.remove("stop-on"));
  if (at === 0 && s[0].classList.contains("hero")) { scrollTo({ top: 0, behavior: "smooth" }); return; }
  const el = s[at]; el.classList.add("stop-on");
  const r = el.getBoundingClientRect(), y = scrollY + r.top - (r.height < innerHeight - 80 ? (innerHeight - r.height) / 2 : 64);
  scrollTo({ top: y, behavior: "smooth" });
}
addEventListener("keydown", e => {
  if (e.target.closest?.("input, textarea, [contenteditable]") || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === "ArrowRight" || e.key === "PageDown") { e.preventDefault(); go((at < 0 ? nearest() : at) + 1); }
  else if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); go((at < 0 ? nearest() : at) - 1); }
});
addEventListener("wheel", () => { at = -1; $$(".stop-on").forEach(el => el.classList.remove("stop-on")); }, { passive: true });
})();

// ---------- a click on empty paper leaves a P there, in one of the palette colours, and it fades ----------
(() => {
  const HUE = ["#f65720", "#59dc12", "#1e1cbd", "#a2b0f3", "#ffb1f4", "#fff001", "#a4a8ab", "#000000"];
  const SKIP = "a, button, input, textarea, select, iframe, img, canvas, svg, video, figure, table, details, summary, label, .tabs, .chbar, .states, .fig, .pivot, .posters, .dict, .landing, .vcard";
  addEventListener("click", e => {
    if (e.button !== 0 || e.target.closest(SKIP)) return;
    if (String(getSelection()).trim()) return;   // a click that ends a selection is not a stamp
    // only on paper, not on a line of text. A click right on a word lands on its text node's parent, so check the caret
    const r = document.caretRangeFromPoint ? document.caretRangeFromPoint(e.clientX, e.clientY) : null;
    if (r && r.startContainer.nodeType === 3) {
      const b = r.getBoundingClientRect(); if (b && Math.abs(b.top + b.height / 2 - e.clientY) < b.height && Math.abs(b.left - e.clientX) < 24) return;
    }
    const p = document.createElement("span");
    p.className = "pstamp"; p.textContent = "P"; p.setAttribute("aria-hidden", "true");
    p.style.left = e.pageX + "px"; p.style.top = e.pageY + "px"; p.style.color = HUE[Math.floor(Math.random() * HUE.length)];
    document.body.appendChild(p);
    p.addEventListener("animationend", () => p.remove());
  });
})();

// ---------- 01, click a letter and it says its name. pe and P as the Latin letter is said, pay, pi in Greek if there is a voice for it ----------
(() => {
  const SAY = { pe: ["pay", "en-US"], pi: ["πι", "el-GR", "pee"], P: ["pee", "en-US"] };
  document.querySelectorAll(".s2-glyphs .g[data-say]").forEach(g => g.addEventListener("click", e => {
    e.stopPropagation();
    if (!window.speechSynthesis) return;
    const [text, lang, fallback] = SAY[g.dataset.say], voices = speechSynthesis.getVoices();
    const v = voices.find(x => x.lang.replace("_", "-") === lang) || null;
    const u = new SpeechSynthesisUtterance(v || !fallback ? text : fallback);
    u.lang = v ? lang : "en-US"; if (v) u.voice = v; else { const en = voices.find(x => x.lang.replace("_", "-") === "en-US"); if (en) u.voice = en; }
    speechSynthesis.cancel(); g.classList.add("saying");
    u.onend = u.onerror = () => g.classList.remove("saying");
    speechSynthesis.speak(u);
  }));
})();

// ---------- the proposal's prose, uneven. Every line stays flush to both edges, but some gaps between words are
// opened much wider than the rest, a few to each line or so, the same every visit, so the text breathes unevenly ----------
(() => {
  let seed = 9;
  const rand = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  document.querySelectorAll(".prose.pp-body").forEach(p => {
    const walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT), nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(n => {
      const parts = n.nodeValue.split(/( +)/);
      if (parts.length < 2) return;
      const frag = document.createDocumentFragment();
      parts.forEach(part => {
        if (/^ +$/.test(part) && rand() < .07) {
          const gap = document.createElement("span");
          gap.className = "wgap"; gap.style.width = (1.2 + rand() * 2.3).toFixed(2) + "em";
          frag.append(" ", gap, " ");
        } else frag.append(part);
      });
      n.replaceWith(frag);
    });
  });
})();

// ---------- Pute, the black panel slides out to the right as the reader scrolls down past the entry ----------
const dRight = document.querySelector(".dict.split .d-right");
if (dRight) {
  let raf = 0;
  const slide = () => { raf = 0; dRight.style.setProperty("--dx", Math.min(1, Math.max(0, scrollY / (innerHeight * .8))).toFixed(4)); };
  addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(slide); }, { passive: true }); slide();
}
