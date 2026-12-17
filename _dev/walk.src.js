/* ============================================================
   THE WALK — a scroll-driven climb to a mountain temple before dawn.
   Built with Three.js, everything modelled in code (no model files).
   Stone stairs · lit stone lanterns (석등) · red pines · the one-pillar
   gate (일주문) · a storm with lightning that shows the ghosts of the
   characters in the fog · the temple courtyard with paper lanterns ·
   the red sun rising behind the main hall, which hands over to the hero.
   Bundled with esbuild into /walk.js (see build note in app.js).
   ============================================================ */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Color, FogExp2, Vector3, Vector2,
  HemisphereLight, DirectionalLight, PointLight, AmbientLight,
  BoxGeometry, CylinderGeometry, ConeGeometry, SphereGeometry, PlaneGeometry, TubeGeometry,
  IcosahedronGeometry, BufferGeometry, BufferAttribute, Float32BufferAttribute,
  MeshStandardMaterial, MeshBasicMaterial, ShaderMaterial, SpriteMaterial, LineBasicMaterial,
  Mesh, InstancedMesh, Sprite, Group, Object3D, LineSegments, Matrix4, Quaternion, Euler,
  CanvasTexture, RepeatWrapping, SRGBColorSpace, ACESFilmicToneMapping, AdditiveBlending,
  DoubleSide, BackSide, CatmullRomCurve3, MathUtils, TextureLoader, DynamicDrawUsage, Points, PointsMaterial
} from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

/* ---------- canvas textures ---------- */
function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  return t;
}
function noiseFill(g, w, h, base, spread, n) {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) {
    const v = (rnd() - .5) * spread, a = .05 + rnd() * .12, r = 1 + rnd() * 6;
    g.fillStyle = v > 0 ? `rgba(255,255,255,${a * v / spread * 2})` : `rgba(0,0,0,${-a * v / spread * 2})`;
    g.beginPath(); g.arc(rnd() * w, rnd() * h, r, 0, 6.283); g.fill();
  }
}
const stoneTex = () => canvasTex(512, 512, (g, w, h) => {
  noiseFill(g, w, h, '#77746c', 1, 9000);
  g.strokeStyle = 'rgba(30,28,24,.35)'; g.lineWidth = 1.2;
  for (let i = 0; i < 9; i++) { g.beginPath(); let x = rnd() * w, y = rnd() * h; g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (rnd() - .5) * 50; y += (rnd() - .5) * 50; g.lineTo(x, y); } g.stroke(); }
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(70,90,50,${.12 + rnd() * .2})`; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 4 + rnd() * 18, 2 + rnd() * 8, rnd() * 3, 0, 6.283); g.fill(); }
}, [1, 1]);
const groundTex = () => canvasTex(1024, 1024, (g, w, h) => {
  noiseFill(g, w, h, '#2b2f22', 1, 18000);
  for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(${60 + rnd() * 40},${70 + rnd() * 40},${40 + rnd() * 20},${.15 + rnd() * .25})`; g.beginPath(); g.arc(rnd() * w, rnd() * h, 2 + rnd() * 10, 0, 6.283); g.fill(); }
}, [10, 10]);
const barkTex = () => canvasTex(256, 512, (g, w, h) => {
  g.fillStyle = '#6b3524'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 700; i++) { const y = rnd() * h; g.fillStyle = `rgba(${rnd() < .5 ? '30,15,10' : '150,80,55'},${.25 + rnd() * .35})`; g.fillRect(rnd() * w, y, 8 + rnd() * 30, 2 + rnd() * 6); }
}, [2, 3]);
const tileTex = () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#2b2d30'; g.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 16) { const gr = g.createLinearGradient(x, 0, x + 16, 0); gr.addColorStop(0, '#1b1c1f'); gr.addColorStop(.5, '#4a4c50'); gr.addColorStop(1, '#1b1c1f'); g.fillStyle = gr; g.fillRect(x, 0, 16, h); }
  for (let y = 0; y < h; y += 32) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, y, w, 2); }
}, [6, 2]);
const dancheongTex = () => canvasTex(512, 64, (g, w, h) => {
  g.fillStyle = '#2f6e5a'; g.fillRect(0, 0, w, h);
  const cols = ['#b8322a', '#f1e7cf', '#1f4e79', '#e0a83a', '#b8322a'];
  for (let x = 0; x < w; x += 64) {
    cols.forEach((c, i) => { g.fillStyle = c; g.fillRect(x + 6 + i * 4, 6, 3, h - 12); g.fillRect(x + 58 - i * 4, 6, 3, h - 12); });
    g.fillStyle = '#b8322a'; g.beginPath(); g.arc(x + 32, h / 2, 12, 0, 6.283); g.fill();
    g.fillStyle = '#f1e7cf'; g.beginPath(); g.arc(x + 32, h / 2, 7, 0, 6.283); g.fill();
    g.fillStyle = '#e0a83a'; g.beginPath(); g.arc(x + 32, h / 2, 3, 0, 6.283); g.fill();
  }
  g.fillStyle = '#163a30'; g.fillRect(0, 0, w, 4); g.fillRect(0, h - 4, w, 4);
});
const signTex = (text) => canvasTex(512, 160, (g, w, h) => {
  g.fillStyle = '#18302b'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#c9a24a'; g.lineWidth = 8; g.strokeRect(10, 10, w - 20, h - 20);
  g.fillStyle = '#e2bf63'; g.font = '400 92px "Song Myung","Noto Serif KR",serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, w / 2, h / 2 + 4);
});
const latticeTex = () => canvasTex(256, 256, (g, w, h) => {
  const gr = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * .7); gr.addColorStop(0, '#ffcf8a'); gr.addColorStop(1, '#c46a2c');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#5a2b17'; g.lineWidth = 6;
  for (let i = 0; i <= w; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); }
  g.lineWidth = 3; for (let i = -w; i < w; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + h, h); g.stroke(); }
});
const glowTex = (inner, outer) => canvasTex(128, 128, (g, w, h) => {
  const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  gr.addColorStop(0, inner); gr.addColorStop(.25, inner); gr.addColorStop(1, outer);
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
});
const flameTex = () => canvasTex(64, 128, (g, w, h) => {
  const gr = g.createRadialGradient(w / 2, h * .68, 2, w / 2, h * .6, h * .5);
  gr.addColorStop(0, 'rgba(255,250,220,1)'); gr.addColorStop(.25, 'rgba(255,190,90,.95)'); gr.addColorStop(.6, 'rgba(230,90,30,.35)'); gr.addColorStop(1, 'rgba(120,20,0,0)');
  g.fillStyle = gr; g.beginPath(); g.moveTo(w / 2, 4); g.bezierCurveTo(w * .95, h * .5, w * .9, h * .95, w / 2, h - 4); g.bezierCurveTo(w * .1, h * .95, w * .05, h * .5, w / 2, 4); g.fill();
});
const grassTex = () => canvasTex(128, 128, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  for (let i = 0; i < 26; i++) {
    const x = 10 + rnd() * (w - 20), top = 10 + rnd() * 50, bend = (rnd() - .5) * 40;
    g.strokeStyle = `rgb(${40 + rnd() * 30},${60 + rnd() * 40},${30 + rnd() * 20})`; g.lineWidth = 2 + rnd() * 2.5;
    g.beginPath(); g.moveTo(x, h); g.quadraticCurveTo(x + bend * .3, h * .5, x + bend, top); g.stroke();
  }
});
/* a clump of pine needles, drawn as radiating strokes on a transparent card */
const needleTex = () => canvasTex(256, 256, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  for (let k = 0; k < 7; k++) {
    const cx = w * (.25 + rnd() * .5), cy = h * (.3 + rnd() * .4);
    for (let i = 0; i < 70; i++) {
      const a = rnd() * 6.283, L = 30 + rnd() * 60;
      const c = 30 + rnd() * 40;
      g.strokeStyle = `rgba(${c * .7 | 0},${c + 25 | 0},${c * .6 | 0},${.75 + rnd() * .25})`; g.lineWidth = 1.2 + rnd();
      g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * L, cy + Math.sin(a) * L * .55); g.stroke();
    }
  }
});
/* ink-wash ridge for the far mountains */
const ridgeTex = (tone, seedN) => canvasTex(1024, 256, (g, w, h) => {
  seed = seedN; g.clearRect(0, 0, w, h);
  const pts = []; let y = h * .45;
  for (let x = 0; x <= w; x += 8) { y += (rnd() - .5) * 26; y = clamp(y, h * .12, h * .7); pts.push([x, y]); }
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, tone); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.beginPath(); g.moveTo(0, h); pts.forEach(p => g.lineTo(p[0], p[1])); g.lineTo(w, h); g.fill();
});

/* ---------- wind for grass and needles ---------- */
const windU = { uTime: { value: 0 }, uWind: { value: .25 } };
function addWind(mat, strength) {
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = windU.uTime; sh.uniforms.uWind = windU.uWind;
    sh.vertexShader = 'uniform float uTime;uniform float uWind;\n' + sh.vertexShader.replace('#include <begin_vertex>',
      `#include <begin_vertex>
       vec4 wp = vec4(position,1.0);
       #ifdef USE_INSTANCING
         wp = instanceMatrix * wp;
       #endif
       float h = max(position.y, 0.0);
       float s = sin(uTime*1.6 + wp.x*.6 + wp.z*.4) + .5*sin(uTime*3.1 + wp.x*1.7);
       transformed.x += s * uWind * h * ${strength.toFixed(2)};
       transformed.z += cos(uTime*1.3 + wp.z*.5) * uWind * h * ${(strength * .5).toFixed(2)};`);
  };
  return mat;
}

/* ---------- builders ---------- */
const STEP_RISE = .17, STEP_RUN = .42, STAIR_W = 3.4;
function buildStairs(scene, mat, start, count) {
  const geo = new BoxGeometry(STAIR_W, STEP_RISE + .06, STEP_RUN + .08);
  const im = new InstancedMesh(geo, mat, count);
  const m = new Matrix4(), q = new Quaternion(), s = new Vector3(1, 1, 1);
  for (let i = 0; i < count; i++) {
    const p = new Vector3(start.x + (rnd() - .5) * .05, start.y + i * STEP_RISE + STEP_RISE / 2, start.z - i * STEP_RUN);
    q.setFromEuler(new Euler((rnd() - .5) * .02, (rnd() - .5) * .04, (rnd() - .5) * .02));
    s.set(1 + (rnd() - .5) * .04, 1, 1);
    im.setMatrixAt(i, m.compose(p, q, s));
  }
  scene.add(im);
  /* low stone walls on both sides of the flight */
  const len = count * STEP_RUN, rise = count * STEP_RISE;
  [-1, 1].forEach(sd => {
    const wall = new Mesh(new BoxGeometry(.5, .7, len + .4), mat);
    wall.position.set(start.x + sd * (STAIR_W / 2 + .25), start.y + rise / 2 + .1, start.z - len / 2 + STEP_RUN / 2);
    wall.rotation.x = Math.atan2(rise, len);
    scene.add(wall);
  });
  return new Vector3(start.x, start.y + count * STEP_RISE, start.z - count * STEP_RUN);
}

function buildLantern(stone, flameMap) {
  const g = new Group();
  const add = (geo, y, sy) => { const m = new Mesh(geo, stone); m.position.y = y; if (sy) m.scale.y = sy; g.add(m); return m; };
  add(new BoxGeometry(.9, .22, .9), .11);
  add(new CylinderGeometry(.34, .42, .22, 8), .33);
  add(new CylinderGeometry(.13, .13, 1.0, 8), .94);
  add(new CylinderGeometry(.38, .2, .2, 8), 1.54);           // lotus seat
  // fire chamber: eight thin posts
  for (let i = 0; i < 8; i++) { if (i % 2) continue; const a = i / 8 * 6.283 + .39; const p = add(new BoxGeometry(.09, .5, .09), 1.89); p.position.x = Math.cos(a) * .27; p.position.z = Math.sin(a) * .27; }
  add(new CylinderGeometry(.33, .33, .06, 8), 1.66);
  add(new ConeGeometry(.62, .42, 8), 2.33);                   // roof
  add(new CylinderGeometry(.6, .6, .06, 8), 2.15);
  add(new SphereGeometry(.09, 8, 6), 2.6);
  add(new ConeGeometry(.06, .2, 8), 2.75);
  const fl = new Sprite(new SpriteMaterial({ map: flameMap, blending: AdditiveBlending, depthWrite: false, transparent: true, fog: false }));
  fl.scale.set(.26, .46, 1); fl.position.y = 1.9; g.add(fl);
  const halo = new Sprite(new SpriteMaterial({ map: glowTex('rgba(255,170,80,.55)', 'rgba(255,120,40,0)'), blending: AdditiveBlending, depthWrite: false, transparent: true }));
  halo.scale.set(2.4, 2.4, 1); halo.position.y = 1.9; g.add(halo);
  g.userData = { flame: fl, halo, phase: rnd() * 10 };
  return g;
}

/* a curved Korean roof: hip-ish shape with lifted corners */
function roofGeometry(w, d, h, lift) {
  const seg = 28, segD = 8, pos = [], uv = [], idx = [];
  // two slopes: front (z>0) and back (z<0)
  for (let side = 0; side < 2; side++) {
    const base = pos.length / 3;
    for (let j = 0; j <= segD; j++) {
      const t = j / segD;                        // 0 ridge → 1 eave
      for (let i = 0; i <= seg; i++) {
        const u = i / seg, x = (u - .5) * (w + t * 1.2);
        const ax = Math.abs(u - .5) * 2;
        const y = h * Math.pow(1 - t, 1.5) + lift * Math.pow(ax, 4) * t * t;
        const z = (side ? -1 : 1) * t * d;
        pos.push(x, y, z); uv.push(u * 6, t * 2);
      }
    }
    for (let j = 0; j < segD; j++) for (let i = 0; i < seg; i++) {
      const a = base + j * (seg + 1) + i, b = a + 1, c = a + seg + 1, e = c + 1;
      if (side) idx.push(a, b, c, b, e, c); else idx.push(a, c, b, b, c, e);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}
function buildRoof(w, d, h, lift, tileMat, eaveMat) {
  const g = new Group();
  const r = new Mesh(roofGeometry(w, d, h, lift), tileMat); g.add(r);
  const under = new Mesh(roofGeometry(w, d, h, lift), eaveMat); under.position.y = -.08; g.add(under);
  const ridge = new Mesh(new BoxGeometry(w * .82, .22, .28), tileMat); ridge.position.y = h + .08; g.add(ridge);
  [-1, 1].forEach(sd => { const c = new Mesh(new ConeGeometry(.16, .55, 6), tileMat); c.position.set(sd * w * .41, h + .3, 0); c.rotation.z = sd * .5; g.add(c); });
  return g;
}

function buildGate(mats, sign) {
  const g = new Group(), H = 4.4;
  const pillar = new CylinderGeometry(.27, .3, H, 14);
  [-2.0, 2.0].forEach(x => {
    const p = new Mesh(pillar, mats.wood); p.position.set(x, H / 2, 0); g.add(p);
    const b = new Mesh(new CylinderGeometry(.42, .48, .35, 8), mats.stone); b.position.set(x, .17, 0); g.add(b);
  });
  const beam = new Mesh(new BoxGeometry(5.4, .42, .42), mats.dancheong); beam.position.y = H - .15; g.add(beam);
  const beam2 = new Mesh(new BoxGeometry(5.0, .3, .34), mats.dancheong); beam2.position.y = H - .85; g.add(beam2);
  for (let i = 0; i < 11; i++) { const b = new Mesh(new BoxGeometry(.28, .32, .9), mats.dancheong); b.position.set(-2.5 + i * .5, H + .2, 0); g.add(b); }
  const s = new Mesh(new PlaneGeometry(1.7, .54), new MeshStandardMaterial({ map: sign, roughness: .6, emissive: 0x2a2010, emissiveIntensity: .25 }));
  s.position.set(0, H - .5, .24); g.add(s);
  const roof = buildRoof(5.6, 2.1, 1.25, .9, mats.tile, mats.dancheong); roof.position.y = H + .38; g.add(roof);
  return g;
}

function buildHall(mats) {
  const g = new Group(), W = 13, D = 7, H = 4.2;
  const plat = new Mesh(new BoxGeometry(W + 2, .9, D + 2), mats.stone); plat.position.y = .45; g.add(plat);
  for (let i = 0; i < 6; i++) for (const z of [D / 2, -D / 2]) {
    const p = new Mesh(new CylinderGeometry(.24, .26, H, 12), mats.wood); p.position.set(-W / 2 + i * W / 5, .9 + H / 2, z); g.add(p);
  }
  for (let i = 0; i < 5; i++) {
    const door = new Mesh(new PlaneGeometry(W / 5 - .5, H - .9), mats.lattice); door.position.set(-W / 2 + W / 10 + i * W / 5, .9 + (H - .9) / 2, D / 2 - .05); g.add(door);
  }
  const back = new Mesh(new BoxGeometry(W, H, D - .2), mats.wall); back.position.set(0, .9 + H / 2, -.2); g.add(back);
  const beam = new Mesh(new BoxGeometry(W + .6, .5, D + .6), mats.dancheong); beam.position.y = .9 + H + .1; g.add(beam);
  const roof = buildRoof(W + 2.4, D * .62 + 1.4, 2.7, 1.6, mats.tile, mats.dancheong); roof.position.y = .9 + H + .4; g.add(roof);
  const sign = new Mesh(new PlaneGeometry(2.4, .7), new MeshStandardMaterial({ map: signTex('大雄殿'), roughness: .6 }));
  sign.position.set(0, .9 + H - .1, D / 2 + .35); g.add(sign);
  return g;
}

function buildPine(barkMat, needleMat, h) {
  const g = new Group();
  const pts = []; let x = 0, z = 0;
  const lean = (rnd() - .5) * .5, lean2 = (rnd() - .5) * .5;
  for (let i = 0; i <= 6; i++) { const t = i / 6; pts.push(new Vector3(x + Math.sin(t * 2.4) * lean * h * .25, t * h, z + Math.sin(t * 1.7) * lean2 * h * .2)); }
  const curve = new CatmullRomCurve3(pts);
  const tube = new TubeGeometry(curve, 24, .16 + h * .018, 7, false);
  // taper the trunk
  const p = tube.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) / h; const c = curve.getPoint(clamp(y, 0, 1)); const k = 1 - y * .6; p.setX(i, c.x + (p.getX(i) - c.x) * k); p.setZ(i, c.z + (p.getZ(i) - c.z) * k); }
  tube.computeVertexNormals();
  g.add(new Mesh(tube, barkMat));
  // flat foliage pads, Korean red pine style
  /* foliage pads: each pad is a dark core plus a spray of needle cards */
  const pads = 6 + (rnd() * 4 | 0), core = new IcosahedronGeometry(1, 1), cards = 14;
  const cm = new InstancedMesh(core, needleMat.core, pads), nm = new InstancedMesh(needleMat.cardGeo, needleMat.card, pads * cards);
  const m = new Matrix4(), q = new Quaternion(), s = new Vector3();
  let n = 0;
  for (let i = 0; i < pads; i++) {
    const t = .55 + rnd() * .45, c = curve.getPoint(t);
    const a = rnd() * 6.283, r = .4 + rnd() * h * .14, sx = 1.0 + rnd() * 1.1, sz = .9 + rnd() * 1.0;
    const centre = new Vector3(c.x + Math.cos(a) * r, c.y + rnd() * .3, c.z + Math.sin(a) * r);
    cm.setMatrixAt(i, m.compose(centre, q.setFromEuler(new Euler(0, rnd() * 3, 0)), s.set(sx * .8, .26, sz * .8)));
    for (let k = 0; k < cards; k++) {
      const ca = rnd() * 6.283, cr = rnd();
      const p = new Vector3(centre.x + Math.cos(ca) * sx * cr, centre.y + (rnd() - .3) * .35, centre.z + Math.sin(ca) * sz * cr);
      q.setFromEuler(new Euler(-1.2 + rnd() * .5, rnd() * 6.283, (rnd() - .5) * .6));
      const k2 = .9 + rnd() * .8; nm.setMatrixAt(n++, m.compose(p, q, s.set(k2, k2, k2)));
    }
  }
  g.add(cm); g.add(nm);
  return g;
}

/* ---------- main ---------- */
export function initWalk(root, opts) {
  const lang = opts.lang || 'ko';
  const T = (en, ko) => lang === 'ko' ? ko : en;
  const canvas = root.querySelector('canvas');
  const mobile = innerWidth < 760;
  const renderer = new WebGLRenderer({ canvas, antialias: !mobile, alpha: false, powerPreference: 'high-performance' });
  let dpr = Math.min(devicePixelRatio || 1, mobile ? 1.5 : 2);
  renderer.setPixelRatio(dpr);
  renderer.toneMapping = ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = SRGBColorSpace;
  const maxAniso = renderer.capabilities.getMaxAnisotropy();

  const scene = new Scene();
  let composer = null;
  const fogCol = new Color('#2c3448');
  scene.fog = new FogExp2(fogCol.getHex(), .04);
  scene.background = fogCol.clone();
  const camera = new PerspectiveCamera(mobile ? 62 : 52, 1, .1, 400);

  /* sky dome: navy above, dusk rose at the horizon; dawn uniform warms it */
  const skyU = { uDawn: { value: 0 }, uFlash: { value: 0 }, uStorm: { value: 0 } };
  const sky = new Mesh(new SphereGeometry(300, 32, 16), new ShaderMaterial({
    side: BackSide, depthWrite: false, fog: false, uniforms: skyU,
    vertexShader: 'varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 vP;uniform float uDawn;uniform float uFlash;uniform float uStorm;
      void main(){float h=clamp(vP.y,-.2,1.);
        vec3 top=mix(vec3(.04,.06,.13),vec3(.18,.2,.33),uDawn);
        vec3 hor=mix(vec3(.24,.24,.32),vec3(.93,.52,.42),uDawn);
        vec3 c=mix(hor,top,smoothstep(0.,.55,h));
        c=mix(c,vec3(.16,.17,.2),uStorm*.7);
        c+=vec3(.75,.78,.9)*uFlash;
        gl_FragColor=vec4(c,1.);}`
  }));
  scene.add(sky);

  /* light */
  const hemi = new HemisphereLight(0x8090b8, 0x1a1712, .55); scene.add(hemi);
  const amb = new AmbientLight(0xffffff, 0); scene.add(amb);
  const moon = new DirectionalLight(0x9fb4ff, .55); moon.position.set(-20, 40, 30); scene.add(moon);
  const dawnLight = new DirectionalLight(0xff8a5c, 0); dawnLight.position.set(0, 18, -120); scene.add(dawnLight);

  /* materials */
  const stoneT = stoneTex(); stoneT.anisotropy = maxAniso;
  const mats = {
    stone: new MeshStandardMaterial({ map: stoneT, bumpMap: stoneT, bumpScale: 2.2, color: 0xd6d2c8, roughness: .95 }),
    wood: new MeshStandardMaterial({ color: 0x6e2419, roughness: .7 }),
    dancheong: new MeshStandardMaterial({ map: dancheongTex(), roughness: .75, side: DoubleSide }),
    tile: new MeshStandardMaterial({ map: tileTex(), color: 0x9a9da5, roughness: .8, side: DoubleSide }),
    lattice: new MeshStandardMaterial({ map: latticeTex(), emissive: 0xffa040, emissiveMap: latticeTex(), emissiveIntensity: .9, roughness: .8 }),
    wall: new MeshStandardMaterial({ color: 0xd8cdb6, roughness: .95 }),
  };
  const gT = groundTex(), bT = barkTex();
  const groundMat = new MeshStandardMaterial({ map: gT, bumpMap: gT, bumpScale: 3, color: 0x8a8f7a, roughness: 1 });
  const barkMat = new MeshStandardMaterial({ map: bT, bumpMap: bT, bumpScale: 3, roughness: .9 });
  const cardGeo = new PlaneGeometry(1.1, 1.1); cardGeo.translate(0, .2, 0);
  const needleMat = {
    core: new MeshStandardMaterial({ color: 0x142012, roughness: .95, flatShading: true }),
    card: addWind(new MeshStandardMaterial({ map: needleTex(), alphaTest: .35, side: DoubleSide, color: 0xb8c8a8, roughness: .9 }), .08),
    cardGeo };
  const flameMap = flameTex();

  /* layout: flight 1 → landing with the gate → flight 2 (storm) → courtyard → hall */
  const N1 = 26, N2 = 30;
  const f1Start = new Vector3(0, 0, 0);
  const f1End = buildStairs(scene, mats.stone, f1Start, N1);
  const landZ = f1End.z - 6;
  const landing = new Mesh(new BoxGeometry(STAIR_W + 3, .3, 6.4), mats.stone); landing.position.set(0, f1End.y - .15, f1End.z - 3); scene.add(landing);
  const gate = buildGate(mats, signTex(T('朝鮮寺', '朝鮮寺'))); gate.position.set(0, f1End.y, f1End.z - 3.2); scene.add(gate);
  const f2Start = new Vector3(0, f1End.y, landZ);
  const f2End = buildStairs(scene, mats.stone, f2Start, N2);
  const court = new Mesh(new BoxGeometry(26, .4, 26), mats.stone); court.position.set(0, f2End.y - .2, f2End.z - 13); scene.add(court);
  const hall = buildHall(mats); hall.position.set(0, f2End.y, f2End.z - 21); scene.add(hall);

  /* the mountain: a height field that follows the climb, rising toward the sides */
  const stairY = (z) => {
    if (z > f1Start.z) return 0;
    if (z > f1End.z) return (f1Start.z - z) / STEP_RUN * STEP_RISE;
    if (z > f2Start.z) return f1End.y;
    if (z > f2End.z) return f1End.y + (f2Start.z - z) / STEP_RUN * STEP_RISE;
    return f2End.y;
  };
  const terrainY = (x, z) => {
    const ax = Math.abs(x), edge = Math.max(0, ax - (z < f2End.z - 2 && z > f2End.z - 30 ? 13 : STAIR_W / 2 + 1));
    return stairY(z) - .35 + Math.pow(edge / 18, 1.5) * 9 + (edge > 0 ? Math.sin(x * .35 + z * .21) * .5 * Math.min(1, edge / 3) : 0);
  };
  const gW = 130, gD = Math.abs(f2End.z) + 70;
  const groundGeo = new PlaneGeometry(gW, gD, 90, 120); groundGeo.rotateX(-Math.PI / 2);
  { const gp = groundGeo.attributes.position;
    for (let i = 0; i < gp.count; i++) { const x = gp.getX(i), z = gp.getZ(i) - gD / 2 + 14; gp.setZ(i, z); gp.setY(i, terrainY(x, z)); }
    groundGeo.computeVertexNormals(); }
  const ground = new Mesh(groundGeo, groundMat); scene.add(ground);

  /* far mountains in ink wash */
  [['rgba(20,26,40,.95)', 3, -140, 70, 1.0], ['rgba(40,46,64,.9)', 11, -190, 95, 1.2], ['rgba(70,74,92,.8)', 23, -240, 120, 1.4], ['rgba(110,104,118,.7)', 31, -290, 150, 1.6]].forEach(([c, sd, z, y, k]) => {
    const m = new Mesh(new PlaneGeometry(520 * k, 130 * k), new MeshBasicMaterial({ map: ridgeTex(c, sd), transparent: true, depthWrite: false, fog: false }));
    m.position.set(0, y - 40, z); scene.add(m); m.userData.ridge = true;
  });

  /* red pines along both sides */
  const pines = [];
  for (let i = 0; i < (mobile ? 16 : 26); i++) {
    const z = 4 - rnd() * (Math.abs(f2End.z) + 30), sd = rnd() < .5 ? -1 : 1;
    const x = sd * (STAIR_W / 2 + 2.2 + rnd() * 12);
    if (z < f2End.z - 2 && Math.abs(x) < 14) continue;
    const p = buildPine(barkMat, needleMat, 7 + rnd() * 7); p.position.set(x, terrainY(x, z) - .2, z); p.rotation.y = rnd() * 6.283; scene.add(p); pines.push(p);
  }

  /* grass tufts and ferns, instanced, swaying in one wind */
  const grassMat = addWind(new MeshStandardMaterial({ map: grassTex(), alphaTest: .4, side: DoubleSide, roughness: 1, color: 0x9aa58a }), .35);
  const gCount = mobile ? 900 : 2200;
  const tuft = new PlaneGeometry(.9, .7); tuft.translate(0, .35, 0);
  const grass = new InstancedMesh(tuft, grassMat, gCount);
  { const m = new Matrix4(), q = new Quaternion(), s = new Vector3();
    for (let i = 0; i < gCount; i++) {
      const z = 6 - rnd() * (Math.abs(f2End.z) + 30); let x = (rnd() - .5) * 34; if (Math.abs(x) < STAIR_W / 2 + .6) x += Math.sign(x || 1) * (STAIR_W / 2 + .6);
      const y = terrainY(x, z);
      q.setFromEuler(new Euler(0, rnd() * 3.14, 0)); const k = .7 + rnd() * .8; s.set(k, k, k);
      grass.setMatrixAt(i, m.compose(new Vector3(x, y, z), q, s));
    } }
  scene.add(grass);

  /* stone lanterns, lit; four real lights follow the nearest ones */
  const lanterns = [];
  const lanternAt = (x, y, z) => { const l = buildLantern(mats.stone, flameMap); l.position.set(x, y, z); scene.add(l); lanterns.push(l); };
  for (let i = 4; i < N1; i += 8) { const y = i * STEP_RISE, z = -i * STEP_RUN; lanternAt(-(STAIR_W / 2 + .9), y, z); lanternAt(STAIR_W / 2 + .9, y, z); }
  lanternAt(-3.4, f1End.y, f1End.z - 1.2); lanternAt(3.4, f1End.y, f1End.z - 1.2);
  for (let i = 6; i < N2; i += 9) { const y = f2Start.y + i * STEP_RISE, z = f2Start.z - i * STEP_RUN; lanternAt(-(STAIR_W / 2 + .9), y, z); lanternAt(STAIR_W / 2 + .9, y, z); }
  lanternAt(-4, f2End.y, f2End.z - 9); lanternAt(4, f2End.y, f2End.z - 9);
  const lights = []; for (let i = 0; i < (mobile ? 3 : 5); i++) { const L = new PointLight(0xffa458, 0, 11, 1.7); scene.add(L); lights.push(L); }

  /* paper lanterns (연등) strung across the courtyard */
  const lotusCount = 56, lotus = new InstancedMesh(new SphereGeometry(.2, 10, 8), new MeshBasicMaterial({ color: 0xff8a8a, fog: true }), lotusCount);
  { const m = new Matrix4(), q = new Quaternion(), cols = [0xff6f6f, 0xff9a6a, 0xf3d27a, 0xff8ab0, 0x9fd0a0]; const c = new Color();
    for (let i = 0; i < lotusCount; i++) {
      const row = i % 4, k = (i / 4 | 0) / (lotusCount / 4);
      const x = -11 + k * 22, z = f2End.z - 7 - row * 3.2, y = f2End.y + 5.4 - Math.sin(k * Math.PI) * .8;
      lotus.setMatrixAt(i, m.compose(new Vector3(x, y, z), q, new Vector3(1, 1.15, 1)));
      lotus.setColorAt(i, c.setHex(cols[(rnd() * cols.length) | 0]));
    } }
  scene.add(lotus);

  /* mist sprites drifting low */
  const mistMat = new SpriteMaterial({ map: glowTex('rgba(200,210,230,.22)', 'rgba(200,210,230,0)'), transparent: true, depthWrite: false });
  const mists = [];
  for (let i = 0; i < (mobile ? 26 : 50); i++) {
    const s = new Sprite(mistMat); const z = 4 - rnd() * (Math.abs(f2End.z) + 24), x = (rnd() - .5) * 30;
    s.position.set(x, terrainY(x, z) + .9 + rnd() * 2.5, z); const k = 6 + rnd() * 10; s.scale.set(k, k * .45, 1);
    s.userData.v = (rnd() - .5) * .3; scene.add(s); mists.push(s);
  }

  /* embers rising from the lanterns */
  const emberN = 120, emberGeo = new BufferGeometry(), ePos = new Float32Array(emberN * 3), eSeed = new Float32Array(emberN);
  for (let i = 0; i < emberN; i++) { const l = lanterns[i % lanterns.length]; ePos[i * 3] = l.position.x; ePos[i * 3 + 1] = l.position.y + 2; ePos[i * 3 + 2] = l.position.z; eSeed[i] = rnd(); }
  emberGeo.setAttribute('position', new BufferAttribute(ePos, 3).setUsage(DynamicDrawUsage));
  const ember = new Points(emberGeo, new PointsMaterial({ color: 0xffb060, size: .07, transparent: true, opacity: .9, blending: AdditiveBlending, depthWrite: false }));
  scene.add(ember);

  /* rain for the storm */
  const rainN = mobile ? 900 : 2400, rainGeo = new BufferGeometry(), rPos = new Float32Array(rainN * 6);
  for (let i = 0; i < rainN; i++) { const x = (rnd() - .5) * 40, y = rnd() * 30, z = (rnd() - .5) * 40; rPos.set([x, y, z, x - .05, y - .7, z], i * 6); }
  rainGeo.setAttribute('position', new BufferAttribute(rPos, 3).setUsage(DynamicDrawUsage));
  const rainMat = new LineBasicMaterial({ color: 0xaab4c8, transparent: true, opacity: 0, depthWrite: false });
  const rain = new LineSegments(rainGeo, rainMat); rain.frustumCulled = false; scene.add(rain);

  /* ghosts in the fog — the characters, seen only in a lightning flash */
  const ghosts = [];
  const loader = new TextureLoader();
  ['talswe', 'king', 'oki', 'smith', 'yeoni'].forEach((id, i) => {
    const mat = new MeshBasicMaterial({ color: 0x05070a, transparent: true, opacity: 0, depthWrite: false, fog: false });
    loader.load('/assets/living/' + id + '.webp', t => { t.colorSpace = SRGBColorSpace; mat.alphaMap = null; mat.map = t; mat.needsUpdate = true; });
    const m = new Mesh(new PlaneGeometry(2.6, 4.6), mat);
    const sd = i % 2 ? 1 : -1, z = f2Start.z - 7 - i * 2.4, x = sd * (6 + i * 1.5);
    m.position.set(x, terrainY(x, z) + 2.1, z); m.userData.base = m.position.clone();
    scene.add(m); ghosts.push(m);
  });

  /* the red sun that rises behind the hall at the end */
  const sun = new Sprite(new SpriteMaterial({ map: glowTex('rgba(214,58,40,1)', 'rgba(214,58,40,0)'), fog: false, transparent: true, depthWrite: false }));
  sun.scale.set(90, 90, 1); scene.add(sun);
  const sunCore = new Mesh(new SphereGeometry(12, 32, 16), new MeshBasicMaterial({ color: 0xc23224, fog: false }));
  scene.add(sunCore);

  /* soft glow around flames, paper lanterns and the sun (desktop) */
  if (!mobile) {
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    composer.addPass(new UnrealBloomPass(new Vector2(512, 512), .55, .55, .82));
    composer.addPass(new OutputPass());
  }

  /* ---------- camera path ---------- */
  const eye = 1.6;
  const zs = [6, 2, -3, -7, f1End.z + .5, f1End.z - 2.2, f1End.z - 3.6, f1End.z - 5.4, f2Start.z - 3, f2Start.z - 7, f2Start.z - 10.5, f2End.z + .3, f2End.z - 1.5, f2End.z - 3];
  const path = new CatmullRomCurve3(zs.map(z => new Vector3(Math.sin(z * .13) * .35, stairY(z) + eye, z)), false, 'centripetal');
  const finalLook = new Vector3(0, f2End.y + 13, f2End.z - 60);

  /* ---------- captions (DOM) ---------- */
  const caps = [...root.querySelectorAll('[data-wk-cap]')].map(el => ({ el, a: +el.dataset.a, b: +el.dataset.b }));
  const bar = root.querySelector('.wk-bar i');

  /* ---------- state ---------- */
  let progress = 0, target = 0, W = 1, H = 1, running = false, raf = 0, lastT = performance.now(), flash = 0, nextBolt = 0, frames = 0, fpsT = performance.now();
  const mouse = new Vector2(), gaze = new Vector2();
  const tmp = new Vector3(), look = new Vector3(), up = new Vector3(0, 1, 0);

  function resize() {
    W = root.clientWidth; H = root.querySelector('.wk-pin').clientHeight;
    renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix();
    if (composer) { composer.setPixelRatio(dpr); composer.setSize(W, H); }
  }
  function scrollProgress() {
    const r = root.getBoundingClientRect(), span = r.height - innerHeight;
    return clamp(-r.top / (span || 1), 0, 1);
  }
  function frame(now) {
    raf = 0; if (!running) return;
    const dt = Math.min(.05, (now - lastT) / 1000); lastT = now;
    target = opts.forced != null ? opts.forced : scrollProgress();
    progress += (target - progress) * Math.min(1, dt * 6);
    const p = progress;

    /* scene phases */
    const storm = smooth(.42, .52, p) * (1 - smooth(.72, .8, p));
    const dawn = smooth(.74, .98, p);
    skyU.uStorm.value = storm; skyU.uDawn.value = dawn;
    windU.uTime.value = now / 1000; windU.uWind.value = .25 + storm * 1.1;
    const dens = lerp(.032, .055, smooth(.18, .3, p)) * (1 - smooth(.3, .4, p) * .3) + storm * .03 - dawn * .03;
    scene.fog.density = Math.max(.012, dens);
    fogCol.setRGB(lerp(.13, .05, storm) * (1 - dawn * .3) + dawn * .12, lerp(.15, .055, storm) * (1 - dawn * .3) + dawn * .05, lerp(.22, .075, storm) * (1 - dawn * .3) + dawn * .02);
    scene.fog.color.copy(fogCol); scene.background.copy(fogCol);
    rainMat.opacity = storm * .75;
    hemi.intensity = (.55 + dawn * .4) * (1 - storm * .45); moon.intensity = .55 * (1 - dawn);
    dawnLight.intensity = dawn * 1.8;

    /* lightning */
    if (storm > .4 && now > nextBolt) { flash = 1; nextBolt = now + 1400 + Math.random() * 2600; }
    flash = Math.max(0, flash - dt * 3.2);
    const fl = flash > .7 ? 1 : flash * 1.2 * (0.6 + 0.4 * Math.sin(now * .05));
    skyU.uFlash.value = fl * .9 * storm; amb.intensity = fl * 2.2 * storm;
    ghosts.forEach((g, i) => { g.material.opacity = clamp(fl * storm * 1.2 - i * .04, 0, .92); g.position.x = g.userData.base.x + Math.sin(now / 1800 + i) * .3; });
    root.style.setProperty('--wk-flash', (fl * storm).toFixed(3));

    /* rain follows the camera */
    if (storm > .01) {
      const a = rainGeo.attributes.position.array, fall = dt * 22;
      for (let i = 0; i < rainN; i++) { const o = i * 6; a[o + 1] -= fall; a[o + 4] -= fall; if (a[o + 1] < -2) { a[o + 1] += 32; a[o + 4] += 32; } }
      rainGeo.attributes.position.needsUpdate = true; rain.position.set(camera.position.x, camera.position.y - 12, camera.position.z - 8);
    }

    /* lantern flames flicker; real lights move to the nearest lanterns */
    lanterns.forEach(l => { const u = l.userData, f = .85 + Math.sin(now * .013 + u.phase) * .08 + Math.sin(now * .031 + u.phase * 2) * .06 + (Math.random() - .5) * .05;
      u.flame.scale.set(.26 * f, .46 * (f + .05), 1); u.halo.material.opacity = .7 * f * (1 - dawn * .5); });
    const near = lanterns.map(l => [l, l.position.distanceToSquared(camera.position)]).sort((a, b) => a[1] - b[1]);
    lights.forEach((L, i) => { const l = near[i] && near[i][0]; if (!l) return; L.position.set(l.position.x, l.position.y + 1.95, l.position.z); L.intensity = (7 + Math.sin(now * .02 + i) * 1.2) * (1 - dawn * .4); });

    /* embers */
    { const a = emberGeo.attributes.position.array;
      for (let i = 0; i < emberN; i++) { const l = lanterns[i % lanterns.length]; const s = eSeed[i]; const life = ((now / 1000) * (.25 + s * .3) + s * 7) % 1;
        a[i * 3] = l.position.x + Math.sin(now / 900 + s * 20) * .3 * life; a[i * 3 + 1] = l.position.y + 2.2 + life * 2.4; a[i * 3 + 2] = l.position.z + Math.cos(now / 1100 + s * 9) * .3 * life; }
      emberGeo.attributes.position.needsUpdate = true; ember.material.opacity = .9 * (1 - storm * .7); }

    /* mist drifts */
    mists.forEach(m => { m.position.x += m.userData.v * dt; if (m.position.x > 16) m.position.x = -16; if (m.position.x < -16) m.position.x = 16; m.material.opacity = 1; });

    /* sun rises behind the hall */
    const sunY = lerp(f2End.y - 6, f2End.y + 40, dawn);
    sun.position.set(0, sunY, f2End.z - 90); sunCore.position.set(0, sunY, f2End.z - 92);
    sun.material.opacity = dawn; sunCore.material.opacity = 1; sunCore.visible = dawn > .02;

    /* camera along the path, gaze eased by the mouse */
    const pt = clamp(p * 1.06, 0, 1);
    path.getPointAt(pt, camera.position);
    camera.position.y += Math.sin(pt * 220) * .025 * (1 - dawn);           // footsteps
    path.getPointAt(Math.min(1, pt + .06), look);
    look.y += .6 - smooth(.02, .1, p) * .1;
    look.lerp(finalLook, smooth(.86, 1, p));
    gaze.lerp(mouse, Math.min(1, dt * 2.5));
    tmp.copy(look).sub(camera.position).normalize();
    const side = new Vector3().crossVectors(tmp, up).normalize();
    look.addScaledVector(side, gaze.x * 1.4).addScaledVector(up, gaze.y * .8);
    camera.lookAt(look);

    /* captions + progress */
    caps.forEach(c => { const v = smooth(c.a, c.a + .03, p) * (1 - smooth(c.b - .03, c.b, p)); c.el.style.opacity = v.toFixed(3); c.el.style.translate = `0 ${((1 - v) * 14).toFixed(1)}px`; });
    if (bar) bar.style.transform = `scaleY(${p.toFixed(4)})`;
    root.classList.toggle('wk-end', p > .97);

    if (composer) composer.render(); else renderer.render(scene, camera);
    /* adaptive resolution: if the first seconds run slow, drop the pixel ratio */
    frames++; if (now - fpsT > 1500) { const fps = frames * 1000 / (now - fpsT); frames = 0; fpsT = now; if (fps < 38 && dpr > .8) { dpr = Math.max(.75, dpr - .25); renderer.setPixelRatio(dpr); resize(); } else if (fps < 30 && composer) { composer = null; } }
    if (!root.classList.contains('wk-ready')) root.classList.add('wk-ready');
    raf = requestAnimationFrame(frame);
  }
  function start() { if (running) return; running = true; lastT = performance.now(); if (!raf) raf = requestAnimationFrame(frame); }
  function stop() { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; }
  new IntersectionObserver(es => { es[0].isIntersecting ? start() : stop(); }).observe(root);
  addEventListener('resize', resize);
  addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; mouse.set((e.clientX / innerWidth - .5) * 2, -(e.clientY / innerHeight - .5) * 2); }, { passive: true });
  resize();
  root.__three = { scene, camera, renderer, hall, f2End };
  return { setProgress(v) { opts.forced = v; progress = v; }, start, stop };
}
