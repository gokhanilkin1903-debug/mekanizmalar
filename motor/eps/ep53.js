// Typewriter: a key lever pulls a wire, the typebar flies up to the platen through the ribbon, and the escapement steps the carriage one letter
import { THREE, TAU, ss, clamp, fade, cylX, setRod } from '../engine.js';

const DURATION = 46, NB = 6, R = 0.9, PY = 1.5, PZ = -0.62, STEP = 0.2, SD = 0.36;
const LET = 'QWERTY';
const lin = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const [a, va] = K[i - 1], [b, vb] = K[i]; return va + (vb - va) * (t - a) / (b - a); } return K[K.length - 1][1]; };
// story time: slow-motion replay during step 2 (0.2×)
const TK = [[0, 0], [19.55, 19.55], [19.56, 20.95], [23.95, 21.83], [23.96, 23.96], [46, 46]];
const HITS = [[1.2, 0], [2.5, 1], [16.4, 2], [21.1, 3], [26.0, 4], [30.2, 5], [40.0, 0], [40.6, 1], [41.2, 2], [41.8, 3], [42.4, 4], [43.0, 5]];
const ANG = i => (-45 + 18 * i) * Math.PI / 180;
const KX = i => -1.25 + 0.5 * i;
const TH_R = -0.12, TH_S = Math.atan2(PY - 0.75, -R);
function strike(dt) { if (dt < 0 || dt > SD) return 0; return dt < 0.12 ? ss(dt / 0.12) : 1 - ss((dt - 0.12) / (SD - 0.12)); }
function kinAt(t) {
  const tau = lin(t, TK), s = new Array(NB).fill(0); let n = 0, typed = '';
  for (const [h, i] of HITS) { s[i] = Math.max(s[i], strike(tau - h)); if (tau >= h + 0.14) { n++; typed += LET[i]; } }
  if (tau >= 38.6) { n = HITS.filter(h => tau >= h[0] + 0.14 && h[0] > 38).length; typed = typed.slice(6); }
  return { t, tau, s, n, typed, car: -n * STEP, ribbon: Math.max(...s) };
}
let S = {};
const pill = (c, s) => `<span style="display:inline-block;padding:4px 26px;margin-bottom:10px;border-radius:40px;background:${c};color:#fff;text-shadow:none">${s}</span>`;
function letterTex(ch) {
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 160; const g = cv.getContext('2d');
  g.fillStyle = '#1b1f2a'; g.font = '700 132px "Courier New", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, 64, 88);
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx;
}
const pivotOf = i => { const a = ANG(i); return [R * Math.sin(a), 0.75, PZ + R * Math.cos(a)]; };
const dirOf = (i, th) => { const a = ANG(i), u = [Math.sin(a), 0, Math.cos(a)]; return [Math.cos(th) * u[0], Math.sin(th), Math.cos(th) * u[2]]; };
const LB = Math.hypot(R, PY - 0.75) - 0.06;

export default {
  id: '53',
  dur: DURATION,
  tl: { hook: [0.2, 4.3], lab: 4.7, labEnd: 10.9, arr: [11.1, 14.9], slow: [19.55, 23.95], fact: [33.3, 38.2], cnt0: 33.3, uses: [38.4, 46.3], cta: [42.6, 46.3] },
  caps: [{ k: 'c1', t: [4.6, 10.9] }, { k: 'c2', t: [11.1, 14.9] }, { k: 's1', t: [15.05, 19.45] }, { k: 's2', t: [19.55, 23.95] }, { k: 's3', t: [24.05, 28.45] }, { k: 's4', t: [28.55, 33.0] }],
  view: { az: 0, el: 25, dist: 9, target: [0, 0.8, 0] },
  cam: [
    [0, 20, 28, 8, 0, 1.4, 0], [4.3, 30, 30, 8.5, 0, 1.0, 0.2], [10.9, 20, 32, 8.5, 0, 1.0, 0.2],
    [14.6, 35, 25, 5.5, -0.3, 0.7, 1.0], [19.4, 75, 12, 5.5, 0.2, 1.0, 0], [23.9, 82, 10, 5.5, 0.2, 1.0, 0],
    [24.4, 15, 25, 3.6, 0, 1.45, -0.5], [28.4, -10, 25, 3.6, 0, 1.45, -0.5], [32.9, 10, 30, 6.5, -0.3, 1.4, -0.4],
    [35.2, 20, 28, 8.5, 0, 1.6, 0], [38.2, 25, 30, 8.5, 0, 1.6, 0], [39.6, 30, 30, 9, 0, 0.2, 0], [46.3, 50, 34, 9, 0, 0.2, 0],
  ],
  floorY: -0.05,
  text: {
    tr: { hook: 'Daktilo harfi<br>kâğıda nasıl basar?', hookSub: 'Daktilo mekanizması', labels: ['Tuşlar', 'Tuş kolu', 'Harf kolları', 'Mürekkep şeridi', 'Merdane', 'Şaryo'],
      c1: 'Her harfin kendi<br>kolu ve tuşu var', c2: 'Tuş, kolu <b>fırlatır</b>;<br>şaryo bir adım kayar',
      s1: pill('#2f7fe0', '1 · Tuşa bas') + '<br>Tuş kolu teli çeker', s2: pill('#e8a33a', '2 · Harf kolu fırlar') + '<br>Yay çizer ve merdaneye vurur',
      s3: pill('#3fbf80', '3 · Şerit iz bırakır') + '<br>Mürekkep kâğıda geçer', s4: pill('#7b5fd6', '4 · Şaryo kayar') + '<br>Eşapman bir harf yer açar',
      fbig: '1873', fsub: 'QWERTY dizilimi ilk seri üretim<br>daktiloyla yaygınlaştı', uses: ['Daktilolar', 'Teleks makineleri', 'Eski hesap makineleri', 'Bugünkü klavye dizilimi'] },
    en: { hook: 'How does a typewriter<br>print a letter?', hookSub: 'The typewriter', labels: ['Keys', 'Key lever', 'Typebars', 'Ink ribbon', 'Platen', 'Carriage'],
      c1: 'Every letter has<br>its own bar and key', c2: 'The key <b>flings</b> the bar;<br>the carriage steps over',
      s1: pill('#2f7fe0', '1 · Press a key') + '<br>The key lever pulls a wire', s2: pill('#e8a33a', '2 · The typebar flies') + '<br>It swings up to the platen',
      s3: pill('#3fbf80', '3 · The ribbon inks') + '<br>Ink transfers to the paper', s4: pill('#7b5fd6', '4 · The carriage steps') + '<br>The escapement moves one letter',
      fbig: '1873', fsub: 'QWERTY spread with the first<br>mass-produced typewriter', uses: ['Typewriters', 'Teleprinters', 'Old adding machines', 'Today’s keyboard layout'] },
  },
  kin: t => kinAt(t),
  labels: [
    { c: '#ff6b6b', mat: 'red', at: [880, 1150], p: [KX(5), 0.42, 1.95] },
    { c: '#c9d1dc', mat: 'steel', at: [200, 1150], p: [KX(0), 0.3, 1.2] },
    { c: '#ffcf5c', mat: 'gold', at: [200, 760], p: k => { const p = pivotOf(1), d = dirOf(1, TH_R + (TH_S - TH_R) * k.s[1]); return [p[0] + d[0] * 0.7, p[1] + d[1] * 0.7, p[2] + d[2] * 0.7]; } },
    { c: '#b79cff', mat: 'purple', at: [880, 760], p: [0.8, PY - 0.12, PZ + 0.03] },
    { c: '#7fb0ff', mat: 'blue', at: [880, 330], p: k => [k.car + 1.2, PY, PZ - 0.35] },
    { c: '#6fe0a4', mat: 'green', at: [200, 330], p: k => [k.car - 1.7, PY + 0.1, PZ - 0.35] },
  ],
  counters: [
    { label: { tr: 'Harf kolu', en: 'Typebars' }, c: '#ffcf5c', fn: () => '≈ 44' },
    { label: { tr: 'Bir vuruş', en: 'One strike' }, c: '#ff6b6b', fn: (t, L) => (L === 'tr' ? '< 0,1 sn' : '< 0.1 s') },
  ],
  overlay(t, k) {
    const o = fade(t, 0.2, 33.0, 0.3) * (1 - fade(t, 4.4, 14.95, 0.3));
    if (o < 0.01) return '';
    const txt = k.typed || ' ', w = 90 + 38 * Math.max(1, txt.length);
    return `<g opacity="${o}"><rect x="${540 - w / 2}" y="${t < 4.4 ? 1180 : 300}" width="${w}" height="70" rx="14" fill="#f4efe1" stroke="#c9b98f" stroke-width="3"/><text x="540" y="${t < 4.4 ? 1229 : 349}" font-family="Courier New, monospace" font-size="46" font-weight="700" fill="#1b1f2a" text-anchor="middle">${txt}${Math.floor(t * 2) % 2 ? '|' : ' '}</text></g>`;
  },
  sfxEvents() {
    const ev = [];
    for (const [h] of HITS) { if (h > 19.55 && h < 23.95) continue; ev.push({ t: h + 0.11, type: 'clunk', a: 0.5 }, { t: h + 0.2, type: 'tick', a: 0.3 }); }
    ev.push({ t: 19.56 + (21.1 + 0.11 - 20.95) / 0.2, type: 'clunk', a: 0.6 }, { t: 19.56 + (21.1 + 0.2 - 20.95) / 0.2, type: 'tick', a: 0.35 }, { t: 38.4, type: 'whoosh', a: 0.4, len: 0.6 });
    return ev;
  },
  build(ctx) {
    const { scene, mats } = ctx, M = (g, mt) => { const x = new THREE.Mesh(g, mt); x.castShadow = true; x.receiveShadow = true; return x; };
    const body = M(new THREE.BoxGeometry(3.6, 0.3, 3.0), mats.dark); body.position.set(0, 0.1, 0.55); scene.add(body);
    const seg = M(new THREE.TorusGeometry(R, 0.05, 8, 48, Math.PI / 1.7).rotateX(Math.PI / 2).rotateY(Math.PI / 2 - Math.PI / 3.4), mats.steel); seg.position.set(0, 0.75, PZ); scene.add(seg);
    S.bars = []; S.slugs = []; S.levers = []; S.wires = []; S.keys = [];
    for (let i = 0; i < NB; i++) {
      const b = M(new THREE.BoxGeometry(0.06, 1, 0.03), mats.gold); scene.add(b); S.bars.push(b);
      const sl = M(new THREE.BoxGeometry(0.12, 0.14, 0.08), mats.steel); scene.add(sl); S.slugs.push(sl);
      const lv = M(new THREE.BoxGeometry(0.05, 1, 0.04), mats.steel); scene.add(lv); S.levers.push(lv);
      const w = M(new THREE.BoxGeometry(0.02, 1, 0.02), mats.steel); scene.add(w); S.wires.push(w);
      const kg = new THREE.Group(); scene.add(kg); S.keys.push(kg);
      const cap = M(new THREE.CylinderGeometry(0.17, 0.17, 0.08, 24), mats.red); kg.add(cap);
      const cv = document.createElement('canvas'); cv.width = 64; cv.height = 64; const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.font = '700 46px Inter, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(LET[i], 32, 34);
      const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
      const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.22), new THREE.MeshBasicMaterial({ map: tx, transparent: true })); lab.rotation.x = -Math.PI / 2; lab.position.y = 0.045; kg.add(lab);
      const stem = M(new THREE.CylinderGeometry(0.03, 0.03, 0.2, 8), mats.steel); stem.position.y = -0.12; kg.add(stem);
    }
    // carriage: platen, paper, printed letters
    S.car = new THREE.Group(); scene.add(S.car);
    const platen = M(cylX(0.3, 3.0, 40), mats.blue); platen.position.set(0, PY, PZ - 0.33); S.car.add(platen);
    for (const sx of [-1, 1]) { const kn = M(cylX(0.2, 0.16, 24), mats.dark); kn.position.set(sx * 1.6, PY, PZ - 0.33); S.car.add(kn); const fr = M(new THREE.BoxGeometry(0.1, 0.5, 0.9), mats.green); fr.position.set(sx * 1.45, PY - 0.25, PZ - 0.3); S.car.add(fr); }
    const rail = M(new THREE.BoxGeometry(3.0, 0.08, 0.12), mats.green); rail.position.set(0, PY - 0.5, PZ - 0.3); S.car.add(rail);
    const rack = M(new THREE.BoxGeometry(3.0, 0.06, 0.06), mats.steel); rack.position.set(0, PY - 0.58, PZ - 0.62); S.car.add(rack);
    for (let j = 0; j < 30; j++) { const tt = M(new THREE.BoxGeometry(0.04, 0.06, 0.06), mats.steel); tt.position.set(-1.45 + j * 0.1, PY - 0.52, PZ - 0.62); S.car.add(tt); }
    S.pg = new THREE.Group(); S.pg.position.set(0, PY - 0.1, PZ + 0.04); S.pg.rotation.x = -0.3; S.car.add(S.pg);
    const paper = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.9), new THREE.MeshStandardMaterial({ color: 0xf6f2e6, roughness: 0.9, side: THREE.DoubleSide })); paper.position.set(0.9, 0.45, 0); S.pg.add(paper);
    const paper2 = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 2.2, 32, 1, true, 0, Math.PI / 2).rotateZ(Math.PI / 2), paper.material); paper2.position.set(0.9, PY, PZ - 0.33); S.car.add(paper2);
    S.letters = [];
    for (let j = 0; j < 12; j++) { const ch = LET[j % 6], m = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.19), new THREE.MeshBasicMaterial({ map: letterTex(ch), transparent: true, depthWrite: false })); const row = j < 6 ? 0 : 1; m.position.set((j % 6) * STEP, 0.12, 0.012); S.pg.add(m); m.visible = false; S.letters.push(m); }
    // ribbon
    S.ribbon = M(new THREE.BoxGeometry(2.4, 0.12, 0.01), mats.purple); scene.add(S.ribbon);
    for (const sx of [-1, 1]) { const sp = M(new THREE.CylinderGeometry(0.22, 0.22, 0.12, 24), mats.purple); sp.position.set(sx * 1.25, 0.95, PZ + 0.15); scene.add(sp); }
  },
  update(k) {
    for (let i = 0; i < NB; i++) {
      const p = pivotOf(i), th = TH_R + (TH_S - TH_R) * k.s[i], d = dirOf(i, th);
      const e = [p[0] + d[0] * LB, p[1] + d[1] * LB, p[2] + d[2] * LB];
      setRod(S.bars[i], p, e); S.slugs[i].position.set(e[0], e[1], e[2]); S.slugs[i].quaternion.copy(S.bars[i].quaternion);
      const heel = [p[0] - d[0] * 0.18, p[1] - d[1] * 0.18 - 0.05, p[2] - d[2] * 0.18];
      const kx = KX(i), kz = 1.95 - 0.0, ky = 0.55 - 0.16 * k.s[i];
      S.keys[i].position.set(kx, ky, kz);
      const piv = [kx * 0.75, 0.3, 0.2], mid = [kx * 0.9, 0.32 - 0.08 * k.s[i], 1.1];
      setRod(S.levers[i], piv, [kx, ky - 0.22, kz]);
      setRod(S.wires[i], [mid[0], mid[1], mid[2]], heel);
    }
    // second row: restart from the left after the carriage return
    const sec = k.tau >= 38.6;
    S.car.position.x = sec ? -Math.max(0, k.n) * STEP : -k.n * STEP;
    S.letters.forEach((m, j) => { m.visible = sec ? (j < 6 || j - 6 < k.n) : j < k.n; m.position.y = 0.12 + (sec && j < 6 ? 0.28 : 0); });
    
    S.ribbon.position.set(0, PY - 0.14 + 0.13 * clamp(k.ribbon * 2, 0, 1), PZ + 0.03);
  },
};
