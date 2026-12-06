// Manual gearbox: all gears are always in mesh; a sliding dog collar locks one free-spinning gear to the output shaft
import { THREE, TAU, ss, clamp, fade, cylX, gearGeo } from '../engine.js';

const DURATION = 46, MD = 0.08, YM = 0.5, YC = YM - 1.12, TH = 0.28;
const NI = 12, NCI = 16, NC1 = 10, NM1 = 18, NC2 = 14, NM2 = 14;
const XI = -1.6, X2 = -0.55, X1 = 0.85, XN = 0.15, XE1 = 0.47, XE2 = -0.17;
const kf = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const [a, va] = K[i - 1], [b, vb] = K[i]; return va + (vb - va) * ss((t - a) / (b - a)); } return K[K.length - 1][1]; };
const COL = [[0, XN], [19.9, XN], [20.9, XE1], [24.3, XE1], [25.0, XN], [25.4, XN], [26.2, XE2], [29.0, XE2], [29.7, XN], [30.0, XN], [30.7, XE1], [38.4, XE1], [39.0, XN], [39.4, XN], [40.0, XE2], [46, XE2]];
const WI = TAU * 0.55;                                   // input speed (visual)
const R1 = (NCI / NI) * (NM1 / NC1), R2 = (NCI / NI) * (NM2 / NC2);
const DT = 1 / 240, AI = [0], AO = [0];
const eng = x => [clamp((x - (XE1 - 0.08)) / 0.08, 0, 1), clamp(((XE2 + 0.08) - x) / 0.08, 0, 1)];
for (let i = 1; i <= DURATION / DT + 10; i++) { const t = i * DT, [e1, e2] = eng(kf(t, COL)); AI.push(AI[i - 1] + WI * DT); AO.push(AO[i - 1] + WI * (e1 / R1 + e2 / R2) * DT); }
const look = (A, t) => { const x = clamp(t, 0, DURATION) / DT, i = Math.floor(x), f = x - i; return A[i] + (A[i + 1] - A[i]) * f; };
function kinAt(t) {
  const xc = kf(t, COL), [e1, e2] = eng(xc), ai = look(AI, t), ac = -ai * NI / NCI;
  const rpmOut = Math.round(3000 * (e1 / R1 + e2 / R2) / 10) * 10;
  return { t, xc, e1, e2, ai, ac, a1: -ac * NC1 / NM1, a2: -ac * NC2 / NM2, ao: look(AO, t), rpmOut, gear: e1 > 0.5 ? 1 : e2 > 0.5 ? 2 : 0 };
}
let S = {};
const pill = (c, s) => `<span style="display:inline-block;padding:4px 26px;margin-bottom:10px;border-radius:40px;background:${c};color:#fff;text-shadow:none">${s}</span>`;
const chip = (x, y, c, a, b, w = 300) => `<rect x="${x - w / 2}" y="${y - 34}" width="${w}" height="66" rx="33" fill="rgba(14,20,34,.88)" stroke="${c}" stroke-width="3"/><text x="${x}" y="${y + 11}" font-size="30" font-weight="700" fill="#cfd6e4" text-anchor="middle">${a} <tspan fill="${c}" font-weight="800">${b}</tspan></text>`;

export default {
  id: '52',
  dur: DURATION,
  tl: { hook: [0.2, 4.3], lab: 4.7, labEnd: 10.9, arr: [11.1, 14.9], slow: [-1, -1], fact: [33.3, 38.2], cnt0: 33.3, uses: [38.4, 46.3], cta: [42.6, 46.3] },
  caps: [{ k: 'c1', t: [4.6, 10.9] }, { k: 'c2', t: [11.1, 14.9] }, { k: 's1', t: [15.05, 19.45] }, { k: 's2', t: [19.55, 23.95] }, { k: 's3', t: [24.05, 28.45] }, { k: 's4', t: [28.55, 33.0] }],
  view: { az: 20, el: 15, dist: 10, target: [0, 0.3, 0] },
  cam: [
    [0, 35, 18, 11.5, 0, 1.2, 0], [4.3, 22, 15, 11, 0, 0.5, 0], [10.9, 14, 15, 11, 0, 0.5, 0],
    [14.6, 40, 25, 8, -0.2, 0.3, 0], [19.4, 15, 20, 6, 0.5, 0.5, 0], [23.9, 5, 15, 6, 0.4, 0.5, 0],
    [24.4, -10, 18, 6, -0.1, 0.5, 0], [28.4, -20, 22, 6.5, -0.1, 0.5, 0], [32.9, 30, 18, 8.5, 0.3, 0.3, 0],
    [35.2, 20, 16, 12, 0, 1.6, 0], [38.2, 25, 18, 12, 0, 1.6, 0], [39.6, 30, 20, 12, 0, -0.6, 0], [46.3, 55, 24, 12, 0, -0.6, 0],
  ],
  floorY: -1.45,
  text: {
    tr: { hook: 'Vites değişince<br>içeride ne olur?', hookSub: 'Manuel şanzıman', labels: ['Giriş dişlisi', 'Ara mil', '1. vites dişlisi', '2. vites dişlisi', 'Kayar kovan', 'Vites çatalı'],
      c1: 'Giriş, ara mil, çıkış<br>ve kayar bir kovan', c2: 'Dişliler hep kavrar,<br>sadece biri <b>kilitlenir</b>',
      s1: pill('#2f7fe0', '1 · Boşta') + '<br>Dişliler mil üstünde serbest döner', s2: pill('#e8a33a', '2 · Birinci vites') + '<br>Kovan büyük dişliyi kilitler',
      s3: pill('#3fbf80', '3 · İkinci vites') + '<br>Kovan diğer dişliye kayar', s4: pill('#7b5fd6', '4 · Oranı dişliler belirler') + '<br>Büyük dişli: yavaş ama güçlü',
      fbig: '2,4×', fsub: 'Birinci viteste tork 2,4 kat artar,<br>hız aynı oranda düşer', uses: ['Otomobiller', 'Motosikletler', 'Kamyon ve traktörler', 'Torna tezgâhları'] },
    en: { hook: 'What happens inside<br>when you shift gears?', hookSub: 'The manual gearbox', labels: ['Input gear', 'Countershaft', '1st gear', '2nd gear', 'Dog collar', 'Shift fork'],
      c1: 'Input, countershaft, output<br>and a sliding collar', c2: 'All gears stay meshed,<br>only one gets <b>locked</b>',
      s1: pill('#2f7fe0', '1 · Neutral') + '<br>Gears spin freely on the shaft', s2: pill('#e8a33a', '2 · First gear') + '<br>The collar locks the big gear',
      s3: pill('#3fbf80', '3 · Second gear') + '<br>The collar slides to the other gear', s4: pill('#7b5fd6', '4 · Gears set the ratio') + '<br>Big gear: slow but strong',
      fbig: '2.4×', fsub: 'In first gear torque rises 2.4 times<br>and speed drops by the same amount', uses: ['Cars', 'Motorcycles', 'Trucks and tractors', 'Lathes'] },
  },
  kin: t => kinAt(t),
  labels: [
    { c: '#ff6b6b', mat: 'red', at: [200, 330], p: [XI, YM + 0.45, 0.1] },
    { c: '#e8a35a', mat: 'bronze', at: [200, 1150], p: [-0.9, YC, 0.05] },
    { c: '#7fb0ff', mat: 'blue', at: [880, 1150], p: [X1, YM - 0.55, 0.3] },
    { c: '#6fe0a4', mat: 'green', at: [200, 760], p: [X2, YM + 0.4, 0.2] },
    { c: '#ffcf5c', mat: 'gold', at: [880, 760], p: k => [k.xc, YM - 0.3, 0.2] },
    { c: '#b79cff', mat: 'purple', at: [880, 330], p: k => [k.xc, YM + 0.9, 0] },
  ],
  counters: [
    { label: { tr: '1. vites oranı', en: '1st gear ratio' }, c: '#7fb0ff', fn: (t, L) => (L === 'tr' ? '2,4' : '2.4') + ' : 1' },
    { label: { tr: '2. vites oranı', en: '2nd gear ratio' }, c: '#6fe0a4', fn: (t, L) => (L === 'tr' ? '1,33' : '1.33') + ' : 1' },
  ],
  overlay(t, k, ctx) {
    const o = fade(t, 15.05, 33.0, 0.4); if (o < 0.01) return '';
    const en = ctx.L === 'en', g = k.gear === 0 ? (en ? 'N' : 'Boş') : k.gear + (en ? (k.gear === 1 ? 'st' : 'nd') : '.');
    return `<g opacity="${o}">${chip(330, 330, '#ff6b6b', en ? 'In' : 'Giriş', '3000 ' + (en ? 'rpm' : 'd/dk'), 290)}${chip(750, 330, '#ffcf5c', en ? 'Out' : 'Çıkış', k.rpmOut + ' ' + (en ? 'rpm' : 'd/dk'), 290)}${chip(540, 420, '#b79cff', en ? 'Gear' : 'Vites', g, 200)}</g>`;
  },
  sfxEvents() {
    const ev = [{ t: 0.2, type: 'hum', a: 0.1, len: 45.6, f: 85 }]; let pg = 0;
    for (let t = 0.02; t < DURATION; t += 1 / 60) { const g = kinAt(t).gear; if (g !== pg && g !== 0) ev.push({ t, type: 'clunk', a: 0.55 }); pg = g; }
    return ev;
  },
  build(ctx) {
    const { scene, mats } = ctx, M = (g, mt) => { const x = new THREE.Mesh(g, mt); x.castShadow = true; x.receiveShadow = true; return x; };
    const G = (N, mt, x, y, ph = 0) => { const g = gearGeo(N, MD, TH, 0.06); g.center(); g.rotateY(Math.PI / 2); const m = M(g, mt); m.position.set(x, y, 0); m.userData.ph = ph; scene.add(m); return m; };
    S.gi = G(NI, mats.red, XI, YM); S.ci = G(NCI, mats.bronze, XI, YC, Math.PI / NCI);
    S.c2 = G(NC2, mats.bronze, X2, YC, Math.PI / NC2); S.m2 = G(NM2, mats.green, X2, YM);
    S.c1 = G(NC1, mats.bronze, X1, YC, Math.PI / NC1); S.m1 = G(NM1, mats.blue, X1, YM);
    // dog teeth on gear faces facing the collar
    const dog = () => new THREE.BoxGeometry(0.07, 0.09, 0.09);
    for (const [gm, sx] of [[S.m1, -1], [S.m2, 1]]) for (let i = 0; i < 6; i++) { const a = i * TAU / 6, d = M(dog(), gm.material); d.position.set(sx * (TH / 2 + 0.035), 0.24 * Math.cos(a), 0.24 * Math.sin(a)); gm.add(d); }
    // shafts
    S.inS = M(cylX(0.06, 1.3, 16), mats.red); S.inS.position.set(XI - 0.5, YM, 0); scene.add(S.inS);
    S.outS = M(cylX(0.06, 2.9, 16), mats.steel); S.outS.position.set(0.55, YM, 0); scene.add(S.outS);
    S.cS = M(cylX(0.06, 2.9, 16), mats.bronze); S.cS.position.set(-0.4, YC, 0); scene.add(S.cS);
    S.flange = M(cylX(0.28, 0.08, 6), mats.steel); S.flange.position.set(2.0, YM, 0); scene.add(S.flange);
    S.hub = M(cylX(0.2, 0.36, 12), mats.steel); S.hub.position.set(XN, YM, 0); scene.add(S.hub);
    // collar with groove and dog teeth
    S.col = new THREE.Group(); scene.add(S.col);
    for (const sx of [-1, 1]) { const r = M(cylX(0.36, 0.12, 40), mats.gold); r.position.x = sx * 0.12; S.col.add(r); for (let i = 0; i < 6; i++) { const a = (i + 0.5) * TAU / 6, d = M(dog(), mats.gold); d.position.set(sx * (0.18 + 0.035), 0.24 * Math.cos(a), 0.24 * Math.sin(a)); S.col.add(d); } }
    const gr = M(cylX(0.29, 0.12, 40), mats.gold); S.col.add(gr);
    // shift fork, rail and lever
    S.fork = new THREE.Group(); scene.add(S.fork);
    const yoke = M(new THREE.TorusGeometry(0.31, 0.04, 8, 32, Math.PI).rotateY(Math.PI / 2), mats.purple); yoke.position.set(0, YM, 0); S.fork.add(yoke);
    const arm = M(new THREE.BoxGeometry(0.08, 0.75, 0.08), mats.purple); arm.position.set(0, YM + 0.68, 0); S.fork.add(arm);
    const rail = M(cylX(0.045, 3.0, 12), mats.steel); rail.position.set(0.15, YM + 1.05, 0); scene.add(rail);
    const sl = M(new THREE.BoxGeometry(0.22, 0.16, 0.16), mats.purple); sl.position.set(0, YM + 1.05, 0); S.fork.add(sl);
    S.lever = new THREE.Group(); S.lever.position.set(XN, YM + 1.4, 0); scene.add(S.lever);
    const st = M(new THREE.BoxGeometry(0.07, 0.8, 0.07), mats.dark); st.position.y = 0.2; S.lever.add(st);
    const knob = M(new THREE.SphereGeometry(0.16, 20, 14), mats.dark); knob.position.y = 0.62; S.lever.add(knob);
    const ball = M(new THREE.SphereGeometry(0.1, 16, 12), mats.steel); scene.add(ball); ball.position.set(XN, YM + 1.4, 0);
    const box = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.6, 1.8), mats.glass); box.position.set(0.1, YM - 0.35, 0); scene.add(box);
    const base = M(new THREE.BoxGeometry(4.6, 0.1, 2.0), mats.dark); base.position.set(0.1, YM - 1.7, 0); scene.add(base);
  },
  update(k) {
    S.gi.rotation.x = k.ai; S.inS.rotation.x = k.ai;
    for (const g of [S.ci, S.c2, S.c1]) g.rotation.x = k.ac + g.userData.ph; S.cS.rotation.x = k.ac;
    S.m1.rotation.x = k.a1; S.m2.rotation.x = k.a2;
    S.outS.rotation.x = k.ao; S.flange.rotation.x = k.ao; S.hub.rotation.x = k.ao;
    S.col.position.set(k.xc, YM, 0); S.col.rotation.x = k.e1 > 0.5 ? k.a1 + TAU / 12 : k.e2 > 0.5 ? k.a2 + TAU / 12 : k.ao;
    S.fork.position.x = k.xc;
    S.lever.rotation.z = (k.xc - XN) * 0.9;
  },
};
