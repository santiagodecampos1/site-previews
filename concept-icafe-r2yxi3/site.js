// Everything on the page works and can be read without this file. It adds the road, the cup that travels, and the small reactions.
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
const live = root.classList.contains("live"), mouse = matchMedia("(hover: hover) and (pointer: fine)").matches;

/* headlines rise word by word; blocks come in once */
if (live) {
  $$("h1,main h2").forEach((h) => {
    const text = h.textContent.trim().split(/\s+/); let i = 0;
    h.setAttribute("aria-label", text.join(" "));
    h.innerHTML = text.map((w) => `<span class="w" aria-hidden="true"><span style="--i:${i++}"></span></span>`).join(" ");
    $$(".w>span", h).forEach((n, k) => (n.textContent = text[k]));
  });
  const io = new IntersectionObserver((es) => es.forEach((x) => { if (x.isIntersecting) { io.unobserve(x.target); x.target.classList.add("in"); } }), { rootMargin: "0px 0px -9% 0px", threshold: 0.02 });
  $$("h1,main h2,.up-in").forEach((n) => io.observe(n));
  addEventListener("beforeprint", () => $$("h1,main h2,.up-in").forEach((n) => n.classList.add("in")));
}

/* buttons fill from the pointer; pictures lean a little */
document.addEventListener("pointerover", (ev) => {
  const b = ev.target.closest?.(".btn"); if (!b || b.contains(ev.relatedTarget)) return;
  const r = b.getBoundingClientRect(); b.style.setProperty("--bx", ev.clientX - r.left + "px"); b.style.setProperty("--by", ev.clientY - r.top + "px");
});
if (mouse && live) $$(".pic:not(.phone),.tile.photo").forEach((c) => c.addEventListener("pointermove", (ev) => {
  const r = c.getBoundingClientRect();
  c.style.setProperty("--mx", ((ev.clientX - r.left) / r.width - 0.5) * -2.4 + "%"); c.style.setProperty("--my", ((ev.clientY - r.top) / r.height - 0.5) * -2.4 + "%");
}));

/* header */
const bar = $(".bar"), burger = $(".burger"), nav = $(".bar nav"), first = $(".hero,.top");
let lastY = scrollY;
const header = () => {
  const y = scrollY;
  if (Math.abs(y - lastY) > 6) { bar.classList.toggle("up", live && y > lastY && y > 260 && !nav.classList.contains("show")); lastY = y; }
  bar.classList.toggle("off", !!first && first.getBoundingClientRect().bottom < 90);
};
addEventListener("scroll", header, { passive: true }); header();
bar.addEventListener("focusin", () => bar.classList.remove("up"));
const menu = (on) => { nav.classList.toggle("show", on); burger.setAttribute("aria-expanded", on); burger.textContent = on ? "Close" : "Menu"; };
burger?.addEventListener("click", () => menu(!nav.classList.contains("show")));
addEventListener("keydown", (ev) => { if (ev.key === "Escape" && nav.classList.contains("show")) { menu(false); burger.focus(); } });
nav.addEventListener("click", (ev) => { if (ev.target.closest("a")) menu(false); });

/* today's line in the opening hours, by the clock in Glasgow */
const day = new Intl.DateTimeFormat("en-GB", { weekday: "short", timeZone: "Europe/London" }).format(new Date());
$$("[data-days]").forEach((li) => { if (li.dataset.days.includes(day)) { li.classList.add("now"); const s = $("span", li); s.textContent += " (today)"; } });

/* the page lifts off the footer, only where the whole footer fits */
const foot = $("footer"), main = $("main");
const fit = () => { root.classList.remove("lift"); root.classList.toggle("lift", live && foot.offsetHeight < innerHeight * 0.88 && main.offsetHeight > innerHeight); };
fit(); addEventListener("resize", fit); addEventListener("load", fit);
foot.addEventListener("focusin", () => { if (root.classList.contains("lift")) scrollTo({ top: root.scrollHeight, behavior: "instant" }); });

/* menu page: which group you are reading */
const jumps = $$(".jump a");
if (jumps.length) {
  const see = new IntersectionObserver((es) => es.forEach((x) => { if (x.isIntersecting) jumps.forEach((a) => a.classList.toggle("on", a.hash === "#" + x.target.id)); }), { rootMargin: "-20% 0px -65% 0px" });
  $$(".group").forEach((g) => see.observe(g));
}

/* meeting room: the chairs fill as you say how many you are */
const many = $("#many");
if (many) {
  const chairs = $$(".chair"), say = () => { $("#howmany").textContent = many.value; chairs.forEach((c) => c.classList.toggle("on", +c.dataset.n <= +many.value)); };
  many.addEventListener("input", say); say();
}
const form = $("form"), done = $("dialog");
form?.addEventListener("submit", (ev) => { ev.preventDefault(); done.showModal(); });
$("dialog button")?.addEventListener("click", () => done.close());

/* ---- the road ---- */
const trip = $(".trip");
if (!trip) return;
const stand = $(".stand"), hero = $(".hero"), stops = $$(".stop"), pin = $(".pin"), svg = $("svg.road", trip), NS = "http://www.w3.org/2000/svg";
const road = document.createElementNS(NS, "path"), line = document.createElementNS(NS, "path");
road.setAttribute("class", "r"); line.setAttribute("class", "c"); svg.append(road, line);
let L = 0, G = null;
const box = (n) => { let x = 0, y = 0, e = n; while (e && e !== trip) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; } return { x, y, w: n.offsetWidth, h: n.offsetHeight }; };
function build() {
  const W = trip.clientWidth, small = innerWidth <= 900, wrap = Math.min(W, 1180 + 2 * parseFloat(getComputedStyle($(".hero .wrap")).paddingLeft)), pad = parseFloat(getComputedStyle($(".hero .wrap")).paddingLeft);
  const s = box(stand), p = box(pin), cx = s.x + s.w / 2, cy = s.y + s.h / 2, rw = small ? 24 : 46;
  const left = small ? 29 : (W - wrap) / 2 + pad - 2, right = W - left;
  const pts = [[cx, small ? cy : -60]]; let x = cx; const lanes = [];
  stops.forEach((st, i) => {
    const b = box(st), y = b.y + parseFloat(getComputedStyle(st).paddingTop) * (small ? 0.44 : 0.47), side = i % 2 ? right : left;
    pts.push([x, y], [side, y]); lanes.push(y); x = side;
  });
  const e = box(pin), ey = $(".end").offsetTop + stops[0].parentElement.offsetTop + parseFloat(getComputedStyle($(".end")).paddingTop) * 0.3, px = e.x + e.w / 2, py = e.y + e.h / 2;
  pts.push([x, ey], [px, ey], [px, py]); lanes.push(ey);
  // corners as round as on their own drawing
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i], n = pts[i + 1];
    if (!n) { d += `L${bx} ${by}`; break; }
    const l1 = Math.hypot(bx - ax, by - ay), l2 = Math.hypot(n[0] - bx, n[1] - by), r = Math.min(small ? 40 : 84, l1 / 2, l2 / 2);
    if (l1 < 1 || l2 < 1) continue;
    d += `L${bx - ((bx - ax) / l1) * r} ${by - ((by - ay) / l1) * r}Q${bx} ${by} ${bx + ((n[0] - bx) / l2) * r} ${by + ((n[1] - by) / l2) * r}`;
  }
  svg.setAttribute("viewBox", `0 0 ${W} ${trip.offsetHeight}`); svg.style.setProperty("--rw", rw + "px");
  road.setAttribute("d", d); line.setAttribute("d", d);
  const total = road.getTotalLength(), S = [];
  for (let l = 0; l <= total; l += 6) { const q = road.getPointAtLength(l); S.push([q.x, q.y]); }
  const at = (y) => { const i = S.findIndex((q) => q[1] >= y); return (i < 0 ? S.length - 1 : i) * 6; };
  const top = trip.getBoundingClientRect().top + scrollY, l0 = at(cy), keys = [[0, l0]];
  const H = innerHeight;
  lanes.forEach((y) => keys.push([Math.max(top + y - 0.74 * H, keys.at(-1)[0] + 40), at(y - (small ? 40 : 84))]));
  keys.push([Math.max(top + py - 0.5 * H, keys.at(-1)[0] + 40), total]);
  G = { S, total, keys, top, small, rBig: s.w / 2, r: small ? 29 : 62, rEnd: e.w * 0.39, l0, l1: keys[1][1], rw };
  if (!L || L < l0) L = l0;
  if (!live) return;
  road.style.strokeDasharray = `${total} ${total + 99}`;
  paint();
}
const aim = (y) => { const k = G.keys; let i = 1; while (i < k.length - 1 && y > k[i][0]) i++; return lerp(k[i - 1][1], k[i][1], clamp((y - k[i - 1][0]) / (k[i][0] - k[i - 1][0]))); };
const spot = (l) => { const f = clamp(l / 6, 0, G.S.length - 1.001), i = f | 0, a = G.S[i], b = G.S[i + 1] || a; return [lerp(a[0], b[0], f - i), lerp(a[1], b[1], f - i)]; };
function paint() {   // the road is laid just ahead of the cup
  const to = Math.min(G.total, L + (G.small ? 330 : 620));
  road.style.strokeDashoffset = G.total - to;
  const n = Math.floor(to / 42); line.style.strokeDasharray = n > 0 ? "22 20 ".repeat(n) + "0 99999" : "0 99999";
}
build();
if (!live) { line.style.strokeDasharray = "22 20"; }
let wait; const again = () => { clearTimeout(wait); wait = setTimeout(build, 120); };
addEventListener("resize", again); addEventListener("load", build); document.fonts?.ready.then(build);
new ResizeObserver(again).observe(trip);
if (!live) return;

/* ---- the cup ---- */
const canvas = $("canvas.cup");
import(canvas.dataset.src).then(({ makeCup }) => {
  const cup = makeCup(canvas, { keep: location.search.includes("keep") });
  window.__cup = cup;
  let w = 0, h = 0, dpr = 1, before = 0, vx = 0, vy = 0, ox = null, oy = null, turn = 0, lean = 0, started = 0, slow = 0;
  const size = () => { w = innerWidth; h = canvas.clientHeight || innerHeight; dpr = Math.min(devicePixelRatio || 1, slow > 40 ? 1 : 2); cup.size(w, h, dpr); };
  size(); addEventListener("resize", size);
  const beans = [[0.035, 0.2, 13, 0.6], [0.46, 0.075, 17, 2.1], [0.965, 0.17, 20, 0.3], [0.52, 0.86, 19, 1.2], [0.955, 0.8, 15, 2.6], [0.36, 0.95, 12, 0.2]];
  addEventListener("pointermove", (ev) => { if (cup.pointer(ev.clientX, ev.clientY, ev.timeStamp)) root.classList.add("stirred"); }, { passive: true });
  addEventListener("touchmove", (ev) => { const t = ev.touches[0]; cup.pointer(t.clientX, t.clientY, ev.timeStamp); }, { passive: true });
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - before) / 1000 || 0.016); before = now;
    const y = scrollY, rect = trip.getBoundingClientRect();
    const seen = rect.bottom > -40 && rect.top < h && !document.hidden;
    canvas.style.visibility = seen ? "" : "hidden";
    if (!seen || !G) return;
    if (dt > 0.034) { if (++slow === 41) size(); } else if (slow < 41) slow = Math.max(0, slow - 0.2);
    root.classList.toggle("gone", y > h * 0.12);
    const to = aim(y), was = L;
    L += (to - L) * (1 - Math.exp(-dt * 8)); if (Math.abs(to - L) < 0.05) L = to;
    if (L !== was) paint();
    const [px, py] = spot(L), k = clamp((L - G.l0) / Math.max(1, G.l1 - G.l0)), e = k * k * (3 - 2 * k);
    const tail = clamp((L - (G.total - 320)) / 320), r = lerp(lerp(G.rBig, G.r, e), G.rEnd, tail * tail * (3 - 2 * tail));
    const sx = px + rect.left, sy = py + rect.top;
    // it leans into the bends and the milk moves with it
    const nx = ox === null ? 0 : (px - ox) / dt, ny = oy === null ? 0 : (py - oy) / dt; ox = px; oy = py;
    vx += (nx - vx) * Math.min(1, dt * 9); vy += (ny - vy) * Math.min(1, dt * 9);
    if (e > 0.02) cup.slosh((vx - nx) / 9000, (nx ? -(vy - ny) : 0) / 9000);
    lean += (clamp(vx / 2600, -0.3, 0.3) - lean) * Math.min(1, dt * 6);
    turn += (clamp(-vx / 3000, -0.35, 0.35) - turn) * Math.min(1, dt * 4);
    cup.place(sx, sy - r * 0.03, r, [lean, 0], turn);
    const hb = hero.offsetHeight;
    cup.beans(y < h * 1.4 && !G.small ? beans.map(([bx, by, br, ba], i) => ({ x: bx * w, y: by * hb + rect.top * (bx > 0.6 ? 1 + (i % 3) * 0.12 : 1), r: br * clamp(w / 1500, 0.7, 1.25), a: ba + y * 0.0011 * (i % 2 ? 1 : -1) })) : []);
    if (!started) { started = now; cup.swirl(0.12); }
    cup.render(dt);
    if (started === now) requestAnimationFrame(() => root.classList.add("cup-on"));
  }
  requestAnimationFrame(frame);
}).catch(() => {});   // no WebGL or no connection: the still cup stays where it is
})();
