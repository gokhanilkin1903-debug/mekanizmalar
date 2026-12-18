// Piano action: the key lifts the wippen, the jack throws the hammer, escapes (let-off) so the hammer flies free, strikes and falls back; the damper lifts with the key and silences the string on release
import { THREE, TAU, ss, clamp, fade, cylX, cylY, cylZ } from '../engine.js';

const DURATION = 46, KD = 0.105, PK = [-0.5, -0.18], PW = [-0.1, 0.2], PH = [0.7, 0.7], JX = 0.45, SY = 1.86, HMAX = 0.44, X0 = -2.6, X1 = 1.6;
const lin = (x, T) => { if (x <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (x <= T[i][0]) { const [a, va] = T[i - 1], [b, vb] = T[i]; return va + (vb - va) * (x - a) / (b - a); } return T[T.length - 1][1]; };
const CK = [[0, 0], [0.3, 0], [1.1, 1], [1.4, 1], [2.2, 2], [2.5, 2], [3.3, 3], [11.3, 3], [12.1, 4], [15.0, 4], [19.3, 4.17], [19.6, 4.17], [23.8, 4.28], [24.1, 4.28], [28.3, 4.6], [28.6, 4.6], [31.0, 5.0], [31.4, 5], [32.2, 6], [35.0, 6], [35.8, 7], [40.0, 7], [40.8, 8], [44.0, 8], [44.8, 9], [46, 9]];
const kdU = u => u < 0.7 ? KD * ss(u / 0.27) : KD * (1 - ss((u - 0.7) / 0.2));
const escU = u => ss((u - 0.18) / 0.04) * (1 - ss((u - 0.85) / 0.08));
function haU(u) {
  const push = 3.18 * kdU(u), h0 = 3.18 * kdU(0.2);
  if (u < 0.2) return push;
  if (u < 0.3) return h0 + (HMAX - h0) * ss((u - 0.2) / 0.1);
  if (u < 0.4) return HMAX + (0.2 - HMAX) * ss((u - 0.3) / 0.1);
  if (u < 0.7) return 0.2;
  return Math.min(0.2, push);
}
// string amplitude, integrated in "action time" so it also slows down in slow motion
const DT = 1 / 240, AMP = [0];
{ let a = 0, pc = 0; for (let i = 1; i <= DURATION / DT + 10; i++) { const c = lin(i * DT, CK), dc = c - pc, u0 = pc - Math.floor(pc), u1 = c - Math.floor(c); if (Math.floor(c) === Math.floor(pc) && u0 < 0.3 && u1 >= 0.3) a = 1; const lift = 1.7 * kdU(u1); a *= Math.exp(-(lift > 0.05 ? 0.5 : 18) * Math.abs(dc)); AMP.push(a); pc = c; } }
function kinAt(t) {
  const c = lin(t, CK), u = c - Math.floor(c), kd = kdU(u), i = Math.min(AMP.length - 1, Math.round(clamp(t, 0, DURATION) / DT));
  return { t, c, u, kd, wa: kd * 1.3 / 0.9, jesc: escU(u), ha: haU(u), lift: 1.7 * kd, amp: AMP[i], vib: Math.sin(c * TAU * 14) };
}
let S = {};
const pill = (c, s) => `<span style="display:inline-block;padding:4px 26px;margin-bottom:10px;border-radius:40px;background:${c};color:#fff;text-shadow:none">${s}</span>`;
const rot = (p, o, a) => { const dx = p[0] - o[0], dy = p[1] - o[1]; return [o[0] + dx * Math.cos(a) - dy * Math.sin(a), o[1] + dx * Math.sin(a) + dy * Math.cos(a)]; };

export default {
  id: '64',
  dur: DURATION,
  tl: { hook: [0.2, 4.3], lab: 4.7, labEnd: 10.9, arr: [11.1, 14.9], slow: [-1, -1], fact: [33.3, 38.2], cnt0: 33.3, uses: [38.4, 46.3], cta: [42.6, 46.3] },
  caps: [{ k: 'c1', t: [4.6, 10.9] }, { k: 'c2', t: [11.1, 14.9] }, { k: 's1', t: [15.05, 19.45] }, { k: 's2', t: [19.55, 23.95] }, { k: 's3', t: [24.05, 28.45] }, { k: 's4', t: [28.55, 33.0] }],
  view: { az: 15, el: 8, dist: 11, target: [-0.5, 0.8, 0] },
  cam: [
    [0, 10, 10, 8.2, -0.4, 0.9, 0], [4.3, 18, 12, 8.8, -0.4, 0.8, 0], [10.9, 26, 14, 8.8, -0.4, 0.8, 0],
    [14.6, 15, 8, 6.2, 0.3, 0.6, 0], [19.4, 22, 10, 6.2, 0.3, 0.6, 0],
    [19.9, 10, 6, 3.4, 0.5, 0.55, 0], [23.9, 18, 8, 3.4, 0.5, 0.55, 0],
    [24.4, 12, 8, 4.2, -1.2, 1.45, 0], [28.4, 20, 10, 4.2, -1.2, 1.45, 0],
    [28.9, 25, 12, 7, -0.1, 0.9, 0], [32.9, 32, 14, 7, -0.1, 0.9, 0],
    [35.2, 15, 10, 9, -0.4, 0.8, 0], [38.2, 20, 10, 9, -0.4, 0.8, 0], [39.6, 15, 16, 9.5, -0.4, -0.1, 0], [46.3, 40, 20, 9.5, -0.4, -0.1, 0],
  ],
  floorY: -0.5,
  text: {
    tr: { hook: 'Piyano tuşunun<br>içinde ne var?', hookSub: 'Çekiç ve kaçış', labels: ['Tuş', 'Kaldırıcı', 'Kaçış dili', 'Çekiç', 'Tel', 'Susturucu'],
      c1: 'Tuş, çekiç ve<br>bir susturucu', c2: 'Çekiç teli vurur,<br><b>hemen geri düşer</b>',
      s1: pill('#2f7fe0', '1 · Tuşa bas') + '<br>Arka uç kalkar, susturucu yükselir', s2: pill('#e8a33a', '2 · Kaçış') + '<br>Dil kayar, çekiç serbest uçar',
      s3: pill('#3fbf80', '3 · Vuruş') + '<br>Çekiç düşer, tel öter', s4: pill('#7b5fd6', '4 · Tuşu bırak') + '<br>Susturucu sesi keser',
      fbig: '≈1700', fsub: 'Bartolomeo Cristofori ilk<br>piyanoyu Floransa’da yaptı', uses: ['Kuyruklu piyano', 'Dik piyano', 'Çelesta', 'Pianola'] },
    en: { hook: 'What’s inside<br>a piano key?', hookSub: 'Hammer and escapement', labels: ['Key', 'Wippen', 'Jack', 'Hammer', 'String', 'Damper'],
      c1: 'A key, a hammer<br>and a damper', c2: 'The hammer strikes and<br><b>falls straight back</b>',
      s1: pill('#2f7fe0', '1 · Press the key') + '<br>The back rises, the damper lifts', s2: pill('#e8a33a', '2 · Escapement') + '<br>The jack slips, the hammer flies',
      s3: pill('#3fbf80', '3 · The strike') + '<br>The hammer drops, the string rings', s4: pill('#7b5fd6', '4 · Release the key') + '<br>The damper stops the sound',
      fbig: '≈1700', fsub: 'Bartolomeo Cristofori built<br>the first piano in Florence', uses: ['Grand pianos', 'Upright pianos', 'Celestas', 'Player pianos'] },
  },
  kin: t => kinAt(t),
  labels: [
    { c: '#e9e3d4', mat: 'block', at: [200, 1150], p: k => [...rot([-2.0, 0], PK, -k.kd), 0.2] },
    { c: '#6fe0a4', mat: 'green', at: [880, 1150], p: k => [...rot([0.6, 0.2], PW, k.wa), 0.2] },
    { c: '#b79cff', mat: 'purple', at: [880, 760], p: k => [...rot([JX, 0.45], PW, k.wa), 0.2] },
    { c: '#ff6b6b', mat: 'red', at: [200, 760], p: k => [...rot([-1.3, 0.92], PH, -k.ha), 0.2] },
    { c: '#c9d3e6', mat: 'steel', at: [200, 330], p: [-2.0, SY, 0] },
    { c: '#7fb0ff', mat: 'blue', at: [880, 330], p: k => [1.2, SY + 0.17 + k.lift, 0.15] },
  ],
  counters: [
    { label: { tr: 'Tuş sayısı', en: 'Keys' }, c: '#e9e3d4', fn: () => '88' },
    { label: { tr: 'Tel sayısı', en: 'Strings' }, c: '#c9d3e6', fn: () => '≈230' },
  ],
  overlay(t, k, ctx) {
    let s = '';
    const o = fade(t, 15.0, 28.6, 0.3);
    if (o > 0.01) s += `<g opacity="${o}"><rect x="365" y="200" width="350" height="70" rx="35" fill="#e0525a"/><text x="540" y="247" text-anchor="middle" font-size="34" fill="#fff" font-weight="800">${ctx.L === 'tr' ? 'AĞIR ÇEKİM' : 'SLOW MOTION'}</text></g>`;
    if (k.amp > 0.08 && t > 0.2 && (t < 33 || t > 38.3)) { const [x, y] = ctx.project([-1.3, SY + 0.1, 0]); s += `<text x="${x + 40}" y="${y - 70}" font-size="64" fill="#ffcf5c" opacity="${clamp(k.amp * 1.5)}">♪</text>`; }
    return s;
  },
  sfxEvents() {
    const ev = []; let pc = 0;
    for (let t = 0.02; t < DURATION; t += 1 / 240) { const c = lin(t, CK), u0 = pc - Math.floor(pc), u1 = c - Math.floor(c); if (Math.floor(c) === Math.floor(pc) && u0 < 0.3 && u1 >= 0.3) ev.push({ t, type: 'note', a: 0.6, f: [523.25, 659.25, 783.99, 523.25, 440, 523.25, 659.25, 783.99, 1046.5][Math.floor(c) % 9] }); if (Math.floor(c) === Math.floor(pc) && u0 < 0.05 && u1 >= 0.05) ev.push({ t, type: 'tick', a: 0.25 }); pc = c; }
    return ev;
  },
  build(ctx) {
    const { scene, mats } = ctx, M = (g, mt) => { const x = new THREE.Mesh(g, mt); x.castShadow = true; x.receiveShadow = true; return x; };
    const bed = M(new THREE.BoxGeometry(4.6, 0.12, 0.9), mats.dark); bed.position.set(-0.6, -0.4, 0); scene.add(bed);
    const bal = M(new THREE.BoxGeometry(0.12, 0.16, 0.6), mats.dark); bal.position.set(PK[0], PK[1] - 0.1, 0); scene.add(bal);
    // key
    S.key = new THREE.Group(); S.key.position.set(PK[0], PK[1], 0); scene.add(S.key);
    const kb = M(new THREE.BoxGeometry(3.8, 0.18, 0.3), mats.block); kb.position.set(-0.55 + 0.5 - PK[0] - 0.5 - 0.4, 0.09, 0); S.key.add(kb);
    kb.position.set((-2.4 + 1.4) / 2 - PK[0], 0.09, 0);
    const cap = M(cylY(0.05, 0.16, 12), mats.steel); cap.position.set(0.8 - PK[0], 0.26, 0); S.key.add(cap);
    // wippen + jack
    S.wip = new THREE.Group(); S.wip.position.set(PW[0], PW[1], 0); scene.add(S.wip);
    const wb = M(new THREE.BoxGeometry(1.1, 0.08, 0.2), mats.green); wb.position.set(0.5, 0.04, 0); S.wip.add(wb);
    S.jack = new THREE.Group(); S.jack.position.set(JX - PW[0], 0.08, 0); S.wip.add(S.jack);
    const jb = M(new THREE.BoxGeometry(0.06, 0.28, 0.16), mats.purple); jb.position.y = 0.14; S.jack.add(jb);
    const jt = M(new THREE.BoxGeometry(0.16, 0.05, 0.16), mats.purple); jt.position.set(-0.06, 0.06, 0); S.jack.add(jt);
    const wpost = M(new THREE.BoxGeometry(0.08, 0.5, 0.12), mats.dark); wpost.position.set(PW[0], PW[1] - 0.25, -0.2); scene.add(wpost);
    // hammer
    S.ham = new THREE.Group(); S.ham.position.set(PH[0], PH[1], 0); scene.add(S.ham);
    const sh = M(cylX(0.035, 2.1, 12), mats.bronze); sh.position.x = -1.0; S.ham.add(sh);
    const kn = M(cylZ(0.07, 0.16, 20), mats.bronze); kn.position.set(JX - PH[0], -0.07, 0); S.ham.add(kn);
    const hh = M(new THREE.BoxGeometry(0.2, 0.34, 0.16), mats.red); hh.position.set(-2.0, 0.2, 0); S.ham.add(hh);
    const hpost = M(new THREE.BoxGeometry(0.1, 0.95, 0.12), mats.dark); hpost.position.set(PH[0], PH[1] - 0.48, -0.2); scene.add(hpost);
    const bc = M(new THREE.BoxGeometry(0.16, 0.08, 0.2), mats.dark); bc.position.set(-0.9, 0.82, -0.2); scene.add(bc);
    const lo = M(new THREE.BoxGeometry(0.1, 0.06, 0.2), mats.dark); lo.position.set(JX - 0.12, 0.66, 0.15); scene.add(lo);
    // string + damper
    S.str = new THREE.Mesh(new THREE.BufferGeometry(), mats.steel); scene.add(S.str);
    for (const x of [X0, X1]) { const b = M(new THREE.BoxGeometry(0.12, 0.3, 0.3), mats.dark); b.position.set(x, SY + 0.05, 0); scene.add(b); }
    S.dmp = new THREE.Group(); scene.add(S.dmp);
    const df = M(new THREE.BoxGeometry(0.3, 0.16, 0.24), mats.blue); df.position.set(1.2, SY + 0.11, 0); S.dmp.add(df);
    const dw = M(cylY(0.02, SY + 0.05, 8), mats.blue); dw.position.set(1.2, (SY + 0.05) / 2 + 0.03, 0.2); S.dmp.add(dw);
    const dl = M(new THREE.BoxGeometry(0.04, 0.04, 0.24), mats.blue); dl.position.set(1.2, SY + 0.07, 0.1); S.dmp.add(dl);
  },
  update(k) {
    S.key.rotation.z = -k.kd;
    S.wip.rotation.z = k.wa;
    S.jack.rotation.z = -0.32 * k.jesc;
    S.ham.rotation.z = -k.ha;
    S.dmp.position.y = k.lift;
    const pts = []; for (let i = 0; i <= 60; i++) { const f = i / 60; pts.push(new THREE.Vector3(X0 + (X1 - X0) * f, SY + 0.07 * k.amp * k.vib * Math.sin(Math.PI * f), 0)); }
    S.str.geometry.dispose(); S.str.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.025, 6, false);
  },
};
