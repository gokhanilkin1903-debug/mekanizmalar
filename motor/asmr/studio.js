// ASMR / "satisfying" serisi için yüksek kaliteli stüdyo motoru.
// Fizik tabanlı malzemeler, softbox ortam ışığı, yumuşak gölge, alan derinliği,
// hafif bloom + film greni/vinyet, süper örnekleme ve alt-kare hareket bulanıklığı.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { TexturePass } from 'three/addons/postprocessing/TexturePass.js';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
export { THREE, mergeGeometries };

export const TAU = Math.PI * 2;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ss = x => { x = clamp(x); return x * x * (3 - 2 * x); };
export const s5 = x => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };
export const fade = (t, a, b, d = 0.45) => ss((t - a) / d) * (1 - ss((t - (b - d)) / d));
export const mod = (x, m) => ((x % m) + m) % m;
export const lerp = (a, b, u) => a + (b - a) * u;
// hafif aşma ile oturma (parça yerine "tık" diye oturur)
export const backOut = (x, k = 1.6) => { x = clamp(x); const c = x - 1; return 1 + (k + 1) * c * c * c + k * c * c; };
// zaman anahtarlı değer: [[t, v], ...] düzgün geçiş
export const keys = (K, t, e = s5) => { let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const a = K[i], b = K[i + 1]; const u = e((t - a[0]) / (b[0] - a[0])); return Array.isArray(a[1]) ? a[1].map((v, j) => lerp(v, b[1][j], u)) : lerp(a[1], b[1], u); };

// ---------------- prosedürel dokular ----------------
function canvasTex(w, h, draw, repeat = 1, srgb = false) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, repeat); t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t;
}
let _seed = 1; const rnd = () => (_seed = (_seed * 16807) % 2147483647) / 2147483647;
export const TEX = {};
function makeTextures() {
  _seed = 7;
  // fırçalanmış metal: ince yatay çizgiler (pürüzlülük haritası)
  TEX.brushed = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#808080'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { const y = rnd() * h, v = 100 + rnd() * 70; g.strokeStyle = `rgba(${v},${v},${v},${0.10 + rnd() * 0.25})`; g.lineWidth = 0.6 + rnd(); g.beginPath(); const x = rnd() * w; g.moveTo(x - 200, y); g.lineTo(x + 200 + rnd() * 200, y); g.stroke(); }
  }, 2);
  // dairesel tornalanmış yüzey (dişli yüzleri için)
  TEX.turned = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#7a7a7a'; g.fillRect(0, 0, w, h);
    for (let r = 2; r < 360; r += 1.3) { const v = 95 + rnd() * 80; g.strokeStyle = `rgba(${v},${v},${v},${0.25 + rnd() * 0.35})`; g.lineWidth = 0.7; g.beginPath(); g.arc(w / 2, h / 2, r, 0, TAU); g.stroke(); }
  }, 1);
  // beton: renk + pürüzlülük
  TEX.concrete = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#8d8a84'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) { const v = 100 + rnd() * 90; g.fillStyle = `rgba(${v},${v - 3},${v - 8},${0.25 + rnd() * 0.4})`; const s = rnd() * 3 + 0.5; g.fillRect(rnd() * w, rnd() * h, s, s); }
    for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(40,38,36,${0.3 + rnd() * 0.4})`; g.beginPath(); g.arc(rnd() * w, rnd() * h, rnd() * 3 + 0.6, 0, TAU); g.fill(); }
  }, 1, true);
  // ahşap
  TEX.wood = canvasTex(512, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#a8743f'); gr.addColorStop(1, '#b98450'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 160; i++) { const y = rnd() * h; g.strokeStyle = `rgba(${70 + rnd() * 40},${40 + rnd() * 20},${15},${0.15 + rnd() * 0.3})`; g.lineWidth = 0.6 + rnd() * 2.4; g.beginPath(); g.moveTo(0, y);
      for (let x = 0; x <= w; x += 16) g.lineTo(x, y + Math.sin(x * 0.02 + i) * 3 + Math.sin(x * 0.005 + i * 2) * 6); g.stroke(); }
  }, 1, true);
  // zemin: hafif dokulu koyu yüzey için pürüzlülük
  TEX.floorR = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#9a9a9a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { const v = 120 + rnd() * 90; g.fillStyle = `rgba(${v},${v},${v},.35)`; g.fillRect(rnd() * w, rnd() * h, 1.5, 1.5); } }, 14);
}

// ---------------- malzeme kütüphanesi ----------------
export const M = {};
function makeMaterials() {
  const P = (o) => new THREE.MeshPhysicalMaterial(o);
  const metal = (color, rough = 0.28, extra = {}) => P({ color, metalness: 1, roughness: rough, roughnessMap: TEX.turned, envMapIntensity: 1.0, ...extra });
  Object.assign(M, {
    brass: metal(0xd9a74a, 0.26),
    gold: metal(0xf0b94e, 0.22, { clearcoat: 0.4, clearcoatRoughness: 0.15 }),
    copper: metal(0xd77d52, 0.27),
    steel: metal(0xdfe4ea, 0.18),
    chrome: P({ color: 0xf2f4f7, metalness: 1, roughness: 0.06 }),
    brushed: P({ color: 0xc8cdd4, metalness: 1, roughness: 0.38, roughnessMap: TEX.brushed, anisotropy: 0.7 }),
    gunmetal: metal(0x4a505a, 0.34),
    blackSteel: P({ color: 0x1f2227, metalness: 0.9, roughness: 0.32, roughnessMap: TEX.brushed, clearcoat: 0.6, clearcoatRoughness: 0.2 }),
    // eloksal alüminyum renkleri
    anoBlue: metal(0x3d7bd9, 0.3, { clearcoat: 0.5, clearcoatRoughness: 0.25 }),
    anoRed: metal(0xd9473d, 0.3, { clearcoat: 0.5, clearcoatRoughness: 0.25 }),
    anoTeal: metal(0x2fb3a5, 0.3, { clearcoat: 0.5, clearcoatRoughness: 0.25 }),
    anoPurple: metal(0x8a5ad6, 0.3, { clearcoat: 0.5, clearcoatRoughness: 0.25 }),
    anoOrange: metal(0xf08a2c, 0.3, { clearcoat: 0.5, clearcoatRoughness: 0.25 }),
    // parlak plastik
    plWhite: P({ color: 0xf1efe9, metalness: 0, roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.12 }),
    plRed: P({ color: 0xe0362c, metalness: 0, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08 }),
    plYellow: P({ color: 0xf6c22e, metalness: 0, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08 }),
    plBlue: P({ color: 0x2f6fe0, metalness: 0, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08 }),
    plGreen: P({ color: 0x2fb36a, metalness: 0, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08 }),
    plBlack: P({ color: 0x15171a, metalness: 0, roughness: 0.35, clearcoat: 0.9, clearcoatRoughness: 0.1 }),
    concrete: P({ color: 0xc4c8cc, map: TEX.concrete, metalness: 0, roughness: 0.95, bumpMap: TEX.concrete, bumpScale: 3 }),
    wood: P({ color: 0xffffff, map: TEX.wood, metalness: 0, roughness: 0.55, clearcoat: 0.5, clearcoatRoughness: 0.3 }),
    rubber: P({ color: 0x202226, metalness: 0, roughness: 0.85 }),
    glass: P({ color: 0xffffff, metalness: 0, roughness: 0.04, transmission: 1, thickness: 0.4, ior: 1.5, transparent: true }),
    emissiveRed: new THREE.MeshStandardMaterial({ color: 0x220000, emissive: 0xff3322, emissiveIntensity: 3 }),
  });
  M.fadeable = (m) => { const c = m.clone(); c.transparent = true; return c; };
}

// ---------------- geometri yardımcıları ----------------
export function arcPts(cx, cy, r, a0, a1, n = 24) { const o = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; o.push(new THREE.Vector2(cx + r * Math.cos(a), cy + r * Math.sin(a))); } return o; }
export function extrudeShape(shape, depth, { bevel = 0.03, seg = 3, curve = 48 } = {}) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: depth - 2 * bevel, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: seg, curveSegments: curve });
  g.translate(0, 0, -(depth - 2 * bevel) / 2); g.computeVertexNormals(); return g;
}
// evolvent yaklaşımlı diş profili, isteğe bağlı göbek/kol boşlukları
export function gearShape(N, m, { hole = 0.2, spokes = 0, rimW = null, hubR = null, addendum = 1, dedendum = 1.25 } = {}) {
  const r = N * m / 2, rt = r + addendum * m, rr = r - dedendum * m, p = TAU / N, pts = [];
  const prof = [[-0.5, rr], [-0.3, rr], [-0.25, rr + (r - rr) * 0.35], [-0.2, r - 0.1 * m], [-0.16, r + 0.45 * m], [-0.12, rt - 0.12 * m], [-0.09, rt], [0.09, rt], [0.12, rt - 0.12 * m], [0.16, r + 0.45 * m], [0.2, r - 0.1 * m], [0.25, rr + (r - rr) * 0.35], [0.3, rr]];
  for (let i = 0; i < N; i++) for (const [f, R] of prof) { const a = (i + f) * p; pts.push(new THREE.Vector2(R * Math.cos(a), R * Math.sin(a))); }
  const s = new THREE.Shape(pts);
  if (spokes > 0) {
    const rimIn = rr - (rimW ?? Math.max(0.18, 1.6 * m)), hr = hubR ?? Math.max(hole + 0.25, r * 0.28), sw = Math.max(0.12, r * 0.13);
    if (rimIn > hr + 0.15) for (let k = 0; k < spokes; k++) {
      const a0 = k * TAU / spokes, a1 = (k + 1) * TAU / spokes, dO = sw / 2 / rimIn, dI = sw / 2 / hr;
      const h = new THREE.Path(); const o = arcPts(0, 0, rimIn, a0 + dO, a1 - dO, 24); const ii = arcPts(0, 0, hr, a1 - dI * 1.4, a0 + dI * 1.4, 12);
      const all = [...o, ...ii]; h.setFromPoints(all.reverse()); s.holes.push(h);
    }
  }
  if (hole > 0) { const h = new THREE.Path(); h.absarc(0, 0, hole, 0, TAU, true); s.holes.push(h); }
  return s;
}
export function gearGeo(N, m, thick, opt = {}) { return extrudeShape(gearShape(N, m, opt), thick, { bevel: Math.min(0.04, thick * 0.12, m * 0.18), seg: 2, curve: 12 }); }
export const cyl = (r, h, seg = 64, axis = 'y') => { const g = new THREE.CylinderGeometry(r, r, h, seg); if (axis === 'z') g.rotateX(Math.PI / 2); if (axis === 'x') g.rotateZ(Math.PI / 2); return g; };
// pahlı silindir (lathe): şaft, göbek, cıvata başı için
export function chamferCyl(r, h, c = 0.03, seg = 64, axis = 'y') {
  const p = [new THREE.Vector2(0, -h / 2), new THREE.Vector2(r - c, -h / 2), new THREE.Vector2(r, -h / 2 + c), new THREE.Vector2(r, h / 2 - c), new THREE.Vector2(r - c, h / 2), new THREE.Vector2(0, h / 2)];
  const g = new THREE.LatheGeometry(p, seg); if (axis === 'z') g.rotateX(Math.PI / 2); if (axis === 'x') g.rotateZ(-Math.PI / 2); g.computeVertexNormals(); return g;
}
export function roundBox(w, h, d, r = 0.08, seg = 4) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return extrudeShape(s, d, { bevel: Math.min(r * 0.6, d * 0.3), seg, curve: 8 });
}
// altıgen cıvata başı
export function boltGeo(r = 0.12, h = 0.08) { const g = new THREE.CylinderGeometry(r, r, h, 6); g.rotateY(Math.PI / 6); return g; }

// ---------------- stüdyo ortamı ----------------
function studioEnv(renderer, warm = 1, arka = 0, on = 0) {
  const s = new THREE.Scene();
  const room = new THREE.Mesh(new THREE.BoxGeometry(40, 20, 40), new THREE.MeshBasicMaterial({ color: arka ? 0x55555c : 0x1c1c20, side: THREE.BackSide })); room.position.y = 6; s.add(room);
  const panel = (w, h, c, I, pos, look) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(I), side: THREE.DoubleSide })); m.position.set(...pos); m.lookAt(...look); s.add(m); };
  panel(16, 10, 0xffffff, 6.0, [0, 15.5, 0], [0, 0, 0]);          // tepe softbox
  panel(5, 14, 0xfff1de, 5.0 * warm, [-17, 6, 6], [0, 2, 0]);      // sol şerit (sıcak)
  panel(4, 12, 0xdbe8ff, 4.0, [17, 6, -4], [0, 2, 0]);            // sağ şerit (soğuk)
  panel(12, 4, 0xffffff, 3.0, [0, 3, -19], [0, 2, 0]);            // arka şerit
  panel(10, 6, 0xfff4e6, 2.2, [5, 4, 18], [0, 2, 0]);              // ön dolgu
  if (on) panel(24, 13, 0xffffff, on, [-3, 7, 19], [0, 1, 0]); // öne bakan metal yüzeyler için ön panel
  if (arka) { panel(26, 15, 0xffffff, arka, [0, 14.6, -12.5], [0, 0, 0]); panel(9, 1.2, 0xffffff, arka * 3, [-4, 12.5, -12.5], [0, 0, 0]); } // yatık metal yüzeylere yansıyan üst-arka panel
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshBasicMaterial({ color: 0x2a2724 })); fl.rotation.x = -Math.PI / 2; fl.position.y = -3.9; s.add(fl);
  const pm = new THREE.PMREMGenerator(renderer); const tex = pm.fromScene(s, 0.02).texture; pm.dispose(); return tex;
}

const FINAL = {
  uniforms: { tDiffuse: { value: null }, time: { value: 0 }, vig: { value: 0.9 }, grain: { value: 0.035 }, ca: { value: 0.0004 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform float time, vig, grain, ca; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + time*7.31) * 43758.5453); }
    void main(){ vec2 d = vUv - 0.5; float r2 = dot(d,d);
      vec3 c; c.r = texture2D(tDiffuse, vUv - d*ca*4.0).r; c.g = texture2D(tDiffuse, vUv).g; c.b = texture2D(tDiffuse, vUv + d*ca*4.0).b;
      c *= mix(1.0, smoothstep(0.85, 0.12, r2*1.6), vig);
      c += (h(vUv*vec2(1080.0,1920.0)) - 0.5) * grain * (0.6 + 0.4*dot(c, vec3(0.33)));
      gl_FragColor = vec4(c, 1.0); }`,
};

const CSS = `html,body{margin:0;width:1080px;height:1920px;overflow:hidden;font-family:'Inter',system-ui,sans-serif;background:#000}
body.overlay{background:transparent} canvas{display:block;position:absolute;left:0;top:0;width:1080px;height:1920px}
#ov{position:absolute;inset:0;pointer-events:none;color:#fff}`;

export async function start(C) {
  const Q = new URLSearchParams(location.search);
  const L = Q.get('lang') || 'tr', MODE = Q.get('mode') || '3d';
  const PR = +(Q.get('pr') || C.pixelRatio || 1.25), MB = +(Q.get('mb') ?? (C.motionBlur ?? 4)), SHUTTER = C.shutter ?? 0.5;
  const FPS = C.fps || 30;
  const st = document.createElement('style'); st.textContent = CSS + (C.css || ''); document.head.appendChild(st);
  document.body.className = MODE === '3d' ? 'm3d' : 'overlay';
  if (MODE !== '3d') document.documentElement.style.background = 'transparent';
  const W = 1080, H = 1920;
  const camera = new THREE.PerspectiveCamera(C.fov || 30, W / H, 0.05, 400);
  const ctx = { THREE, L, M, TEX, camera, W, H, T: (C.text && (C.text[L] || C.text.tr)) || {} };
  const placeCam = t => { const c = C.cam(t, ctx); camera.position.set(...c.pos); if (c.fov) { camera.fov = c.fov; camera.updateProjectionMatrix(); } camera.lookAt(...c.target); if (c.roll) camera.rotateZ(c.roll); camera.updateMatrixWorld(); return c; };
  ctx.project = p => { const v = (p.isVector3 ? p.clone() : new THREE.Vector3(...p)).project(camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };

  let renderer, scene, composer, bokeh, fin, acc, acx, rtSub, rtAcc, quad;
  const FAST = Q.get('fast') ? Q.get('fast') === '1' : C.fastMB !== false;
  if (MODE === '3d') {
    renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(PR); renderer.setSize(W, H);
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = C.exposure ?? 1.0;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    document.body.appendChild(renderer.domElement);
    makeTextures(); makeMaterials();
    scene = new THREE.Scene();
    // arka plan: sıcak koyu radyal degrade
    const bg = C.bg || ['#2b2a2c', '#141416', '#060607'];
    const bc = document.createElement('canvas'); bc.width = 540; bc.height = 960; const g = bc.getContext('2d');
    const gr = g.createRadialGradient(270, 560, 40, 270, 520, 760); gr.addColorStop(0, bg[0]); gr.addColorStop(0.5, bg[1]); gr.addColorStop(1, bg[2]); g.fillStyle = gr; g.fillRect(0, 0, 540, 960);
    const bt = new THREE.CanvasTexture(bc); bt.colorSpace = THREE.SRGBColorSpace; scene.background = bt;
    scene.environment = studioEnv(renderer, C.warm ?? 1, C.arka ?? 0, C.on ?? 0); scene.environmentIntensity = C.envI ?? 1.0;
    const Lc = C.light || {};
    const key = new THREE.DirectionalLight(0xfff3e6, Lc.key ?? 2.4); const kp = Lc.keyPos || [5, 12, 6];
    key.position.set(...kp); key.castShadow = true; key.shadow.mapSize.set(C.golge ?? 3072, C.golge ?? 3072);
    const sr = Lc.shadowR || 8; Object.assign(key.shadow.camera, { left: -sr, right: sr, top: sr, bottom: -sr, near: 0.5, far: 60 }); key.shadow.bias = -0.0002; key.shadow.normalBias = 0.02; key.shadow.radius = 3;
    const kt = Lc.target || [0, 0, 0]; key.target.position.set(...kt); key.position.set(kt[0] + kp[0], kt[1] + kp[1], kt[2] + kp[2]); scene.add(key, key.target);
    const rim = new THREE.DirectionalLight(0xbcd4ff, Lc.rim ?? 1.6); rim.position.set(-6, 5, -9); scene.add(rim);
    const fill = new THREE.DirectionalLight(0xffe2c4, Lc.fill ?? 0.5); fill.position.set(-8, 3, 6); scene.add(fill);
    ctx.key = key;
    // zemin: radyal olarak arka plana karışan yarı mat yüzey
    if (C.floor !== false) {
      const fy = C.floorY ?? 0, fc = C.floorCenter || [0, 0];
      const am = canvasTex(256, 256, (gg, w, h) => { const r = gg.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); r.addColorStop(0, '#fff'); r.addColorStop(0.45, '#fff'); r.addColorStop(1, '#000'); gg.fillStyle = r; gg.fillRect(0, 0, w, h); });
      am.wrapS = am.wrapT = THREE.ClampToEdgeWrapping; am.repeat.set(1, 1);
      const fm = new THREE.MeshPhysicalMaterial({ color: C.floorColor ?? 0x131212, metalness: 0, roughness: C.floorRough ?? 0.72, roughnessMap: TEX.floorR, alphaMap: am, transparent: true, depthWrite: false });
      fm.envMapIntensity = C.floorEnv ?? 0.35;
      const fl = new THREE.Mesh(new THREE.PlaneGeometry(C.floorSize ?? 40, C.floorSize ?? 40), fm); fl.rotation.x = -Math.PI / 2; fl.position.set(fc[0], fy, fc[1]); fl.receiveShadow = true; fl.renderOrder = -1; scene.add(fl);
      const sh = new THREE.Mesh(new THREE.PlaneGeometry(C.floorSize ?? 40, C.floorSize ?? 40), new THREE.ShadowMaterial({ opacity: C.shadowOpacity ?? 0.55 })); sh.rotation.x = -Math.PI / 2; sh.position.set(fc[0], fy + 0.002, fc[1]); sh.receiveShadow = true; scene.add(sh);
    }
    ctx.scene = scene; ctx.renderer = renderer;
    ctx.mesh = (geo, mat, parent = scene) => { const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; };
    ctx.group = (parent = scene) => { const g = new THREE.Group(); parent.add(g); return g; };
    await C.build(ctx);
    // son işlem zinciri
    composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(W * PR, H * PR, { type: THREE.HalfFloatType, samples: 4 }));
    composer.setPixelRatio(PR); composer.setSize(W, H);
    if (FAST) {
      rtSub = new THREE.WebGLRenderTarget(W * PR, H * PR, { type: THREE.HalfFloatType, samples: MB > 2 ? +(Q.get('ms') ?? 0) : 4 });
      rtSub.depthTexture = new THREE.DepthTexture(W * PR, H * PR, THREE.UnsignedIntType);
      rtAcc = new THREE.WebGLRenderTarget(W * PR, H * PR, { type: THREE.HalfFloatType });
      quad = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: { tDiffuse: { value: rtSub.texture }, opacity: { value: 1 }, tavan: { value: C.tavan ?? 60 } }, transparent: true, depthTest: false, depthWrite: false,
        vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: 'uniform sampler2D tDiffuse; uniform float opacity, tavan; varying vec2 vUv; void main(){ gl_FragColor = vec4(min(texture2D(tDiffuse, vUv).rgb, vec3(tavan)), opacity); }' }));
      composer.addPass(new TexturePass(rtAcc.texture));
    } else composer.addPass(new RenderPass(scene, camera));
    if (C.dof) { bokeh = new BokehPass(scene, camera, { focus: C.dof.focus ?? 20, aperture: C.dof.aperture ?? 0.0006, maxblur: C.dof.maxblur ?? 0.006 }); composer.addPass(bokeh);
      if (FAST) { // derinliği alt kare hedefinden al: sahneyi bir kez daha çizmeye gerek kalmaz
        const bm = bokeh.materialBokeh; bm.defines.DEPTH_PACKING = 0; bm.uniforms.tDepth.value = rtSub.depthTexture; bm.needsUpdate = true;
        bokeh.render = (rn, wb, rb) => { bm.uniforms.tColor.value = rb.texture; bm.uniforms.nearClip.value = camera.near; bm.uniforms.farClip.value = camera.far; rn.setRenderTarget(bokeh.renderToScreen ? null : wb); rn.clear(); bokeh.fsQuad.render(rn); };
      } }
    if (C.bloom !== false) composer.addPass(new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), C.bloom?.strength ?? 0.22, C.bloom?.radius ?? 0.5, C.bloom?.threshold ?? 0.92));
    composer.addPass(new OutputPass());
    fin = new ShaderPass(FINAL); fin.uniforms.vig.value = C.vignette ?? 0.85; fin.uniforms.grain.value = C.grain ?? 0.03; composer.addPass(fin);
    if (!FAST) { renderer.domElement.style.visibility = 'hidden';
    acc = document.createElement('canvas'); acc.width = W * PR; acc.height = H * PR; document.body.appendChild(acc); acx = acc.getContext('2d'); }
  }

  // ---------- yazı katmanı ----------
  const ov = document.createElement('div'); ov.id = 'ov'; document.body.appendChild(ov);
  ctx.ov = ov;
  ctx.el = (html, style = '', cls = '') => { const d = document.createElement('div'); d.innerHTML = html; d.className = cls; d.style.cssText = 'position:absolute;' + style; ov.appendChild(d); return d; };
  if (MODE !== '3d' && C.buildOverlay) await C.buildOverlay(ctx);

  const drawAt = (t) => { const c = placeCam(t); C.update(t, ctx); if (bokeh && c.focus) bokeh.uniforms.focus.value = c.focus; composer.render(); };
  window.renderFrame = t => {
    if (MODE === '3d') {
      fin.uniforms.time.value = (t * 37.13) % 100;
      const n = Math.max(1, MB);
      const tw = ts => C.wrap ? mod(ts, C.dur) : Math.max(0, ts);
      if (FAST) {
        for (let i = 0; i < n; i++) {
          // önce orta an (gölge haritası burada bir kez güncellenir), sonra diğer alt kareler
          const q = i === 0 ? (n - 1) / 2 : i <= (n - 1) / 2 + (n % 2 ? 0 : 0.5) ? i - 1 : i, ts = n === 1 ? t : t + (n % 2 ? q / (n - 1) - 0.5 : (i + 0.5) / n - 0.5) * SHUTTER / FPS;
          placeCam(tw(ts)); C.update(tw(ts), ctx);
          renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = i === 0;
          // alt kare başına piksel altı kaydırma: birikimde kenar yumuşatma (MSAA yerine)
          if (n > 2) { const h2 = (k, b) => { let f = 1, o = 0; while (k > 0) { f /= b; o += f * (k % b); k = Math.floor(k / b); } return o; }; camera.setViewOffset(W * PR, H * PR, h2(i + 1, 2) - 0.5, h2(i + 1, 3) - 0.5, W * PR, H * PR); }
          renderer.setRenderTarget(rtSub); renderer.clear(); renderer.render(scene, camera);
          renderer.setRenderTarget(rtAcc); if (i === 0) renderer.clear();
          quad.material.uniforms.opacity.value = 1 / (i + 1); renderer.autoClear = false; quad.render(renderer); renderer.autoClear = true;
        }
        camera.clearViewOffset(); renderer.setRenderTarget(null); renderer.shadowMap.needsUpdate = false;
        const c = placeCam(tw(t)); C.update(tw(t), ctx); if (bokeh && c.focus) bokeh.uniforms.focus.value = c.focus;
        composer.render(); return true;
      }
      for (let i = 0; i < n; i++) {
        // alt kareler: kare süresinin SHUTTER kadarına yayılmış örnekler
        const ts = n === 1 ? t : t + (i / (n - 1) - 0.5) * SHUTTER / FPS;
        drawAt(C.wrap ? mod(ts, C.dur) : Math.max(0, ts));
        acx.globalAlpha = 1 / (i + 1); acx.drawImage(renderer.domElement, 0, 0);
      }
      acx.globalAlpha = 1;
    } else { placeCam(t); C.overlay && C.overlay(t, ctx); }
    return true;
  };
  window.DBG = { renderer, scene, camera, composer, rtSub, rtAcc, quad }; window.DUR = C.dur; window.FPS = FPS; window.SFX = { ...(C.sfx ? C.sfx(ctx) : { dur: C.dur, ev: [] }), tekrar: C.tekrar || 1 };
  window.READY = true;
}
