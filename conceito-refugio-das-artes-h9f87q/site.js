// Without WebGL, or when the visitor asked for less motion, the page keeps its still pictures and all its content.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const bar = $(".bar"), stage = $(".stage"), view = $(".view"), canvas = $("#cena");
const layers = [$(".hero"), ...$$(".room")];
const links = $$(".rail a");
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (x) => ((x = clamp(x)), x * x * (3 - 2 * x));

addEventListener("load", () => setTimeout(() => root.classList.add("ready"), 300)); // only links pressed later scroll smoothly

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

/* small movements. Everything can be read and used without them */
const quiet = matchMedia("(prefers-reduced-motion: reduce)").matches || location.search.includes("still");
const mouse = matchMedia("(hover: hover) and (pointer: fine)").matches;
if (quiet) root.classList.replace("js", "quiet");
else {
  const io = new IntersectionObserver((es) => es.forEach((x) => x.isIntersecting && (io.unobserve(x.target), x.target.classList.add("in"))), { rootMargin: "0px 0px -12% 0px" });
  $$("main > section h2").forEach((h) => {
    const text = h.textContent, sr = document.createElement("span"), box = document.createElement("span");
    sr.textContent = text;
    sr.style.cssText = "position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap";
    box.setAttribute("aria-hidden", "true");
    text.split(" ").forEach((word, i) => {
      const w = document.createElement("span"), s = document.createElement("span");
      w.className = "w";
      s.textContent = word;
      s.style.setProperty("--i", i);
      w.append(s);
      box.append(w, " ");
    });
    h.replaceChildren(sr, box);
    h.classList.add("rise");
    io.observe(h);
  });
  $$(".shut").forEach((n) => io.observe(n));
  const h1 = $("h1");
  if (mouse) {
    h1.classList.add("lamp");
    addEventListener("pointermove", (ev) => {
      if (scrollY > innerHeight) return;
      const r = h1.getBoundingClientRect();
      h1.style.setProperty("--lx", ev.clientX - r.left + "px");
      h1.style.setProperty("--ly", ev.clientY - r.top + "px");
    }, { passive: true });
  }
}

/* the photographs outside: a pile of prints that spreads into a row while the page scrolls, then moves along until somebody touches it */
const strip = $(".strip");
if (!quiet) {
  const items = $$("li", strip), lean = [-7, 5, -3, 8, -5, 3, -8, 6];
  let mine = false, at = -1;
  const lay = () => {
    const top = strip.offsetTop + (strip.offsetParent === document.body ? 0 : strip.offsetParent?.offsetTop || 0), y = top - scrollY, H = innerHeight;
    if (y > H * 1.3 || y + strip.offsetHeight < -200) return;
    const t = ease((H * 0.9 - y) / (H * 0.58));
    if (t !== at) {
      at = t;
      strip.classList.toggle("pile", t < 1);
      items.forEach((li, i) => {
        const k = ease(t * 1.3 - i * 0.03), mid = strip.clientWidth / 2 + strip.scrollLeft - (li.offsetLeft + li.offsetWidth / 2);
        li.style.transform = k < 1 ? `translate(${((mid + ((i % 3) - 1) * 46) * (1 - k)).toFixed(1)}px,${((i % 2 ? 14 : -8) * (1 - k)).toFixed(1)}px) rotate(${(lean[i % 8] * (1 - k)).toFixed(2)}deg)` : "";
        li.style.zIndex = k < 1 ? items.length - i : "";
        $("figcaption", li).style.opacity = k < 1 ? ease(k * 2 - 1) : "";
      });
    }
    if (!mine) {
      const go = clamp((H * 0.36 - y) / (H * 0.36 + strip.offsetHeight));
      if (go > 0) strip.classList.add("auto"); // no snapping once the page has moved it: the row would jump under the finger
      strip.scrollLeft = go * (strip.scrollWidth - strip.clientWidth) * 0.75;
    }
  };
  const take = () => { mine = true; };
  strip.addEventListener("focusin", (ev) => ev.target !== strip && ev.target.matches(":focus-visible") && ev.target.closest("li").scrollIntoView({ inline: "center", block: "nearest" }));
  ["pointerdown", "touchstart", "keydown", "focusin"].forEach((n) => strip.addEventListener(n, take, { passive: true }));
  strip.addEventListener("wheel", (ev) => Math.abs(ev.deltaX) > Math.abs(ev.deltaY) && take(), { passive: true });
  addEventListener("scroll", lay, { passive: true });
  addEventListener("resize", () => ((at = -1), lay()));
  lay();
}

/* any photograph can be opened large */
const say = document.body.dataset, big = document.createElement("dialog");
big.className = "big";
big.innerHTML = `<img alt=""><p><span></span><button type="button">${say.prev}</button><button type="button">${say.next}</button><button type="button">${say.close}</button></p>`;
document.body.append(big);
const bigImg = $("img", big), [prevB, nextB, closeB] = $$("button", big);
let set = [], n = 0, from = null;
const show = (i) => {
  n = (i + set.length) % set.length;
  const o = set[n];
  bigImg.srcset = "";
  bigImg.src = o.src;
  bigImg.alt = o.alt;
  $("span", big).textContent = o.alt;
};
async function flow(change, a, b) {
  if (quiet || !document.startViewTransition) return change();
  root.classList.add("photo");
  if (a) a.style.viewTransitionName = "foto";
  const v = document.startViewTransition(() => { if (a) a.style.viewTransitionName = ""; change(); if (b) b.style.viewTransitionName = "foto"; });
  await v.finished.catch(() => {});
  if (b) b.style.viewTransitionName = "";
  root.classList.remove("photo");
}
async function openBig(img, list, i) {
  from = img;
  set = list;
  const warm = new Image();
  warm.src = list[i].src;
  await Promise.race([warm.decode().catch(() => {}), new Promise((r) => setTimeout(r, 700))]);
  flow(() => { show(i); big.showModal(); document.documentElement.style.overflow = "hidden"; }, img, bigImg);
}
const shut = () => flow(() => { big.close(); document.documentElement.style.overflow = ""; }, bigImg, from);
prevB.addEventListener("click", () => show(n - 1));
nextB.addEventListener("click", () => show(n + 1));
closeB.addEventListener("click", shut);
bigImg.addEventListener("click", shut);
big.addEventListener("cancel", (ev) => (ev.preventDefault(), shut()));
big.addEventListener("keydown", (ev) => ev.key === "ArrowRight" ? show(n + 1) : ev.key === "ArrowLeft" && show(n - 1));
const full = (im) => im.getAttribute("src");
function zoom(box, img, list) {
  box.classList.add("zoom");
  const b = document.createElement("button");
  b.type = "button";
  b.className = "look";
  b.setAttribute("aria-label", say.open + ": " + img.alt);
  b.addEventListener("click", () => { const l = list(); openBig(img, l, Math.max(0, l.findIndex((o) => o.src === full(img)))); });
  if (mouse && !quiet) box.addEventListener("pointermove", (ev) => {
    const r = box.getBoundingClientRect();
    box.style.setProperty("--mx", ((ev.clientX - r.left) / r.width - 0.5) * -2.4 + "%");
    box.style.setProperty("--my", ((ev.clientY - r.top) / r.height - 0.5) * -2.4 + "%");
  }, { passive: true });
  new MutationObserver(() => b.setAttribute("aria-label", say.open + ": " + img.alt)).observe(img, { attributeFilter: ["alt"] });
  box.append(b);
}
$$(".hang").forEach((h) => zoom($(".main", h), $(".main img", h), () => $$(".thumb", h).map((t) => ({ src: t.dataset.src, alt: t.dataset.alt }))));
const outside = $$("img", strip);
outside.forEach((im) => {
  const d = document.createElement("div");
  im.replaceWith(d);
  d.append(im);
  zoom(d, im, () => outside.map((o) => ({ src: full(o), alt: o.alt })));
});

/* the other language opens at the same place */
$(".lang").addEventListener("click", (ev) => {
  const here = root.classList.contains("live") && scrollY < stage.offsetTop + stage.offsetHeight - innerHeight
    ? (scrollY > innerHeight * 0.6 ? layers.reduce((a, l) => (+l.style.opacity > +a.style.opacity ? l : a)).id : "")
    : $$(".room, main > section[id]").filter((s) => s.getBoundingClientRect().top < innerHeight * 0.5).pop()?.id;
  ev.currentTarget.hash = here || "";
});

let moved = false;
["wheel", "touchstart", "keydown", "pointerdown"].forEach((n) => addEventListener(n, () => (moved = true), { passive: true, once: true }));
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const gl = () => {
  try {
    return !!document.createElement("canvas").getContext("webgl2");
  } catch {
    return false;
  }
};
if (!calm.matches && !location.search.includes("still") && gl()) start().catch(() => flat());
else flat();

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
    if (s === 0.55 && ms > 70) return flat(), S.renderer.dispose();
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
    if (!ev.detail && a.closest(".rail")) setTimeout(() => $("button,a", layers[i + 1])?.focus({ preventScroll: true }), 1100); // chosen with the keyboard: carry on inside the room
  });
  const h = rooms.indexOf(location.hash.slice(1));
  if (h >= 0) go(h + 1);
  else if (location.hash && !moved) $(location.hash)?.scrollIntoView({ behavior: "instant" }); // the first part just grew: stay at the place asked for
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
