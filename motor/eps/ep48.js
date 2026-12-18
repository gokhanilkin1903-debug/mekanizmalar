// Oscillating fan: worm on the motor shaft drives a slow worm wheel; a crank + fixed link swings the whole head left-right
import { THREE, TAU, ss, clamp, fade, cylX, cylY, setRod, gearGeo, helixGeo } from '../engine.js';

const DURATION = 46, YP = 0.6, CX = -0.95, CZ = 0.45, R = 0.34, NW = 30, YC = -0.22;
const kf = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const [a, va] = K[i - 1], [b, vb] = K[i]; return va + (vb - va) * ss((t - a) / (b - a)); } return K[K.length - 1][1]; };
const W0 = TAU / 7;                                   // crank speed: one full swing cycle in 7 s
const CL = [[0, 1], [28.7, 1], [29.4, 0], [32.6, 0], [33.4, 1], [46, 1]];   // clutch engaged?
const KN = [[0, 0], [28.6, 0], [29.1, 1], [32.6, 1], [33.1, 0], [46, 0]];   // knob lifted
// ground pin G: chosen then rotated so the swing is centred on 0
const G0 = [-0.2, 0.6], L = Math.hypot(G0[0] - CX, G0[1] - CZ);
function psiRaw(th, gx, gz) {
  const g = Math.hypot(gx, gz), gam = Math.atan2(gz, gx), qx = CX + R * Math.cos(th), qz = CZ + R * Math.sin(th);
  const rho = Math.hypot(qx, qz), al = Math.atan2(qz, qx), c = clamp((rho * rho + g * g - L * L) / (2 * rho * g), -1, 1);
  return gam - al - Math.acos(c);
}
let lo = 1e9, hi = -1e9; for (let i = 0; i < 360; i++) { const p = psiRaw(i / 360 * TAU, G0[0], G0[1]); lo = Math.min(lo, p); hi = Math.max(hi, p); }
const OFF = (lo + hi) / 2, AMP = (hi - lo) / 2;
const G = [G0[0] * Math.cos(-OFF) - G0[1] * Math.sin(-OFF), G0[0] * Math.sin(-OFF) + G0[1] * Math.cos(-OFF)];
// integrate crank (clutched) and wheel (always) angles
const DT = 1 / 240, TH = [0], TW = [0];
for (let i = 1; i <= DURATION / DT + 10; i++) { const t = i * DT; TH.push(TH[i - 1] + W0 * kf(t, CL) * DT); TW.push(TW[i - 1] + W0 * DT); }
const look = (A, t) => { const x = clamp(t, 0, DURATION) / DT, i = Math.floor(x), f = x - i; return A[i] + (A[i + 1] - A[i]) * f; };
const TH0 = 2.2;
function kinAt(t) {
  const th = look(TH, t) + TH0, tw = look(TW, t), psi = psiRaw(th, G[0], G[1]);
  const c = Math.cos(psi), s = Math.sin(psi);
  const w = (x, y, z) => [x * c - z * s, YP + y, x * s + z * c];
  const P = w(CX + R * Math.cos(th), YC, CZ + R * Math.sin(th));
  return { t, th, tw, phi: tw * NW, psi, deg: (((psi + Math.PI) % TAU + TAU) % TAU - Math.PI) * 180 / Math.PI, w, P, knob: kf(t, KN) };
}
let S = {};
const pill = (c, s) => `<span style="display:inline-block;padding:4px 26px;margin-bottom:10px;border-radius:40px;background:${c};color:#fff;text-shadow:none">${s}</span>`;
const tag = (x, y, c, s) => `<rect x="${x - 70}" y="${y - 32}" width="140" height="60" rx="30" fill="rgba(14,20,34,.85)" stroke="${c}" stroke-width="3"/><text x="${x}" y="${y + 10}" font-size="32" font-weight="800" fill="#fff" text-anchor="middle">${s}</text>`;

export default {
  id: '48',
  dur: DURATION,
  tl: { hook: [0.2, 4.3], lab: 4.7, labEnd: 10.9, arr: [11.1, 14.9], slow: [-1, -1], fact: [33.3, 38.2], cnt0: 33.3, uses: [38.4, 46.3], cta: [42.6, 46.3] },
  caps: [{ k: 'c1', t: [4.6, 10.9] }, { k: 'c2', t: [11.1, 14.9] }, { k: 's1', t: [15.05, 19.45] }, { k: 's2', t: [19.55, 23.95] }, { k: 's3', t: [24.05, 28.45] }, { k: 's4', t: [28.55, 33.0] }],
  view: { az: 30, el: 14, dist: 16, target: [0, 0, 0] },
  cam: [
    [0, 50, 12, 13, 0.2, 1.4, 0], [4.3, 35, 16, 11.5, 0, 0.1, 0], [10.9, 25, 18, 11.5, 0, 0.1, 0],
    [14.6, -40, 22, 10, -0.2, 0.8, 0.1], [19.4, 40, 10, 9, 0.6, 1.0, 0], [23.9, -60, 30, 7, -0.9, 1.0, 0.4],
    [26.0, -150, 38, 9.5, -0.4, 0.6, 0], [28.4, -175, 45, 9.5, -0.4, 0.6, 0], [32.9, -125, 30, 7, -0.8, 0.8, 0.3],
    [35.2, 20, 14, 12, 0, 0.2, 0], [38.2, 30, 16, 12.5, 0, 0.2, 0], [39.6, 40, 18, 14, 0, -0.6, 0], [46.3, 80, 22, 14, 0, -0.6, 0],
  ],
  floorY: -2.66,
  text: {
    tr: { hook: 'Vantilatör kafasını<br>nasıl çevirir?', hookSub: 'Salınım mekanizması', labels: ['Motor', 'Kanatlar', 'Sonsuz vida', 'Dişli çark', 'Krank', 'Bağlantı kolu'],
      c1: 'Tek motor hem üfler<br>hem kafayı döndürür', c2: 'Gizli kahraman:<br>bir <b>dişli kutusu</b>',
      s1: pill('#2f7fe0', '1 · Motor hızlı döner') + '<br>Mil iki uca da güç verir', s2: pill('#e8a33a', '2 · Sonsuz vida yavaşlatır') + '<br>Çark çok yavaş döner',
      s3: pill('#3fbf80', '3 · Krank kafayı iter') + '<br>Sabit kol kafayı sağa sola çeker', s4: pill('#7b5fd6', '4 · Düğmeyi çek') + '<br>Kavrama ayrılır, kafa durur',
      fbig: '≈ 200:1', fsub: 'Dakikada 1200 devir,<br>dakikada sadece birkaç salınıma iner', uses: ['Masa vantilatörleri', 'Ayaklı vantilatörler', 'Duvar fanları', 'Salınan ısıtıcılar'] },
    en: { hook: 'How does a fan<br>turn its head?', hookSub: 'The oscillating fan', labels: ['Motor', 'Blades', 'Worm', 'Worm wheel', 'Crank', 'Link arm'],
      c1: 'One motor blows air<br>and swings the head', c2: 'The hidden hero:<br>a <b>gearbox</b>',
      s1: pill('#2f7fe0', '1 · The motor spins fast') + '<br>The shaft drives both ends', s2: pill('#e8a33a', '2 · The worm slows it') + '<br>The wheel turns very slowly',
      s3: pill('#3fbf80', '3 · The crank pushes') + '<br>A fixed link swings the head', s4: pill('#7b5fd6', '4 · Pull the knob') + '<br>The clutch lets go, head stops',
      fbig: '≈ 200:1', fsub: '1200 turns a minute become<br>just a few swings a minute', uses: ['Desk fans', 'Pedestal fans', 'Wall fans', 'Oscillating heaters'] },
  },
  kin: t => kinAt(t),
  labels: [
    { c: '#7fb0ff', mat: 'blue', at: [200, 330], p: k => k.w(-0.1, 0.9, 0) },
    { c: '#6fe0a4', mat: 'green', at: [880, 330], p: k => k.w(1.0, 1.35, 0) },
    { c: '#ffcf5c', mat: 'gold', at: [200, 700], p: k => k.w(-0.95, 0.45, 0) },
    { c: '#e8a35a', mat: 'bronze', at: [880, 700], p: k => k.w(CX, 0.5, CZ + 0.2) },
    { c: '#ff6b6b', mat: 'red', at: [200, 1150], p: k => { const q = k.w(CX, YC, CZ); return [(q[0] + k.P[0]) / 2, YC + YP, (q[2] + k.P[2]) / 2]; } },
    { c: '#b79cff', mat: 'purple', at: [880, 1150], p: k => [(k.P[0] + G[0]) / 2, YP + YC, (k.P[2] + G[1]) / 2] },
  ],
  counters: [
    { label: { tr: 'Motor', en: 'Motor' }, c: '#7fb0ff', fn: (t, L) => L === 'tr' ? '1200 d/dk' : '1200 rpm' },
    { label: { tr: 'Salınım', en: 'Sweep' }, c: '#6fe0a4', fn: () => '≈ ' + Math.round(AMP * 2 * 180 / Math.PI) + '°' },
  ],
  overlay(t, k, ctx) {
    let s = '';
    const o = fade(t, 24.1, 28.5, 0.4) + fade(t, 28.6, 33.0, 0.4);
    if (o > 0.01) {
      s += `<g opacity="${clamp(o, 0, 1)}">${tag(540, 330, '#6fe0a4', (k.deg >= 0 ? '+' : '') + Math.round(k.deg) + '°')}</g>`;
    }
    return s;
  },
  sfxEvents() {
    const ev = [{ t: 0.1, type: 'hum', a: 0.12, len: 45.8, f: 110 }];
    let pv = 0;
    for (let t = 0.05; t < DURATION; t += 1 / 60) { const d = kinAt(t + 1 / 60).psi - kinAt(t).psi; if (pv !== 0 && Math.sign(d) !== Math.sign(pv) && Math.abs(d) > 1e-5) ev.push({ t, type: 'tick', a: 0.25 }); if (Math.abs(d) > 1e-5) pv = d; }
    ev.push({ t: 29.0, type: 'clunk', a: 0.5 }, { t: 33.0, type: 'clunk', a: 0.5 });
    return ev;
  },
  build(ctx) {
    const { scene, mats } = ctx, M = (g, mt) => { const x = new THREE.Mesh(g, mt); x.castShadow = true; x.receiveShadow = true; return x; };
    // stand (fixed)
    const base = M(cylY(1.2, 0.18, 48), mats.dark); base.position.y = -2.56; scene.add(base);
    const pole = M(cylY(0.1, YP - 0.45 + 2.5, 20), mats.steel); pole.position.y = (YP - 0.45 - 2.5) / 2; scene.add(pole);
    const collar = M(cylY(0.22, 0.42, 32), mats.dark); collar.position.y = YP - 0.22; scene.add(collar);
    const br = M(new THREE.BoxGeometry(0.12, 1, 0.1), mats.dark); scene.add(br); setRod(br, [0, YP + YC, 0], [G[0], YP + YC, G[1]]);
    const gp = M(cylY(0.07, 0.22, 16), mats.gold); gp.position.set(G[0], YP + YC, G[1]); scene.add(gp);
    // head (rotates about vertical axis through the collar)
    S.head = new THREE.Group(); S.head.position.y = YP; scene.add(S.head);
    const neck = M(cylY(0.2, 0.1, 32), mats.dark); neck.position.y = 0.05; S.head.add(neck);
    const motor = M(cylX(0.42, 1.1, 40), mats.blue); motor.position.set(-0.05, 0.45, 0); S.head.add(motor);
    const fins = M(cylX(0.44, 0.06, 40), mats.dark); fins.position.set(0.3, 0.45, 0); S.head.add(fins);
    const fins2 = fins.clone(); fins2.position.x = -0.4; S.head.add(fins2);
    S.shaft = M(cylX(0.05, 2.5, 12), mats.steel); S.shaft.position.set(-0.15, 0.45, 0); S.head.add(S.shaft);
    S.worm = M(helixGeo(0.09, 6, 0.03, 0.42).rotateZ(Math.PI / 2), mats.gold); S.worm.position.set(-0.95, 0.45, 0); S.head.add(S.worm);
    const wcore = M(cylX(0.07, 0.44, 16), mats.gold); S.worm.add(wcore);
    S.wheel = M(gearGeo(NW, 0.024, 0.08, 0.04).rotateX(-Math.PI / 2), mats.bronze); S.wheel.position.set(CX, 0.41, CZ); S.head.add(S.wheel);
    const out = M(cylY(0.04, 0.45 - YC + 0.05, 12), mats.steel); out.position.set(CX, (0.45 + YC) / 2 - 0.02, CZ); S.head.add(out);
    S.knob = M(cylY(0.09, 0.22, 20), mats.purple); S.head.add(S.knob);
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.62, 1.05), mats.glass); box.position.set(-0.95, 0.42, 0.3); S.head.add(box);
    S.crank = new THREE.Group(); S.crank.position.set(CX, YC, CZ); S.head.add(S.crank);
    const ca = M(new THREE.BoxGeometry(R + 0.1, 0.07, 0.12), mats.red); ca.position.x = R / 2; S.crank.add(ca);
    const cp = M(cylY(0.06, 0.18, 14), mats.red); cp.position.x = R; S.crank.add(cp);
    S.link = M(new THREE.BoxGeometry(0.09, 1, 0.07), mats.purple); scene.add(S.link);
    // blades + guard
    S.blades = new THREE.Group(); S.blades.position.set(1.15, 0.45, 0); S.head.add(S.blades);
    const hub = M(cylX(0.18, 0.2, 24), mats.green); S.blades.add(hub);
    for (let i = 0; i < 3; i++) { const b = M(new THREE.SphereGeometry(1, 24, 12), mats.green); b.scale.set(0.04, 0.62, 0.3); b.position.set(0, 0.72, 0); b.rotation.y = 0.35; const g = new THREE.Group(); g.rotation.x = i * TAU / 3; g.add(b); S.blades.add(g); }
    const gm = new THREE.MeshStandardMaterial({ color: 0xc9d1dc, metalness: 0.7, roughness: 0.35, transparent: true, opacity: 0.55 });
    S.guard = []; for (const [x, r] of [[1.42, 1.48], [1.42, 1.0], [1.42, 0.5], [0.85, 1.48]]) { const g = new THREE.Mesh(new THREE.TorusGeometry(r, 0.018, 6, 64).rotateY(Math.PI / 2), gm); g.position.set(x, 0.45, 0); S.head.add(g); S.guard.push(g); }
    for (let i = 0; i < 12; i++) { const a = i * TAU / 12, sp = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.02, 0.02), gm); sp.position.set(1.13, 0.45 + 1.48 * Math.sin(a), 1.48 * Math.cos(a)); S.head.add(sp); S.guard.push(sp); }
  },
  update(k, t) {
    S.head.rotation.y = -k.psi;
    S.shaft.rotation.x = k.phi; S.worm.rotation.x = k.phi; S.blades.rotation.x = k.phi;
    S.wheel.rotation.y = -k.tw;
    S.crank.rotation.y = -k.th;
    S.knob.position.set(CX, 0.8 + 0.18 * k.knob, CZ);
    setRod(S.link, k.P, [G[0], YP + YC, G[1]]);
    const op = 1 - 0.75 * Math.max(fade(t, 19.4, 24.0, 0.5), fade(t, 28.4, 33.0, 0.5));
    S.guard.forEach(g => { g.material.opacity = 0.55 * op; g.visible = op > 0.05; });
  },
};
