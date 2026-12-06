// Hydraulic jack: a hand lever pumps a small piston; two ball check valves ratchet oil into a big ram that lifts a car
import { THREE, TAU, ss, clamp, fade, mod, cylY, cylX, cylZ, setRod } from '../engine.js';

const DURATION = 46, PI = Math.PI;
const PX = -1.6, PR = 0.35, RX = 1.4, RR = 1.0, CYB = -2.0, D = 0.7, PC0 = -0.25, ROD = 1.3, PV = [-0.9, 1.55], LA = 0.7, LH = 4.0, CH = -2.4;
const AREA = (RR / PR) ** 2;
const kf = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const [a, va] = K[i - 1], [b, vb] = K[i]; return va + (vb - va) * ss((t - a) / (b - a)); } return K[K.length - 1][1]; };
const lin = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const [a, va] = K[i - 1], [b, vb] = K[i]; return va + (vb - va) * (t - a) / (b - a); } return K[K.length - 1][1]; };
const B = PI + 6 * TAU;
const SK = [[0, PI], [0.3, PI], [4.3, PI + 4 * TAU], [5.0, PI + 4 * TAU], [10.6, B], [15.3, B], [19.3, B + PI], [19.7, B + PI], [23.7, B + TAU], [24.2, B + TAU], [28.2, B + 2 * TAU], [28.8, B + 2 * TAU], [32.8, B + 6 * TAU], [46, B + 6 * TAU]];
const sOf = t => (t > 28.8 && t < 32.8) || (t > 0.3 && t < 4.3) ? lin(t, SK) : kf(t, SK);
const pc = s => PC0 + D * (0.5 + 0.5 * Math.cos(s));          // piston centre: s = 0 top, s = pi bottom
const DT = 1 / 600, NT = Math.ceil((DURATION + 1) / DT), RAM = [0], RES = [0];
for (let i = 1; i <= NT; i++) { const dy = pc(sOf(i * DT)) - pc(sOf((i - 1) * DT)); RAM.push(RAM[i - 1] + Math.max(0, -dy) / AREA * 1.2); RES.push(RES[i - 1] + Math.max(0, dy)); }
const look = (A, t) => { t = Math.max(0, t); const i = Math.min(NT - 1, Math.floor(t / DT)); return A[i] + (A[i + 1] - A[i]) * (t / DT - i); };
function kinAt(t) {
  const s = sOf(t), y = pc(s), v = (pc(sOf(t + 0.02)) - pc(sOf(t - 0.02))) / 0.04;
  const attach = y + 0.15 + ROD, sg = clamp((attach - PV[1]) / LA, -1, 1), g = Math.asin(sg);
  const vin = clamp(v / 0.5), vout = clamp(-v / 0.5);
  return { t, s, y, v, g, ram: look(RAM, t), pumped: look(RES, t), vin, vout, att: [PV[0] - LA * Math.cos(g), attach], hand: [PV[0] - LH * Math.cos(g), PV[1] + LH * sg] };
}
const V3 = (x, y) => new THREE.Vector3(x, y, 0);
const CA = new THREE.CatmullRomCurve3([V3(-2.75, -1.9), V3(-2.75, CH), V3(-2.2, CH), V3(PX, CH), V3(PX, CYB + 0.05)], false, 'catmullrom', 0.1);
const CB = new THREE.CatmullRomCurve3([V3(PX, CYB + 0.05), V3(PX + 0.05, CH - 0.25), V3(-0.9, CH - 0.25), V3(RX - 0.3, CH - 0.25), V3(RX - 0.3, CYB + 0.05)], false, 'catmullrom', 0.1);
const rnd = (() => { let s = 40; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
const PA = [...Array(26)].map(() => ({ u: rnd(), o: (rnd() - 0.5) * 0.08 }));
let S = {};
const pill = (c, s) => `<span style="display:inline-block;padding:4px 26px;margin-bottom:10px;border-radius:40px;background:${c};color:#fff;text-shadow:none">${s}</span>`;

export default {
  id: '40',
  dur: DURATION,
  tl: { hook: [0.2, 4.3], lab: 4.7, labEnd: 10.9, arr: [11.1, 14.9], slow: [-1, -1], fact: [33.3, 38.2], cnt0: 33.3, uses: [38.4, 46.3], cta: [42.6, 46.3] },
  caps: [{ k: 'c1', t: [4.6, 10.9] }, { k: 'c2', t: [11.1, 14.9] }, { k: 's1', t: [15.05, 19.45] }, { k: 's2', t: [19.55, 23.95] }, { k: 's3', t: [24.05, 28.45] }, { k: 's4', t: [28.55, 33.0] }],
  view: { az: 0, el: 8, dist: 33, target: [-0.6, 0.3, 0] },
  cam: [
    [0, 28, 16, 33, -0.6, 0.4, 0], [4.3, 16, 12, 32, -0.6, 0.4, 0], [10.9, 8, 8, 31, -0.6, 0.4, 0],
    [14.6, 4, 6, 18, -1.6, -1.2, 0], [19.4, 6, 6, 18, -0.6, -1.2, 0], [23.9, 2, 4, 14, -1.3, -2.1, 0],
    [28.4, 14, 10, 31, -0.6, 0.6, 0], [32.9, 18, 12, 32, -0.6, 0.6, 0],
    [35.2, 20, 12, 33, -0.6, 0.8, 0], [38.2, 26, 14, 33, -0.6, 0.8, 0], [39.6, 30, 16, 36, -0.6, -2.0, 0], [46.3, 50, 20, 36, -0.6, -2.0, 0],
  ],
  floorY: -3.6,
  text: {
    tr: { hook: 'Bir elle araba<br>nasıl kaldırılır?', hookSub: 'Hidrolik kriko', labels: ['Pompa kolu', 'Pompa pistonu', 'Emme valfi', 'Basma valfi', 'Kaldırma pistonu', 'Yağ deposu'],
      c1: 'Küçük pompa,<br>büyük piston', c2: 'Küçük kuvvet,<br><b>büyük</b> kuvvete döner',
      s1: pill('#2f7fe0', '1 · Kolu kaldır') + '<br>Emme valfi açılır, yağ dolar', s2: pill('#e8661f', '2 · Kolu bastır') + '<br>Basma valfi açılır, piston kalkar',
      s3: pill('#7b5fd6', '3 · Tek yönlü bilyeler') + '<br>Yağ geri kaçamaz', s4: pill('#3fbf80', '4 · Tekrarla') + '<br>Her basış biraz daha kaldırır',
      fbig: '×40', fsub: 'Kolu 25 kg ile bastır,<br>1 tonu kaldır', uses: ['Araba krikoları', 'Hidrolik presler', 'Damperli kamyonlar', 'Forkliftler'] },
    en: { hook: 'How do you lift a car<br>with one hand?', hookSub: 'The hydraulic jack', labels: ['Pump handle', 'Pump piston', 'Inlet valve', 'Outlet valve', 'Lifting ram', 'Oil reservoir'],
      c1: 'A small pump,<br>a big piston', c2: 'A small force becomes<br>a <b>big</b> one',
      s1: pill('#2f7fe0', '1 · Lift the handle') + '<br>The inlet opens, oil flows in', s2: pill('#e8661f', '2 · Push it down') + '<br>The outlet opens, the ram rises',
      s3: pill('#7b5fd6', '3 · One-way balls') + '<br>Oil can’t flow back', s4: pill('#3fbf80', '4 · Repeat') + '<br>Every push lifts a bit more',
      fbig: '×40', fsub: 'Push the handle with 25 kg,<br>lift a whole ton', uses: ['Car jacks', 'Hydraulic presses', 'Dump trucks', 'Forklifts'] },
  },
  kin: t => kinAt(t),
  labels: [
    { c: '#6fe0a4', mat: 'green', at: [200, 330], p: k => [PV[0] - 3.0 * Math.cos(k.g), PV[1] + 3.0 * Math.sin(k.g), 0.2] },
    { c: '#ff6b6b', mat: 'red', at: [200, 640], p: k => [PX, k.y, PR] },
    { c: '#7fb0ff', mat: null, at: [200, 1290], p: [-2.2, CH, 0.25] },
    { c: '#ffcf5c', mat: null, at: [880, 1290], p: [-0.9, CH - 0.25, 0.25] },
    { c: '#c9d1dc', mat: 'steel', at: [880, 560], p: k => [RX + 0.6, CYB + 2.0 + k.ram, 0.6] },
    { c: '#e8b23a', mat: null, at: [200, 940], p: [-2.75, -0.8, 0.4] },
  ],
  counters: [
    { label: { tr: 'Kol', en: 'Lever' }, c: '#6fe0a4', fn: () => '×5' },
    { label: { tr: 'Hidrolik', en: 'Hydraulics' }, c: '#ffcf5c', fn: () => '×8' },
  ],
  overlay(t, k, ctx) {
    const o = fade(t, 15.0, 28.5, 0.5); if (o < 0.01) return '';
    const tag = (p, on) => { const [x, y] = ctx.project(p), c = on ? '#3ddc84' : '#ff4d5e'; return `<circle cx="${x}" cy="${y - 70}" r="30" fill="${c}"/><text x="${x}" y="${y - 58}" font-size="36" font-weight="900" fill="#fff" text-anchor="middle">${on ? '✓' : '✕'}</text>`; };
    return `<g opacity="${o}">${tag([-2.2, CH, 0.3], k.vin > 0.1)}${tag([-0.9, CH - 0.25, 0.3], k.vout > 0.1)}</g>`;
  },
  sfxEvents() {
    const ev = []; let pv = 0;
    for (let t = 0.02; t < DURATION - 0.3; t += 1 / 120) { const v = kinAt(t).v, sg = Math.abs(v) < 0.02 ? 0 : Math.sign(v); if (sg !== 0 && sg !== pv) { ev.push({ t, type: 'tick', a: 0.45 }); pv = sg; } }
    return ev;
  },
  build(ctx) {
    const { scene, mats } = ctx, M = (g, mt) => { const x = new THREE.Mesh(g, mt); x.castShadow = true; x.receiveShadow = true; return x; };
    const ironM = new THREE.MeshStandardMaterial({ color: 0x3b4452, metalness: 0.6, roughness: 0.45 });
    const oilM = new THREE.MeshStandardMaterial({ color: 0xe8a32a, emissive: 0x6a3a00, emissiveIntensity: 0.45, transparent: true, opacity: 0.75, roughness: 0.3 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(6.4, 1.4, 1.6), new THREE.MeshStandardMaterial({ color: 0x5a6676, transparent: true, opacity: 0.3, depthWrite: false })); base.position.set(-0.4, CYB - 0.7, 0); scene.add(base);
    const foot = M(new THREE.BoxGeometry(6.8, 0.2, 2.0), ironM); foot.position.set(-0.4, CYB - 1.5, 0); scene.add(foot);
    for (const cv of [CA, CB]) scene.add(new THREE.Mesh(new THREE.TubeGeometry(cv, 60, 0.12, 10, false), oilM));
    // reservoir
    const res = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.9, 1.1), mats.glass); res.position.set(-2.75, CYB + 1.45, 0); scene.add(res);
    S.resOil = new THREE.Mesh(new THREE.BoxGeometry(0.88, 1, 1.02), oilM); scene.add(S.resOil);
    // pump cylinder, oil, piston, rod
    const pc_ = new THREE.Mesh(new THREE.CylinderGeometry(PR + 0.04, PR + 0.04, 2.8, 32, 1, true), mats.glass); pc_.position.set(PX, CYB + 1.4, 0); scene.add(pc_);
    S.pOil = new THREE.Mesh(cylY(PR, 1, 24), oilM); scene.add(S.pOil);
    S.pp = M(cylY(PR, 0.3, 32), mats.red); scene.add(S.pp);
    S.prod = M(cylY(0.07, 1, 12), mats.steel); scene.add(S.prod);
    // ram cylinder, oil, ram, platform, car
    const rc = new THREE.Mesh(new THREE.CylinderGeometry(RR + 0.06, RR + 0.06, 2.6, 48, 1, true), mats.glass); rc.position.set(RX, CYB + 1.3, 0); scene.add(rc);
    const ring = M(new THREE.TorusGeometry(RR + 0.08, 0.07, 8, 48).rotateX(PI / 2), ironM); ring.position.set(RX, CYB + 2.6, 0); scene.add(ring);
    S.rOil = new THREE.Mesh(cylY(RR, 1, 40), oilM); scene.add(S.rOil);
    S.ram = new THREE.Group(); scene.add(S.ram);
    S.ram.add(M(cylY(RR - 0.02, 0.35, 48), mats.steel));
    const stem = M(cylY(0.55, 2.2, 32), mats.steel); stem.position.y = 1.2; S.ram.add(stem);
    const plat = M(new THREE.BoxGeometry(1.6, 0.16, 1.2), ironM); plat.position.y = 2.35; S.ram.add(plat);
    const car = new THREE.Group(); car.position.set(0.1, 2.43, 0); S.ram.add(car);
    const body = M(new THREE.BoxGeometry(3.6, 0.75, 1.7), mats.blue); body.position.y = 0.55; car.add(body);
    const cab = M(new THREE.BoxGeometry(1.9, 0.6, 1.55), mats.blue); cab.position.set(-0.2, 1.2, 0); car.add(cab);
    const win = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.42, 1.58), new THREE.MeshStandardMaterial({ color: 0x1a2436, metalness: 0.3, roughness: 0.2 })); win.position.set(-0.2, 1.22, 0); car.add(win);
    for (const x of [-1.15, 1.15]) for (const z of [-0.85, 0.85]) { const w = M(new THREE.TorusGeometry(0.33, 0.14, 10, 24), mats.dark); w.position.set(x, 0.2, z); car.add(w); }
    // valves: seat rings + balls
    S.balls = [[-2.2, CH], [-0.9, CH - 0.25]].map(([x, y]) => {
      const seat = M(new THREE.TorusGeometry(0.13, 0.04, 8, 20).rotateY(PI / 2), mats.steel); seat.position.set(x, y, 0); scene.add(seat);
      const b = M(new THREE.SphereGeometry(0.15, 20, 14), mats.gold); b.position.set(x + 0.15, y, 0); scene.add(b); return { b, x };
    });
    // lever
    const post = M(new THREE.BoxGeometry(0.22, PV[1] - CYB + 0.1, 0.22), ironM); post.position.set(PV[0], (PV[1] + CYB) / 2, -0.35); scene.add(post);
    const pvp = M(cylZ(0.1, 0.6, 12), mats.steel); pvp.position.set(PV[0], PV[1], -0.1); scene.add(pvp);
    S.lever = M(new THREE.BoxGeometry(1, 0.15, 0.16), mats.green); scene.add(S.lever);
    S.grip = M(cylX(0.16, 0.7, 16), mats.dark); scene.add(S.grip);
    S.fl = [CA, CB].map(() => { const m = new THREE.InstancedMesh(new THREE.SphereGeometry(0.075, 8, 6), new THREE.MeshBasicMaterial({ color: 0xfff1b0 }), PA.length); scene.add(m); return m; });
    S.m4 = new THREE.Matrix4(); S.ph = [0, 0];
  },
  update(k, t) {
    // lever: pivot -> handle end, piston rod to attach point
    const h = k.hand, gy = PV[1], ex = [PV[0] + 0.25 * Math.cos(k.g), gy - 0.25 * Math.sin(k.g)];
    S.lever.position.set((h[0] + ex[0]) / 2, (h[1] + ex[1]) / 2, 0.05); S.lever.rotation.z = Math.atan2(h[1] - ex[1], h[0] - ex[0]); S.lever.scale.x = Math.hypot(h[0] - ex[0], h[1] - ex[1]);
    S.grip.position.set(h[0] - 0.2 * Math.cos(k.g), h[1] + 0.2 * Math.sin(k.g), 0.05); S.grip.rotation.z = -k.g;
    S.pp.position.set(PX, k.y, 0); setRod(S.prod, [PX, k.y, 0], [k.att[0], k.att[1], 0.05]);
    const pb = CYB, pt = k.y - 0.15; S.pOil.position.set(PX, (pb + pt) / 2, 0); S.pOil.scale.y = pt - pb;
    const rTop = CYB + 0.2 + k.ram; S.ram.position.set(RX, rTop + 0.175, 0); S.rOil.position.set(RX, (CYB + rTop) / 2, 0); S.rOil.scale.y = rTop - CYB;
    const lvl = 1.9 - 0.9 * k.ram - 0.12 * clamp(pt - PC0 + 0.15); S.resOil.position.set(-2.75, CYB + Math.max(0.2, lvl) / 2, 0); S.resOil.scale.y = Math.max(0.2, lvl);
    S.balls[0].b.position.x = S.balls[0].x + 0.15 + 0.14 * k.vin; S.balls[1].b.position.x = S.balls[1].x + 0.15 + 0.14 * k.vout;
    const dt = 1 / 30, sp = [Math.max(0, k.v), Math.max(0, -k.v)];
    [CA, CB].forEach((cv, j) => {
      const ph = (S.ph[j] = (k.t < (S.lt ?? -1) ? 0 : S.ph[j]) + sp[j] * dt * 0.9);
      const vis = clamp(sp[j] / 0.15), v = new THREE.Vector3();
      PA.forEach((q, i) => { const u = mod(q.u + (j === 0 ? (k.t * 0 + look(RES, k.t)) : look(RAM, k.t) * AREA / 1.2) * 0.9, 1); cv.getPoint(u, v); S.m4.makeScale(vis, vis, vis).setPosition(v.x, v.y + q.o, 0.12); S.fl[j].setMatrixAt(i, S.m4); });
      S.fl[j].instanceMatrix.needsUpdate = true;
    });
    S.lt = k.t;
  },
};
