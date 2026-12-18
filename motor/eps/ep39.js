// Watt centrifugal governor: flyballs rise with speed, the sleeve lifts a lever that closes a butterfly throttle
import { THREE, TAU, ss, clamp, fade, mod, cylY, cylX, cylZ, setRod } from '../engine.js';

const DURATION = 46, G = 9.81, LA = 2.0, LL = 1.0, HY = 2.6, SR = 0.25, P = [-1.8, 0.9], VY = -2.4, VXc = -3.3;
const kf = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const [a, va] = K[i - 1], [b, vb] = K[i]; return va + (vb - va) * ss((t - a) / (b - a)); } return K[K.length - 1][1]; };
const WK = [[0, 2.6], [15.2, 2.6], [19.6, 3.3], [23.0, 3.4], [28.4, 2.75], [32.6, 2.6], [46, 2.6]];
const DT = 1 / 600, NT = Math.ceil((DURATION + 1) / DT), AN = [0];
for (let i = 1; i <= NT; i++) AN.push(AN[i - 1] + kf((i - 0.5) * DT, WK) * DT);
const ang = t => { t = Math.max(0, t); const i = Math.min(NT - 1, Math.floor(t / DT)); return AN[i] + (AN[i + 1] - AN[i]) * (t / DT - i); };
const phiOf = w => Math.acos(Math.min(1, G / (w * w * LA)));
const Y_LO = (() => { const ph = phiOf(2.6), ax = LL * Math.sin(ph), ay = HY - LL * Math.cos(ph); return ay - Math.sqrt(LL * LL - (ax - SR) ** 2); })();
function kinAt(t) {
  const w = kf(t, WK), phi = phiOf(w), ax = LL * Math.sin(phi), ay = HY - LL * Math.cos(phi);
  const ys = ay - Math.sqrt(LL * LL - (ax - SR) ** 2);
  const close = clamp((ys - Y_LO) / 0.45);                                   // 0 = normal opening, 1 = shut
  const beta = 0.55 + 0.95 * close;                                         // butterfly angle from fully open
  const inner = [-0.42, ys], outer = [P[0] - (inner[0] - P[0]) * 0.8, P[1] - (inner[1] - P[1]) * 0.8];
  return { t, w, phi, ys, close, beta, open: Math.cos(beta), a: ang(t), inner, outer, ball: [LA * Math.sin(phi), HY - LA * Math.cos(phi)] };
}
const rnd = (() => { let s = 39; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
const ST = [...Array(60)].map(() => ({ u: rnd(), x: (rnd() - 0.5) * 0.5, y: (rnd() - 0.5) * 0.5 }));
let S = {}, FLOW = null;
const pill = (c, s) => `<span style="display:inline-block;padding:4px 26px;margin-bottom:10px;border-radius:40px;background:${c};color:#fff;text-shadow:none">${s}</span>`;

export default {
  id: '39',
  dur: DURATION,
  tl: { hook: [0.2, 4.3], lab: 4.7, labEnd: 10.9, arr: [11.1, 14.9], slow: [-1, -1], fact: [33.3, 38.2], cnt0: 33.3, uses: [38.4, 46.3], cta: [42.6, 46.3] },
  caps: [{ k: 'c1', t: [4.6, 10.9] }, { k: 'c2', t: [11.1, 14.9] }, { k: 's1', t: [15.05, 19.45] }, { k: 's2', t: [19.55, 23.95] }, { k: 's3', t: [24.05, 28.45] }, { k: 's4', t: [28.55, 33.0] }],
  view: { az: 0, el: 10, dist: 28, target: [-0.4, -0.3, 0] },
  cam: [
    [0, 30, 20, 27, -0.4, -0.2, 0], [4.3, 18, 14, 27, -0.4, -0.2, 0], [10.9, 10, 10, 26, -0.4, -0.2, 0],
    [14.6, 14, 10, 24, -0.4, 0.0, 0], [19.4, 8, 8, 17, 0, 1.4, 0], [23.9, 24, 10, 18, -2.0, -0.6, 0],
    [28.4, 14, 12, 25, -0.4, -0.2, 0], [32.9, 18, 14, 27, -0.4, -0.2, 0],
    [35.2, 20, 14, 28, -0.4, 0.2, 0], [38.2, 26, 16, 28, -0.4, 0.2, 0], [39.6, 30, 18, 31, -0.4, -2.4, 0], [46.3, 50, 22, 31, -0.4, -2.4, 0],
  ],
  floorY: -4.4,
  text: {
    tr: { hook: 'Makine hızını<br>nasıl ayarlar?', hookSub: 'Watt merkezkaç regülatörü', labels: ['Uçan toplar', 'Dönen mil', 'Kayar bilezik', 'Kumanda kolu', 'Kelebek vana', 'Konik dişliler'],
      c1: 'Toplar, mil, kol<br>ve buhar vanası', c2: 'Hız, kendini<br><b>kendisi</b> düzeltir',
      s1: pill('#e8661f', '1 · Motor hızlanır') + '<br>Yük azalınca mil daha hızlı döner', s2: pill('#7b5fd6', '2 · Toplar açılır') + '<br>Merkezkaç kuvveti onları iter',
      s3: pill('#2f7fe0', '3 · Vana kısılır') + '<br>Bilezik yükselir, kol vanayı kapatır', s4: pill('#3fbf80', '4 · Denge') + '<br>Az buhar, hız normale döner',
      fbig: '1788', fsub: 'James Watt buhar makinesine ekledi:<br>ilk otomatik kontrol sistemlerinden', uses: ['Buhar makineleri', 'Su ve yel değirmenleri', 'Dizel jeneratörler', 'Otomatik kontrolün temeli'] },
    en: { hook: 'How does a machine<br>control its speed?', hookSub: 'The Watt centrifugal governor', labels: ['Flyballs', 'Spindle', 'Sliding sleeve', 'Control lever', 'Throttle valve', 'Bevel gears'],
      c1: 'Balls, a spindle, a lever<br>and a steam valve', c2: 'Speed corrects<br><b>itself</b>',
      s1: pill('#e8661f', '1 · The engine speeds up') + '<br>Less load, faster spin', s2: pill('#7b5fd6', '2 · The balls fly out') + '<br>Centrifugal force at work',
      s3: pill('#2f7fe0', '3 · The valve closes') + '<br>The sleeve lifts, the lever throttles', s4: pill('#3fbf80', '4 · Balance') + '<br>Less steam, normal speed',
      fbig: '1788', fsub: 'James Watt added it to his engine:<br>one of the first automatic controls', uses: ['Steam engines', 'Water and windmills', 'Diesel generators', 'The roots of automation'] },
  },
  kin: t => kinAt(t),
  labels: [
    { c: '#ffcf5c', mat: 'gold', at: [880, 330], p: k => [k.ball[0] * Math.cos(-k.a), k.ball[1] + 0.5, k.ball[0] * Math.sin(k.a)] },
    { c: '#c9d1dc', mat: 'steel', at: [880, 760], p: [0, -0.8, 0.2] },
    { c: '#7fb0ff', mat: 'blue', at: [880, 1000], p: k => [0.4, k.ys, 0.3] },
    { c: '#ff6b6b', mat: 'red', at: [200, 330], p: k => [(P[0] + k.outer[0]) / 2, (P[1] + k.outer[1]) / 2, 0.2] },
    { c: '#6fd0ff', mat: null, at: [200, 1290], p: [VXc, VY + 0.5, 0.3] },
    { c: '#6fe0a4', mat: 'green', at: [880, 1290], p: [0.6, -3.1, 0.5] },
  ],
  counters: [
    { label: { tr: 'Normal hız', en: 'Normal speed' }, c: '#6fe0a4', fn: () => '43°' },
    { label: { tr: '%30 daha hızlı', en: '30% faster' }, c: '#ff9d5a', fn: () => '65°' },
  ],
  overlay(t, k, ctx) {
    let s = '';
    const o = fade(t, 15.0, 33.0, 0.5);
    if (o > 0.01) {
      const rpm = Math.round(k.w / 2.6 * 120), op = Math.round(k.open / Math.cos(0.55) * 100), hot = rpm > 126;
      const tag = (x, y, c, a, b) => `<rect x="${x - 150}" y="${y - 40}" width="300" height="76" rx="38" fill="rgba(10,18,34,.85)" stroke="${c}" stroke-width="3"/><text x="${x}" y="${y + 10}" fill="#fff" font-size="30" font-weight="800" text-anchor="middle">${a} <tspan fill="${c}">${b}</tspan></text>`;
      s += `<g opacity="${o}">${tag(220, 470, hot ? '#ff9d5a' : '#6fe0a4', ctx.L === 'tr' ? 'Hız' : 'Speed', rpm + ' rpm')}${tag(860, 470, op < 80 ? '#ff4d5e' : '#6fd0ff', ctx.L === 'tr' ? 'Vana' : 'Valve', (ctx.L === 'tr' ? '%' + op : op + '%'))}</g>`;
    }
    const of = fade(t, 19.6, 24.0, 0.4);
    if (of > 0.01) for (const sg of [1, -1]) {
      const b = [sg * k.ball[0] * Math.cos(k.a), k.ball[1], sg * k.ball[0] * Math.sin(k.a)], d = Math.hypot(b[0], b[2]) || 1;
      const [x0, y0] = ctx.project([b[0] + 0.5 * b[0] / d, b[1], b[2] + 0.5 * b[2] / d]), [x1, y1] = ctx.project([b[0] + 1.4 * b[0] / d, b[1], b[2] + 1.4 * b[2] / d]);
      const ang = Math.atan2(y1 - y0, x1 - x0), hx = x1 - 26 * Math.cos(ang), hy = y1 - 26 * Math.sin(ang);
      s += `<g opacity="${of * clamp(Math.abs(x1 - x0) / 40)}"><line x1="${x0}" y1="${y0}" x2="${hx}" y2="${hy}" stroke="#ff9d3a" stroke-width="12" stroke-linecap="round"/><polygon points="${x1},${y1} ${hx - 20 * Math.sin(ang)},${hy + 20 * Math.cos(ang)} ${hx + 20 * Math.sin(ang)},${hy - 20 * Math.cos(ang)}" fill="#ff9d3a"/></g>`;
    }
    return s;
  },
  sfxEvents() {
    const ev = [{ t: 0.3, type: 'hum', a: 0.2, len: 45.4, f: 70 }];
    let prev = Math.floor(ang(0) / Math.PI);
    for (let t = 0.02; t < DURATION - 0.3; t += 1 / 60) { const n = Math.floor(ang(t) / Math.PI); if (n !== prev) ev.push({ t, type: 'tick', a: 0.18 }); prev = n; }
    ev.push({ t: 24.6, type: 'clunk', a: 0.35 }, { t: 15.2, type: 'whoosh', a: 0.35, len: 4 });
    return ev;
  },
  build(ctx) {
    const { scene, mats } = ctx, M = (g, mt) => { const x = new THREE.Mesh(g, mt); x.castShadow = true; x.receiveShadow = true; return x; };
    const ironM = new THREE.MeshStandardMaterial({ color: 0x3b4452, metalness: 0.6, roughness: 0.45 });
    S.rot = new THREE.Group(); scene.add(S.rot);
    S.rot.add(M(cylY(0.13, 6.6, 20), mats.steel));
    const top = M(cylY(0.3, 0.35, 24), mats.steel); top.position.y = HY; S.rot.add(top);
    const cap = M(new THREE.SphereGeometry(0.22, 16, 12), mats.gold); cap.position.y = HY + 0.4; S.rot.add(cap);
    S.arms = [1, -1].map(sg => {
      const g = new THREE.Group(); g.position.y = HY; g.scale.x = sg; S.rot.add(g);
      const arm = M(new THREE.BoxGeometry(0.1, LA, 0.1), mats.steel); arm.position.y = -LA / 2; const ag = new THREE.Group(); ag.add(arm);
      const ball = M(new THREE.SphereGeometry(0.42, 32, 24), mats.gold); ball.position.y = -LA; ag.add(ball); g.add(ag);
      const link = M(new THREE.BoxGeometry(0.08, 1, 0.08), mats.steel); S.rot.add(link);
      return { g, ag, link, sg };
    });
    S.sleeve = M(cylY(0.32, 0.4, 28), mats.blue); scene.add(S.sleeve);
    const groove = M(new THREE.TorusGeometry(0.34, 0.05, 8, 28).rotateX(Math.PI / 2), mats.dark); S.sleeve.add(groove);
    // bevel drive + pulley
    const bev = (rt, rb) => M(new THREE.CylinderGeometry(rt, rb, 0.35, 20, 1), mats.green);
    const b1 = bev(0.45, 0.8); b1.position.y = -2.85; S.rot.add(b1);
    S.hs = new THREE.Group(); S.hs.position.set(1.05, -3.25, 0); scene.add(S.hs);
    const b2 = bev(0.35, 0.65); b2.rotation.z = Math.PI / 2; b2.position.x = -0.1; S.hs.add(b2);
    const hsh = M(cylX(0.1, 2.6, 12), mats.steel); hsh.position.x = 1.1; S.hs.add(hsh);
    const pul = M(cylX(0.75, 0.3, 32), ironM); pul.position.x = 2.0; S.hs.add(pul);
    for (let i = 0; i < 4; i++) { const sp = M(new THREE.BoxGeometry(0.32, 1.3, 0.1), mats.gold); sp.position.x = 2.0; sp.rotation.x = i * Math.PI / 4; S.hs.add(sp); }
    const frame = M(new THREE.BoxGeometry(0.3, 4.3, 0.3), ironM); frame.position.set(0.95, -1.0, -0.9); scene.add(frame);
    const arm2 = M(new THREE.BoxGeometry(1.2, 0.2, 0.3), ironM); arm2.position.set(0.4, 1.0, -0.9); scene.add(arm2);
    const base = M(new THREE.BoxGeometry(6.8, 0.5, 2.6), ironM); base.position.set(-0.6, -4.0, 0); scene.add(base);
    const ped = M(new THREE.BoxGeometry(1.0, 0.6, 1.0), ironM); ped.position.set(0, -3.5, 0); scene.add(ped);
    // lever on a post
    const post = M(cylY(0.1, 4.6, 12), ironM); post.position.set(P[0], P[1] - 2.3, -0.3); scene.add(post);
    const pv = M(cylZ(0.12, 0.5, 12), mats.steel); pv.position.set(P[0], P[1], -0.1); scene.add(pv);
    S.lever = M(new THREE.BoxGeometry(1, 0.16, 0.18), mats.red); scene.add(S.lever);
    S.rod = M(cylY(0.05, 1, 10), mats.steel); scene.add(S.rod);
    // steam pipe + butterfly
    const pipe = new THREE.Mesh(cylZ(0.55, 4.2, 32), mats.glass); pipe.position.set(VXc, VY, 0); scene.add(pipe);
    for (const z of [-1.0, 1.0]) { const f = M(new THREE.TorusGeometry(0.58, 0.07, 8, 32), mats.steel); f.position.set(VXc, VY, z); scene.add(f); }
    S.bfly = new THREE.Group(); S.bfly.position.set(VXc, VY, 0); scene.add(S.bfly);
    const disc = M(cylY(0.52, 0.05, 32), mats.purple); S.bfly.add(disc);
    const vsh = M(cylX(0.05, 1.5, 10), mats.steel); vsh.position.x = 0.3; S.bfly.add(vsh);
    const crank = M(new THREE.BoxGeometry(0.08, 0.08, 0.6), mats.steel); crank.position.set(0.95, 0, 0.3); S.bfly.add(crank);
    S.stm = new THREE.InstancedMesh(new THREE.SphereGeometry(0.08, 8, 6), new THREE.MeshBasicMaterial({ color: 0xfff0d8 }), ST.length); scene.add(S.stm);
    S.m4 = new THREE.Matrix4();
    FLOW = [0]; for (let i = 1; i <= NT; i++) FLOW.push(FLOW[i - 1] + 0.5 * Math.max(0, kinAt((i - 0.5) * DT).open) * DT);
  },
  update(k, t) {
    S.rot.rotation.y = -k.a; S.hs.rotation.x = k.a * 1.23;
    const ax = LL * Math.sin(k.phi), ay = HY - LL * Math.cos(k.phi);
    S.arms.forEach(A => { A.ag.rotation.z = k.phi; setRod(A.link, [A.sg * ax, ay, 0], [A.sg * SR, k.ys, 0]); });
    S.sleeve.position.y = k.ys;
    S.lever.position.set((k.inner[0] + k.outer[0]) / 2, (k.inner[1] + k.outer[1]) / 2, 0); S.lever.rotation.z = Math.atan2(k.inner[1] - k.outer[1], k.inner[0] - k.outer[0]); S.lever.scale.x = Math.hypot(k.inner[0] - k.outer[0], k.inner[1] - k.outer[1]);
    S.bfly.rotation.x = k.beta;
    const ce = [VXc + 0.95, VY + 0.6 * Math.sin(k.beta), 0.6 * Math.cos(k.beta)];
    setRod(S.rod, [k.outer[0], k.outer[1], 0], ce);
    const i = Math.min(NT - 1, Math.floor(t / DT)), fl = FLOW[i];
    ST.forEach((q, j) => { const u = mod(q.u + fl, 1), z = -2.0 + 4.0 * u, sc = clamp(k.open * 1.6 + (Math.abs(z) > 0.6 ? (z < 0 ? 1 : k.open * 1.6) : 0)); S.m4.makeScale(sc, sc, sc).setPosition(VXc + q.x, VY + q.y, z); S.stm.setMatrixAt(j, S.m4); });
    S.stm.instanceMatrix.needsUpdate = true;
  },
};
