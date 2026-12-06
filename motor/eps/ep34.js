// Hydraulic disc brake: pedal -> master cylinder -> fluid line -> floating caliper -> pads clamp a spinning, heating rotor
import { THREE, TAU, ss, clamp, fade, extrude, cylY, cylX, cylZ, setRod, TL } from '../engine.js';

const DURATION = 46;
const RD = 2.6, RDI = 1.0, DTH = 0.3, PADT = 0.16, YC = 2.2;          // rotor, pad thickness, caliper height
const PIV = [-4.2, 5.4], ARM = 1.9, ROD_AT = 0.48, MC_X0 = -2.6, MC_X1 = -1.0, MC_Y = 4.6;
const kf = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const [a, va] = K[i - 1], [b, vb] = K[i]; return va + (vb - va) * ss((t - a) / (b - a)); } return K[K.length - 1][1]; };
const PK = [[0, 0], [1.6, 0], [2.4, 1], [3.6, 1], [4.2, 0], [11.1, 0], [14.8, 0.12], [15.1, 0.12], [19.3, 0.5], [23.8, 0.62], [27.5, 1.0], [35, 1], [36, 0], [46, 0]];
const WK = [[0, 8], [1.9, 8], [3.4, 0], [4.2, 0], [6, 8], [10.8, 8], [14.5, 1.2], [24.3, 1.2], [31, 0], [36.5, 0], [38.5, 8], [46, 8]];
const HK = [[0, 0], [2.2, 0], [3.4, 0.6], [6, 0.2], [8, 0], [28, 0], [31, 1], [34, 0.9], [38, 0.4], [42, 0.15], [46, 0.1]];
const DT = 1 / 600, NT = Math.ceil((DURATION + 1) / DT), ANG = [0];
for (let i = 1; i <= NT; i++) ANG.push(ANG[i - 1] + kf((i - 0.5) * DT, WK) * DT);
const discAng = t => { const i = Math.max(0, Math.min(NT - 1, Math.floor(t / DT))); return ANG[i] + (ANG[i + 1] - ANG[i]) * (t / DT - i); };
const CONTACT = 0.62;
function kinAt(t) {
  const p = kf(t, PK), heat = kf(t, HK), gap = 0.2 * Math.max(0, 1 - p / CONTACT), press = clamp((p - CONTACT) / (1 - CONTACT));
  const pa = 0.45 * p, rod = [PIV[0] + ROD_AT * Math.sin(pa), PIV[1] - ROD_AT * Math.cos(pa)];
  const pistonX = MC_X0 + 0.25 + 0.6 * p;                              // master piston (visually amplified)
  return { t, p, heat, gap, press, pa, rod, pistonX, disc: -discAng(t), flow: 2.2 * p };
}
const rnd = (() => { let s = 21; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
const LINE = new THREE.CatmullRomCurve3([new THREE.Vector3(MC_X1, MC_Y, 0), new THREE.Vector3(0.2, 4.4, -0.3), new THREE.Vector3(0.7, 3.6, -0.9), new THREE.Vector3(0.0, YC + 0.4, -0.95)]);
const FL = [...Array(70)].map((_, i) => ({ u: i / 70, o: (rnd() - 0.5) * 0.12 }));
const COLD = new THREE.Color(0x000000), WARM = new THREE.Color(0xff3a00), HOT = new THREE.Color(0xff8a20);
let S = {};
const pill = (c, s) => `<span style="display:inline-block;padding:4px 26px;margin-bottom:10px;border-radius:40px;background:${c};color:#fff;text-shadow:none">${s}</span>`;

export default {
  id: '34',
  dur: DURATION,
  tl: { hook: [0.2, 4.3], lab: 4.7, labEnd: 10.9, arr: [11.1, 14.9], slow: [-1, -1], fact: [33.3, 38.2], cnt0: 33.3, uses: [38.4, 46.3], cta: [42.6, 46.3] },
  caps: [{ k: 'c1', t: [4.6, 10.9] }, { k: 'c2', t: [11.1, 14.9] }, { k: 's1', t: [15.05, 19.45] }, { k: 's2', t: [19.55, 23.95] }, { k: 's3', t: [24.05, 28.45] }, { k: 's4', t: [28.55, 33.0] }],
  view: { az: 0, el: 10, dist: 28, target: [-0.6, 2.0, 0] },
  cam: [
    [0, 40, 16, 30, -0.8, 1.6, 0], [4.3, 18, 12, 28, -0.8, 1.9, 0], [10.9, 10, 10, 27, -0.8, 1.9, 0],
    [14.6, 6, 8, 15, -2.6, 4.4, 0], [19.4, 14, 10, 17, -1.0, 3.8, 0], [23.9, 74, 26, 13.5, 0.0, 2.2, 0],
    [28.4, 62, 28, 14.5, 0.0, 1.8, 0], [32.9, 40, 18, 15, 0.0, 1.5, 0],
    [35.2, 20, 12, 28, -0.8, 1.9, 0], [38.2, 26, 12, 28, -0.8, 1.9, 0], [39.6, 30, 14, 31, -0.8, -2.0, 0], [46.3, 52, 18, 31, -0.8, -2.0, 0],
  ],
  floorY: -4.6,
  text: {
    tr: { hook: 'Araba nasıl<br>durur?', hookSub: 'Hidrolik disk fren', labels: ['Fren diski', 'Kaliper', 'Balatalar', 'Kaliper pistonu', 'Ana merkez', 'Fren pedalı'],
      c1: 'Pedal, hidrolik hat,<br>kaliper ve disk', c2: 'Ayağının kuvveti<br><b>sıvıyla</b> taşınır',
      s1: pill('#2f7fe0', '1 · Pedala bas') + '<br>Ana merkez pistonu sıvıyı iter', s2: pill('#7b5fd6', '2 · Basınç iletilir') + '<br>Sıvı sıkışmaz, basınç kalipere ulaşır',
      s3: pill('#e8661f', '3 · Balatalar sıkar') + '<br>Piston balataları diske bastırır', s4: pill('#d6453d', '4 · Hareket ısıya döner') + '<br>Sürtünme diski yavaşlatır ve ısıtır',
      fbig: '×30', fsub: 'Pedal kolu ×4, hidrolik ×7:<br>ayağının kuvveti yaklaşık 30 kat büyür', uses: ['Otomobiller', 'Motosikletler', 'Hidrolik disk frenli bisikletler', 'Trenler ve uçaklar'] },
    en: { hook: 'How does a car<br>stop?', hookSub: 'The hydraulic disc brake', labels: ['Brake disc', 'Caliper', 'Brake pads', 'Caliper piston', 'Master cylinder', 'Brake pedal'],
      c1: 'Pedal, hydraulic line,<br>caliper and disc', c2: 'Your foot’s force is<br>carried <b>by fluid</b>',
      s1: pill('#2f7fe0', '1 · Press the pedal') + '<br>The master piston pushes the fluid', s2: pill('#7b5fd6', '2 · Pressure travels') + '<br>Fluid can’t compress',
      s3: pill('#e8661f', '3 · Pads clamp') + '<br>The piston presses the pads on', s4: pill('#d6453d', '4 · Motion becomes heat') + '<br>Friction slows and heats the disc',
      fbig: '×30', fsub: 'Pedal lever ×4, hydraulics ×7:<br>your foot’s force grows about 30×', uses: ['Cars', 'Motorcycles', 'Bikes with hydraulic discs', 'Trains and aircraft'] },
  },
  kin: t => kinAt(t),
  labels: [
    { c: '#ff9d5a', mat: 'dark', at: [870, 1300], p: [1.6, -1.2, 0.2] },
    { c: '#ff6b6b', mat: 'red', at: [870, 330], p: [0.6, YC + 0.75, 0.6] },
    { c: '#ffcf5c', mat: 'bronze', at: [540, 230], p: k => [0.0, YC, DTH / 2 + PADT + k.gap] },
    { c: '#c9d1dc', mat: 'steel', at: [870, 560], p: k => [0, YC, -(DTH / 2 + PADT + k.gap + 0.3)] },
    { c: '#7fb0ff', mat: 'glass', at: [210, 330], p: [(MC_X0 + MC_X1) / 2, MC_Y + 0.3, 0.3] },
    { c: '#6fe0a4', mat: 'green', at: [210, 1300], p: k => [PIV[0] + ARM * Math.sin(k.pa), PIV[1] - ARM * Math.cos(k.pa), 0.2] },
  ],
  counters: [
    { label: { tr: 'Pedal kolu', en: 'Pedal lever' }, c: '#6fe0a4', fn: () => '×4' },
    { label: { tr: 'Hidrolik', en: 'Hydraulics' }, c: '#7fb0ff', fn: () => '×7' },
  ],
  overlay(t, k, ctx) {
    const o = fade(t, 19.4, 33.0, 0.5); if (o < 0.01) return '';
    const [x, y] = ctx.project([-1.8, 3.4, 0.4]), v = Math.round(10 + 90 * clamp(k.p / 1.0) * (k.p > CONTACT ? 1 : 0.35));
    return `<g opacity="${o}"><rect x="${x - 110}" y="${y - 40}" width="220" height="72" rx="36" fill="rgba(10,18,34,.85)" stroke="#7b5fd6" stroke-width="3"/><text x="${x}" y="${y + 9}" fill="#fff" font-size="32" font-weight="800" text-anchor="middle">${ctx.L === 'tr' ? 'Basınç %' + v : 'Pressure ' + v + '%'}</text></g>`;
  },
  sfxEvents() {
    const ev = []; let prev = kinAt(0);
    for (let t = 0.02; t < DURATION; t += 1 / 60) { const k = kinAt(t);
      if (k.p >= CONTACT && prev.p < CONTACT) ev.push({ t, type: 'clunk', a: 0.6 });
      prev = k; }
    ev.push({ t: 2.0, type: 'whoosh', a: 0.5, len: 1.5 }, { t: 27.0, type: 'whoosh', a: 0.45, len: 4.0 });
    return ev;
  },
  build(ctx) {
    const { scene, mats } = ctx, M = (g, mt) => { const x = new THREE.Mesh(g, mt); x.castShadow = true; x.receiveShadow = true; return x; };
    // rotor (drilled) + hub + tyre
    S.disc = new THREE.Group(); scene.add(S.disc);
    const ds = new THREE.Shape(); ds.absarc(0, 0, RD, 0, TAU, false); const hh = new THREE.Path(); hh.absarc(0, 0, RDI, 0, TAU, true); ds.holes.push(hh);
    for (let i = 0; i < 18; i++) { const h = new THREE.Path(), a = i * TAU / 18, r = 1.6 + 0.45 * (i % 2); h.absarc(r * Math.cos(a), r * Math.sin(a), 0.09, 0, TAU, true); ds.holes.push(h); }
    S.discM = new THREE.MeshStandardMaterial({ color: 0x8a919c, metalness: 0.85, roughness: 0.35, emissive: 0x000000 });
    mats.dark = S.discM;
    S.disc.add(M(extrude(ds, DTH, 0.02, 96), S.discM));
    const gs = new THREE.Shape(); gs.absarc(0, 0, RD - 0.02, 0, TAU, false); const gh = new THREE.Path(); gh.absarc(0, 0, 1.45, 0, TAU, true); gs.holes.push(gh);
    S.glowM = new THREE.MeshBasicMaterial({ color: 0xff3a00, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    for (const z of [-1, 1]) { const g = new THREE.Mesh(new THREE.ShapeGeometry(gs, 64), S.glowM); g.position.z = z * (DTH / 2 + 0.03); S.disc.add(g); }
    const hub = M(cylZ(1.05, 0.9, 48), new THREE.MeshStandardMaterial({ color: 0x3a404c, metalness: 0.7, roughness: 0.4 })); hub.position.z = 0.35; S.disc.add(hub);
    for (let i = 0; i < 5; i++) { const a = i * TAU / 5, st = M(cylZ(0.11, 0.5, 12), mats.steel); st.position.set(0.62 * Math.cos(a), 0.62 * Math.sin(a), 0.95); S.disc.add(st); }
        // caliper (floating body) + pads + piston
    S.cal = new THREE.Group(); scene.add(S.cal);
    const calM = new THREE.MeshStandardMaterial({ color: 0xd63a32, metalness: 0.4, roughness: 0.35, transparent: true }); S.calM = calM; mats.red = calM;
    for (const z of [0.62, -0.72]) { const side = M(new THREE.BoxGeometry(1.7, 1.0, 0.38), calM); side.position.set(0, YC, z); S.cal.add(side); }
    const bridge = M(new THREE.BoxGeometry(1.7, 0.42, 1.72), calM); bridge.position.set(0, YC + 0.71, -0.05); S.cal.add(bridge);
    const padM = new THREE.MeshStandardMaterial({ color: 0x5a4a3a, roughness: 0.9 }); mats.bronze = padM;
    const backM = mats.steel;
    S.padO = new THREE.Group(); S.cal.add(S.padO); S.padI = new THREE.Group(); scene.add(S.padI);
    for (const [g, sg] of [[S.padO, 1], [S.padI, -1]]) { const pad = M(new THREE.BoxGeometry(1.35, 0.72, PADT), padM); g.add(pad); const bp = M(new THREE.BoxGeometry(1.45, 0.8, 0.06), backM); bp.position.z = sg * (PADT / 2 + 0.03); g.add(bp); }
    S.piston = M(cylZ(0.3, 0.5, 32), mats.steel); scene.add(S.piston);
    const pins = M(cylX(0.06, 2.2, 10), mats.steel); pins.position.set(0, YC + 0.4, -0.05); scene.add(pins);
    // master cylinder + reservoir + pedal
    const mcM = new THREE.MeshStandardMaterial({ color: 0x9cc7ff, transparent: true, opacity: 0.25, depthWrite: false, roughness: 0.1, side: THREE.DoubleSide }); mats.glass = mcM;
    const mc = new THREE.Mesh(cylX(0.32, MC_X1 - MC_X0, 32), mcM); mc.position.set((MC_X0 + MC_X1) / 2, MC_Y, 0); scene.add(mc);
    S.fluidMC = new THREE.Mesh(cylX(0.28, 1, 24), new THREE.MeshStandardMaterial({ color: 0xe8b23a, emissive: 0x7a4a00, emissiveIntensity: 0.4, transparent: true, opacity: 0.7 })); scene.add(S.fluidMC);
    const res = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.6, 0.6), mcM); res.position.set(-1.8, MC_Y + 0.6, 0); scene.add(res);
    const resF = M(new THREE.BoxGeometry(0.84, 0.35, 0.54), new THREE.MeshStandardMaterial({ color: 0xe8b23a, transparent: true, opacity: 0.7 })); resF.position.set(-1.8, MC_Y + 0.45, 0); scene.add(resF);
    S.mcPiston = M(cylX(0.28, 0.35, 24), mats.steel); scene.add(S.mcPiston);
    S.pushrod = M(cylY(0.06, 1, 10), mats.steel); scene.add(S.pushrod);
    S.pedal = new THREE.Group(); S.pedal.position.set(PIV[0], PIV[1], 0); scene.add(S.pedal);
    const arm = M(new THREE.BoxGeometry(0.16, ARM, 0.16), mats.green); arm.position.y = -ARM / 2; S.pedal.add(arm);
    const padP = M(new THREE.BoxGeometry(0.75, 0.22, 0.6), mats.dark.clone ? new THREE.MeshStandardMaterial({ color: 0x2a3140, roughness: 0.7 }) : mats.dark); padP.position.y = -ARM; S.pedal.add(padP);
    const pv = M(cylZ(0.1, 0.6), mats.steel); S.pedal.add(pv);
    const bracket = M(new THREE.BoxGeometry(0.5, 0.5, 0.5), mats.block); bracket.position.set(PIV[0], PIV[1] + 0.35, -0.3); scene.add(bracket);
    // brake line + fluid particles
    scene.add(M(new THREE.TubeGeometry(LINE, 60, 0.09, 10, false), new THREE.MeshStandardMaterial({ color: 0x9cc7ff, transparent: true, opacity: 0.35, depthWrite: false })));
    S.fl = new THREE.InstancedMesh(new THREE.SphereGeometry(0.055, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffc24d }), FL.length); scene.add(S.fl); S.m4 = new THREE.Matrix4();
    S.heatLight = new THREE.PointLight(0xff6a1a, 0, 7); S.heatLight.position.set(0, YC - 0.3, 1.3); scene.add(S.heatLight);
    const axle = M(cylZ(0.3, 2.2), mats.steel); axle.position.set(0, 0, -0.6); scene.add(axle);
  },
  update(k, t) {
    const see = fade(t, 22.5, 33.5, 0.8); S.calM.opacity = 1 - 0.72 * see; S.calM.depthWrite = see < 0.05;
    S.disc.rotation.z = k.disc;
    const zp = DTH / 2 + PADT / 2 + k.gap;
    S.padI.position.set(0, YC, -zp); S.piston.position.set(0, YC, -zp - PADT / 2 - 0.27);
    S.cal.position.z = -k.gap * 0.0; S.padO.position.set(0, YC, zp);
    S.pedal.rotation.z = k.pa;
    setRod(S.pushrod, [k.rod[0], k.rod[1], 0], [k.pistonX - 0.17, MC_Y, 0]);
    S.mcPiston.position.set(k.pistonX, MC_Y, 0);
    const fl = MC_X1 - (k.pistonX + 0.17); S.fluidMC.position.set(k.pistonX + 0.17 + fl / 2, MC_Y, 0); S.fluidMC.scale.x = Math.max(0.05, fl);
    FL.forEach((q, i) => { const u = ((q.u + k.flow * 0.12) % 1 + 1) % 1, p = LINE.getPoint(u); S.m4.makeTranslation(p.x + q.o, p.y + q.o, p.z); S.fl.setMatrixAt(i, S.m4); });
    S.fl.instanceMatrix.needsUpdate = true;
    const h = k.heat, c = new THREE.Color().copy(COLD).lerp(WARM, Math.min(1, h * 1.2)).lerp(HOT, Math.max(0, h - 0.75) * 2);
    S.glowM.color.copy(c); S.glowM.opacity = Math.min(0.55, h * 0.6); S.heatLight.intensity = 18 * h;
  },
};
