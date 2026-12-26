// Without WebGL, or when the visitor asked for less motion, the page keeps its still pictures and all its content.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const bar = $(".bar"), stage = $(".stage"), view = $(".view"), canvas = $("#cena");
const layers = [$(".hero"), ...$$(".room")];
const links = $$(".rail a");
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (x) => ((x = clamp(x)), x * x * (3 - 2 * x));

/* photographs of a room */
$$(".hang").forEach((h) => {
  const big = $(".main img", h);
  $$(".thumb", h).forEach((b) =>
    b.addEventListener("click", async () => {
      if (b.getAttribute("aria-pressed") === "true") return;
      $$(".thumb", h).forEach((o) => o.setAttribute("aria-pressed", String(o === b)));
      big.classList.add("away");
      const next = new Image();
      next.sizes = big.sizes;
      next.srcset = b.dataset.set;
      next.src = b.dataset.src;
      await Promise.all([next.decode().catch(() => {}), new Promise((r) => setTimeout(r, 200))]);
      if (b.getAttribute("aria-pressed") !== "true") return;
      big.srcset = b.dataset.set;
      big.src = b.dataset.src;
      big.alt = b.dataset.alt;
      big.style.objectPosition = b.dataset.pos;
      big.classList.remove("away");
    }));
});

/* booking demonstration */
const form = $("form");
const day = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
form.elements.in.min = form.elements.out.min = day(new Date());
form.elements.in.addEventListener("change", () => {
  const v = form.elements.in.value;
  if (!v) return;
  const n = new Date(v + "T12:00");
  n.setDate(n.getDate() + 1);
  form.elements.out.min = day(n);
  if (!form.elements.out.value || form.elements.out.value <= v) form.elements.out.value = day(n);
});
form.addEventListener("submit", (ev) => {
  ev.preventDefault();
  const a = form.elements.in.value, b = form.elements.out.value, said = $(".said");
  if (!a || !b || b <= a) {
    said.textContent = form.dataset.err;
    form.elements[a ? "out" : "in"].focus();
    return;
  }
  const f = (v) => new Date(v + "T12:00").toLocaleDateString(root.lang, { day: "numeric", month: "long" });
  said.textContent = form.dataset.ok.replace("{room}", form.elements.room.selectedOptions[0].textContent).replace("{a}", f(a)).replace("{b}", f(b));
});
$$("[data-room]").forEach((a) => a.addEventListener("click", () => (form.elements.room.value = a.dataset.room)));

/* header over the page */
function header() {
  const past = scrollY > (root.classList.contains("live") ? stage.offsetTop + stage.offsetHeight - 70 : 60);
  bar.classList.toggle("past", past);
  return past;
}
addEventListener("scroll", header, { passive: true });
header();

const calm = matchMedia("(prefers-reduced-motion: reduce)");
const gl = () => {
  try {
    return !!document.createElement("canvas").getContext("webgl2");
  } catch {
    return false;
  }
};
if (!calm.matches && !location.search.includes("still") && gl()) start().catch(() => flat());

function flat() {
  root.classList.remove("live", "wait");
  layers.forEach((l) => l.removeAttribute("style"));
}

async function start() {
  const { createScene } = await import("./scene.js");
  if (scrollY > innerHeight * 0.5 && !location.hash) return; // already reading the still version: do not move the page under them
  const small = Math.min(innerWidth, innerHeight) < 700;
  const S = createScene(canvas, {
    phrase: document.querySelector("#escrever .phrase").textContent.replace(/\.$/, ""),
    colors: ["#7f9179", "#b9802f", "#1d5a6b", "#2a3f80", "#7d2d22", "#40161f"],
    small, still: false,
  });
  // too slow even with few pixels (no real graphics card): keep the still pictures
  let scale = 1;
  for (const s of [1, 0.75, 0.55]) {
    scale = s;
    S.resize(innerWidth, innerHeight, devicePixelRatio * s);
    const ms = S.cost();
    if (ms < 15) break;
    if (s === 0.55 && ms > 70) return S.renderer.dispose();
  }
  root.classList.add("live", "wait");
  let W = 0, H = 0, p = null, shown = -1, run = 0, slow = 0, count = 0, last = 0, prev = 0;
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const size = () => {
    W = view.clientWidth;
    H = view.clientHeight;
    S.resize(W, H, devicePixelRatio * scale);
    run || paint(performance.now());
  };
  const at = () => {
    const q = clamp((scrollY - stage.offsetTop) / (stage.offsetHeight - H)) * 5;
    const a = Math.min(4, Math.floor(q));
    return a + ease((q - a - 0.24) / 0.52); // each room stands still for a while
  };
  const go = (i) => scrollTo({ top: stage.offsetTop + (i / 5) * (stage.offsetHeight - H) });

  function layer(p) {
    const now = Math.round(p);
    layers.forEach((l, i) => {
      const o = clamp(1 - Math.abs(p - i) * 2.8);
      l.style.opacity = o;
      l.style.visibility = o > 0.02 ? "visible" : "hidden";
    });
    if (now !== shown) {
      shown = now;
      links.forEach((a, i) => a.setAttribute("aria-current", String(i + 1 === now)));
      bar.style.setProperty("--tone", now > 1 ? "#fff" : "#1f2a24");
      view.classList.toggle("night", now === 5);
    }
    const tall = W / H < 0.85;
    $(".rail").classList.toggle("gone", tall && p > 0.5);
    const [x0] = S.place(0), [x1, y] = S.place(1);
    view.style.setProperty("--rail-y", y + S.lip() / 2 + "px");
    if (p < 0.02) view.style.setProperty("--rail-w", (x1 - x0) * 5 + "px");
  }

  function paint(ms) {
    const goal = at();
    const dt = Math.min(0.1, prev ? (ms - prev) / 1000 : 0.016);
    prev = ms;
    p = p === null ? goal : p + (goal - p) * (1 - Math.exp(-dt * 8));
    if (Math.abs(goal - p) < 0.0005) p = goal;
    pointer.x += (pointer.tx - pointer.x) * 0.05;
    pointer.y += (pointer.ty - pointer.y) * 0.05;
    S.frame(ms / 1000, p, pointer);
    layer(p);
    if (root.classList.contains("wait")) root.classList.remove("wait");
  }
  function loop(ms) {
    run = requestAnimationFrame(loop);
    paint(ms);
    // a slow graphics card gets fewer pixels, never a slow page
    if (last && ms - last < 250) {
      slow += ms - last;
      if (++count === 50) {
        if (slow / count > 24 && scale > 0.5) {
          scale *= 0.8;
          S.resize(W, H, devicePixelRatio * scale);
        }
        slow = count = 0;
      }
    }
    last = ms;
  }
  const play = (on) => {
    if (on && !run) {
      last = 0;
      run = requestAnimationFrame(loop);
    } else if (!on && run) {
      cancelAnimationFrame(run);
      run = 0;
    }
  };
  let inView = true;
  const check = () => play(inView && !document.hidden);
  new IntersectionObserver(([x]) => ((inView = x.isIntersecting), check())).observe(view);
  document.addEventListener("visibilitychange", check);
  new ResizeObserver(size).observe(view);
  calm.addEventListener("change", () => calm.matches && location.reload());
  canvas.addEventListener("webglcontextlost", () => (play(false), flat()));
  if (matchMedia("(hover: hover)").matches)
    addEventListener("pointermove", (ev) => {
      pointer.tx = (ev.clientX / innerWidth) * 2 - 1;
      pointer.ty = (ev.clientY / innerHeight) * 2 - 1;
    }, { passive: true });
  size();

  // links to a room move along the shelf
  const rooms = layers.slice(1).map((l) => l.id);
  document.addEventListener("click", (ev) => {
    const a = ev.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.hash.slice(1), i = id === "quartos" ? 0 : rooms.indexOf(id);
    if (i < 0) return;
    ev.preventDefault();
    go(i + 1);
    history.replaceState(null, "", a.hash);
  });
  const h = rooms.indexOf(location.hash.slice(1));
  if (h >= 0) go(h + 1);
  // touch an object on the first screen to go to its room
  view.addEventListener("click", (ev) => {
    if (p > 0.3 || ev.target.closest("a,button")) return;
    const i = S.pick((ev.clientX / W) * 2 - 1, 1 - (ev.clientY / H) * 2);
    if (i >= 0) go(i + 1);
  });
  view.addEventListener("pointermove", (ev) => {
    view.style.cursor = p < 0.3 && ev.pointerType === "mouse" && S.pick((ev.clientX / W) * 2 - 1, 1 - (ev.clientY / H) * 2) >= 0 ? "pointer" : "";
  }, { passive: true });
  addEventListener("scroll", () => run || document.hidden || !inView || paint(performance.now()), { passive: true });
}
