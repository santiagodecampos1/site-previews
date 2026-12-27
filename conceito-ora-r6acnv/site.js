// Everything on the page works and can be read without this file. It adds the letters, the moving gallery and the small reactions.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (x) => ((x = clamp(x)), x * x * (3 - 2 * x));
const lerp = (a, b, t) => a + (b - a) * t;
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches || location.search.includes("still");
const mouse = matchMedia("(hover: hover) and (pointer: fine)").matches;
if (calm) root.classList.add("quiet");

/* headlines: whole words that never break, letters that lean away from the pointer */
function split(h, letters) {
  const text = h.textContent;
  let i = 0;
  h.innerHTML = "";
  const sr = document.createElement("span");
  sr.textContent = text;
  sr.style.cssText = "position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap";
  const box = document.createElement("span");
  box.setAttribute("aria-hidden", "true");
  for (const word of text.split(" ")) {
    const w = document.createElement("span");
    w.className = "w";
    if (letters) for (const ch of word) { const c = document.createElement("span"); c.className = "c"; c.textContent = ch; c.style.setProperty("--i", i++); w.append(c); }
    else { const c = document.createElement("span"); c.textContent = word; c.style.setProperty("--i", i++); w.append(c); }
    box.append(w, " ");
  }
  h.append(sr, box);
}
$$(".rise").forEach((h) => split(h, false));
$$(".hop").forEach((h) => {
  split(h, true);
  if (calm || !mouse) return;
  const cs = $$(".c", h);
  let at = null;
  const measure = () => (at = cs.map((c) => [c.offsetLeft + c.offsetWidth / 2, c.offsetTop + c.offsetHeight / 2]));
  h.addEventListener("pointerenter", () => { cs.forEach((c) => (c.style.animation = "none")); measure(); });
  h.addEventListener("pointermove", (ev) => {
    if (!at) measure();
    const b = h.getBoundingClientRect(), o = h.offsetParent === document.body || getComputedStyle(h).position !== "static" ? [0, 0] : [h.offsetLeft, h.offsetTop];
    const x = ev.clientX - b.left + o[0], y = ev.clientY - b.top + o[1], R = b.height / Math.max(1, Math.round(b.height / (parseFloat(getComputedStyle(h).fontSize)))) * 1.1;
    cs.forEach((c, i) => {
      const dx = at[i][0] - x, k = Math.exp(-(dx * dx + (at[i][1] - y) ** 2) / (R * R));
      c.style.transform = k > 0.02 ? `translateY(${(-k * 0.16).toFixed(3)}em) rotate(${(clamp(dx / R, -1, 1) * k * 9).toFixed(2)}deg)` : "";
    });
  });
  h.addEventListener("pointerleave", () => cs.forEach((c) => (c.style.transform = "")));
});

/* things that open as an O or rise when they come into view, once */
if (!calm) {
  const io = new IntersectionObserver((es) => es.forEach((x) => {
    if (!x.isIntersecting) return;
    io.unobserve(x.target);
    x.target.classList.add("in");
    if (x.target.classList.contains("open")) setTimeout(() => x.target.classList.add("done"), 1100);
  }), { rootMargin: "0px 0px -12% 0px", threshold: 0.05 });
  $$(".rise,.open").forEach((n) => io.observe(n));
} else $$(".rise,.open").forEach((n) => n.classList.add("in", "done"));

/* buttons fill from where the pointer enters; pictures shift a little inside their frame */
document.addEventListener("pointerover", (ev) => {
  const b = ev.target.closest?.(".btn");
  if (!b || b.contains(ev.relatedTarget)) return;
  const r = b.getBoundingClientRect();
  b.style.setProperty("--bx", ev.clientX - r.left + "px");
  b.style.setProperty("--by", ev.clientY - r.top + "px");
});
if (mouse && !calm) $$(".card").forEach((c) => c.addEventListener("pointermove", (ev) => {
  const r = c.getBoundingClientRect();
  c.style.setProperty("--mx", ((ev.clientX - r.left) / r.width - 0.5) * -2.6 + "%");
  c.style.setProperty("--my", ((ev.clientY - r.top) / r.height - 0.5) * -2.6 + "%");
}));

/* header: hides going down, comes back going up */
const bar = $(".bar");
let lastY = scrollY, flying = false;
function header() {
  const y = scrollY;
  if (Math.abs(y - lastY) > 6) { bar.classList.toggle("up", y > lastY && y > 160 && !root.classList.contains("menu")); lastY = y; }
  bar.classList.toggle("solid", y > innerHeight * 0.5 && !flying);
}
addEventListener("scroll", header, { passive: true });
header();
bar.addEventListener("focusin", () => bar.classList.remove("up"));
const cs = $(".case");
if (cs) { root.style.setProperty("--tone", cs.classList.contains("on-light") ? "#fff" : "#122650"); bar.classList.toggle("white", cs.classList.contains("on-light") && !bar.classList.contains("solid")); addEventListener("scroll", () => bar.classList.toggle("white", cs.classList.contains("on-light") && !bar.classList.contains("solid")), { passive: true }); }

/* phone menu: opens as an O from its button */
const burger = $(".burger"), sheet = $(".sheet");
function menu(on) {
  burger.setAttribute("aria-expanded", String(on));
  burger.firstElementChild.textContent = on ? burger.dataset.x : burger.dataset.o;
  root.classList.toggle("menu", on);
  $$("main,.foot").forEach((n) => (n.inert = on));
  document.body.style.overflow = on ? "hidden" : "";
  if (on) { sheet.hidden = false; sheet.getBoundingClientRect(); sheet.classList.add("on"); bar.classList.remove("up"); }
  else { sheet.classList.remove("on"); setTimeout(() => sheet.classList.contains("on") || (sheet.hidden = true), calm ? 0 : 560); }
}
burger.addEventListener("click", () => menu(burger.getAttribute("aria-expanded") !== "true"));
addEventListener("keydown", (ev) => ev.key === "Escape" && root.classList.contains("menu") && (menu(false), burger.focus()));
matchMedia("(min-width: 901px)").addEventListener("change", (m) => m.matches && root.classList.contains("menu") && menu(false));
addEventListener("pageshow", (ev) => ev.persisted && root.classList.contains("menu") && menu(false));

/* contact: the answer chosen on another page arrives chosen */
const form = $("form");
if (form) {
  const pick = () => { const r = form.querySelector(`[value="${CSS.escape(location.hash.slice(1))}"]`); if (r) r.checked = true; };
  pick();
  addEventListener("hashchange", pick);
  form.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const n = form.elements.nome, m = form.elements.email, ok = n.value.trim() && m.value.trim() && m.checkValidity();
    $(".said").textContent = ok ? form.dataset.ok.replace("{n}", n.value.trim().split(" ")[0]) : form.dataset.err;
    if (!ok) (n.value.trim() ? m : n).focus();
  });
}

/* home: answers */
const say = $(".say"), answers = $$(".ask button");
let onPick = () => {};
answers.forEach((b) => b.addEventListener("click", () => {
  answers.forEach((o) => o.setAttribute("aria-pressed", String(o === b)));
  const a = document.createElement("a");
  a.href = b.dataset.href;
  a.textContent = b.dataset.link;
  const s = document.createElement("span");
  s.textContent = b.dataset.say + " ";
  say.replaceChildren(s, a);
  say.classList.remove("new");
  void say.offsetWidth;
  say.classList.add("new");
  onPick(b.dataset.lead);
}));

/* home: letters and gallery */
const palco = $(".palco");
const gal = $(".gal"), cards = $$(".gal .card"), head = $(".gal-h"), janela = $(".janela"), abre = $(".abre");

// where the pictures rest: x and y of the middle and the width, all in hundredths of the window. The middle is kept free for the title.
const WIDE = [[-31, -21, 29], [2, -33, 19], [33, -25, 25], [-36.5, 24, 21], [36, 19, 22], [-13, 33, 18], [11.5, 32, 21], [-57, 1, 15], [57, -4, 14]];
const TALL = [[-24, -41.5, 43], [25, -40, 40], [25, -22.5, 40], [-25, -23.5, 40], [-25, 20, 40], [25, 21.5, 40], [25, 39, 40], [-24, 38, 43], [78, 0, 34]];
// scrolling on turns them around the title, clockwise along the shape of an O; off-stage places bring in the ones not seen yet
const RING_W = [0, 1, 2, 8, 4, 6, 5, 3, 7], RING_T = [0, 1, 2, 8, 5, 6, 7, 4, 3];

// the gallery works at once with a picture of the letters; the solid letters take its place when they are ready
function start() {
  const canvas = $("#letras"), capa = $(".capa"), still = $(".still img");
  let S = null, scale = 1;
  root.classList.add("live");
  async function solid() {
    const { letters } = await import("./letras.js");
    const L = letters(canvas, { small: Math.min(innerWidth, innerHeight) < 700 });
    for (const s of [1, 0.75, 0.55]) {
      scale = s;
      L.resize(innerWidth, innerHeight, devicePixelRatio * s);
      const ms = L.cost();
      if (ms < 15) break;
      if (s === 0.55 && ms > 70) return L.renderer.dispose(); // no real graphics card: keep the picture
      await new Promise((r) => setTimeout(r));
    }
    const swap = () => {
      if (p > 0.01 && p < 0.25) return setTimeout(swap, 200); // not in the middle of the flight
      S = L;
      root.classList.add("solid3d");
      size();
      if (p < 0.05) [0, 1, 2].forEach((i) => setTimeout(() => p < 0.05 && S.hop(i, 3.8), 250 + i * 130)); // they say hello once
    };
    swap();
  }
  let W = 0, H = 0, top = 0.46, p = null, prev = 0, run = 0, slow = 0, count = 0, last = 0;
  const ptr = { x: 0, y: 0, tx: 0, ty: 0, on: false };
  const slots = cards.map((_, i) => i); // which place each card takes
  let lead = 0, leadOld = -1, leadT = 1;
  const size = () => {
    W = janela.clientWidth; H = janela.clientHeight;
    top = clamp((abre.offsetTop + say.offsetTop + say.offsetHeight + 10) / H, 0.3, 0.74);
    S && S.resize(W, H, devicePixelRatio * scale);
    run || paint(performance.now());
  };
  const at = () => clamp((scrollY - palco.offsetTop) / (palco.offsetHeight - H));

  const FOCUS = { peras: 0.33, beatriz: 0.46, ortigarden: 0.56, mls: 0.66 }; // the part of each picture that should sit in the O
  let port = null;
  function place(p) {
    const tall = W / H < 1, T = tall ? TALL : WIDE, ring = tall ? RING_T : RING_W;
    const out = smooth((p - 0.3) / 0.27), turn = smooth((p - 0.61) / 0.34) * 3;
    const cover = Math.max(W, (H * 4) / 3) * 1.02;
    cards.forEach((c, i) => {
      const from = ring.indexOf(slots[i]) + turn, k0 = Math.floor(from), t = smooth(from - k0);
      const A = T[ring[k0 % 9]], B = T[ring[(k0 + 1) % 9]];
      // between two places they swing outwards; on upright screens the ones beside the title leave the window to pass it
      const past = tall && A[1] * B[1] < 0 && A[0] * B[0] > 0 ? 50 : 5, bulge = Math.sin(t * Math.PI) * past * Math.sign(A[0] + B[0]);
      let x = (lerp(A[0], B[0], t) + bulge) * W / 100, y = lerp(A[1], B[1], t) * H / 100, w = lerp(A[2], B[2], t) * (tall ? Math.min(W, H / 2.35) : W) / 100;
      let z = 2 + Math.round(w / W * 10), r = 1, show = 1;
      if (i === lead || i === leadOld) {
        const k = out;
        // on upright screens the picture is much wider than the window: its best part stays in the middle there too
        const rest = (ww) => { const s = Math.max(0, (ww - W) / 2); return clamp((0.5 - (FOCUS[c.dataset.id] || 0.5)) * ww, -s, s); };
        let x0 = rest(cover), y0 = 0, w0 = cover;
        if (port) { // as large as the opening needs, then as large as the window
          w0 = Math.min(cover, Math.max(port.rx * W * 3.1, port.ry * H * 3.4));
          const free = 1 - smooth((w0 / cover - 0.45) / 0.55);
          x0 = port.x * W * free + lerp(rest(w0), (0.5 - (FOCUS[c.dataset.id] || 0.5)) * w0, free);
          y0 = port.y * H * free;
        }
        x = lerp(x0, x, k); y = lerp(y0, y, k); w = lerp(w0, w, k);
        z = k < 0.98 ? (i === lead ? 21 : 20) : z; r = k;
        if (i === leadOld && leadT >= 1) z = 1;
      }
      if (i !== lead) {
        const k = smooth(out * 1.25 - (i % 4) * 0.06);
        if (!(i === leadOld && leadT < 1)) { x *= lerp(0.12, 1, k); y *= lerp(0.12, 1, k); w *= lerp(0.55, 1, k); }
        show = p > 0.27 || i === leadOld ? 1 : 0;
      }
      const h = w * 0.75, s = c.style;
      s.width = w.toFixed(1) + "px";
      s.transform = `translate3d(${(W / 2 + x - w / 2).toFixed(1)}px,${(H / 2 + y - h / 2).toFixed(1)}px,0)`;
      s.zIndex = z;
      s.visibility = show ? "visible" : "hidden";
      s.clipPath = i === lead && leadT < 1 ? `ellipse(${smooth(leadT) * 80}% ${smooth(leadT) * 84}% at ${lensAt[0]}% ${lensAt[1]}%)` : "";
      s.setProperty("--r", clamp(r * 1.2 * W / 100, 0, 18) + "px");
      s.setProperty("--c", smooth((p - 0.5) / 0.06));
    });
    const o = smooth((p - 0.46) / 0.08);
    head.style.opacity = o;
    head.style.pointerEvents = o > 0.05 ? "auto" : "none"; // still reachable with the keyboard
    head.style.zIndex = 30;
  }
  let lensAt = [30, 72];

  function paint(ms) {
    const goal = at(), dt = Math.min(0.05, prev ? (ms - prev) / 1000 : 0.016);
    prev = ms;
    p = p === null ? goal : p + (goal - p) * (1 - Math.exp(-dt * 9));
    if (Math.abs(goal - p) < 0.0002) p = goal;
    ptr.x += (ptr.tx - ptr.x) * Math.min(1, dt * 6);
    ptr.y += (ptr.ty - ptr.y) * Math.min(1, dt * 6);
    if (leadT < 1) leadT = Math.min(1, leadT + dt * 1.6);
    const fly = clamp(p / 0.25);
    port = null;
    capa.style.visibility = fly < 1 ? "visible" : "hidden";
    canvas.style.visibility = S && fly < 1 ? "visible" : "hidden";
    if (S && fly < 1) { S.frame(dt, fly, ptr, top); port = S.port(); }
    if (!S) { // the picture grows around the hole of the O and lets the work through
      still.style.transform = fly ? `scale(${1 + fly * fly * 9})` : "";
      capa.style.opacity = 1 - smooth((fly - 0.35) / 0.5);
    } else capa.style.opacity = 1;
    const o = clamp(1 - fly * 4.5);
    abre.style.opacity = o;
    abre.style.visibility = "visible";
    abre.style.pointerEvents = o > 0.02 ? "auto" : "none";
    abre.style.transform = `translateY(${-fly * 22}vh)`;
    place(p);
    const was = flying;
    flying = p > 0.12 && p < 0.36;
    if (flying !== was) { bar.classList.toggle("white", flying); header(); }
    janela.style.background = p > 0.25 ? "#fff" : "";
  }
  function loop(ms) {
    run = requestAnimationFrame(loop);
    paint(ms);
    if (S && last && ms - last < 250 && p < 0.25) {
      slow += ms - last;
      if (++count === 50) { if (slow / count > 24 && scale > 0.5) { scale *= 0.8; S.resize(W, H, devicePixelRatio * scale); } slow = count = 0; }
    }
    last = ms;
  }
  const play = (on) => { if (on && !run) { last = prev = 0; run = requestAnimationFrame(loop); } else if (!on && run) { cancelAnimationFrame(run); run = 0; } };
  let seen = true;
  const check = () => play(seen && !document.hidden);
  new IntersectionObserver(([x]) => ((seen = x.isIntersecting), check())).observe(palco);
  document.addEventListener("visibilitychange", check);
  const ro = new ResizeObserver(size);
  ro.observe(janela);
  ro.observe(say); // a longer answer moves the letters down
  document.fonts.ready.then(size);
  canvas.addEventListener("webglcontextlost", () => { S = null; root.classList.remove("solid3d"); });
  size();
  solid().catch((er) => console.warn(er));

  addEventListener("pointermove", (ev) => { if (ev.pointerType !== "mouse") return; ptr.on = true; ptr.tx = (ev.clientX / innerWidth) * 2 - 1; ptr.ty = (ev.clientY / innerHeight) * 2 - 1; }, { passive: true });
  const hit = (ev) => S && p < 0.06 && !ev.target.closest("a,button") ? S.pick((ev.clientX / W) * 2 - 1, 1 - (ev.clientY / H) * 2) : -1;
  janela.addEventListener("click", (ev) => { const i = hit(ev); if (i >= 0) S.hop(i, 6.6, i % 2 ? -1 : 1); });
  let tick = 0;
  janela.addEventListener("pointermove", (ev) => { if (ev.pointerType === "mouse" && ++tick % 3 === 0) janela.style.cursor = hit(ev) >= 0 ? "pointer" : ""; }, { passive: true });
  onPick = (id) => {
    const i = cards.findIndex((c) => c.dataset.id === id);
    if (i < 0) return;
    S && S.hop(0, 5.2, 0);
    if (i === lead) return;
    const s = slots[i]; slots[i] = slots[lead]; slots[lead] = s; // the first picture always takes the big place
    leadOld = lead; lead = i; leadT = 0;
    const im = $("img", cards[i]);
    im.loading = "eager";
    im.sizes = "max(102vw, 136vh)";
  };
  // reached with the keyboard: bring the gallery to where it can be seen
  const go = (q) => scrollTo(0, palco.offsetTop + q * (palco.offsetHeight - H));
  const REST = [0.6, 0.735, 0.825, 0.96]; // scroll places where the pictures stand still, one step of the turn apart
  const onStage = (i, k) => { const tall = W / H < 1, T = tall ? TALL : WIDE, ring = tall ? RING_T : RING_W; return Math.abs(T[ring[(ring.indexOf(slots[i]) + k) % 9]][0]) < 45; };
  cards.forEach((c, i) => c.addEventListener("focus", () => {
    if (!c.matches(":focus-visible")) return;
    const q = at(), now = q < 0.55 ? 0 : REST.reduce((b, r, k) => (Math.abs(r - q) < Math.abs(REST[b] - q) ? k : b), 0);
    go(REST[[now, 0, 1, 2, 3].find((k) => onStage(i, k)) ?? 0]);
  }));
  $("a", head).addEventListener("focus", (ev) => ev.target.matches(":focus-visible") && (at() < 0.55 || at() > 0.99) && go(0.6));
  abre.addEventListener("focusin", (ev) => ev.target.matches(":focus-visible") && at() > 0.03 && go(0));
  addEventListener("scroll", () => run || document.hidden || !seen || paint(performance.now()), { passive: true });
}
if (palco && !calm) start();
