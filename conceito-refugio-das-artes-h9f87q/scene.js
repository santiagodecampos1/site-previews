// Refúgio das Artes: a still life with one object per room, modelled after things that are really in the rooms
// (the two rings above the bed in Movimento, the typewriter in Escrever, the bugle in Música, the lamp in Memória).
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const V2 = (x, y) => new THREE.Vector2(x, y);
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const TAU = Math.PI * 2;

function rng(seed) {
  return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
}

/* Soft layered noise, used as a bump map for plaster and limestone. */
function noiseTexture(size, layers, seed, repeat) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const x = c.getContext("2d");
  const r = rng(seed);
  x.fillStyle = "#808080";
  x.fillRect(0, 0, size, size);
  for (const [cells, alpha] of layers) {
    const s = document.createElement("canvas");
    s.width = s.height = cells;
    const y = s.getContext("2d");
    const d = y.createImageData(cells, cells);
    for (let i = 0; i < d.data.length; i += 4) {
      const v = Math.floor(r() * 255);
      d.data[i] = d.data[i + 1] = d.data[i + 2] = v;
      d.data[i + 3] = 255;
    }
    y.putImageData(d, 0, 0);
    x.globalAlpha = alpha;
    x.imageSmoothingQuality = "high";
    x.drawImage(s, 0, 0, size, size);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping;
  t.repeat.set(repeat[0], repeat[1]);
  t.anisotropy = 4;
  return t;
}

function woodTexture(a, b, seed) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 128;
  const x = c.getContext("2d");
  const r = rng(seed);
  x.fillStyle = a;
  x.fillRect(0, 0, 512, 128);
  x.strokeStyle = b;
  for (let i = 0; i < 70; i++) {
    x.globalAlpha = 0.08 + r() * 0.22;
    x.lineWidth = 0.5 + r() * 2;
    const y = r() * 128;
    x.beginPath();
    x.moveTo(0, y);
    x.bezierCurveTo(170, y + (r() - 0.5) * 16, 340, y + (r() - 0.5) * 16, 512, y + (r() - 0.5) * 6);
    x.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

const std = (o) => new THREE.MeshStandardMaterial(o);
const phys = (o) => new THREE.MeshPhysicalMaterial(o);

function add(parent, geo, mat, pos, rot) {
  const m = new THREE.Mesh(geo, mat);
  if (pos) m.position.set(...pos);
  if (rot) m.rotation.set(...rot);
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
}

const lathe = (pts, seg = 72) => new THREE.LatheGeometry(pts.map((p) => V2(p[0], p[1])), seg);
/* A smooth profile through a few points. */
const smooth = (pts, n = 60) =>
  new THREE.LatheGeometry(new THREE.SplineCurve(pts.map((p) => V2(p[0], p[1]))).getPoints(n), 80);

/* ---- Movimento: two interlocked rings that turn ---- */
function movimento() {
  const g = new THREE.Group();
  const walnut = std({ map: woodTexture("#5a3a26", "#2a180e", 7), roughness: 0.55 });
  const silver = phys({ color: "#d9d8d2", metalness: 1, roughness: 0.36, bumpMap: noiseTexture(256, [[40, 0.4]], 5, [2, 2]), bumpScale: 0.12 });
  const plaster = std({ color: "#f3f0e7", roughness: 0.82, bumpMap: noiseTexture(256, [[90, 0.5], [24, 0.4]], 9, [2, 2]), bumpScale: 0.7 });
  add(g, new RoundedBoxGeometry(0.92, 0.13, 0.5, 4, 0.03), walnut, [0, 0.065, 0]);
  const spin = new THREE.Group();
  spin.position.y = 0.13;
  g.add(spin);
  const ring = (R, w, d) => {
    const s = new THREE.Shape();
    s.absarc(0, 0, R, 0, TAU, false);
    const h = new THREE.Path();
    h.absarc(0, 0, R - w, 0, TAU, true);
    s.holes.push(h);
    const geo = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.018, bevelThickness: 0.018, bevelSegments: 4, curveSegments: 96 });
    geo.translate(0, 0, -d / 2);
    return geo;
  };
  const a = new THREE.Group();
  a.position.set(0, 0.56, 0);
  add(a, ring(0.54, 0.19, 0.07), plaster);
  const b = new THREE.Group();
  b.position.set(0.0, 0.94, 0);
  add(b, ring(0.5, 0.16, 0.06), silver);
  b.rotation.y = Math.PI / 2;
  spin.add(a, b);
  g.userData.tick = (t, on) => {
    spin.rotation.y = 0.5 + t * 0.22 + on * 0.35;
    b.rotation.y = Math.PI / 2 + Math.sin(t * 0.7) * 0.38;
    b.rotation.x = Math.sin(t * 0.5) * 0.06;
  };
  return g;
}

/* ---- Escrever: a mint portable typewriter that types the room's own phrase ---- */
function escrever(phrase) {
  const g = new THREE.Group();
  const mint = phys({ color: "#a9c4b4", roughness: 0.38, clearcoat: 0.45, clearcoatRoughness: 0.35, bumpMap: noiseTexture(256, [[200, 0.35]], 3, [5, 5]), bumpScale: 0.35 });
  const dark = std({ color: "#23282a", roughness: 0.6 });
  const rubber = std({ color: "#16181a", roughness: 0.75 });
  const chrome = std({ color: "#d9dcdb", metalness: 1, roughness: 0.2 });
  const cap = phys({ color: "#f1ece0", roughness: 0.42, clearcoat: 0.3 });
  const W = 1.52;
  // the body: one side profile, pulled across the width
  const p = new THREE.Shape();
  p.moveTo(0.78, 0.05);
  p.quadraticCurveTo(0.8, 0.16, 0.74, 0.19);
  p.lineTo(0.12, 0.3);
  p.quadraticCurveTo(0.04, 0.33, 0.0, 0.42);
  p.quadraticCurveTo(-0.04, 0.5, -0.16, 0.5);
  p.lineTo(-0.3, 0.48);
  p.lineTo(-0.36, 0.36);
  p.lineTo(-0.66, 0.34);
  p.quadraticCurveTo(-0.74, 0.32, -0.74, 0.22);
  p.lineTo(-0.74, 0.05);
  p.closePath();
  const body = new THREE.ExtrudeGeometry(p, { depth: W - 0.08, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 6, curveSegments: 16 });
  body.translate(0, 0, -(W - 0.08) / 2);
  body.rotateY(-Math.PI / 2);
  add(g, body, mint);
  // keyboard well and keys, on the slope
  const kb = new THREE.Group();
  kb.position.set(0, 0.272, 0.44);
  kb.rotation.x = 0.176;
  g.add(kb);
  add(kb, new RoundedBoxGeometry(1.3, 0.05, 0.56, 3, 0.022), dark, [0, 0, 0]);
  const keys = [];
  const kg = new RoundedBoxGeometry(0.088, 0.05, 0.088, 3, 0.02);
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 11; c++) {
      const k = add(kb, kg, r === 0 && (c === 0 || c === 10) ? dark : cap, [-0.565 + c * 0.108 + r * 0.018, 0.062 + (3 - r) * 0.012, -0.2 + r * 0.108]);
      k.userData.y = k.position.y;
      keys.push(k);
    }
  add(kb, new RoundedBoxGeometry(0.66, 0.045, 0.07, 3, 0.02), cap, [0, 0.055, 0.235]);
  // ribbon cover slot, name plate
  add(g, new RoundedBoxGeometry(0.5, 0.012, 0.1, 2, 0.005), dark, [0, 0.538, 0.18]);
  add(g, new RoundedBoxGeometry(0.2, 0.02, 0.012, 2, 0.005), chrome, [-0.5, 0.415, -0.005 + 0.06], [-0.9, 0, 0]);
  // carriage
  const car = new THREE.Group();
  car.position.set(0, 0.52, -0.42);
  g.add(car);
  add(car, new THREE.CylinderGeometry(0.095, 0.095, 1.5, 40), rubber, [0, 0, 0], [0, 0, Math.PI / 2]);
  for (const s of [-1, 1]) {
    add(car, new THREE.CylinderGeometry(0.075, 0.075, 0.09, 32), dark, [s * 0.83, 0, 0], [0, 0, Math.PI / 2]);
    add(car, new RoundedBoxGeometry(0.05, 0.2, 0.26, 3, 0.02), mint, [s * 0.755, -0.02, 0]);
  }
  add(car, new THREE.CylinderGeometry(0.012, 0.012, 1.42, 12), chrome, [0, 0.115, 0.07], [0, 0, Math.PI / 2]);
  add(car, new RoundedBoxGeometry(0.035, 0.018, 0.34, 2, 0.008), chrome, [-0.86, 0.06, 0.16], [0.25, 0.35, 0]);
  // paper
  const pc = document.createElement("canvas");
  pc.width = 640;
  pc.height = 640;
  const px = pc.getContext("2d");
  const tex = new THREE.CanvasTexture(pc);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const pg = new THREE.PlaneGeometry(0.92, 0.92, 1, 24);
  const pos = pg.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const v = Math.min(1, Math.max(0, (pos.getY(i) + 0.46) / 0.92));
    pos.setZ(i, -0.02 - Math.pow(v, 1.8) * 0.3);
    pos.setY(i, v * 0.86);
  }
  pg.computeVertexNormals();
  add(car, pg, std({ map: tex, roughness: 0.9, side: THREE.DoubleSide }), [0, 0.03, 0.09]);
  let shown = -1;
  const lines = [];
  let line = "";
  for (const w of phrase.split(" ")) {
    if ((line + " " + w).trim().length > 19) {
      lines.push(line);
      line = w;
    } else line = (line + " " + w).trim();
  }
  lines.push(line);
  const total = lines.join("").length;
  const draw = (n) => {
    px.fillStyle = "#fbf9f2";
    px.fillRect(0, 0, 640, 640);
    px.fillStyle = "#101214";
    px.font = "bold 48px 'Courier New', Courier, monospace";
    let left = n;
    lines.forEach((l, i) => {
      px.fillText(l.slice(0, Math.max(0, left)), 46, 250 + i * 72);
      left -= l.length;
    });
    tex.needsUpdate = true;
  };
  draw(total);
  shown = total;
  let start = null;
  g.userData.tick = (t, on, still) => {
    let n = total;
    if (on > 0.55 && !still) {
      if (start === null) start = t;
      n = Math.min(total, Math.floor((t - start) * 11));
    } else if (on < 0.05) start = null;
    if (n !== shown) {
      shown = n;
      draw(n);
    }
    const typing = n < total && start !== null;
    keys.forEach((k, i) => {
      const hit = typing && i === (n * 17 + 5) % keys.length;
      k.position.y += ((hit ? k.userData.y - 0.03 : k.userData.y) - k.position.y) * 0.5;
    });
    const cx = typing ? 0.16 - ((n % 19) / 19) * 0.32 : 0;
    car.position.x += (cx - car.position.x) * 0.2;
  };
  g.rotation.y = 0.32;
  return g;
}

/* ---- Música: a brass bugle standing on its bell ---- */
function musica() {
  const g = new THREE.Group();
  const brass = phys({ color: "#b98a3c", metalness: 1, roughness: 0.27, clearcoat: 0.25, clearcoatRoughness: 0.3, side: THREE.DoubleSide, bumpMap: noiseTexture(256, [[40, 0.4], [128, 0.25]], 12, [3, 3]), bumpScale: 0.25 });
  const pale = phys({ color: "#cfc3a4", metalness: 1, roughness: 0.22 });
  const horn = new THREE.Group();
  g.add(horn);
  // the bell: an exponential flare, mouth down
  const bell = [];
  for (let i = 0; i <= 60; i++) {
    const u = i / 60;
    bell.push(V2(0.036 + 0.36 * Math.pow(1 - u, 4.2) + 0.028 * (1 - u), u * 0.92));
  }
  add(horn, new THREE.LatheGeometry(bell, 96), brass, [0.2, 0.012, 0]);
  add(horn, new THREE.TorusGeometry(0.425, 0.012, 14, 96), brass, [0.2, 0.012, 0], [Math.PI / 2, 0, 0]);
  // the tube: up, over, down, under, up, and out to the mouthpiece
  const pts = [
    [0.2, 0.9, 0], [0.2, 1.16, 0], [0.18, 1.36, 0.005], [0.08, 1.5, 0.015], [-0.06, 1.53, 0.03], [-0.19, 1.46, 0.045], [-0.25, 1.3, 0.05],
    [-0.25, 1.0, 0.05], [-0.25, 0.72, 0.05], [-0.19, 0.57, 0.055], [-0.07, 0.51, 0.065], [0.06, 0.55, 0.08], [0.115, 0.68, 0.09],
    [0.115, 0.95, 0.09], [0.115, 1.25, 0.09], [0.07, 1.4, 0.095], [-0.03, 1.46, 0.1], [-0.13, 1.4, 0.105], [-0.165, 1.27, 0.11], [-0.165, 1.05, 0.12], [-0.2, 0.9, 0.16], [-0.3, 0.8, 0.24],
  ].map((a) => V3(...a));
  const path = new THREE.CatmullRomCurve3(pts, false, "centripetal");
  add(horn, new THREE.TubeGeometry(path, 420, 0.034, 22, false), brass);
  for (const [x, y, z] of [[0.2, 0.93, 0], [-0.25, 1.12, 0.05], [0.115, 0.85, 0.09]]) add(horn, new THREE.CylinderGeometry(0.043, 0.043, 0.09, 32), pale, [x, y, z]);
  const end = path.getTangentAt(1);
  const mp = smooth([[0.034, 0], [0.026, 0.06], [0.03, 0.12], [0.066, 0.17], [0.072, 0.2], [0.05, 0.205], [0.02, 0.15]], 40);
  const m = add(horn, mp, pale, pts[pts.length - 1].toArray());
  m.quaternion.setFromUnitVectors(V3(0, 1, 0), end);
  horn.position.x = -0.03;
  g.userData.tick = (t, on) => {
    g.rotation.y = -0.5 + Math.sin(t * 0.28) * 0.28 + on * 0.25;
  };
  return g;
}

/* ---- Atelier: brushes in a stoneware jar ---- */
function atelier() {
  const g = new THREE.Group();
  const glaze = phys({ color: "#e9e2d2", roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.25, side: THREE.DoubleSide });
  const raw = std({ color: "#b98d68", roughness: 0.95, bumpMap: noiseTexture(256, [[180, 0.5], [60, 0.4]], 21, [4, 2]), bumpScale: 1.4 });
  add(g, smooth([[0.0, 0.0], [0.27, 0.0], [0.305, 0.04], [0.33, 0.16], [0.335, 0.24]], 40), raw);
  add(g, smooth([[0.336, 0.235], [0.338, 0.36], [0.318, 0.56], [0.312, 0.66], [0.328, 0.7], [0.314, 0.716], [0.294, 0.69], [0.29, 0.5], [0.3, 0.2], [0.0, 0.12]], 90), glaze);
  const ferrule = std({ color: "#cfc6b2", metalness: 1, roughness: 0.28 });
  const spec = [
    ["#8e2a20", "#c8452f", 1.0, 0.2, 0.18, 1.0], ["#1d2b33", "#efe7d6", 1.16, -0.05, -0.17, 1.25], ["#c79a5b", "#e2a93b", 0.92, -0.22, 0.1, 0.9],
    ["#7a4c2e", "#1f6f86", 1.07, 0.13, -0.09, 0.8], ["#ded5c2", "#2c4390", 0.86, -0.1, 0.24, 1.1],
  ];
  const all = spec.map(([lac, paint, L, lx, lz, fat], i) => {
    const b = new THREE.Group();
    const wood = phys({ color: lac, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.15 });
    add(b, smooth([[0.0, 0], [0.012, 0.01], [0.017, 0.2], [0.03 * fat, L * 0.62], [0.026 * fat, L * 0.8], [0.021 * fat, L]], 50), wood);
    add(b, lathe([[0.022 * fat, 0], [0.026 * fat, 0.01], [0.024 * fat, 0.03], [0.03 * fat, 0.07], [0.03 * fat, 0.16], [0.034 * fat, 0.165], [0.034 * fat, 0.18]], 40), ferrule, [0, L - 0.01, 0]);
    add(b, smooth([[0.032 * fat, 0], [0.047 * fat, 0.07], [0.046 * fat, 0.13], [0.03 * fat, 0.19], [0.0, 0.255]], 40), std({ color: "#5b4030", roughness: 0.95 }), [0, L + 0.16, 0]);
    add(b, smooth([[0.0486 * fat, 0.082], [0.048 * fat, 0.13], [0.032 * fat, 0.192], [0.0, 0.262]], 30), phys({ color: paint, roughness: 0.35, clearcoat: 0.6 }), [0, L + 0.16, 0]);
    b.position.set(-lx * 0.45, 0.13, -lz * 0.45);
    b.rotation.set(lz * 1.05, i * 1.1, -lx * 1.05);
    g.add(b);
    b.userData = { y: 0.13, x: b.rotation.x, z: b.rotation.z, i };
    return b;
  });
  g.userData.tick = (t, on) => {
    all.forEach((b) => {
      const u = b.userData;
      b.position.y = u.y + on * (0.05 + 0.05 * Math.sin(t * 0.9 + u.i * 1.7));
      b.rotation.x = u.x + Math.sin(t * 0.6 + u.i) * 0.012;
      b.rotation.z = u.z + Math.cos(t * 0.5 + u.i * 2) * 0.012;
    });
    g.rotation.y = Math.sin(t * 0.2) * 0.25 + on * 0.4;
  };
  return g;
}

/* ---- Memória: the bedside lamp, which lights the wall ---- */
function memoria() {
  const g = new THREE.Group();
  const enamel = phys({ color: "#f2ece0", roughness: 0.4, clearcoat: 0.4, clearcoatRoughness: 0.4 });
  const iron = std({ color: "#8b8378", roughness: 0.5, metalness: 0.55, side: THREE.DoubleSide });
  const glass = phys({ color: "#ffffff", roughness: 0.04, metalness: 0, transparent: true, opacity: 0.17, side: THREE.DoubleSide, clearcoat: 1, clearcoatRoughness: 0.03, depthWrite: false });
  add(g, smooth([[0.0, 0], [0.36, 0], [0.372, 0.02], [0.35, 0.055], [0.3, 0.08], [0.28, 0.1], [0.24, 0.16], [0.13, 0.2], [0.075, 0.215], [0.07, 0.235], [0.09, 0.25], [0.035, 0.27], [0.0, 0.275]], 110), enamel);
  add(g, new THREE.CylinderGeometry(0.024, 0.03, 0.52, 28), enamel, [0, 0.5, 0]);
  const shade = add(g, smooth([[0.27, 0.62], [0.285, 0.63], [0.34, 0.8], [0.392, 1.0], [0.41, 1.15], [0.405, 1.22]], 60), glass);
  shade.castShadow = false;
  // scalloped metal cap
  const capPts = new THREE.SplineCurve([V2(0.045, 1.52), V2(0.07, 1.47), V2(0.16, 1.44), V2(0.28, 1.37), V2(0.39, 1.27), V2(0.47, 1.16)]).getPoints(40);
  const cap = new THREE.LatheGeometry(capPts, 180);
  const cp = cap.attributes.position;
  for (let i = 0; i < cp.count; i++) {
    const x = cp.getX(i), y = cp.getY(i), z = cp.getZ(i), r = Math.hypot(x, z), a = Math.atan2(z, x);
    const k = THREE.MathUtils.smoothstep(r, 0.2, 0.47);
    const lobe = Math.abs(Math.sin(a * 7));
    const rib = Math.sin(a * 42) * 0.0035 * THREE.MathUtils.smoothstep(r, 0.06, 0.2);
    cp.setXYZ(i, x * (1 + k * 0.035 * lobe), y - k * 0.075 * lobe + rib, z * (1 + k * 0.035 * lobe));
  }
  cap.computeVertexNormals();
  add(g, cap, iron);
  add(g, smooth([[0.0, 1.66], [0.022, 1.65], [0.03, 1.62], [0.018, 1.59], [0.03, 1.57], [0.05, 1.52]], 40), iron);
  const bulbMat = std({ color: "#fff3dc", emissive: "#ffb765", emissiveIntensity: 0, roughness: 0.3 });
  const bulb = add(g, smooth([[0.04, 0.76], [0.045, 0.82], [0.085, 0.92], [0.108, 1.01], [0.09, 1.1], [0.045, 1.15], [0.0, 1.16]], 50), bulbMat);
  bulb.castShadow = false;
  add(g, new THREE.CylinderGeometry(0.042, 0.042, 0.06, 28), iron, [0, 0.755, 0]);
  const light = new THREE.PointLight("#ffb163", 0, 9, 1.7);
  light.position.set(0, 1.0, 0.0);
  g.add(light);
  const hc = document.createElement("canvas");
  hc.width = hc.height = 256;
  const hx = hc.getContext("2d");
  const gr = hx.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, "rgba(255,196,120,.85)");
  gr.addColorStop(0.25, "rgba(255,170,90,.32)");
  gr.addColorStop(1, "rgba(255,150,70,0)");
  hx.fillStyle = gr;
  hx.fillRect(0, 0, 256, 256);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(hc), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0 }));
  halo.position.set(0, 1.0, 0.05);
  halo.scale.setScalar(2.1);
  g.add(halo);
  g.userData.tick = (t, on) => {
    const f = on * (0.97 + 0.03 * Math.sin(t * 2.1));
    bulbMat.emissiveIntensity = 0.25 + f * 5;
    light.intensity = f * 9;
    halo.material.opacity = f * 0.75;
  };
  return g;
}

/* ---- the walnut branch that only shows as moving shade ---- */
function branch() {
  const g = new THREE.Group();
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.quadraticCurveTo(0.16, 0.16, 0.13, 0.36);
  s.quadraticCurveTo(0.09, 0.52, 0, 0.62);
  s.quadraticCurveTo(-0.09, 0.52, -0.13, 0.36);
  s.quadraticCurveTo(-0.16, 0.16, 0, 0);
  const leaf = new THREE.ShapeGeometry(s, 8);
  const mat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, colorWrite: false, depthWrite: false }); // only its shade is seen
  const r = rng(77);
  const sprays = [];
  for (let k = 0; k < 13; k++) {
    const spray = new THREE.Group();
    const n = 7;
    for (let i = 0; i < n; i++) {
      const m = new THREE.Mesh(leaf, mat);
      const u = i / (n - 1);
      const side = i === n - 1 ? 0 : i % 2 ? 1 : -1;
      m.position.set(u * 1.05, 0, 0);
      m.rotation.z = -Math.PI / 2 + side * 1.0;
      m.scale.setScalar(0.62 + 0.4 * u);
      m.castShadow = true;
      spray.add(m);
    }
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.018, 1.1, 6), mat);
    stem.rotation.z = Math.PI / 2;
    stem.position.x = 0.5;
    stem.castShadow = true;
    spray.add(stem);
    spray.position.set((r() - 0.5) * 9.5, (r() - 0.35) * 3.2, (r() - 0.5) * 0.8);
    spray.rotation.z = -0.5 + (r() - 0.5) * 2.4;
    spray.userData = { z: spray.rotation.z, p: r() * 6 };
    g.add(spray);
    sprays.push(spray);
  }
  g.userData.tick = (t) => {
    sprays.forEach((q) => {
      q.rotation.z = q.userData.z + Math.sin(t * 0.55 + q.userData.p) * 0.075;
      q.rotation.y = Math.sin(t * 0.4 + q.userData.p * 2) * 0.22;
    });
  };
  return g;
}

export function createScene(canvas, { phrase, colors, small, still }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.98;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.03).texture;
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 60);

  const wallMat = std({ color: colors[0], roughness: 0.96, envMapIntensity: 0.3, bumpMap: noiseTexture(512, [[10, 0.5], [40, 0.35], [200, 0.25]], 31, [13, 4.8]), bumpScale: 2.6 });
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(70, 26), wallMat);
  wall.position.set(0, 6, -1.35);
  wall.receiveShadow = true;
  scene.add(wall);
  const stone = std({ color: "#cfc8b8", roughness: 0.9, bumpMap: noiseTexture(512, [[24, 0.45], [110, 0.4], [320, 0.3]], 44, [1, 1]), bumpScale: 2.2, envMapIntensity: 0.35 });
  const sg = new RoundedBoxGeometry(70, 0.34, 2.75, 4, 0.03);
  for (let i = 0, q = sg.attributes; i < q.position.count; i++) q.uv.setXY(i, q.position.getX(i) / 3.4, (q.position.getZ(i) + q.position.getY(i)) / 3.4);
  const slab = new THREE.Mesh(sg, stone);
  slab.position.set(0, -0.17, 0);
  slab.receiveShadow = slab.castShadow = true;
  scene.add(slab);
  const below = new THREE.Mesh(new THREE.PlaneGeometry(70, 12), wallMat);
  below.position.set(0, -6.3, 1.2);
  below.receiveShadow = true;
  scene.add(below);

  const sun = new THREE.DirectionalLight("#ffe6c0", 3.6);
  sun.castShadow = true;
  const res = small ? 1024 : 2048;
  sun.shadow.mapSize.set(res, res);
  sun.shadow.radius = 5;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.02;
  Object.assign(sun.shadow.camera, { near: 0.5, far: 24 });
  scene.add(sun, sun.target);
  const sky = new THREE.HemisphereLight("#eef3ff", "#a8977a", 0.32);
  scene.add(sky);
  const leaves = branch();
  scene.add(leaves);

  const objects = [movimento(), escrever(phrase), musica(), atelier(), memoria()];
  objects.forEach((o) => scene.add(o));
  const cols = colors.map((c) => new THREE.Color(c));

  let w = 1, h = 1;
  function resize(W, H, dpr) {
    w = W;
    h = H;
    renderer.setPixelRatio(Math.min(dpr, small ? 1.6 : 1.75));
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
  }

  const look = V3(0, 0, 0);
  /* p: 0 = all five on the shelf, 1..5 = one room each. */
  function frame(t, p, pointer) {
    const tall = w / h < 0.85;
    const open = THREE.MathUtils.smoothstep(p, 0, 1);
    const gap = THREE.MathUtils.lerp(tall ? 1.18 : 1.72, 7, open);
    const f = Math.max(0, p - 1);
    objects.forEach((o, i) => {
      const on = Math.max(0, 1 - Math.abs(p - 1 - i) * 1.6);
      const zig = tall ? (i % 2 ? 0.52 : -0.42) : [0.05, 0.12, -0.1, 0.16, -0.06][i];
      o.position.set((i - 2) * gap, 0, zig * (1 - open));
      o.visible = open < 0.98 || Math.abs(p - 1 - i) < 1.2;
      o.userData.tick(t, on * open, still);
    });
    const cx = THREE.MathUtils.lerp(0, (f - 2) * gap, open);
    const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    // hero: the whole shelf fits the width; room: the object fills its half of the screen
    const heroW = tall ? 6.3 : 9.6;
    const dHero = Math.max(heroW / (2 * half * camera.aspect), tall ? 9 : 8.6);
    const dRoom = tall ? 11.4 : 7.6;
    const d = THREE.MathUtils.lerp(dHero, dRoom, open);
    const viewW = 2 * half * d * camera.aspect;
    const viewH = 2 * half * d;
    // where the object sits on screen: left or right half on wide screens, upper third on phones
    const k = Math.round(f);
    const s = (i) => (i % 2 ? 1 : -1);
    const e = f - Math.floor(f);
    const sideNow = THREE.MathUtils.lerp(s(Math.floor(f)), s(Math.ceil(f)), THREE.MathUtils.smoothstep(e, 0.2, 0.8));
    const offX = tall ? 0 : -sideNow * viewW * 0.235 * open;
    const upHero = tall ? viewH * 0.24 : viewH * 0.235;
    const upRoom = tall ? -0.5 : viewH * 0.225;
    const ty = THREE.MathUtils.lerp(upHero, upRoom, open);
    const mx = pointer.x * 0.22, my = pointer.y * 0.1;
    camera.position.set(cx + offX + mx, ty + THREE.MathUtils.lerp(0.95, 0.75, open) - my, d);
    look.set(cx + offX, ty, 0);
    camera.lookAt(look);
    camera.updateProjectionMatrix();

    const a = Math.min(4, Math.floor(p)), b = Math.min(5, a + 1);
    const u = p >= 5 ? 1 : THREE.MathUtils.smoothstep(p - a, 0.25, 0.75);
    wallMat.color.copy(cols[a]).lerp(cols[b], u);
    const night = THREE.MathUtils.smoothstep(p, 4.35, 4.95);
    sun.intensity = 3.6 * (1 - night * 0.94);
    sky.intensity = 0.32 * (1 - night * 0.72);
    scene.environmentIntensity = 0.52 * (1 - night * 0.62);
    sun.position.set(cx + offX * 0 - 4.2, 6.6, 6.2);
    sun.target.position.set(cx, 0.6, 0);
    leaves.position.set(cx - 2.35, 4.15, 3.55);
    leaves.lookAt(sun.position);
    leaves.userData.tick(t);
    const r = THREE.MathUtils.lerp(tall ? 4.2 : 6.2, tall ? 3.6 : 5.4, open);
    const sc = sun.shadow.camera;
    if (Math.abs(sc.right - r) > 0.05) {
      sc.left = -r;
      sc.right = r;
      sc.top = r * 0.8;
      sc.bottom = -r * 0.8;
      sc.updateProjectionMatrix();
    }
    renderer.render(scene, camera);
  }

  /* Real cost of one picture in milliseconds, waiting for the graphics card to finish. */
  function cost() {
    const gl = renderer.getContext(), px = new Uint8Array(4);
    const one = () => {
      const t = performance.now();
      frame(0, 0, { x: 0, y: 0 });
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
      return performance.now() - t;
    };
    one(); // the first one also prepares the materials
    return Math.min(one(), one());
  }

  const tmp = V3(0, 0, 0);
  /* Where object i stands on screen, for its label. */
  function place(i) {
    tmp.copy(objects[i].position);
    tmp.y = -0.02;
    tmp.z = 1.38;
    tmp.project(camera);
    return [(tmp.x * 0.5 + 0.5) * w, (-tmp.y * 0.5 + 0.5) * h];
  }
  /* Height in pixels of the front face of the shelf. */
  function lip() {
    const y = (v) => {
      tmp.set(camera.position.x, v, 1.38).project(camera);
      return (-tmp.y * 0.5 + 0.5) * h;
    };
    return y(-0.33) - y(-0.02);
  }
  const ray = new THREE.Raycaster();
  function pick(nx, ny) {
    ray.setFromCamera(V2(nx, ny), camera);
    for (let i = 0; i < 5; i++) if (ray.intersectObject(objects[i], true).length) return i;
    return -1;
  }
  return { resize, frame, place, lip, pick, cost, renderer };
}
