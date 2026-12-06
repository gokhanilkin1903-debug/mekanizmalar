// Double-acting steam engine (vertical): D slide valve driven by an eccentric sends steam alternately above/below the piston
import { THREE, TAU, ss, clamp, fade, mod, cylY, cylZ, setRod } from '../engine.js';

const DURATION = 46;
const C = [0, -2.6], RC = 0.9, LCR = 3.2, ROD = 2.4, ECC = 0.32, LE = 2.9, VX = 1.7, CYL0 = 1.55, CYL1 = 4.45, CH0 = 1.15, CH1 = 2.25;
const WF = 4.2, WS = Math.PI / 4.4;
const W = t => WF + (WS - WF) * ss((t - 10.9) / 3.8) + (WF - WS) * ss((t - 28.5) / 2.0);
const DT = 1 / 600, NT = Math.ceil((DURATION + 1) / DT), TH = [0];
for (let i = 1; i <= NT; i++) TH.push(TH[i - 1] + W((i - 0.5) * DT) * DT);
const raw15 = TH[Math.round(15.1 / DT)], SHIFT = Math.ceil((raw15 - Math.PI) / TAU) * TAU + Math.PI - raw15;   // theta(15.1) = pi (+2pi n): piston at the bottom
const theta = t => { t = Math.max(0, t); const i = Math.min(NT - 1, Math.floor(t / DT)); return TH[i] + (TH[i + 1] - TH[i]) * (t / DT - i) + SHIFT; };
function kinAt(t) {
  const th = theta(t), pin = [C[0] + RC * Math.sin(th), C[1] + RC * Math.cos(th)];
  const xh = pin[1] + Math.sqrt(LCR * LCR - pin[0] * pin[0]), py = xh + ROD;          // crosshead, piston centre
  const ec = [C[0] + ECC * Math.sin(th + Math.PI / 2), C[1] + ECC * Math.cos(th + Math.PI / 2)];
  const vb = ec[1] + Math.sqrt(LE * LE - (VX - ec[0]) ** 2), y0 = C[1] + Math.sqrt(LE * LE - VX * VX), d = vb - y0;   // valve offset (+ = up)
  return { t, th, pin, xh, py, ec, vb, d, live: clamp(d / 0.12, -1, 1) };
}
const rnd = (() => { let s = 38; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
const IN = [...Array(36)].map(() => ({ u: rnd(), o: [(rnd() - 0.5) * 0.3, (rnd() - 0.5) * 0.3] }));
const EXP = new THREE.CatmullRomCurve3([new THREE.Vector3(CH1, 3.0, 0), new THREE.Vector3(3.3, 3.0, 0), new THREE.Vector3(3.8, 3.6, 0), new THREE.Vector3(3.9, 5.2, 0), new THREE.Vector3(3.9, 7.0, 0)]);
const EX = [...Array(50)].map(() => ({ u: rnd(), o: [(rnd() - 0.5) * 0.35, (rnd() - 0.5) * 0.35] }));
let S = {};
const pill = (c, s) => `<span style="display:inline-block;padding:4px 26px;margin-bottom:10px;border-radius:40px;background:${c};color:#fff;text-shadow:none">${s}</span>`;
const STEAM = new THREE.Color(0xff9a30), USED = new THREE.Color(0x2a4a8a);

export default {
  id: '38',
  dur: DURATION,
  tl: { hook: [0.2, 4.3], lab: 4.7, labEnd: 10.9, arr: [11.1, 14.9], slow: [-1, -1], fact: [33.3, 38.2], cnt0: 33.3, uses: [38.4, 46.3], cta: [42.6, 46.3] },
  caps: [{ k: 'c1', t: [4.6, 10.9] }, { k: 'c2', t: [11.1, 14.9] }, { k: 's1', t: [15.05, 19.45] }, { k: 's2', t: [19.55, 23.95] }, { k: 's3', t: [24.05, 28.45] }, { k: 's4', t: [28.55, 33.0] }],
  view: { az: 0, el: 8, dist: 32, target: [0.8, 0.8, 0] },
  cam: [
    [0, 30, 18, 33, 0.8, 0.8, 0], [4.3, 18, 12, 32, 0.8, 0.8, 0], [10.9, 10, 8, 31, 0.8, 0.8, 0],
    [14.6, 6, 6, 19, 0.9, 2.6, 0], [19.4, 10, 8, 19, 0.9, 2.6, 0], [23.9, 14, 8, 22, 1.6, 3.4, 0],
    [28.4, 24, 10, 28, 0.4, -0.6, 0], [32.9, 18, 12, 32, 0.8, 0.6, 0],
    [35.2, 20, 12, 33, 0.8, 1.0, 0], [38.2, 26, 14, 33, 0.8, 1.0, 0], [39.6, 30, 16, 36, 0.8, -2.4, 0], [46.3, 50, 20, 36, 0.8, -2.4, 0],
  ],
  floorY: -5.4,
  text: {
    tr: { hook: 'Buhar makinesi<br>nasıl çalışır?', hookSub: 'Çift etkili buhar makinesi', labels: ['Silindir', 'Piston', 'Sürgü valf', 'Biyel kolu', 'Krank', 'Volan'],
      c1: 'Silindir, sürgü valf,<br>krank ve volan', c2: 'Buhar pistonu<br><b>iki yönden</b> iter',
      s1: pill('#e8661f', '1 · Buhar alttan girer') + '<br>Piston yukarı itilir', s2: pill('#7b5fd6', '2 · Sürgü yön değiştirir') + '<br>Şimdi buhar üstten girer',
      s3: pill('#2f7fe0', '3 · Kullanılmış buhar çıkar') + '<br>Valf, öbür tarafı egzoza açar', s4: pill('#3fbf80', '4 · Krank ve volan') + '<br>Gidip gelme, dönmeye çevrilir',
      fbig: '×2', fsub: 'Çift etkili: her turda<br>iki güç darbesi', uses: ['Buharlı lokomotifler', 'Buharlı gemiler', 'Sanayi Devrimi fabrikaları', 'Su pompaları ve değirmenler'] },
    en: { hook: 'How does a steam<br>engine work?', hookSub: 'The double-acting steam engine', labels: ['Cylinder', 'Piston', 'Slide valve', 'Connecting rod', 'Crank', 'Flywheel'],
      c1: 'Cylinder, slide valve,<br>crank and flywheel', c2: 'Steam pushes the piston<br><b>both ways</b>',
      s1: pill('#e8661f', '1 · Steam enters below') + '<br>The piston is pushed up', s2: pill('#7b5fd6', '2 · The valve shifts') + '<br>Now steam enters above',
      s3: pill('#2f7fe0', '3 · Used steam exits') + '<br>The valve opens the exhaust', s4: pill('#3fbf80', '4 · Crank and flywheel') + '<br>Back-and-forth becomes rotation',
      fbig: '×2', fsub: 'Double-acting: two power<br>strokes every turn', uses: ['Steam locomotives', 'Steamships', 'Industrial Revolution mills', 'Water pumps and mills'] },
  },
  kin: t => kinAt(t),
  labels: [
    { c: '#9cc7ff', mat: null, at: [200, 330], p: [-0.95, 4.0, 0.3] },
    { c: '#ff6b6b', mat: 'red', at: [200, 620], p: k => [-0.6, k.py, 0.5] },
    { c: '#ffcf5c', mat: 'bronze', at: [880, 330], p: k => [1.45, 3.0 + k.d, 0.35] },
    { c: '#6fe0a4', mat: 'green', at: [200, 1000], p: k => [(k.pin[0]) * 0.5, (k.xh + k.pin[1]) / 2, 0.5] },
    { c: '#7fb0ff', mat: 'blue', at: [880, 1150], p: k => [k.pin[0], k.pin[1], 0.75] },
    { c: '#e6dfc8', mat: null, at: [200, 1290], p: [-2.2, -3.4, -0.8] },
  ],
  counters: [
    { label: { tr: 'Tek etkili', en: 'Single-acting' }, c: '#9cc7ff', fn: (t, L) => L === 'tr' ? '1 darbe/tur' : '1 stroke/turn' },
    { label: { tr: 'Çift etkili', en: 'Double-acting' }, c: '#ffcf5c', fn: (t, L) => L === 'tr' ? '2 darbe/tur' : '2 strokes/turn' },
  ],
  overlay(t, k, ctx) {
    const o = fade(t, 15.0, 28.5, 0.5); if (o < 0.01) return '';
    const up = k.live > 0, a = Math.abs(k.live);
    const face = up ? k.py - 0.25 : k.py + 0.25, [x0, y0] = ctx.project([-0.45, up ? face - 1.1 : face + 1.1, 1.0]), [x1, y1] = ctx.project([-0.45, face, 1.0]);
    const dir = up ? -1 : 1;
    return `<g opacity="${o * a}"><line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1 - dir * 26}" stroke="#ff9d3a" stroke-width="16" stroke-linecap="round"/><polygon points="${x1 - 24},${y1 - dir * 30} ${x1 + 24},${y1 - dir * 30} ${x1},${y1 + dir * 4}" fill="#ff9d3a"/></g>`;
  },
  sfxEvents() {
    const ev = []; let prev = kinAt(0).d;
    for (let t = 0.02; t < DURATION - 0.3; t += 1 / 120) { const d = kinAt(t).d; if (Math.sign(d) !== Math.sign(prev)) ev.push({ t, type: 'whoosh', a: 0.55, len: Math.min(0.9, 1.2 / W(t)) }); prev = d; }
    return ev;
  },
  build(ctx) {
    const { scene, mats } = ctx, M = (g, mt) => { const x = new THREE.Mesh(g, mt); x.castShadow = true; x.receiveShadow = true; return x; };
    const ironM = new THREE.MeshStandardMaterial({ color: 0x3b4452, metalness: 0.6, roughness: 0.45 });
    // cylinder (cutaway glass), covers, gas volumes
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, CYL1 - CYL0, 48, 1, true), mats.glass); cyl.position.y = (CYL0 + CYL1) / 2; scene.add(cyl);
    for (const y of [CYL0 - 0.12, CYL1 + 0.12]) { const c = M(cylY(1.12, 0.24, 48), ironM); c.position.y = y; scene.add(c); }
    S.gasM = [0, 1].map(() => new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.45, depthWrite: false }));
    S.gas = S.gasM.map(m => { const g = new THREE.Mesh(cylY(0.9, 1, 40), m); scene.add(g); return g; });
    S.piston = M(cylY(0.9, 0.5, 48), mats.red); scene.add(S.piston);
    for (const dy of [-0.13, 0.13]) { const r = M(new THREE.TorusGeometry(0.9, 0.035, 8, 48).rotateX(Math.PI / 2), mats.gold); r.position.y = dy; S.piston.add(r); }
    S.prod = M(cylY(0.1, 1, 16), mats.steel); scene.add(S.prod);
    S.xh = M(new THREE.BoxGeometry(0.8, 0.5, 0.6), mats.blue); scene.add(S.xh);
    for (const x of [-0.55, 0.55]) { const g = M(new THREE.BoxGeometry(0.12, 2.6, 0.7), ironM); g.position.set(x, 0.6, 0); scene.add(g); }
    S.cr = M(new THREE.BoxGeometry(0.22, 1, 0.22), mats.green); scene.add(S.cr);
    // crank, crankshaft, flywheel, frame
    S.crank = new THREE.Group(); S.crank.position.set(C[0], C[1], 0); scene.add(S.crank);
    const web = M(cylZ(1.25, 0.25, 40), mats.blue); web.position.z = 0.4; S.crank.add(web);
    const cpin = M(cylZ(0.14, 0.6, 16), mats.steel); cpin.position.set(0, RC, 0.45); S.crank.add(cpin);
    S.crank.add(M(cylZ(0.22, 3.2, 20), mats.steel));
    const fw = new THREE.Group(); fw.position.z = -1.0; S.crank.add(fw);
    fw.add(M(new THREE.TorusGeometry(2.25, 0.26, 16, 72), ironM));
    for (let i = 0; i < 6; i++) { const s = M(new THREE.BoxGeometry(0.16, 2.2, 0.16), ironM); s.rotation.z = i * TAU / 6; s.position.set(-Math.sin(i * TAU / 6) * 1.1, Math.cos(i * TAU / 6) * 1.1, 0); fw.add(s); }
    fw.add(M(cylZ(0.4, 0.4, 24), ironM));
    S.ecc = M(cylZ(0.5, 0.2, 32), mats.gold); scene.add(S.ecc);
    S.er = M(new THREE.BoxGeometry(0.14, 1, 0.14), mats.gold); scene.add(S.er);
    for (const z of [-1.6, 1.0]) { const p = M(new THREE.BoxGeometry(0.7, 2.4, 0.4), ironM); p.position.set(0, -3.9, z); scene.add(p); }
    const base = M(new THREE.BoxGeometry(6.0, 0.4, 3.2), ironM); base.position.set(0.8, -5.2, -0.3); scene.add(base);
    for (const x of [-0.9, 2.2]) { const col = M(cylY(0.1, 5.4, 12), ironM); col.position.set(x, -2.3, -0.7); scene.add(col); }
    // steam chest + slide valve + ports + pipes
    const chest = new THREE.Mesh(new THREE.BoxGeometry(CH1 - CH0, CYL1 - CYL0, 1.2), mats.glass); chest.position.set((CH0 + CH1) / 2, (CYL0 + CYL1) / 2, 0); scene.add(chest);
    S.chestGas = new THREE.Mesh(new THREE.BoxGeometry(CH1 - CH0 - 0.06, CYL1 - CYL0 - 0.06, 1.1), new THREE.MeshBasicMaterial({ color: 0xffd9a0, transparent: true, opacity: 0.16, depthWrite: false })); S.chestGas.position.copy(chest.position); scene.add(S.chestGas);
    const portM = new THREE.MeshStandardMaterial({ color: 0xffb070, transparent: true, opacity: 0.35, depthWrite: false });
    S.ports = [CYL1 - 0.3, CYL0 + 0.3].map(y => { const p = new THREE.Mesh(new THREE.BoxGeometry(CH0 - 0.9, 0.28, 0.6), portM.clone()); p.position.set((0.9 + CH0) / 2, y, 0); scene.add(p); return p; });
    S.valve = new THREE.Group(); scene.add(S.valve);
    const vb = M(new THREE.BoxGeometry(0.42, 1.9, 0.9), mats.bronze); vb.position.x = 1.42; S.valve.add(vb);
    const cav = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.0, 0.7), new THREE.MeshStandardMaterial({ color: 0x1a2234 })); cav.position.x = 1.22; S.valve.add(cav);
    S.vrod = M(cylY(0.07, 1, 12), mats.steel); scene.add(S.vrod);
    const inPipe = new THREE.Mesh(cylY(0.32, 2.4, 24), mats.glass); inPipe.position.set(VX, CYL1 + 1.2, 0); scene.add(inPipe);
    scene.add(new THREE.Mesh(new THREE.TubeGeometry(EXP, 40, 0.32, 14, false), mats.glass));
    S.inP = new THREE.InstancedMesh(new THREE.SphereGeometry(0.09, 8, 6), new THREE.MeshBasicMaterial({ color: 0xfff0d8 }), IN.length); scene.add(S.inP);
    S.exP = new THREE.InstancedMesh(new THREE.SphereGeometry(0.11, 8, 6), new THREE.MeshBasicMaterial({ color: 0x8fb0d8, transparent: true, opacity: 0.85 }), EX.length); scene.add(S.exP);
    S.m4 = new THREE.Matrix4();
  },
  update(k, t) {
    S.crank.rotation.z = -k.th;
    S.piston.position.y = k.py;
    setRod(S.prod, [0, k.xh, 0], [0, k.py, 0]);
    S.xh.position.set(0, k.xh, 0);
    setRod(S.cr, [0, k.xh, 0.2], [k.pin[0], k.pin[1], 0.45]);
    S.ecc.position.set(k.ec[0], k.ec[1], 0.75);
    setRod(S.er, [k.ec[0], k.ec[1], 0.75], [VX, k.vb, 0.75]);
    setRod(S.vrod, [VX, k.vb, 0.75], [VX, 3.0 + k.d - 0.95, 0]);
    S.valve.position.y = k.d;
    // gas volumes: below (0) and above (1) piston
    const lo = [CYL0, k.py - 0.25], hi = [k.py + 0.25, CYL1];
    [lo, hi].forEach(([a, b], i) => { S.gas[i].position.y = (a + b) / 2; S.gas[i].scale.y = Math.max(0.01, b - a); });
    const sb = clamp(k.live), st = clamp(-k.live);
    S.gasM[0].color.copy(USED).lerp(STEAM, sb); S.gasM[0].opacity = 0.2 + 0.4 * sb;
    S.gasM[1].color.copy(USED).lerp(STEAM, st); S.gasM[1].opacity = 0.2 + 0.4 * st;
    S.ports[0].material.color.copy(USED).lerp(STEAM, st); S.ports[1].material.color.copy(USED).lerp(STEAM, sb);
    const flow = k.th * 0.16;
    IN.forEach((q, i) => { const u = mod(q.u + flow, 1); S.m4.makeTranslation(VX + q.o[0], CYL1 + 2.4 - u * 2.4, q.o[1]); S.inP.setMatrixAt(i, S.m4); });
    const v = new THREE.Vector3();
    EX.forEach((q, i) => { const u = mod(q.u + flow * 1.2, 1); EXP.getPoint(u, v); const sc = 0.6 + 0.9 * u; S.m4.makeScale(sc, sc, sc).setPosition(v.x + q.o[0] * u, v.y, v.z + q.o[1]); S.exP.setMatrixAt(i, S.m4); });
    S.inP.instanceMatrix.needsUpdate = true; S.exP.instanceMatrix.needsUpdate = true;
  },
};
