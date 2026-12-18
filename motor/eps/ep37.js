// Single-plate dry clutch (axis vertical): flywheel + cover + pressure plate + diaphragm spin with the engine,
// the friction disc and gearbox shaft spin only when clamped; pedal -> fork -> release bearing -> fingers -> plate lifts
import { THREE, TAU, ss, clamp, fade, mod, gearGeo, cylY, setRod } from '../engine.js';

const DURATION = 46;
const FW_Y = -2.4, FW_T = 0.5, FW_TOP = FW_Y + FW_T / 2, DSK_T = 0.24, PP_T = 0.34, LIFT = 0.42;
const GB_Y = 3.1, PIV = [-2.45, -0.15];
const kf = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const [a, va] = K[i - 1], [b, vb] = K[i]; return va + (vb - va) * ss((t - a) / (b - a)); } return K[K.length - 1][1]; };
const PK = [[0, 0], [1.4, 0], [2.0, 1], [3.0, 1], [3.9, 0], [19.9, 0], [21.0, 1], [28.7, 1], [29.4, 0.6], [32.2, 0.3], [32.8, 0], [46, 0]];
const WE = t => 4 + (1.6 - 4) * ss((t - 11.0) / 3.6) + (4 - 1.6) * ss((t - 33.0) / 2.0);
const clampF = p => clamp(1 - p / 0.62);                               // 1 = fully clamped, 0 = released
const DT = 1 / 600, NT = Math.ceil((DURATION + 1) / DT), SIM = [[0, 0, 1, 0]];  // [thetaE, thetaO, ratio, slipHeat]
for (let i = 1; i <= NT; i++) {
  const t = (i - 0.5) * DT, [te, to, r, h] = SIM[i - 1], c = clampF(kf(t, PK)), we = WE(t);
  const nr = clamp(r + (4.5 * c * c * (1 - r) - 1.6 * (1 - c) * r) * DT * (we / 4 + 0.4));
  const slip = c * (1 - r);
  SIM.push([te + we * DT, to + r * we * DT, c > 0.98 ? Math.min(1, nr + 0.02) : nr, clamp(h + (2.2 * slip - 0.35 * h) * DT)]);
}
const at = (t, j) => { t = Math.max(0, t); const i = Math.min(NT - 1, Math.floor(t / DT)); return SIM[i][j] + (SIM[i + 1][j] - SIM[i][j]) * (t / DT - i); };
function kinAt(t) {
  const p = kf(t, PK), lift = LIFT * clamp((p - 0.12) / 0.6), c = clampF(p);
  const ppBot = FW_TOP + DSK_T + lift, dskY = FW_TOP + DSK_T / 2 + lift * 0.45;
  const yOut = ppBot + PP_T, yIn = -0.55 - 0.7 * p;                     // diaphragm finger ends
  const brg = yIn + 0.19 + 0.07 * (1 - p);
  return { t, p, lift, c, ppBot, dskY, yOut, yIn, brg, te: at(t, 0), to: at(t, 1), r: at(t, 2), heat: at(t, 3) };
}
let S = {};
const pill = (c, s) => `<span style="display:inline-block;padding:4px 26px;margin-bottom:10px;border-radius:40px;background:${c};color:#fff;text-shadow:none">${s}</span>`;

export default {
  id: '37',
  dur: DURATION,
  tl: { hook: [0.2, 4.3], lab: 4.7, labEnd: 10.9, arr: [11.1, 14.9], slow: [-1, -1], fact: [33.3, 38.2], cnt0: 33.3, uses: [38.4, 46.3], cta: [42.6, 46.3] },
  caps: [{ k: 'c1', t: [4.6, 10.9] }, { k: 'c2', t: [11.1, 14.9] }, { k: 's1', t: [15.05, 19.45] }, { k: 's2', t: [19.55, 23.95] }, { k: 's3', t: [24.05, 28.45] }, { k: 's4', t: [28.55, 33.0] }],
  view: { az: 0, el: 18, dist: 34, target: [-0.4, -0.4, 0] },
  cam: [
    [0, 30, 24, 34, -0.4, -0.2, 0], [4.3, 20, 18, 33, -0.4, -0.2, 0], [10.9, 12, 14, 32, -0.4, -0.2, 0],
    [14.6, 8, 10, 21, 0, -1.4, 0], [19.4, 16, 14, 21, -0.6, -1.0, 0], [23.9, 24, 14, 30, -0.4, 0.2, 0],
    [28.4, 10, 8, 19, 0, -1.7, 0], [32.9, 16, 14, 30, -0.4, -0.2, 0],
    [35.2, 20, 16, 34, -0.4, 0.2, 0], [38.2, 26, 18, 34, -0.4, 0.2, 0], [39.6, 30, 20, 38, -0.4, -2.6, 0], [46.3, 50, 24, 38, -0.4, -2.6, 0],
  ],
  floorY: -5.0,
  text: {
    tr: { hook: 'Debriyaj ne<br>işe yarar?', hookSub: 'Kuru tek plakalı debriyaj', labels: ['Volan', 'Debriyaj balatası', 'Baskı plakası', 'Diyafram yay', 'Debriyaj bilyası', 'Şanzıman mili'],
      c1: 'Motor tarafı ve<br>şanzıman tarafı', c2: 'Bağlantıyı<br><b>sürtünme</b> kurar',
      s1: pill('#3fbf80', '1 · Bağlı') + '<br>Yay, balatayı volana sıkıştırır', s2: pill('#2f7fe0', '2 · Pedala bas') + '<br>Bilya yayı iter, plaka açılır',
      s3: pill('#7b5fd6', '3 · Şanzıman durur') + '<br>Motor döner, vites rahatça değişir', s4: pill('#e8661f', '4 · Yavaşça bırak') + '<br>Balata kayarak hızı eşitler',
      fbig: '500 kg', fsub: 'Diyafram yay balatayı yaklaşık<br>500 kg kuvvetle sıkıştırır', uses: ['Manuel vitesli otomobiller', 'Kamyon ve otobüsler', 'Traktörler', 'Motosikletler'] },
    en: { hook: 'What does a<br>clutch do?', hookSub: 'The single-plate dry clutch', labels: ['Flywheel', 'Clutch disc', 'Pressure plate', 'Diaphragm spring', 'Release bearing', 'Gearbox shaft'],
      c1: 'An engine side and<br>a gearbox side', c2: 'The link is made<br>by <b>friction</b>',
      s1: pill('#3fbf80', '1 · Engaged') + '<br>The spring clamps the disc', s2: pill('#2f7fe0', '2 · Press the pedal') + '<br>The bearing pushes, the plate lifts',
      s3: pill('#7b5fd6', '3 · Gearbox stops') + '<br>The engine runs, gears change easily', s4: pill('#e8661f', '4 · Release slowly') + '<br>The disc slips, speeds match',
      fbig: '500 kg', fsub: 'The diaphragm spring clamps<br>the disc with about 500 kg', uses: ['Manual cars', 'Trucks and buses', 'Tractors', 'Motorcycles'] },
  },
  kin: t => kinAt(t),
  labels: [
    { c: '#c9d1dc', mat: null, at: [880, 1300], p: [2.4, FW_Y, 0.6] },
    { c: '#ff9d5a', mat: 'bronze', at: [200, 1160], p: k => [-1.9, k.dskY, 0.6] },
    { c: '#7fb0ff', mat: 'blue', at: [880, 1060], p: k => [1.9, k.ppBot + PP_T / 2, 0.6] },
    { c: '#ffcf5c', mat: 'gold', at: [200, 820], p: k => [-0.9, (k.yIn + k.yOut) / 2 + 0.1, 0.7] },
    { c: '#6fe0a4', mat: 'green', at: [880, 640], p: k => [0.55, k.brg, 0.3] },
    { c: '#e6dfc8', mat: 'steel', at: [200, 330], p: [0, 1.7, 0.2] },
  ],
  counters: [
    { label: { tr: 'Sıkma kuvveti', en: 'Clamp force' }, c: '#ffcf5c', fn: () => '≈ 5 kN' },
    { label: { tr: 'Plaka açılması', en: 'Plate travel' }, c: '#7fb0ff', fn: (t, L) => L === 'tr' ? '≈ 1,5 mm' : '≈ 1.5 mm' },
  ],
  overlay(t, k, ctx) {
    const o = fade(t, 15.0, 33.0, 0.5); if (o < 0.01) return '';
    const e = 1200, g = Math.round(e * k.r / 10) * 10, f = v => ctx.L === 'tr' ? v.toLocaleString('de-DE') : v.toLocaleString('en-US');
    const tag = (x, y, c, a, b) => `<rect x="${x - 150}" y="${y - 40}" width="300" height="76" rx="38" fill="rgba(10,18,34,.85)" stroke="${c}" stroke-width="3"/><text x="${x}" y="${y + 10}" fill="#fff" font-size="30" font-weight="800" text-anchor="middle">${a} <tspan fill="${c}">${b}</tspan></text>`;
    return `<g opacity="${o}">${tag(220, 470, '#ff9d5a', ctx.L === 'tr' ? 'Motor' : 'Engine', f(e) + ' rpm')}${tag(860, 470, g < 30 ? '#ff4d5e' : '#6fe0a4', ctx.L === 'tr' ? 'Şanzıman' : 'Gearbox', f(g) + ' rpm')}</g>`;
  },
  sfxEvents() {
    const ev = [{ t: 0.3, type: 'hum', a: 0.22, len: 45.4, f: 55 }]; let prev = kinAt(0);
    for (let t = 0.02; t < DURATION; t += 1 / 60) { const k = kinAt(t);
      if (k.c < 0.5 && prev.c >= 0.5) ev.push({ t, type: 'clunk', a: 0.5 });
      if (k.c >= 0.5 && prev.c < 0.5) ev.push({ t, type: 'thump', a: 0.5 });
      prev = k; }
    return ev;
  },
  build(ctx) {
    const { scene, mats } = ctx, M = (g, mt) => { const x = new THREE.Mesh(g, mt); x.castShadow = true; x.receiveShadow = true; return x; }, at3 = (m, x, y, z) => { m.position.set(x, y, z); return m; };
    // engine group: crank, flywheel, cover, pressure plate, diaphragm (all spin with the engine)
    S.eng = new THREE.Group(); scene.add(S.eng);
    S.eng.add(at3(M(cylY(0.35, 2.2), mats.steel), 0, -3.6, 0));
    const web = M(new THREE.BoxGeometry(1.2, 0.35, 0.5), mats.dark); web.position.set(0.4, -4.0, 0); S.eng.add(web);
    const fwM = new THREE.MeshStandardMaterial({ color: 0x6b7380, metalness: 0.85, roughness: 0.3 });
    const fw = M(cylY(2.6, FW_T, 72), fwM); fw.position.y = FW_Y; S.eng.add(fw);
    const ring = M(gearGeo(90, 0.06, 0.32, 0).rotateX(Math.PI / 2), mats.steel); ring.position.y = FW_Y; S.eng.add(ring);
    for (let i = 0; i < 6; i++) { const a = i * TAU / 6, b = M(cylY(0.13, 0.12, 12), mats.gold); b.position.set(2.3 * Math.cos(a), FW_TOP + 0.06, 2.3 * Math.sin(a)); S.eng.add(b); }
    S.pp = new THREE.Group(); S.eng.add(S.pp);
    const pp = M(new THREE.CylinderGeometry(2.2, 2.2, PP_T, 72), mats.blue); S.pp.add(pp);
    const ppHole = M(cylY(1.05, PP_T + 0.02, 40), mats.dark); S.pp.add(ppHole);
    for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + 0.3, lug = M(new THREE.BoxGeometry(0.4, PP_T, 0.4), mats.blue); lug.position.set(2.35 * Math.cos(a), 0, 2.35 * Math.sin(a)); S.pp.add(lug); }
    const covM = new THREE.MeshStandardMaterial({ color: 0x9cc7ff, transparent: true, opacity: 0.13, depthWrite: false, roughness: 0.15, side: THREE.DoubleSide });
    const cov = new THREE.Mesh(new THREE.CylinderGeometry(2.7, 2.7, 1.55, 64, 1, true), covM); cov.position.y = FW_TOP + 0.78; S.eng.add(cov);
    const covTop = new THREE.Mesh(new THREE.RingGeometry(1.55, 2.7, 64).rotateX(-Math.PI / 2), covM); covTop.position.y = FW_TOP + 1.55; S.eng.add(covTop);
    S.fing = []; for (let i = 0; i < 18; i++) { const g = new THREE.Group(); g.rotation.y = i * TAU / 18; S.eng.add(g); const f = M(new THREE.BoxGeometry(1, 0.06, 0.42), mats.gold); g.add(f); S.fing.push(f); }
    S.dring = M(new THREE.TorusGeometry(1.95, 0.07, 8, 64).rotateX(Math.PI / 2), mats.gold); S.eng.add(S.dring);
    // gearbox group: disc + input shaft + gears
    S.out = new THREE.Group(); scene.add(S.out);
    S.disc = new THREE.Group(); S.out.add(S.disc);
    const lin = M(new THREE.CylinderGeometry(2.15, 2.15, DSK_T, 72), new THREE.MeshStandardMaterial({ color: 0x6a4a32, roughness: 0.85 })); S.disc.add(lin); mats.bronze = lin.material;
    S.heatM = new THREE.MeshBasicMaterial({ color: 0xff5010, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
    const glow = new THREE.Mesh(new THREE.CylinderGeometry(2.17, 2.17, DSK_T + 0.02, 72, 1, true), S.heatM); S.disc.add(glow);
    const core = M(cylY(1.15, DSK_T + 0.04, 40), mats.steel); S.disc.add(core);
    for (let i = 0; i < 6; i++) { const a = i * TAU / 6, sp = M(new THREE.CylinderGeometry(0.12, 0.12, 0.45, 12).rotateX(Math.PI / 2), mats.green); sp.position.set(0.75 * Math.cos(a), 0, 0.75 * Math.sin(a)); sp.rotation.y = -a; S.disc.add(sp); }
    const hub = M(cylY(0.42, 0.6, 24), mats.steel); S.disc.add(hub);
    const shaft = M(cylY(0.22, 6.0, 20), mats.block); shaft.position.y = 0.8; S.out.add(shaft); mats.steel2 = shaft.material;
    for (let i = 0; i < 8; i++) { const a = i * TAU / 8, sp = M(new THREE.BoxGeometry(0.06, 0.9, 0.06), mats.steel); sp.position.set(0.23 * Math.cos(a), -1.75, 0.23 * Math.sin(a)); S.out.add(sp); }
    const g1 = M(gearGeo(16, 0.15, 0.45, 0.2).rotateX(Math.PI / 2), mats.purple); g1.position.y = GB_Y; S.out.add(g1);
    S.cs = new THREE.Group(); S.cs.position.set(2.4, 0, 0); scene.add(S.cs);
    const g2 = M(gearGeo(16, 0.15, 0.45, 0.2).rotateX(Math.PI / 2), mats.purple); g2.position.y = GB_Y; g2.rotation.y = TAU / 32; S.cs.add(g2);
    S.cs.add(at3(M(cylY(0.18, 2.4, 16), mats.steel), 0, GB_Y, 0));
    const box = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.9, 3.0), new THREE.MeshStandardMaterial({ color: 0xb79cff, transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide })); box.position.set(1.2, GB_Y, 0); scene.add(box);
    // release bearing + fork + actuator
    S.brg = M(new THREE.CylinderGeometry(0.62, 0.62, 0.3, 32), mats.green); scene.add(S.brg);
    S.fork = M(new THREE.BoxGeometry(1, 0.16, 0.34), mats.red); scene.add(S.fork);
    const pv = M(new THREE.SphereGeometry(0.16, 16, 12), mats.steel); pv.position.set(PIV[0], PIV[1] - 0.12, 0); scene.add(pv);
    const pvPost = M(cylY(0.08, 4.3, 12), mats.steel); pvPost.position.set(PIV[0], PIV[1] - 2.3, 0); scene.add(pvPost);
    S.act = M(cylY(0.07, 1, 10), mats.steel); scene.add(S.act);
    const actC = M(cylY(0.22, 1.1, 20), mats.dark); actC.position.set(-3.85, -1.75, 0); scene.add(actC);
  },
  update(k) {
    S.eng.rotation.y = -k.te; S.out.rotation.y = -k.to; S.cs.rotation.y = k.to;
    S.pp.position.y = k.ppBot + PP_T / 2;
    S.disc.position.y = k.dskY;
    const rIn = 0.7, rOut = 1.95, L = Math.hypot(rOut - rIn, k.yOut - k.yIn);
    S.fing.forEach(f => { f.position.set((rIn + rOut) / 2, (k.yIn + k.yOut) / 2, 0); f.rotation.z = Math.atan2(k.yOut - k.yIn, rOut - rIn); f.scale.x = L; });
    S.dring.position.y = k.yIn + (k.yOut - k.yIn) * ((1.95 - rIn) / (rOut - rIn)) + 0.0;
    S.brg.position.y = k.brg;
    const inner = [-0.6, k.brg + 0.2], d = [inner[0] - PIV[0], inner[1] - PIV[1]], outer = [PIV[0] - d[0] * 0.6, PIV[1] - d[1] * 0.6];
    setRod(S.act, [outer[0], -1.2, 0], [outer[0], outer[1] - 0.05, 0]);
    S.fork.position.set((inner[0] + outer[0]) / 2, (inner[1] + outer[1]) / 2, 0); S.fork.rotation.z = Math.atan2(inner[1] - outer[1], inner[0] - outer[0]); S.fork.scale.x = Math.hypot(inner[0] - outer[0], inner[1] - outer[1]);
    S.heatM.opacity = Math.min(0.8, k.heat * 1.4);
  },
};
