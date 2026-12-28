// The cup: a real 3D cup seen from above, with milk that moves when you stir it. It is drawn by code, not a photo.
// site.js says where it stands on the page (place), this file only draws it. Without WebGL the still picture stays.
import * as T from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const TILT = -0.5;

/* the milk fern, as on their own cappuccino photo */
function fern() {
  const n = 1024, c = document.createElement("canvas");
  c.width = c.height = n;
  const g = c.getContext("2d");
  g.fillStyle = "#000"; g.fillRect(0, 0, n, n);
  g.translate(n / 2, n / 2); g.scale(n / 2, n / 2);
  g.filter = "blur(5px)";
  g.fillStyle = "#fff"; g.strokeStyle = "#fff";
  // the milk body: a round heart, with the fern drawn out of it by thin lines of coffee
  g.beginPath(); g.moveTo(0, 0.8);
  g.bezierCurveTo(-0.5, 0.74, -0.86, 0.3, -0.72, -0.12); g.bezierCurveTo(-0.62, -0.42, -0.3, -0.42, -0.2, -0.2);
  g.lineTo(0.2, -0.2); g.bezierCurveTo(0.3, -0.42, 0.62, -0.42, 0.72, -0.12); g.bezierCurveTo(0.86, 0.3, 0.5, 0.74, 0, 0.8); g.fill();
  g.strokeStyle = "#000"; g.lineCap = "round";
  for (const s of [-1, 1]) for (let k = 0; k < 4; k++) {   // the rings the pour leaves
    g.lineWidth = 0.017 - k * 0.002; g.beginPath(); g.moveTo(s * (0.12 + k * 0.05), 0.72 - k * 0.055);
    g.bezierCurveTo(s * (0.44 + k * 0.03), 0.62 - k * 0.05, s * (0.74 - k * 0.055), 0.24, s * (0.64 - k * 0.06), -0.14 + k * 0.01); g.stroke();
  }
  const N = 10;
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1), y = 0.6 - t * 1.12, w = 0.4 * Math.pow(1 - t, 0.7) + 0.085, h = 0.135 * (1 - t * 0.42);
    for (const s of [-1, 1]) {
      const leaf = () => { g.beginPath(); g.moveTo(0, y);
        g.bezierCurveTo(s * w * 0.6, y - 0.005, s * w, y - h * 0.95, s * w * 1.02, y - h * 1.9);
        g.bezierCurveTo(s * w * 0.72, y - h * 1.4, s * w * 0.4, y - h * 0.95, 0, y - h * 0.82); };
      g.lineWidth = 0.05; leaf(); g.stroke();
      g.fillStyle = "#fff"; leaf(); g.fill();
    }
  }
  g.beginPath(); g.moveTo(0, -0.84); g.bezierCurveTo(0.1, -0.74, 0.075, -0.6, 0, -0.56); g.bezierCurveTo(-0.075, -0.6, -0.1, -0.74, 0, -0.84); g.fill();
  g.lineWidth = 0.012; g.beginPath(); g.moveTo(0, 0.7); g.quadraticCurveTo(0.02, 0, 0, -0.66); g.stroke();
  const t = new T.CanvasTexture(c);
  t.anisotropy = 8;
  return t;
}

const NOISE = `
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}`;

const lathe = (pts) => { const g = new T.LatheGeometry(pts.map(([r, z]) => new T.Vector2(r, z)), 128); g.rotateX(Math.PI / 2); return g; };

function beanShape() {
  const g = new T.SphereGeometry(1, 40, 28), p = g.attributes.position, v = new T.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const groove = Math.exp(-Math.pow((v.y + 0.12 * Math.sin(v.x * 3)) / 0.13, 2)) * (v.z > 0 ? 1 : 0) * (1 - Math.pow(Math.abs(v.x), 6));
    p.setXYZ(i, v.x * 1.05, v.y * 0.72, (v.z > 0 ? v.z * 0.42 : v.z * 0.62) - groove * 0.26);
  }
  g.computeVertexNormals();
  return g;
}

export function makeCup(canvas, opts = {}) {
  const gl = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance", preserveDrawingBuffer: !!opts.keep });
  gl.setClearColor(0, 0);
  gl.toneMapping = T.NeutralToneMapping;
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(), cam = new T.OrthographicCamera(-1, 1, 1, -1, 1, 9000);
  cam.position.z = 4000;
  const pm = new T.PMREMGenerator(gl);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.03).texture;
  scene.environmentIntensity = 0.5;
  const sun = new T.DirectionalLight("#fff1da", 1.7);
  scene.add(sun, sun.target);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.radius = 5;
  sun.shadow.bias = -0.002;

  /* the liquid: how far each point of the surface has been pushed (xy) and how fast it moves (zw) */
  const S = 256, rt = () => new T.WebGLRenderTarget(S, S, { type: T.HalfFloatType, depthBuffer: false, magFilter: T.LinearFilter, minFilter: T.LinearFilter });
  let a = rt(), b = rt();
  const sim = new T.ShaderMaterial({
    depthTest: false, depthWrite: false,
    uniforms: { s: { value: null }, p: { value: new T.Vector2() }, f: { value: new T.Vector2() }, w: { value: 0.03 }, dt: { value: 0.016 }, spin: { value: 0 } },
    vertexShader: "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}",
    fragmentShader: `varying vec2 v;uniform sampler2D s;uniform vec2 p,f;uniform float w,dt,spin;
void main(){vec2 x=v*2.-1.;vec2 old=texture2D(s,v).zw;vec2 b=v-old*dt*.5;vec4 c=texture2D(s,b);
vec2 e=vec2(1./256.,0.);vec2 around=(texture2D(s,b+e).zw+texture2D(s,b-e).zw+texture2D(s,b+e.yx).zw+texture2D(s,b-e.yx).zw)*.25;
vec2 V=mix(c.zw,around,.4);
vec2 r=x-p;float g=exp(-dot(r,r)/w),A=f.x*r.y-f.y*r.x,k=2./w;
V+=vec2(f.x*g-A*g*k*r.y,f.y*g+A*g*k*r.x);
V+=vec2(-x.y,x.x)*spin*exp(-dot(x,x)*1.6);
float l=length(x);vec2 n=x/max(l,.001);V-=n*max(dot(V,n),0.)*smoothstep(.6,.98,l);V*=1.-.6*smoothstep(.9,1.,l);
V*=exp(-dt*1.25);
vec2 D=(c.xy-old*dt)*exp(-dt*.3);
gl_FragColor=vec4(clamp(D,-1.6,1.6),clamp(V,-5.,5.));}`,
  });
  const simScene = new T.Scene(), simCam = new T.Camera();
  simScene.add(new T.Mesh(new T.PlaneGeometry(2, 2), sim));

  const coffee = new T.ShaderMaterial({
    uniforms: { s: { value: a.texture }, art: { value: fern() }, look: { value: new T.Vector2(-0.3, 0.4) } },
    vertexShader: "varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `varying vec2 v;uniform sampler2D s,art;uniform vec2 look;${NOISE}
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
void main(){float r=length(v);vec2 y=v+texture2D(s,v*.5+.5).xy;
y+=(vec2(fbm(y*2.3+3.),fbm(y*2.3+9.))-.47)*.11;
float m=texture2D(art,clamp(y,-1.,1.)*.5+.5).r*(1.-smoothstep(.98,1.15,length(y)));
float n=fbm(y*3.2),fine=fbm(y*26.);
m+=(n-.5)*.22;
vec3 crema=mix(vec3(.60,.32,.12),vec3(.79,.50,.23),n*.9+.12);
crema=mix(crema,vec3(.40,.19,.07),smoothstep(.70,1.,r)*.8);
crema*=.93+.14*fine;
vec3 milk=mix(vec3(.96,.86,.70),vec3(1.,.965,.90),smoothstep(.5,.95,m));
float k=smoothstep(.40,.60,m);
vec3 c=mix(crema,milk,k);
c=mix(c,vec3(.52,.27,.10),(1.-smoothstep(0.,.17,abs(m-.40)))*.42);
// cocoa, over the lower part like in their photo
vec2 q=y*46.,id=floor(q);float h=h1(id);vec2 o=fract(q)-.5-(vec2(h1(id+3.1),h1(id+8.7))-.5)*.6;
float dust=step(.80,h)*smoothstep(.34*h1(id+1.7)+.08,.02,length(o))*smoothstep(-.12,-.62,y.y)*(1.-smoothstep(.8,.96,r));
c=mix(c,vec3(.34,.15,.06),dust*.85);
c*=1.-.42*smoothstep(.62,1.08,length(v-vec2(.13,-.15)));
float sp=exp(-dot(v-look,v-look)*7.);c+=vec3(1.,.95,.86)*sp*.13;
c*=.97+.05*fine;
gl_FragColor=vec4(lin(c),1.);
#include <colorspace_fragment>
}`,
  });

  const china = new T.MeshPhysicalMaterial({ color: "#fffdf8", roughness: 0.2, clearcoat: 0.7, clearcoatRoughness: 0.12, side: T.DoubleSide });
  const cup = new T.Group(), top = new T.Group();
  const mesh = (g, m) => { const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true; top.add(o); return o; };
  mesh(lathe([[0, 0.02], [0.34, 0.02], [0.38, 0.05], [0.7, 0.09], [0.95, 0.17], [0.995, 0.2], [1, 0.215], [0.985, 0.225], [0.93, 0.205], [0.7, 0.13], [0.4, 0.1], [0.36, 0.085], [0, 0.085]]), china);
  mesh(lathe([[0, 0.1], [0.33, 0.1], [0.35, 0.13], [0.4, 0.17], [0.53, 0.3], [0.63, 0.5], [0.675, 0.7], [0.69, 0.86], [0.688, 0.88], [0.672, 0.885], [0.655, 0.87], [0.64, 0.74], [0.6, 0.6]]), china);
  const arc = new T.CatmullRomCurve3([[0.663, 0.735], [0.82, 0.79], [0.94, 0.71], [0.94, 0.55], [0.82, 0.42], [0.57, 0.38]].map(([x, z]) => new T.Vector3(x, 0, z)));
  const handle = mesh(new T.TubeGeometry(arc, 48, 0.047, 18), china);
  handle.scale.y = 1.35;
  handle.rotation.z = -0.35;
  handle.receiveShadow = false;
  const disc = new T.Mesh(new T.CircleGeometry(1, 128), coffee);
  disc.scale.setScalar(0.645); disc.position.z = 0.775; top.add(disc);
  cup.add(top);
  scene.add(cup);

  /* a soft shadow on the page itself */
  const sc = document.createElement("canvas"); sc.width = sc.height = 256;
  const sg = sc.getContext("2d"), gr = sg.createRadialGradient(128, 128, 30, 128, 128, 128);
  gr.addColorStop(0, "rgba(58,32,8,.62)"); gr.addColorStop(0.55, "rgba(58,32,8,.42)"); gr.addColorStop(0.78, "rgba(58,32,8,.14)"); gr.addColorStop(1, "rgba(58,32,8,0)");
  sg.fillStyle = gr; sg.fillRect(0, 0, 256, 256);
  const shadowTex = new T.CanvasTexture(sc); shadowTex.colorSpace = T.SRGBColorSpace;
  const shade = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, toneMapped: false }));
  shade.renderOrder = -1;
  scene.add(shade);

  const under = new T.Mesh(new T.PlaneGeometry(2, 2), new T.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.6, depthWrite: false, toneMapped: false }));
  under.position.set(0.1, -0.16, 0.2); under.scale.setScalar(0.74); top.add(under);

  /* loose beans around the first cup */
  const beanG = beanShape(), beanM = new T.MeshPhysicalMaterial({ color: "#5a2c12", roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.35 });
  const beans = [];
  function setBeans(list) {
    while (beans.length < list.length) {
      const m = new T.Mesh(beanG, beanM), s = new T.Mesh(shade.geometry, shade.material);
      s.renderOrder = -1; m.userData = { s, x: 0, y: 0, k: beans.length * 1.7 }; scene.add(m, s); beans.push(m);
    }
    beans.forEach((m, i) => {
      const o = list[i]; m.visible = m.userData.s.visible = !!o;
      if (!o) return;
      const u = m.userData; u.r = o.r; u.a = o.a;
      m.position.set(o.x + u.x - W / 2, H / 2 - o.y - u.y, 0); m.scale.setScalar(o.r);
      m.rotation.set(0.35 * Math.sin(u.k), 0.5 * Math.cos(u.k * 1.3), o.a);
      u.s.position.set(m.position.x + o.r * 0.25, m.position.y - o.r * 0.34, -900); u.s.scale.set(o.r * 2.9, o.r * 2.4, 1);
    });
  }

  let W = 1, H = 1, R = 100;
  const ray = new T.Raycaster(), last = new T.Vector2(), at = new T.Vector2();
  let stirring = false, lastT = 0, spin = 0;
  const push = { p: new T.Vector2(), f: new T.Vector2(), w: 0.03 };
  return {
    size(w, h, dpr) {
      W = w; H = h;
      gl.setPixelRatio(dpr); gl.setSize(w, h, false);
      Object.assign(cam, { left: -w / 2, right: w / 2, top: h / 2, bottom: -h / 2 }); cam.updateProjectionMatrix();
    },
    /* x, y: middle of the saucer in screen px; r: its radius; lean: how it tips into a bend; turn: rotation */
    place(x, y, r, lean = [0, 0], turn = 0) {
      R = r;
      cup.position.set(x - W / 2, H / 2 - y, 0); cup.scale.setScalar(r);
      cup.rotation.set(TILT + lean[1], lean[0], 0); top.rotation.z = turn; under.position.set(0.1 * Math.cos(turn) - 0.16 * Math.sin(turn), -0.16 * Math.cos(turn) - 0.1 * Math.sin(turn), 0.2);
      shade.position.set(cup.position.x + r * 0.1, cup.position.y - r * 0.2, -1000); shade.scale.set(r * 2.55, r * 2.3, 1);
      sun.position.set(cup.position.x - r * 1.5, cup.position.y + r * 2.1, r * 3.4); sun.target.position.copy(cup.position);
      const c = sun.shadow.camera; c.left = c.bottom = -r * 1.3; c.right = c.top = r * 1.3; c.near = r * 1.5; c.far = r * 7; c.updateProjectionMatrix();
    },
    beans: setBeans,
    /* the pointer over the coffee: true while it stirs */
    pointer(px, py, t) {
      ray.setFromCamera(new T.Vector2((px / W) * 2 - 1, 1 - (py / H) * 2), cam);
      const hit = ray.intersectObject(disc)[0];
      if (hit) {
        disc.worldToLocal(hit.point); at.set(hit.point.x, hit.point.y);
        if (stirring) {
          const dt = Math.max(0.008, (t - lastT) / 1000);
          push.p.copy(at); push.f.copy(at).sub(last).divideScalar(dt).multiplyScalar(0.075).clampLength(0, 0.34); push.w = 0.05;
        }
        last.copy(at); lastT = t;
      }
      coffee.uniforms.look.value.lerp(new T.Vector2((px / W - 0.5) * 0.9 - 0.2, (0.5 - py / H) * 0.9 + 0.3), 0.12);
      stirring = !!hit;
      return stirring;
    },
    slosh(fx, fy) { if (push.f.lengthSq() < 0.0001) { push.p.set(0, 0); push.f.set(fx, fy).clampLength(0, 0.12); push.w = 0.3; } },
    swirl(v) { spin = v; },
    render(dt) {
      sim.uniforms.s.value = a.texture; sim.uniforms.dt.value = Math.min(0.033, dt);
      sim.uniforms.p.value.copy(push.p); sim.uniforms.f.value.copy(push.f); sim.uniforms.w.value = push.w; sim.uniforms.spin.value = spin;
      gl.setRenderTarget(b); gl.render(simScene, simCam); gl.setRenderTarget(null);
      [a, b] = [b, a]; coffee.uniforms.s.value = a.texture;
      push.f.set(0, 0); spin *= 0.9;
      gl.render(scene, cam);
    },
    stop() { gl.dispose(); },
  };
}
