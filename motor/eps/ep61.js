// Tape measure: pulling the tape turns the drum and winds a spiral spring; a lock pad pinches the tape; released, the spring reels it back; the hook slides by its own thickness
import { THREE, TAU, ss, clamp, fade, cylZ } from '../engine.js';

const DURATION = 46, CX = -0.1, CY = 0.05, R0 = 0.4, B = 0.07, LT = 10.2, EX = 1.1, EY = -0.85, W = 0.54;
const kf = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const [a, va] = K[i - 1], [b, vb] = K[i]; return va + (vb - va) * ss((t - a) / (b - a)); } return K[K.length - 1][1]; };
const EK = [[0, 0.15], [0.6, 0.15], [3.6, 1.2], [15.2, 1.2], [19.2, 2.4], [24.6, 2.4], [25.5, 0.15], [28.7, 0.15], [29.6, 1.4], [46, 1.4]];
const LOCK = [[19.8, 0], [20.2, 1], [24.3, 1], [24.55, 0]];
const HK = [[0, 0], [29.7, 0], [30.2, 1], [30.8, 1], [31.3, 0], [31.8, 0], [32.3, 1], [46, 1]];
const sLen = ph => R0 * ph + B * ph * ph / (2 * TAU);
function phiFor(L) { let lo = 0, hi = 60; for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (sLen(m) < L) lo = m; else hi = m; } return lo; }
function layout(e) {
  let free = 0.9, pm = 0;
  for (let i = 0; i < 4; i++) { pm = phiFor(LT - e - free); const r = R0 + B * pm / TAU; free = Math.hypot(EX - CX, EY - (CY - r)); }
  return { pm, c: -Math.PI / 2 - pm, R: R0 + B * pm / TAU };
}
const C0 = layout(0.15).c;
function kinAt(t) { const e = kf(t, EK), L = layout(e); return { t, e, ...L, drum: L.c - C0, lock: kf(t, LOCK), h: 0.06 * kf(t, HK) }; }
let S = {};
const pill = (c, s) => `<span style="display:inline-block;padding:4px 26px;margin-bottom:10px;border-radius:40px;background:${c};color:#fff;text-shadow:none">${s}</span>`;

function tapeTex() {
  const cv = document.createElement('canvas'); cv.width = 4096; cv.height = 256; const g = cv.getContext('2d');
  g.fillStyle = '#f2c53d'; g.fillRect(0, 0, 4096, 256);
  g.fillStyle = '#1b1f2a'; g.font = '800 96px Inter, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let i = 0; i < 40; i++) { const x = i * 102.4, big = i % 10 === 0, mid = i % 5 === 0; g.fillRect(x - (big ? 5 : 3), 0, big ? 10 : 6, big ? 120 : mid ? 90 : 55); }
  for (let u = 1; u <= 4; u++) { g.fillStyle = u % 2 ? '#1b1f2a' : '#c8202a'; g.save(); g.translate(u * 1024 - 80, 175); g.rotate(Math.PI); g.fillText(String(u * 10), 0, 0); g.restore(); }
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = THREE.RepeatWrapping; tx.anisotropy = 8; return tx;
}
function tapePts(k) {
  const P = [], e = k.e, hx = EX + e;
  for (let i = 0; i <= 10; i++) P.push([hx - e * i / 10, EY]);
  const ro = R0 + B * k.pm / TAU, ox = CX + ro * Math.cos(k.pm + k.c), oy = CY + ro * Math.sin(k.pm + k.c);
  for (let i = 1; i <= 8; i++) P.push([EX + (ox - EX) * i / 8, EY + (oy - EY) * i / 8]);
  for (let ph = k.pm - 0.08; ph > 0; ph -= 0.08) { const r = R0 + B * ph / TAU; P.push([CX + r * Math.cos(ph + k.c), CY + r * Math.sin(ph + k.c)]); }
  return P;
}
function ribbon(P, geo) {
  const n = P.length, pos = new Float32Array(n * 6), uv = new Float32Array(n * 4); let s = 0;
  for (let i = 0; i < n; i++) {
    if (i) s += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
    pos.set([P[i][0], P[i][1], -W / 2, P[i][0], P[i][1], W / 2], i * 6); uv.set([s / 4, 0, s / 4, 1], i * 4);
  }
  const idx = []; for (let i = 0; i < n - 1; i++) { const a = 2 * i; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
}

export default {
  id: '61',
  dur: DURATION,
  tl: { hook: [0.2, 4.3], lab: 4.7, labEnd: 10.9, arr: [11.1, 14.9], slow: [-1, -1], fact: [33.3, 38.2], cnt0: 33.3, uses: [38.4, 46.3], cta: [42.6, 46.3] },
  caps: [{ k: 'c1', t: [4.6, 10.9] }, { k: 'c2', t: [11.1, 14.9] }, { k: 's1', t: [15.05, 19.45] }, { k: 's2', t: [19.55, 23.95] }, { k: 's3', t: [24.05, 28.45] }, { k: 's4', t: [28.55, 33.0] }],
  view: { az: -15, el: 22, dist: 7.5, target: [0.7, 0, 0] },
  cam: [
    [0, -12, 18, 9.6, 0.45, 0.1, 0], [4.3, -18, 22, 9.6, 0.4, 0.0, 0], [10.9, -26, 24, 9.6, 0.4, 0.0, 0],
    [14.6, -12, 30, 10.5, 1.6, -0.2, 0], [19.4, -4, 30, 10.5, 1.7, -0.2, 0],
    [19.9, -42, 24, 3.8, 0.9, -0.5, 0], [23.9, -32, 20, 3.8, 0.9, -0.5, 0],
    [24.4, -10, 26, 10, 1.4, -0.1, 0], [28.4, -18, 26, 9.5, 1.0, -0.1, 0],
    [28.9, -48, 22, 3.4, 2.4, -0.85, 0], [32.9, -60, 16, 3.2, 2.5, -0.85, 0],
    [35.2, -20, 22, 8, 0.8, 0, 0], [38.2, -15, 22, 8, 0.8, 0, 0], [39.6, -20, 26, 8.5, 0.8, -1.1, 0], [46.3, 15, 30, 8.5, 0.8, -1.1, 0],
  ],
  floorY: -1.05,
  text: {
    tr: { hook: 'Şerit metre nasıl<br>geri sarılır?', hookSub: 'Spiral yay ve kilit', labels: ['Şerit', 'Tambur', 'Spiral yay', 'Kilit düğmesi', 'Fren pabucu', 'Kanca'],
      c1: 'Bir şerit, bir tambur<br>ve spiral bir yay', c2: 'Yay şeridi hep<br><b>içeri çeker</b>',
      s1: pill('#2f7fe0', '1 · Şeridi çek') + '<br>Tambur döner, yay kurulur', s2: pill('#e8a33a', '2 · Kilide bas') + '<br>Pabuç şeridi sıkıştırır',
      s3: pill('#3fbf80', '3 · Kilidi bırak') + '<br>Yay şeridi geri sarar', s4: pill('#7b5fd6', '4 · Kanca kayar') + '<br>Kendi kalınlığı kadar: ölçü doğru',
      fbig: '1868', fsub: 'Alvin Fellows yaylı şerit<br>metrenin patentini aldı', uses: ['İnşaat', 'Marangozluk', 'Terzilik', 'Ev işleri'] },
    en: { hook: 'How does a tape<br>measure rewind?', hookSub: 'Spiral spring and lock', labels: ['Tape', 'Drum', 'Spiral spring', 'Lock button', 'Brake pad', 'Hook'],
      c1: 'A tape, a drum<br>and a spiral spring', c2: 'The spring always<br><b>pulls the tape in</b>',
      s1: pill('#2f7fe0', '1 · Pull the tape') + '<br>The drum turns, the spring winds', s2: pill('#e8a33a', '2 · Press the lock') + '<br>The pad pinches the tape',
      s3: pill('#3fbf80', '3 · Release the lock') + '<br>The spring reels it back', s4: pill('#7b5fd6', '4 · The hook slides') + '<br>By its own thickness: true zero',
      fbig: '1868', fsub: 'Alvin Fellows patented the<br>spring tape measure', uses: ['Construction', 'Woodworking', 'Tailoring', 'DIY at home'] },
  },
  kin: t => kinAt(t),
  labels: [
    { c: '#ffcf5c', mat: 'gold', at: [880, 1150], p: k => [EX + k.e * 0.6, EY, 0.1] },
    { c: '#7fb0ff', mat: 'blue', at: [200, 1150], p: [CX - 0.3, CY - 0.1, 0.28] },
    { c: '#b79cff', mat: 'purple', at: [200, 330], p: [CX + 0.15, CY + 0.12, 0.31] },
    { c: '#ff6b6b', mat: 'red', at: [880, 330], p: k => [0.9, 1.06 - 0.08 * k.lock, 0] },
    { c: '#6fe0a4', mat: 'green', at: [880, 760], p: k => [0.9, EY + 0.06 + 0.08 * (1 - k.lock), 0.2] },
    { c: '#c9d3e6', mat: 'steel', at: [200, 760], p: k => [EX + k.e + k.h + 0.02, EY - 0.08, 0.2] },
  ],
  counters: [
    { label: { tr: 'Kanca boşluğu', en: 'Hook play' }, c: '#c9d3e6', fn: () => '≈1 mm' },
    { label: { tr: 'Geri sarma', en: 'Rewind' }, c: '#3fbf80', fn: (t, L) => (L === 'tr' ? '< 1 sn' : '< 1 s') },
  ],
  overlay(t, k, ctx) {
    let s = ''; const L = ctx.L;
    const o = fade(t, 11.1, 28.5, 0.4);
    if (o > 0.01) {
      s += `<g opacity="${o}"><rect x="140" y="200" width="300" height="150" rx="26" fill="rgba(14,20,34,0.85)" stroke="#ffcf5c" stroke-width="4"/>`;
      s += `<text x="290" y="248" text-anchor="middle" font-size="30" fill="#ffcf5c" font-weight="700">${L === 'tr' ? 'ÇEKİLEN' : 'PULLED OUT'}</text><text x="290" y="320" text-anchor="middle" font-size="64" fill="#fff" font-weight="800">${Math.round(k.e * 10)}<tspan font-size="30" fill="#c9d3e6"> cm</tspan></text>`;
      if (k.lock > 0.5) s += `<rect x="480" y="225" width="250" height="100" rx="50" fill="#e8a33a"/><text x="605" y="290" text-anchor="middle" font-size="40" fill="#fff" font-weight="800">${L === 'tr' ? 'KİLİTLİ' : 'LOCKED'}</text>`;
      s += '</g>';
    }
    const o2 = fade(t, 29.7, 33.0, 0.3);
    if (o2 > 0.01) { const [x, y] = ctx.project([EX + k.e + k.h, EY - 0.1, 0.3]); s += `<g opacity="${o2}"><rect x="${x - 105}" y="${y - 260}" width="210" height="80" rx="40" fill="#7b5fd6"/><text x="${x}" y="${y - 206}" text-anchor="middle" font-size="40" fill="#fff" font-weight="800">↔ 1 mm</text></g>`; }
    return s;
  },
  sfxEvents() {
    return [{ t: 0.7, type: 'whoosh', a: 0.2, len: 2.8 }, { t: 15.3, type: 'whoosh', a: 0.22, len: 3.8 }, { t: 20.1, type: 'clunk', a: 0.7 },
      { t: 24.5, type: 'tick', a: 0.5 }, { t: 24.6, type: 'whoosh', a: 0.5, len: 0.9 }, { t: 25.5, type: 'thump', a: 0.8 },
      { t: 28.8, type: 'whoosh', a: 0.2, len: 0.8 }, { t: 30.2, type: 'tick', a: 0.45 }, { t: 31.3, type: 'tick', a: 0.45 }, { t: 32.3, type: 'tick', a: 0.45 }];
  },
  build(ctx) {
    const { scene, mats } = ctx, M = (g, mt) => { const x = new THREE.Mesh(g, mt); x.castShadow = true; x.receiveShadow = true; return x; };
    const caseM = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.0, 0.8), mats.glass); scene.add(caseM);
    const back = M(new THREE.BoxGeometry(2.1, 2.0, 0.04), mats.dark); back.position.z = -0.42; scene.add(back);
    const ax = M(cylZ(0.05, 0.84, 12), mats.steel); ax.position.set(CX, CY, 0); scene.add(ax);
    S.drum = new THREE.Group(); S.drum.position.set(CX, CY, 0); scene.add(S.drum);
    S.drum.add(M(cylZ(0.38, W + 0.02, 48), mats.blue));
    for (const z of [-1, 1]) { const fl = M(cylZ(0.3, 0.02, 40), mats.blue); fl.position.z = z * (W / 2 + 0.02); S.drum.add(fl); }
    const mark = M(new THREE.BoxGeometry(0.06, 0.2, 0.02), mats.steel); mark.position.set(0, 0.25, -W / 2 - 0.04); S.drum.add(mark);
    S.sprMat = mats.purple; S.spr = new THREE.Mesh(new THREE.BufferGeometry(), mats.purple); S.spr.position.set(CX, CY, W / 2 + 0.05); scene.add(S.spr);
    S.tapeGeo = new THREE.BufferGeometry();
    S.tapeMat = new THREE.MeshStandardMaterial({ map: tapeTex(), roughness: 0.45, metalness: 0.3, side: THREE.DoubleSide });
    S.tape = new THREE.Mesh(S.tapeGeo, S.tapeMat); S.tape.castShadow = true; scene.add(S.tape);
    S.hook = new THREE.Group(); scene.add(S.hook);
    const tab = M(new THREE.BoxGeometry(0.035, 0.24, W + 0.04), mats.steel); tab.position.set(0.017, -0.08, 0); S.hook.add(tab);
    const plt = M(new THREE.BoxGeometry(0.16, 0.012, W - 0.1), mats.steel); plt.position.set(-0.07, 0.008, 0); S.hook.add(plt);
    S.btn = M(new THREE.BoxGeometry(0.3, 0.12, 0.3), mats.red); scene.add(S.btn);
    S.rod = M(new THREE.BoxGeometry(0.04, 1.7, 0.04), mats.steel); scene.add(S.rod);
    S.pad = M(new THREE.BoxGeometry(0.24, 0.08, W - 0.02), mats.green); scene.add(S.pad);
    const lip = M(new THREE.BoxGeometry(0.1, 0.05, W + 0.06), mats.dark); lip.position.set(EX - 0.08, EY - 0.04, 0); scene.add(lip);
  },
  update(k) {
    S.drum.rotation.z = k.drum;
    const P = tapePts(k); ribbon(P, S.tapeGeo);
    const turns = 2.5 + k.drum / TAU, sp = [];
    for (let i = 0; i <= 200; i++) { const f = i / 200, r = 0.07 + 0.27 * f, a = k.drum - (1 - f) * turns * TAU; sp.push(new THREE.Vector3(r * Math.cos(a), r * Math.sin(a), 0)); }
    S.spr.geometry.dispose(); S.spr.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sp), 300, 0.016, 5, false);
    S.hook.position.set(EX + k.e + k.h, EY, 0);
    S.btn.position.set(0.9, 1.06 - 0.08 * k.lock, 0);
    S.rod.position.set(0.9, 0.16 - 0.08 * k.lock, 0);
    S.pad.position.set(0.9, EY + 0.05 + 0.08 * (1 - k.lock), 0);
  },
};
