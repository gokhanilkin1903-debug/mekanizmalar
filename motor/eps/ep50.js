// Elevator safety brake (Otis, 1854): a taut rope bends a leaf spring and keeps the pawls in; if the rope snaps the spring flattens and the pawls lock into the ratchet rails
import { THREE, TAU, ss, clamp, fade, cylY, cylZ, setRod } from '../engine.js';

const DURATION = 46, P = 0.32, RX = 1.5, TD = 0.2, PX = 1.0, LP = 0.45, BR = -60 * Math.PI / 180, TS = 20.0, G = 6.0;
const HW = 1.15, HC = 1.7;                     // car half-width, car height
const lin = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const [a, va] = K[i - 1], [b, vb] = K[i]; return va + (vb - va) * (t - a) / (b - a); } return K[K.length - 1][1]; };
// story time τ: real time, except a 0.2× replay of the snap during step 3
const TAU_K = [[0, 0], [24.05, 24.05 - 0], [24.06, 19.95], [28.45, 20.83], [28.46, 28.46], [46, 46]];
const y0 = t => -2.2 + 0.085 * t;              // hoisting
const Y0S = y0(TS);
// pawl tip height relative to car floor when engaged
const TIPREL = HC + 0.05;
const DROP = 0.24;                              // the car falls this far before the pawls land on a tooth shelf
const SHELF0 = Y0S + TIPREL - DROP;              // a tooth shelf sits exactly here
function carY(tau) {
  if (tau < TS) return y0(tau);
  const dt = tau - TS, fall = 0.5 * G * dt * dt;
  if (fall < DROP) return Y0S - fall;
  const tl = Math.sqrt(2 * DROP / G), e = dt - tl;   // landed: small damped bounce
  return Y0S - DROP + 0.025 * Math.exp(-e * 9) * Math.abs(Math.sin(e * 28));
}
function kinAt(t) {
  const tau = lin(t, TAU_K), yc = carY(tau), snapped = tau >= TS;
  const rel = snapped ? ss(clamp((tau - TS) / 0.12, 0, 1)) : 0;     // spring releases
  const beta = BR * (1 - rel), arch = 0.32 * (1 - rel);
  const dt = Math.max(0, tau - TS);
  return { t, tau, yc, top: yc + HC, beta, arch, snapped, dt, replay: t > 24.05 && t < 28.45 };
}
let S = {};
const pill = (c, s) => `<span style="display:inline-block;padding:4px 26px;margin-bottom:10px;border-radius:40px;background:${c};color:#fff;text-shadow:none">${s}</span>`;
const tag = (x, y, c, s, w = 230) => `<rect x="${x - w / 2}" y="${y - 32}" width="${w}" height="62" rx="31" fill="rgba(14,20,34,.88)" stroke="${c}" stroke-width="3"/><text x="${x}" y="${y + 11}" font-size="32" font-weight="800" fill="#fff" text-anchor="middle">${s}</text>`;
const pivot = (k, sx) => [sx * PX, k.top + 0.12, 0.25];
const tip = (k, sx) => { const p = pivot(k, sx); return [p[0] + sx * LP * Math.cos(k.beta), p[1] + LP * Math.sin(k.beta), 0.25]; };
const inner = (k, sx) => { const p = pivot(k, sx); return [p[0] - sx * 0.28 * Math.cos(k.beta), p[1] - 0.28 * Math.sin(k.beta), 0.25]; };

export default {
  id: '50',
  dur: DURATION,
  tl: { hook: [0.2, 4.3], lab: 4.7, labEnd: 10.9, arr: [11.1, 14.9], slow: [24.05, 28.45], fact: [33.3, 38.2], cnt0: 33.3, uses: [38.4, 46.3], cta: [42.6, 46.3] },
  caps: [{ k: 'c1', t: [4.6, 10.9] }, { k: 'c2', t: [11.1, 14.9] }, { k: 's1', t: [15.05, 19.45] }, { k: 's2', t: [19.55, 23.95] }, { k: 's3', t: [24.05, 28.45] }, { k: 's4', t: [28.55, 33.0] }],
  view: { az: 0, el: 8, dist: 15, target: [0, 0, 0] },
  cam: [
    [0, 25, 8, 14, 0, 0.6, 0], [4.3, 18, 8, 13.5, 0, 0.2, 0], [10.9, 12, 8, 13.5, 0, 0.4, 0],
    [14.6, 20, 18, 8, 0, 0.5, 0], [19.4, 10, 12, 9, 0, 0.3, 0], [23.9, 14, 10, 10, 0, -0.1, 0],
    [24.3, 0, 4, 3.3, 1.15, 1.0, 0.3], [28.4, 10, 6, 3.3, 1.15, 1.0, 0.3], [28.9, 10, 10, 8, 0.4, 0.5, 0], [32.9, 18, 8, 10, 0, 0.0, 0],
    [35.2, 18, 8, 13, 0, 0.3, 0], [38.2, 22, 10, 13, 0, 0.3, 0], [39.6, 26, 12, 14, 0, -1.2, 0], [46.3, 45, 16, 14, 0, -1.2, 0],
  ],
  floorY: -3.3,
  text: {
    tr: { hook: 'Halat koparsa<br>asansör düşer mi?', hookSub: 'Güvenlik freni', labels: ['Halat', 'Yaprak yay', 'Mandallar', 'Dişli raylar', 'Kabin', 'Makara'],
      c1: 'Bir yay, iki mandal<br>ve dişli raylar', c2: 'Halat gergin oldukça<br>mandallar <b>içeride</b> kalır',
      s1: pill('#2f7fe0', '1 · Halat gergin') + '<br>Yay bükülü, mandallar içeride', s2: pill('#e8a33a', '2 · Halat koptu!') + '<br>Yay bir anda düzleşir',
      s3: pill('#3fbf80', '3 · Mandallar açılır') + '<br>Uçlar raydaki dişe oturur', s4: pill('#7b5fd6', '4 · Kabin güvende') + '<br>Birkaç santimde durur',
      fbig: '1854', fsub: 'Otis halatı herkesin önünde kestirdi<br>ve kabin yerinde kaldı', uses: ['Yolcu asansörleri', 'Yük asansörleri', 'Maden kafesleri', 'Şantiye asansörleri'] },
    en: { hook: 'If the rope snaps,<br>does the lift fall?', hookSub: 'The safety brake', labels: ['Rope', 'Leaf spring', 'Pawls', 'Ratchet rails', 'Car', 'Sheave'],
      c1: 'A spring, two pawls<br>and toothed rails', c2: 'While the rope is taut<br>the pawls stay <b>tucked in</b>',
      s1: pill('#2f7fe0', '1 · Rope is taut') + '<br>Spring bent, pawls tucked in', s2: pill('#e8a33a', '2 · The rope snaps!') + '<br>The spring flattens at once',
      s3: pill('#3fbf80', '3 · The pawls swing out') + '<br>Their tips land on a tooth', s4: pill('#7b5fd6', '4 · The car is safe') + '<br>It stops within inches',
      fbig: '1854', fsub: 'Otis had the rope cut in public<br>and the platform held', uses: ['Passenger elevators', 'Freight elevators', 'Mine cages', 'Construction hoists'] },
  },
  kin: t => kinAt(t),
  labels: [
    { c: '#c9d1dc', mat: 'steel', at: [880, 330], p: k => [0, k.top + 1.3, 0.25] },
    { c: '#ffcf5c', mat: 'gold', at: [200, 330], p: k => [-0.45, k.top + 0.22 + k.arch * 0.8, 0.25] },
    { c: '#ff6b6b', mat: 'red', at: [880, 760], p: k => tip(k, 1) },
    { c: '#7fb0ff', mat: 'blue', at: [200, 760], p: k => [-RX - 0.05, k.top - 0.6, 0.25] },
    { c: '#6fe0a4', mat: 'green', at: [200, 1150], p: k => [-0.5, k.yc + 0.6, 0.5] },
    { c: '#b79cff', mat: 'purple', at: [880, 200], p: [0, 4.3, 0.25] },
  ],
  counters: [
    { label: { tr: 'Düşme mesafesi', en: 'Drop distance' }, c: '#ff6b6b', fn: (t, L) => L === 'tr' ? '≈ 25 cm' : '≈ 10 in' },
    { label: { tr: 'Diş aralığı', en: 'Tooth pitch' }, c: '#7fb0ff', fn: (t, L) => L === 'tr' ? '≈ 30 cm' : '≈ 12 in' },
  ],
  overlay(t, k, ctx) {
    let s = '';
    const o = fade(t, 15.05, 19.45, 0.3);
    if (o > 0.01) for (const sx of [-1, 1]) { const [x, y] = ctx.project(tip(k, sx)); s += `<g opacity="${o}"><circle cx="${x}" cy="${y}" r="34" fill="none" stroke="#ff6b6b" stroke-width="5" stroke-dasharray="10 8"/></g>`; }
    const o2 = fade(t, 20.0, 23.95, 0.2);
    if (o2 > 0.01) s += `<g opacity="${o2}">${tag(540, 330, '#e8a33a', ctx.L === 'en' ? 'SNAP!' : 'KOPTU!')}</g>`;
    return s;
  },
  sfxEvents() {
    return [{ t: 0.2, type: 'hum', a: 0.1, len: 19.8, f: 70 }, { t: TS, type: 'whoosh', a: 0.6, len: 0.5 }, { t: TS + 0.29, type: 'clunk', a: 0.9 }, { t: TS + 0.3, type: 'thump', a: 0.7 },
      { t: 24.1, type: 'whoosh', a: 0.4, len: 1.2 }, { t: 24.05 + (0.05 + 0.29) / 0.2, type: 'clunk', a: 0.6 }];
  },
  build(ctx) {
    const { scene, mats } = ctx, M = (g, mt) => { const x = new THREE.Mesh(g, mt); x.castShadow = true; x.receiveShadow = true; return x; };
    // rails with ratchet teeth (flat shelf on top, slope below)
    const tooth = new THREE.Shape(); tooth.moveTo(0, 0); tooth.lineTo(TD, 0); tooth.lineTo(0, -P * 0.85); tooth.lineTo(0, 0);
    const tg = new THREE.ExtrudeGeometry(tooth, { depth: 0.3, bevelEnabled: false }); tg.translate(0, 0, 0.1);
    for (const sx of [-1, 1]) {
      const rail = M(new THREE.BoxGeometry(0.22, 8.2, 0.5), mats.blue); rail.position.set(sx * (RX + 0.11), 0.6, 0.25); scene.add(rail);
      for (let n = -12; n <= 14; n++) { const y = SHELF0 + n * P; if (y < -3.2 || y > 4.6) continue; const m = M(tg, mats.blue); m.scale.x = -sx; m.position.set(sx * RX, y, 0); scene.add(m); }
    }
    const pit = M(new THREE.BoxGeometry(4.4, 0.2, 1.6), mats.dark); pit.position.set(0, -3.3, 0.2); scene.add(pit);
    const beam = M(new THREE.BoxGeometry(3.6, 0.25, 0.6), mats.dark); beam.position.set(0, 4.75, 0.25); scene.add(beam);
    S.sheave = M(cylZ(0.35, 0.18, 32), mats.purple); S.sheave.position.set(0, 4.3, 0.25); scene.add(S.sheave);
    const sh2 = M(new THREE.BoxGeometry(0.12, 0.45, 0.12), mats.dark); sh2.position.set(0, 4.55, 0.25); scene.add(sh2);
    // car
    S.car = new THREE.Group(); scene.add(S.car);
    const floor = M(new THREE.BoxGeometry(HW * 2, 0.14, 1.4), mats.green); floor.position.set(0, 0.07, 0.25); S.car.add(floor);
    const top = M(new THREE.BoxGeometry(HW * 2, 0.14, 0.6), mats.green); top.position.set(0, HC, 0.25); S.car.add(top);
    for (const sx of [-1, 1]) for (const z of [-0.4, 0.9]) { const po = M(new THREE.BoxGeometry(0.1, HC, 0.1), mats.green); po.position.set(sx * (HW - 0.05), HC / 2, z); S.car.add(po); }
    const back = new THREE.Mesh(new THREE.BoxGeometry(HW * 2 - 0.2, HC - 0.1, 0.04), mats.glass); back.position.set(0, HC / 2, -0.42); S.car.add(back);
    const crate = M(new THREE.BoxGeometry(0.7, 0.6, 0.6), mats.bronze); crate.position.set(-0.45, 0.44, 0.2); S.car.add(crate);
    const crate2 = M(new THREE.BoxGeometry(0.45, 0.4, 0.45), mats.bronze); crate2.position.set(0.4, 0.34, 0.35); crate2.rotation.y = 0.4; S.car.add(crate2);
    for (const sx of [-1, 1]) { const ear = M(new THREE.BoxGeometry(0.14, 0.3, 0.14), mats.dark); ear.position.set(sx * PX, HC + 0.12, 0.08); S.car.add(ear); }
    // pawls, spring, rope (world-space, updated each frame)
    S.pawls = [-1, 1].map(() => { const g = M(new THREE.BoxGeometry(0.12, 1, 0.16), mats.red); scene.add(g); return g; });
    S.ptips = [-1, 1].map(() => { const g = M(new THREE.BoxGeometry(0.14, 0.14, 0.18), mats.red); scene.add(g); return g; });
    S.pins = [-1, 1].map(() => { const g = M(cylZ(0.06, 0.3, 12), mats.steel); scene.add(g); return g; });
    S.spring = []; for (let i = 0; i < 14; i++) { const m = M(new THREE.BoxGeometry(0.16, 1, 0.08), mats.gold); scene.add(m); S.spring.push(m); }
    S.clamp = M(new THREE.BoxGeometry(0.22, 0.16, 0.2), mats.steel); scene.add(S.clamp);
    S.ropeU = M(cylY(0.04, 1, 10), mats.steel); scene.add(S.ropeU);
    S.ropeL = M(cylY(0.04, 1, 10), mats.steel); scene.add(S.ropeL);
  },
  update(k) {
    S.car.position.y = k.yc;
    const sp = [];
    const a = inner(k, -1), b = inner(k, 1), mid = k.top + 0.22 + k.arch;
    for (let i = 0; i <= S.spring.length; i++) { const u = i / S.spring.length, x = a[0] + (b[0] - a[0]) * u, base = a[1] + (b[1] - a[1]) * u; sp.push([x, base + (mid - (a[1] + b[1]) / 2) * Math.sin(Math.PI * u) + 0.0, 0.25]); }
    S.spring.forEach((m, i) => setRod(m, sp[i], sp[i + 1]));
    const c = sp[S.spring.length >> 1];
    S.clamp.position.set(c[0], c[1] + 0.06, 0.25);
    [-1, 1].forEach((sx, i) => { setRod(S.pawls[i], inner(k, sx), tip(k, sx)); const tp = tip(k, sx); S.ptips[i].position.set(tp[0], tp[1], tp[2]); S.ptips[i].rotation.z = sx * k.beta; const p = pivot(k, sx); S.pins[i].position.set(p[0], p[1], 0.32); });
    // rope: intact → from clamp to sheave; snapped → upper end whips up, lower stub flops
    const yTop = 4.3 - 0.35;
    if (!k.snapped) { setRod(S.ropeU, [0, c[1] + 0.1, 0.25], [0, yTop, 0.25]); S.ropeL.visible = false; S.ropeU.visible = true; }
    else {
      const cut = Y0S + HC + 0.22 + 1.2, up = cut + 9 * k.dt; S.ropeU.visible = up < yTop - 0.05; if (S.ropeU.visible) setRod(S.ropeU, [0, up, 0.25], [0, yTop, 0.25]);
      S.ropeL.visible = true; const ang = Math.min(1.1, k.dt * 3); setRod(S.ropeL, [0, c[1] + 0.1, 0.25], [0.6 * Math.sin(ang), c[1] + 0.1 + 0.6 * Math.cos(ang), 0.25]);
    }
    S.sheave.rotation.z = k.snapped ? 0 : -k.tau * 0.25;
  },
};
