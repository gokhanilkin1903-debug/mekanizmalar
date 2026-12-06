// Windshield wipers: a motor spins a worm, the worm wheel turns a crank, two rods turn the rotation into swings of two rockers, and both wiper arms sweep together
import { THREE, TAU, ss, clamp, fade, cylX, cylZ, gearGeo, helixGeo, setRod } from '../engine.js';

const DURATION = 46, C = [-0.45, -0.95], A = 0.2, RR = 0.32, P = [[-1.3, 0], [0.4, 0]], AL = 1.2, RW = 0.45, OM = TAU / 1.6;
const BM = P.map(p => [p[0], p[1] - RR]), LR = BM.map(b => Math.hypot(b[0] - C[0], b[1] - C[1]));
const kf = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const [a, va] = K[i - 1], [b, vb] = K[i]; return va + (vb - va) * ss((t - a) / (b - a)); } return K[K.length - 1][1]; };
const SP = [[0, 1], [14.8, 1], [15.3, 0.2], [23.6, 0.2], [24.1, 1], [46, 1]];
const DT = 1 / 240, PH = [0];
for (let i = 1; i <= DURATION / DT + 10; i++) PH.push(PH[i - 1] + OM * kf(i * DT, SP) * DT);
const look = t => { const x = clamp(t, 0, DURATION) / DT, i = Math.floor(x), f = x - i; return PH[i] + (PH[i + 1] - PH[i]) * f; };
function rocker(i, ax, ay) {
  const [px, py] = P[i], dx = ax - px, dy = ay - py, d = Math.hypot(dx, dy), a = (RR * RR - LR[i] * LR[i] + d * d) / (2 * d), h = Math.sqrt(Math.max(0, RR * RR - a * a));
  const mx = px + a * dx / d, my = py + a * dy / d, s1 = [mx + h * dy / d, my - h * dx / d], s2 = [mx - h * dy / d, my + h * dx / d];
  return s1[1] < s2[1] ? s1 : s2;
}
function kinAt(t) {
  const ph = look(t), ax = C[0] + A * Math.cos(ph), ay = C[1] + A * Math.sin(ph);
  const B = [0, 1].map(i => rocker(i, ax, ay)), psi = B.map((b, i) => Math.atan2(b[1] - P[i][1], b[0] - P[i][0]));
  return { t, ph, Apin: [ax, ay], B, psi, arm: psi.map(p => p + Math.PI * 142 / 180) };
}
// rain drops on the glass: each is wiped when a blade passes over it, then slowly comes back
const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(7);
const DROPS = []; for (let i = 0; i < 90; i++) { const w = i % 2, r = 0.4 + rnd() * 0.85, a = 0.06 + rnd() * 1.65; DROPS.push({ w, r, a, x: P[w][0] + r * Math.cos(a), y: P[w][1] + r * Math.sin(a) }); }
const PASS = DROPS.map(() => []);
{ let prev = null; for (let t = 0; t < DURATION; t += 1 / 120) { const k = kinAt(t); if (prev) DROPS.forEach((d, i) => { const a0 = prev[d.w], a1 = k.arm[d.w]; if ((a0 - d.a) * (a1 - d.a) <= 0) PASS[i].push(t); }); prev = k.arm; } }
const dropVis = (i, t) => { let last = -9; for (const p of PASS[i]) { if (p <= t) last = p; else break; } return clamp((t - last - 0.5) / 1.0); };
let S = {};
const pill = (c, s) => `<span style="display:inline-block;padding:4px 26px;margin-bottom:10px;border-radius:40px;background:${c};color:#fff;text-shadow:none">${s}</span>`;

export default {
  id: '63',
  dur: DURATION,
  tl: { hook: [0.2, 4.3], lab: 4.7, labEnd: 10.9, arr: [11.1, 14.9], slow: [15.3, 23.6], fact: [33.3, 38.2], cnt0: 33.3, uses: [38.4, 46.3], cta: [42.6, 46.3] },
  caps: [{ k: 'c1', t: [4.6, 10.9] }, { k: 'c2', t: [11.1, 14.9] }, { k: 's1', t: [15.05, 19.45] }, { k: 's2', t: [19.55, 23.95] }, { k: 's3', t: [24.05, 28.45] }, { k: 's4', t: [28.55, 33.0] }],
  view: { az: 0, el: 6, dist: 12, target: [-0.3, 0.2, 0] },
  cam: [
    [0, 0, 6, 9, -0.4, 0.3, 0], [4.3, -14, 12, 9.5, -0.4, -0.2, 0], [10.9, -24, 14, 9.5, -0.4, -0.2, 0],
    [14.6, -32, 20, 3.4, -0.25, -1.4, 0], [19.4, -48, 24, 3.4, -0.25, -1.4, 0],
    [19.9, -18, 10, 3.6, -0.45, -0.95, 0], [23.9, -8, 8, 3.6, -0.45, -0.95, 0],
    [24.4, -14, 10, 6.8, -0.45, -0.55, 0], [28.4, -4, 10, 6.8, -0.45, -0.55, 0],
    [28.9, 0, 6, 8.5, -0.4, 0.55, 0], [32.9, 10, 8, 8.5, -0.4, 0.55, 0],
    [35.2, -10, 10, 9.5, -0.4, 0.2, 0], [38.2, -5, 10, 9.5, -0.4, 0.2, 0], [39.6, -10, 16, 10, -0.4, -0.6, 0], [46.3, 18, 20, 10, -0.4, -0.6, 0],
  ],
  floorY: -1.9,
  text: {
    tr: { hook: 'Silecekler nasıl<br>birlikte çalışır?', hookSub: 'Tek motor, iki kol', labels: ['Elektrik motoru', 'Sonsuz vida', 'Karşı dişli', 'Krank', 'Biyel kolları', 'Silecek kolları'],
      c1: 'Bir motor, bir krank<br>ve iki silecek', c2: 'Dönme hareketi<br><b>salınıma</b> dönüşür',
      s1: pill('#2f7fe0', '1 · Motor döner') + '<br>Sonsuz vida hızla döner', s2: pill('#e8a33a', '2 · Dişli yavaşlatır') + '<br>30 kat yavaş, 30 kat güçlü',
      s3: pill('#3fbf80', '3 · Kollar iter, çeker') + '<br>Dönme → ileri geri', s4: pill('#7b5fd6', '4 · Silecekler süpürür') + '<br>İkisi aynı anda',
      fbig: '1903', fsub: 'Mary Anderson ilk silecek<br>patentini aldı', uses: ['Otomobiller', 'Trenler', 'Gemiler', 'Uçaklar'] },
    en: { hook: 'How do wipers<br>move together?', hookSub: 'One motor, two arms', labels: ['Electric motor', 'Worm', 'Worm wheel', 'Crank', 'Linkage rods', 'Wiper arms'],
      c1: 'One motor, one crank<br>and two wipers', c2: 'Rotation becomes<br><b>a swing</b>',
      s1: pill('#2f7fe0', '1 · The motor spins') + '<br>The worm turns fast', s2: pill('#e8a33a', '2 · The gear slows it') + '<br>30× slower, 30× stronger',
      s3: pill('#3fbf80', '3 · Rods push and pull') + '<br>Rotation → back and forth', s4: pill('#7b5fd6', '4 · The wipers sweep') + '<br>Both at once',
      fbig: '1903', fsub: 'Mary Anderson patented<br>the first wiper', uses: ['Cars', 'Trains', 'Ships', 'Aircraft'] },
  },
  kin: t => kinAt(t),
  labels: [
    { c: '#ff6b6b', mat: 'red', at: [880, 1150], p: [C[0] + 0.65, C[1] - RW - 0.09, 0.22] },
    { c: '#b79cff', mat: 'purple', at: [200, 1150], p: [C[0] - 0.15, C[1] - RW - 0.09, 0.1] },
    { c: '#ffcf5c', mat: 'gold', at: [200, 760], p: [C[0] - 0.35, C[1] + 0.15, 0.05] },
    { c: '#6fe0a4', mat: 'green', at: [880, 760], p: k => [(C[0] + k.Apin[0]) / 2, (C[1] + k.Apin[1]) / 2, 0.12] },
    { c: '#7fb0ff', mat: 'blue', at: [880, 330], p: k => [(k.Apin[0] + k.B[1][0]) / 2, (k.Apin[1] + k.B[1][1]) / 2, 0.16] },
    { c: '#c9d3e6', mat: 'steel', at: [200, 330], p: k => [P[0][0] + 0.7 * Math.cos(k.arm[0]), P[0][1] + 0.7 * Math.sin(k.arm[0]), 0.22] },
  ],
  counters: [
    { label: { tr: 'Dişli oranı', en: 'Gear ratio' }, c: '#ffcf5c', fn: () => '30:1' },
    { label: { tr: 'Süpürme açısı', en: 'Sweep angle' }, c: '#7fb0ff', fn: () => '≈100°' },
  ],
  overlay(t, k, ctx) {
    const o = fade(t, 11.1, 33.0, 0.4); if (o < 0.01) return '';
    const u = ctx.L === 'tr' ? 'dev/dk' : 'rpm';
    let s = `<g opacity="${o}">`;
    [['MOTOR', 1125, '#ff6b6b', 140], [ctx.L === 'tr' ? 'KRANK' : 'CRANK', 37, '#6fe0a4', 470]].forEach(([n, v, c, x]) => {
      s += `<rect x="${x}" y="250" width="300" height="150" rx="26" fill="rgba(14,20,34,0.85)" stroke="${c}" stroke-width="4"/><text x="${x + 150}" y="298" text-anchor="middle" font-size="30" fill="${c}" font-weight="700">${n}</text><text x="${x + 150}" y="370" text-anchor="middle" font-size="60" fill="#fff" font-weight="800">${v}<tspan font-size="28" fill="#c9d3e6"> ${u}</tspan></text>`;
    });
    return s + '</g>';
  },
  sfxEvents() {
    const ev = [{ t: 0.1, type: 'hum', a: 0.14, len: 45.8, f: 110 }]; let pv = null;
    for (let t = 0.02; t < DURATION; t += 1 / 120) { const s = Math.sign(Math.cos(look(t))); if (pv !== null && s !== pv) ev.push({ t, type: 'whoosh', a: 0.22, len: 0.6 }); pv = s; }
    return ev;
  },
  build(ctx) {
    const { scene, mats } = ctx, M = (g, mt) => { const x = new THREE.Mesh(g, mt); x.castShadow = true; x.receiveShadow = true; return x; };
    const glass = new THREE.Mesh(new THREE.BoxGeometry(4.0, 1.7, 0.04), mats.glass); glass.position.set(-0.3, 0.9, -0.05); scene.add(glass);
    const frame = M(new THREE.BoxGeometry(4.1, 0.08, 0.12), mats.dark); frame.position.set(-0.3, 1.78, -0.05); scene.add(frame);
    const sill = M(new THREE.BoxGeometry(4.1, 0.08, 0.3), mats.dark); sill.position.set(-0.3, 0.02, -0.15); scene.add(sill);
    const dm = new THREE.MeshStandardMaterial({ color: 0xbfe3ff, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.7 });
    S.drops = DROPS.map(d => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), dm); m.scale.z = 0.4; m.position.set(d.x, d.y, 0.0); scene.add(m); return m; });
    // worm + motor
    S.worm = new THREE.Group(); S.worm.position.set(C[0], C[1] - RW - 0.09, 0); scene.add(S.worm);
    S.worm.add(M(cylX(0.055, 0.62, 16), mats.purple));
    S.worm.add(M(helixGeo(0.075, 7, 0.026, 0.55).rotateZ(Math.PI / 2), mats.purple));
    const shaft = M(cylX(0.03, 0.5, 10), mats.steel); shaft.position.x = 0.5; S.worm.add(shaft);
    const motor = M(cylX(0.22, 0.6, 32), mats.red); motor.position.set(C[0] + 0.95, C[1] - RW - 0.09, 0); scene.add(motor);
    const cap = M(cylX(0.16, 0.1, 24), mats.dark); cap.position.set(C[0] + 1.3, C[1] - RW - 0.09, 0); scene.add(cap);
    // worm wheel + crank
    S.wheel = new THREE.Group(); S.wheel.position.set(C[0], C[1], 0); scene.add(S.wheel);
    S.wheel.add(M(gearGeo(30, 0.03, 0.08, 0.05), mats.gold));
    const cr = M(new THREE.BoxGeometry(A + 0.12, 0.09, 0.05), mats.green); cr.position.set(A / 2, 0, 0.08); S.wheel.add(cr);
    const pin = M(cylZ(0.035, 0.2, 12), mats.steel); pin.position.set(A, 0, 0.14); S.wheel.add(pin);
    // rods, rockers, arms
    S.rods = [0, 1].map(() => { const m = M(new THREE.BoxGeometry(0.06, 1, 0.04), mats.blue); scene.add(m); return m; });
    S.piv = P.map(([x, y]) => {
      const g = new THREE.Group(); g.position.set(x, y, 0); scene.add(g);
      g.add(M(cylZ(0.06, 0.4, 16), mats.steel));
      const rk = M(new THREE.BoxGeometry(RR + 0.08, 0.07, 0.04), mats.steel); rk.position.set(RR / 2, 0, -0.02); g.add(rk);
      const arm = new THREE.Group(); arm.rotation.z = Math.PI * 142 / 180; arm.position.z = 0.16; g.add(arm);
      const ab = M(new THREE.BoxGeometry(AL, 0.06, 0.05), mats.steel); ab.position.x = AL / 2; arm.add(ab);
      const bl = M(new THREE.BoxGeometry(AL * 0.85, 0.035, 0.07), mats.dark); bl.position.set(AL * 0.55, 0, -0.07); arm.add(bl);
      return g;
    });
    const mount = M(new THREE.BoxGeometry(2.4, 0.08, 0.1), mats.dark); mount.position.set(-0.45, -0.02, -0.3); scene.add(mount);
  },
  update(k) {
    S.wheel.rotation.z = k.ph;
    S.worm.rotation.x = k.ph * 30;
    [0, 1].forEach(i => { setRod(S.rods[i], [k.Apin[0], k.Apin[1], 0.18], [k.B[i][0], k.B[i][1], 0.18]); S.piv[i].rotation.z = k.psi[i]; });
    S.drops.forEach((m, i) => { const v = dropVis(i, k.t); m.visible = v > 0.02; m.scale.set(v, v, 0.4 * v); });
  },
};
