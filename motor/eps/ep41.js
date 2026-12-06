// Block and tackle (4 falls): two fixed + two moving sheaves; pull 4 m of rope, the load rises 1 m
import { THREE, TAU, ss, clamp, fade, cylY, cylZ, setRod } from '../engine.js';

const DURATION = 46, R = 0.5, YU = 4.0, Y0 = 0.0, HAND0 = 2.2;
const XS = [-1.5, -0.5, 0.5, 1.5, 2.5];                       // vertical rope segments (anchor .. free end)
const kf = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const [a, va] = K[i - 1], [b, vb] = K[i]; return va + (vb - va) * ss((t - a) / (b - a)); } return K[K.length - 1][1]; };
const PK = [[0, 0], [0.4, 0], [4.0, 1.6], [15.3, 1.6], [19.2, 2.6], [24.3, 2.6], [28.2, 4.6], [39.0, 4.6], [45.5, 1.4], [46, 1.4]];
const kin = t => { const p = kf(t, PK), h = p / 4; return { t, p, h, yl: Y0 + h, hand: HAND0 - p }; };
let S = {};
const pill = (c, s) => `<span style="display:inline-block;padding:4px 26px;margin-bottom:10px;border-radius:40px;background:${c};color:#fff;text-shadow:none">${s}</span>`;
const SEGC = [0xff9d3a, 0xffcf5c, 0x6fe0a4, 0x7fb0ff];

export default {
  id: '41',
  dur: DURATION,
  tl: { hook: [0.2, 4.3], lab: 4.7, labEnd: 10.9, arr: [11.1, 14.9], slow: [-1, -1], fact: [33.3, 38.2], cnt0: 33.3, uses: [38.4, 46.3], cta: [42.6, 46.3] },
  caps: [{ k: 'c1', t: [4.6, 10.9] }, { k: 'c2', t: [11.1, 14.9] }, { k: 's1', t: [15.05, 19.45] }, { k: 's2', t: [19.55, 23.95] }, { k: 's3', t: [24.05, 28.45] }, { k: 's4', t: [28.55, 33.0] }],
  view: { az: 0, el: 8, dist: 27, target: [0.4, 0.8, 0] },
  cam: [
    [0, 26, 14, 29, 0.4, 2.0, 0], [4.3, 14, 10, 27, 0.4, 1.2, 0], [10.9, 6, 6, 25, 0.4, 0.8, 0],
    [14.6, 10, 8, 22, 0.6, 1.0, 0], [19.4, 4, 4, 21, 0.4, 1.6, 0], [23.9, 8, 6, 24, 0.6, 0.4, 0],
    [28.4, 14, 8, 25, 0.4, 0.8, 0], [32.9, 18, 10, 26, 0.4, 0.8, 0],
    [35.2, 20, 10, 27, 0.4, 1.2, 0], [38.2, 26, 12, 27, 0.4, 1.2, 0], [39.6, 30, 14, 30, 0.4, -1.8, 0], [46.3, 50, 18, 30, 0.4, -1.8, 0],
  ],
  floorY: -2.85,
  text: {
    tr: { hook: '200 kg tek elle<br>nasıl kalkar?', hookSub: 'Palanga (makara sistemi)', labels: ['Sabit makaralar', 'Hareketli makaralar', 'Halat', 'Yük', 'Çekme ucu', 'Kanca'],
      c1: 'İki sabit, iki<br>hareketli makara', c2: 'Ağırlığı<br><b>4 halat</b> paylaşır',
      s1: pill('#2f7fe0', '1 · Halatı çek') + '<br>Hareketli makaralar yükü kaldırır', s2: pill('#e8a33a', '2 · Dört parça taşır') + '<br>Her parça yükün dörtte biri',
      s3: pill('#7b5fd6', '3 · 4 m çek, 1 m kalksın') + '<br>Kuvvet azalır, yol uzar', s4: pill('#3fbf80', '4 · İş değişmez') + '<br>Kuvvet × yol = aynı enerji',
      fbig: '×4', fsub: 'Her hareketli makara<br>gereken kuvveti yarıya indirir', uses: ['İnşaat vinçleri', 'Yelkenli tekneler', 'Atölye palangaları', 'Tiyatro sahne sistemleri'] },
    en: { hook: 'How do you lift 200 kg<br>with one hand?', hookSub: 'The block and tackle', labels: ['Fixed pulleys', 'Moving pulleys', 'Rope', 'Load', 'Pull end', 'Hook'],
      c1: 'Two fixed and<br>two moving pulleys', c2: 'Four rope parts<br><b>share</b> the weight',
      s1: pill('#2f7fe0', '1 · Pull the rope') + '<br>The moving pulleys lift the load', s2: pill('#e8a33a', '2 · Four parts carry it') + '<br>Each takes a quarter',
      s3: pill('#7b5fd6', '3 · Pull 4 m, lift 1 m') + '<br>Less force, more distance', s4: pill('#3fbf80', '4 · Work stays the same') + '<br>Force × distance is conserved',
      fbig: '×4', fsub: 'Each moving pulley halves<br>the force you need', uses: ['Construction cranes', 'Sailboats', 'Workshop hoists', 'Theatre rigging'] },
  },
  kin,
  labels: [
    { c: '#9cc7ff', mat: 'blue', at: [880, 330], p: [2.0, YU + 0.5, 0.2] },
    { c: '#6fe0a4', mat: 'green', at: [200, 560], p: k => [-1.0, k.yl - 0.3, 0.2] },
    { c: '#ffcf5c', mat: null, at: [200, 330], p: k => [-1.5, (YU + k.yl) / 2 + 0.6, 0.05] },
    { c: '#ff9d5a', mat: null, at: [200, 1290], p: k => [-0.9, k.yl - 2.1, 0.8] },
    { c: '#ff6b6b', mat: 'red', at: [880, 1290], p: k => [2.5, k.hand, 0.15] },
    { c: '#c9d1dc', mat: 'steel', at: [880, 900], p: k => [0.2, k.yl - 0.95, 0.1] },
  ],
  counters: [
    { label: { tr: 'Yük', en: 'Load' }, c: '#ff9d5a', fn: () => '200 kg' },
    { label: { tr: 'Çekme kuvveti', en: 'Pull force' }, c: '#6fe0a4', fn: () => '50 kg' },
  ],
  overlay(t, k, ctx) {
    let s = '';
    const tag = (x, y, c, txt, sz = 30) => `<rect x="${x - 70}" y="${y - 30}" width="140" height="58" rx="29" fill="rgba(10,18,34,.88)" stroke="${c}" stroke-width="3"/><text x="${x}" y="${y + 9}" fill="#fff" font-size="${sz}" font-weight="800" text-anchor="middle">${txt}</text>`;
    const o2 = fade(t, 19.6, 24.0, 0.4);
    if (o2 > 0.01) {
      for (let i = 0; i < 4; i++) { const [x, y] = ctx.project([XS[i], (YU + k.yl) / 2 + (i % 2 ? -0.35 : 0.35), 0.1]); s += `<g opacity="${o2}">${tag(x, y, '#' + SEGC[i].toString(16), '50 kg', 26)}</g>`; }
      const [cx, cy] = ctx.project([0, k.yl - 1.85, 0.85]); s += `<g opacity="${o2}">${tag(cx, cy, '#ff9d5a', '200 kg')}</g>`;
    }
    const o3 = fade(t, 24.1, 33.0, 0.4);
    if (o3 > 0.01) {
      const bar = (x3, y0, y1, c, txt, side) => { const [x, a] = ctx.project([x3, y0, 0.2]), [, b] = ctx.project([x3, y1, 0.2]); return `<line x1="${x}" y1="${a}" x2="${x}" y2="${b}" stroke="${c}" stroke-width="8"/><line x1="${x - 18}" y1="${a}" x2="${x + 18}" y2="${a}" stroke="${c}" stroke-width="8"/><line x1="${x - 18}" y1="${b}" x2="${x + 18}" y2="${b}" stroke="${c}" stroke-width="8"/>${tag(x + side * 100, (a + b) / 2, c, txt)}`; };
      const pd = k.p - 2.6, f = v => (ctx.L === 'tr' ? v.toFixed(1).replace('.', ',') : v.toFixed(1)) + ' m';
      s += `<g opacity="${o3}">${bar(3.2, HAND0 - 2.6, k.hand, '#7b5fd6', f(pd), 1)}${bar(-2.2, Y0 + 0.65 - 2.6, k.yl - 2.6 + 0.65, '#ff9d5a', f(pd / 4), -1)}</g>`;
    }
    return s;
  },
  sfxEvents() {
    const ev = []; let prev = 0;
    for (let t = 0.02; t < DURATION; t += 1 / 60) { const n = Math.floor(kin(t).p / 0.35); if (n !== prev) ev.push({ t, type: 'tick', a: 0.22 }); prev = n; }
    ev.push({ t: 4.0, type: 'thump', a: 0.3 });
    return ev;
  },
  build(ctx) {
    const { scene, mats } = ctx, M = (g, mt) => { const x = new THREE.Mesh(g, mt); x.castShadow = true; x.receiveShadow = true; return x; };
    const ironM = new THREE.MeshStandardMaterial({ color: 0x3b4452, metalness: 0.6, roughness: 0.45 });
    const sheave = mt => { const g = new THREE.Group(); g.add(M(cylZ(R, 0.22, 40), mt)); g.add(M(new THREE.TorusGeometry(R, 0.06, 8, 40), mats.dark)); for (let i = 0; i < 4; i++) { const h = M(cylZ(0.08, 0.26, 12), mats.dark); h.position.set(0.28 * Math.cos(i * TAU / 4), 0.28 * Math.sin(i * TAU / 4), 0); g.add(h); } g.add(M(cylZ(0.09, 0.5, 12), mats.steel)); return g; };
    S.U = [0, 2].map(x => { const s = sheave(mats.blue); s.position.set(x, YU, 0); scene.add(s); return s; });
    const beam = M(new THREE.BoxGeometry(5.6, 0.32, 0.9), ironM); beam.position.set(0.5, YU + 0.95, 0); scene.add(beam);
    for (const x of [0, 2]) for (const z of [-0.2, 0.2]) { const b = M(new THREE.BoxGeometry(0.16, 0.95, 0.06), ironM); b.position.set(x, YU + 0.48, z); scene.add(b); }
    const anc = M(new THREE.TorusGeometry(0.12, 0.04, 8, 16), mats.steel); anc.position.set(-1.5, YU + 0.68, 0); scene.add(anc);
    // moving block
    S.blk = new THREE.Group(); scene.add(S.blk);
    S.L = [-1, 1].map(x => { const s = sheave(mats.green); s.position.set(x, 0, 0); S.blk.add(s); return s; });
    for (const z of [-0.2, 0.2]) { const p = M(new THREE.BoxGeometry(3.0, 0.16, 0.06), ironM); p.position.set(0, -0.62, z); S.blk.add(p); }
    const hook = M(new THREE.TorusGeometry(0.22, 0.07, 10, 24, Math.PI * 1.5), mats.steel); hook.position.set(0, -0.98, 0); hook.rotation.z = Math.PI * 0.75; S.blk.add(hook);
    const shank = M(cylY(0.07, 0.3, 10), mats.steel); shank.position.set(0, -0.72, 0); S.blk.add(shank);
    // load: chains + crate
    for (const x of [-0.8, 0.8]) { const c = M(cylY(0.03, 1, 6), mats.steel); S.blk.add(c); setRod(c, [0, -1.15, 0], [x, -1.85, 0]); }
    const crate = M(new THREE.BoxGeometry(2.0, 1.4, 1.5), new THREE.MeshStandardMaterial({ color: 0xb07a45, roughness: 0.8 })); crate.position.set(0, -2.55, 0); S.blk.add(crate);
    for (const y of [-2.0, -3.1]) { const st = M(new THREE.BoxGeometry(2.04, 0.12, 1.54), new THREE.MeshStandardMaterial({ color: 0x7a5230, roughness: 0.8 })); st.position.set(0, y, 0); S.blk.add(st); }
    // rope: 5 straight parts + 4 wraps
    S.segM = SEGC.map(c => new THREE.MeshStandardMaterial({ color: 0xe8dcc0, roughness: 0.8, emissive: c, emissiveIntensity: 0 }));
    S.seg = XS.map((x, i) => { const m = M(cylY(0.05, 1, 10), i < 4 ? S.segM[i] : new THREE.MeshStandardMaterial({ color: 0xe8dcc0, roughness: 0.8 })); scene.add(m); return m; });
    const ropeM = new THREE.MeshStandardMaterial({ color: 0xe8dcc0, roughness: 0.8 });
    const arc = up => new THREE.Mesh(new THREE.TorusGeometry(R, 0.05, 8, 24, Math.PI).rotateZ(up ? 0 : Math.PI), ropeM);
    S.U.forEach(u => { const a = arc(true); a.position.copy(u.position); scene.add(a); });
    S.L.forEach(l => { const a = arc(false); a.position.copy(l.position); S.blk.add(a); });
    S.grip = M(new THREE.SphereGeometry(0.2, 16, 12), mats.red); scene.add(S.grip);
  },
  update(k, t) {
    S.blk.position.y = k.yl;
    S.L[0].rotation.z = k.h / R; S.U[0].rotation.z = -2 * k.h / R; S.L[1].rotation.z = 3 * k.h / R; S.U[1].rotation.z = -4 * k.h / R;
    XS.forEach((x, i) => { if (i < 4) setRod(S.seg[i], [x, i === 0 ? YU + 0.68 : YU, 0], [x, k.yl, 0]); else setRod(S.seg[i], [x, YU, 0], [x, k.hand, 0]); });
    S.grip.position.set(2.5, k.hand, 0);
    const g = fade(t, 19.6, 24.0, 0.4); S.segM.forEach(m => { m.emissiveIntensity = 0.9 * g; });
  },
};
