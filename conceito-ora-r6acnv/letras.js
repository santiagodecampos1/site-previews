// The three letters of the ORA logo as solid objects. The hole of the O is cut out of the picture (alpha 0),
// so the page behind the canvas, their work, shows through it; the camera then flies through that hole.
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { SVGLoader } from "three/addons/loaders/SVGLoader.js";

// traced from their logo, same proportions (viewBox 0 0 790 292, baseline at 274)
export const PATHS = [
  "M138 12C222 12 276 64 276 146C276 228 222 280 138 280C54 280 0 228 0 146C0 64 54 12 138 12ZM138 82C104 82 84 107 84 145C84 183 104 207 138 207C172 207 192 183 192 145C192 107 172 82 138 82Z",
  "M297 17C330 13 365 13 396 13C468 13 507 46 507 104C507 143 491 171 464 187L518 274L431 274L387 199L377 199L377 274L297 274ZM377 82L377 140L392 140C415 140 428 130 428 111C428 92 415 82 394 82Z",
  "M634 17L670 17L788 274L705 274L696 254L610 254L602 274L522 274ZM650 149L630 201L673 201Z",
];
const HOLE = "M138 80C102 80 82 106 82 145C82 184 102 209 138 209C174 209 194 184 194 145C194 106 174 80 138 80Z";
const MID = [138, 402, 655]; // each letter turns around its own middle
const DEEP = 1.05;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (x) => ((x = clamp(x)), x * x * (3 - 2 * x));
const lerp = (a, b, t) => a + (b - a) * t;

const shapes = (d) => new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" d="${d}"/></svg>`).paths.flatMap((p) => SVGLoader.createShapes(p));

export function letters(canvas, { small, yellow = "#f7d600", navy = "#1d3d7c" }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance", preserveDrawingBuffer: false });
  renderer.setClearColor(yellow, 1);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.05).texture;
  scene.environmentIntensity = 0.75;
  const camera = new THREE.PerspectiveCamera(27, 1, 0.05, 60);

  const paint = new THREE.MeshPhysicalMaterial({ color: navy, roughness: 0.42, clearcoat: 0.55, clearcoatRoughness: 0.28 });
  const holeMat = new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0, blending: THREE.NoBlending, side: THREE.DoubleSide, toneMapped: false });
  const group = PATHS.map((d, i) => {
    const g = new THREE.ExtrudeGeometry(shapes(d), {
      depth: DEEP * 100 - 14, bevelEnabled: true, bevelThickness: 7, bevelSize: 5, bevelOffset: -5, bevelSegments: small ? 4 : 6, curveSegments: small ? 28 : 44,
    });
    g.translate(-MID[i], -280, -(DEEP * 100 - 14) / 2);
    g.scale(0.01, -0.01, 0.01);
    // the flip above turns the faces inside out: put them back
    const ix = g.index;
    if (ix) for (let k = 0; k < ix.count; k += 3) { const a = ix.getX(k); ix.setX(k, ix.getX(k + 2)); ix.setX(k + 2, a); }
    else for (const n of ["position", "normal", "uv"]) {
      const a = g.attributes[n], s = a.itemSize, arr = a.array;
      for (let k = 0; k < arr.length; k += 3 * s) for (let j = 0; j < s; j++) { const t = arr[k + j]; arr[k + j] = arr[k + 2 * s + j]; arr[k + 2 * s + j] = t; }
    }
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, paint);
    m.castShadow = m.receiveShadow = true;
    const o = new THREE.Group();
    o.add(m);
    o.position.x = (MID[i] - 394) / 100;
    o.userData = { ry: 0, rx: 0, vy: 0, vx: 0, hop: 0, vh: 0, spin: 0, spinTo: 0 };
    scene.add(o);
    return o;
  });
  const hole = new THREE.ShapeGeometry(shapes(HOLE), 40);
  hole.translate(-MID[0], -280, 0);
  hole.scale(0.01, -0.01, 0.01);
  const lens = new THREE.Mesh(hole, holeMat);
  lens.position.z = -DEEP * 0.3;
  lens.renderOrder = 5;
  group[0].add(lens);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 40), new THREE.ShadowMaterial({ color: "#6b4a00", opacity: 0.42 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);
  const sun = new THREE.DirectionalLight("#fff6e0", 2.6);
  sun.position.set(-5.5, 8.5, 6.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
  sun.shadow.radius = 7;
  sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 5, bottom: -5, near: 1, far: 26 });
  scene.add(sun);

  let w = 1, h = 1;
  function resize(W, H, dpr) {
    w = W; h = H;
    renderer.setPixelRatio(Math.min(dpr, small ? 1.75 : 1.75));
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
  }

  const O = new THREE.Vector3(group[0].position.x, 1.35, 0);
  const look = new THREE.Vector3();
  /* fly 0: the three letters stand on the floor. fly 1: the camera is inside the O. top: free part of the screen above them (0..1) */
  function frame(dt, fly, ptr, top = 0.46) {
    const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const free = (1 - top) * 0.8; // height of the letters on screen, at most
    const d = Math.max((7.88 * (camera.aspect < 1 ? 1.07 : 1.16)) / (2 * half * camera.aspect), 2.68 / (2 * half * free)) + 0.6;
    const viewH = 2 * half * d;
    const ty = 1.34 + viewH * (top + (1 - top) * 0.47 - 0.5);
    const e = smooth(fly);
    const z = d * Math.pow(0.95 / d, Math.pow(e, 0.9));
    const k = smooth(fly * 1.7);
    // the O keeps its place on the screen while it grows, then moves to the middle: it never leaves the window
    const m = 1 - smooth(fly * 1.2), side = 1 - k, near0 = z / d;
    const cx = O.x - O.x * near0 * side, cy = O.y + (ty - O.y) * near0 * m;
    camera.position.set(cx + ptr.x * 0.35 * side, cy + (z * 0.12 - ptr.y * 0.15) * m, z);
    look.set(cx, cy, z - d);
    camera.lookAt(look);
    group.forEach((o, i) => {
      const s = o.userData, calm = 1 - smooth(fly * 2.2);
      const near = clamp(ptr.x * 4.4 * Math.min(1, camera.aspect) - o.position.x, -4, 4);
      const goalY = (ptr.on ? near * 0.13 : [0.2, -0.1, -0.22][i]) * calm, goalX = (ptr.on ? ptr.y * 0.1 : 0) * calm;
      s.vy += ((goalY - s.ry) * 60 - s.vy * 9) * dt; s.ry += s.vy * dt;
      s.vx += ((goalX - s.rx) * 60 - s.vx * 10) * dt; s.rx += s.vx * dt;
      s.vh += (-s.hop * 0 - 26) * dt; s.hop += s.vh * dt;
      if (s.hop < 0) { s.hop = 0; s.vh = s.vh < -1.4 ? -s.vh * 0.36 : 0; }
      s.spin += (s.spinTo - s.spin) * (1 - Math.exp(-dt * 7));
      const squash = clamp(Math.abs(s.vh) * 0.012, 0, 0.09);
      o.rotation.set(s.rx, s.ry + s.spin * calm, 0);
      o.position.y = s.hop * calm;
      o.scale.set(1 - squash * 0.5, 1 + squash, 1 - squash * 0.5);
    });
    renderer.render(scene, camera);
  }
  /* where the hole of the O is on the screen: middle and half sizes, in window widths and heights from the middle of the window */
  const v3 = new THREE.Vector3();
  function port() {
    let l = 9, r = -9, t = 9, b = -9;
    for (const [x, y] of [[-0.56, 1.35], [0.56, 1.35], [0, 0.71], [0, 2]]) {
      v3.set(x, y, lens.position.z).applyMatrix4(group[0].matrixWorld).project(camera);
      l = Math.min(l, v3.x); r = Math.max(r, v3.x); t = Math.min(t, -v3.y); b = Math.max(b, -v3.y);
    }
    return { x: (l + r) / 4, y: (t + b) / 4, rx: (r - l) / 4, ry: (b - t) / 4 };
  }
  const hop = (i, v = 5.2, spin = 0) => { const s = group[i].userData; s.vh = v; s.spinTo += spin * Math.PI * 2; };
  const ray = new THREE.Raycaster(), at = new THREE.Vector2();
  function pick(nx, ny) {
    ray.setFromCamera(at.set(nx, ny), camera);
    return group.findIndex((o) => ray.intersectObject(o, true).length > 0);
  }
  function cost() {
    const gl = renderer.getContext(), px = new Uint8Array(4), p = { x: 0, y: 0 };
    const one = () => { const t = performance.now(); frame(0, 0, p); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return performance.now() - t; };
    one();
    return Math.min(one(), one());
  }
  return { renderer, resize, frame, port, hop, pick, cost };
}
