// Four-stroke (Otto) engine: piston, crank, DOHC cams with real profiles, timing belt, valves, spark, gas particles
import { THREE, TAU, ss, mod, fade, extrude, capsuleShape, cylY, cylZ, setRod, fmtN, TL } from '../engine.js';

const DURATION = 46;
const CY = -3.0, R = 1.0, LR = 3.4, PH = 1.1, BORE = 1.05;
const wristY = th => CY + R * Math.cos(th) + Math.sqrt(LR * LR - (R * Math.sin(th)) ** 2);
const TOP0 = wristY(0) + 0.25 + PH / 2, YH = TOP0 + 0.22;          // deck (head) height; clearance 0.22 -> ratio ~10:1
const VX = 0.6, VR = 0.33, CAMRB = 0.35, CAMH = 0.3, YCAM = YH + 1.75 + CAMRB, ZBELT = -1.3, RCP = 0.24, RCAM = 0.48;

// ---- crank angle schedule: fast, slow walk through the 4 strokes (each stroke = 4.5 s), fast again
const WF = 7.0, WS = Math.PI / 4.5;
const omega = t => { const a = ss((t - 10.8) / 3.8), b = ss((t - 33.0) / 2.0); return WF + (WS - WF) * a + (WF - WS) * b; };
const DT = 1 / 600, NT = Math.ceil((DURATION + 1) / DT), TH = [0];
for (let i = 1; i <= NT; i++) TH.push(TH[i - 1] + omega((i - 0.5) * DT) * DT);
const rawTh = t => { const i = Math.max(0, Math.min(NT - 1, Math.floor(t / DT))); return TH[i] + (TH[i + 1] - TH[i]) * (t / DT - i); };
const SHIFT = Math.ceil(rawTh(15.0) / (2 * TAU)) * 2 * TAU - rawTh(15.0);
const theta = t => rawTh(t) + SHIFT;                                  // theta(15) = 4*pi*N  (TDC, start of intake)

// ---- cams: flat-tappet lift from the actual profile
const PROF = []; for (let i = 0; i < 720; i++) { const a = i / 720 * TAU - Math.PI, l = Math.abs(a) < Math.PI / 4 ? Math.pow(Math.cos(2 * a), 1.5) : 0, r = CAMRB + CAMH * l; PROF.push([r * Math.cos(a), r * Math.sin(a)]); }
const down = psi => { const c = Math.cos(psi), s = Math.sin(psi); let m = -1e9; for (const [x, y] of PROF) { const yy = -(x * s + y * c); if (yy > m) m = yy; } return m - CAMRB; };
const PHI_I = Math.PI / 4, PHI_E = 1.75 * Math.PI;                    // cam angle (= crank/2) at peak lift
const camRot = (th, peak) => -(th / 2 - peak) - Math.PI / 2;          // lobe points straight down at peak
const STROKE = th => Math.floor(mod(th, 2 * TAU) / Math.PI);          // 0 intake, 1 compression, 2 power, 3 exhaust

// ---- timing belt: convex hull of crank pulley and two cam pulleys
const PUL = [[0, CY, RCP], [-VX, YCAM, RCAM], [VX, YCAM, RCAM]];
const HULL = (() => { const pts = []; for (const [x, y, r] of PUL) for (let i = 0; i < 160; i++) { const a = i / 160 * TAU; pts.push([x + (r + 0.06) * Math.cos(a), y + (r + 0.06) * Math.sin(a)]); }
  pts.sort((p, q) => p[0] - q[0] || p[1] - q[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = []; for (const p of pts) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (const p of pts.slice().reverse()) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
  const h = lo.slice(0, -1).concat(up.slice(0, -1)), cum = [0]; for (let i = 1; i <= h.length; i++) cum.push(cum[i - 1] + Math.hypot(h[i % h.length][0] - h[i - 1][0], h[i % h.length][1] - h[i - 1][1])); return { h, cum, L: cum[h.length] }; })();
const beltPt = s => { s = mod(s, HULL.L); let i = 0; while (HULL.cum[i + 1] < s) i++; const a = HULL.h[i], b = HULL.h[(i + 1) % HULL.h.length], u = (s - HULL.cum[i]) / (HULL.cum[i + 1] - HULL.cum[i]); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; };

// ---- gas particles
const rnd = (() => { let s = 11; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
const GAS = [...Array(240)].map(() => ({ u: rnd(), r: Math.sqrt(rnd()) * 0.92, a: rnd() * TAU, f: 4 + rnd() * 5, p: rnd() * TAU }));
const PORT = [...Array(60)].map(() => ({ u: rnd(), o: (rnd() - 0.5) * 0.22, p: rnd() * TAU }));
const portCurve = side => new THREE.CatmullRomCurve3([new THREE.Vector3(side * VX, YH + 0.05, 0), new THREE.Vector3(side * (VX + 0.15), YH + 0.55, 0), new THREE.Vector3(side * 1.6, YH + 0.95, 0), new THREE.Vector3(side * 2.6, YH + 1.05, 0)]);
const CI = portCurve(-1), CE = portCurve(1);
const C = { fresh: new THREE.Color(0x4da3ff), hot: new THREE.Color(0xa98bff), flash: new THREE.Color(0xfff1a8), fire: new THREE.Color(0xff7a2a), burnt: new THREE.Color(0xb8452f), exh: new THREE.Color(0x9aa5b5) };
function gasColor(th, out) {
  const m = mod(th, 2 * TAU), k = Math.floor(m / Math.PI), f = (m - k * Math.PI) / Math.PI;
  if (k === 0) return out.copy(C.fresh);
  if (k === 1) return out.copy(C.fresh).lerp(C.hot, f);
  if (k === 2) return f < 0.25 ? out.copy(C.flash).lerp(C.fire, f / 0.25) : out.copy(C.fire).lerp(C.burnt, (f - 0.25) / 0.75);
  return out.copy(C.exh);
}

const NAMES = { tr: ['Emme', 'Sıkıştırma', 'Ateşleme', 'Egzoz'], en: ['Intake', 'Compression', 'Power', 'Exhaust'] };
const SCOL = ['#4da3ff', '#a98bff', '#ff8a3d', '#9aa5b5'];
let S = {};

export default {
  id: '32',
  dur: DURATION,
  tl: { hook: [0.2, 4.3], lab: 4.7, labEnd: 10.9, arr: [11.1, 14.9], slow: [-1, -1], fact: [33.3, 38.2], cnt0: 33.3, uses: [38.4, 46.3], cta: [42.6, 46.3] },
  caps: [
    { k: 'c1', t: [4.6, 10.9] }, { k: 'c2', t: [11.1, 14.9] },
    { k: 's1', t: [15.05, 19.45] }, { k: 's2', t: [19.55, 23.95] }, { k: 's3', t: [24.05, 28.45] }, { k: 's4', t: [28.55, 33.0] },
  ],
  cam: [
    [0, 35, 18, 31, 0, 0.6, 0], [4.3, -18, 12, 27, 0, 0.3, 0], [10.9, -8, 9, 26, 0, 0.3, 0],
    [14.6, -6, 6, 15, 0, 3.0, 0], [19.4, -16, 6, 14.5, 0, 3.1, 0], [24.0, -4, 4, 14, 0, 3.2, 0], [28.5, 10, 6, 14.5, 0, 3.1, 0], [33.0, 14, 8, 15, 0, 3.0, 0],
    [35.2, 30, 15, 28, 0, 0.6, 0], [38.2, 38, 15, 28, 0, 0.6, 0], [39.6, 44, 16, 35, 0, -3.4, 0], [46.3, 68, 20, 35, 0, -3.4, 0],
  ],
  view: { az: 0, el: 12, dist: 28, target: [0, 0.3, 0] },
  floorY: -5.3,
  text: {
    tr: { hook: 'Arabanın motoru tek<br>çevrimde ne yapar?', hookSub: '4 zamanlı motor (Otto çevrimi)',
      labels: ['Emme supabı', 'Buji', 'Egzoz supabı', 'Kam mili', 'Piston', 'Krank mili'],
      c1: 'Her parça milimetrik<br>zamanlamayla çalışır', c2: 'Bir çevrim = <b>4 zaman</b><br>= krankın <b>2 turu</b>',
      s1: '<span style="display:inline-block;padding:4px 26px;margin-bottom:10px;border-radius:40px;background:#2f7fe0;color:#fff;text-shadow:none">1 · Emme</span><br>Piston iner, karışım dolar', s2: '<span style="display:inline-block;padding:4px 26px;margin-bottom:10px;border-radius:40px;background:#7b5fd6;color:#fff;text-shadow:none">2 · Sıkıştırma</span><br>Supaplar kapalı, karışım sıkışır',
      s3: '<span style="display:inline-block;padding:4px 26px;margin-bottom:10px;border-radius:40px;background:#e8661f;color:#fff;text-shadow:none">3 · Ateşleme</span><br>Buji çakar, patlama pistonu iter', s4: '<span style="display:inline-block;padding:4px 26px;margin-bottom:10px;border-radius:40px;background:#5f6b7d;color:#fff;text-shadow:none">4 · Egzoz</span><br>Yanmış gaz dışarı atılır',
      fbig: '2 : 1', fsub: 'Kam mili krankın yarı hızında döner:<br>her supap iki turda bir açılır',
      uses: ['Otomobiller', 'Motosikletler', 'Jeneratörler', 'Çim biçme makineleri'] },
    en: { hook: 'What does an engine<br>do in one cycle?', hookSub: 'The four-stroke engine',
      labels: ['Intake valve', 'Spark plug', 'Exhaust valve', 'Camshaft', 'Piston', 'Crankshaft'],
      c1: 'Every part moves<br>in precise timing', c2: 'One cycle = <b>4 strokes</b><br>= <b>2 crank turns</b>',
      s1: '<span style="display:inline-block;padding:4px 26px;margin-bottom:10px;border-radius:40px;background:#2f7fe0;color:#fff;text-shadow:none">1 · Intake</span><br>Piston drops, mixture flows in', s2: '<span style="display:inline-block;padding:4px 26px;margin-bottom:10px;border-radius:40px;background:#7b5fd6;color:#fff;text-shadow:none">2 · Compression</span><br>Valves shut, mixture squeezed',
      s3: '<span style="display:inline-block;padding:4px 26px;margin-bottom:10px;border-radius:40px;background:#e8661f;color:#fff;text-shadow:none">3 · Power</span><br>Spark fires, piston driven down', s4: '<span style="display:inline-block;padding:4px 26px;margin-bottom:10px;border-radius:40px;background:#5f6b7d;color:#fff;text-shadow:none">4 · Exhaust</span><br>Burnt gas is pushed out',
      fbig: '2 : 1', fsub: 'The camshaft turns at half crank speed:<br>each valve opens once every two turns',
      uses: ['Cars', 'Motorcycles', 'Generators', 'Lawn mowers'] },
  },
  kin(t) {
    const th = theta(t), w = wristY(th), top = w + 0.25 + PH / 2;
    const pI = camRot(th, PHI_I), pE = camRot(th, PHI_E);
    return { t, th, w, top, pin: [R * Math.sin(th), CY + R * Math.cos(th)], pI, pE, lI: Math.max(0, down(pI)), lE: Math.max(0, down(pE)) };
  },
  labels: [
    { c: '#7fb0ff', mat: 'blue', at: [210, 330], p: k => [-VX - 0.25, YH - k.lI + 0.3, 0.2] },
    { c: '#ffcf5c', mat: 'gold', at: [540, 230], p: [0, YH + 1.1, 0.6] },
    { c: '#ff9d8a', mat: 'red', at: [870, 330], p: k => [VX + 0.25, YH - k.lE + 0.3, 0.2] },
    { c: '#c9d1dc', mat: 'dark', at: [210, 560], p: [-VX - 0.45, YCAM + 0.2, 0.3] },
    { c: '#e6e9ef', mat: 'steel', at: [870, 1250], p: k => [0.95, k.top - 0.4, 0.3] },
    { c: '#ffcf5c', mat: 'bronze', at: [210, 1450], p: [0, CY, 0.7] },
  ],
  counters: [
    { label: { tr: 'Krank mili', en: 'Crankshaft' }, c: '#ffcf5c', fn: (t, L, k) => fmtN((k.th - theta(TL.cnt0)) / TAU * (t > TL.cnt0 ? 1 : 0), 2, L) + (L === 'tr' ? ' tur' : ' turns') },
    { label: { tr: 'Kam mili', en: 'Camshaft' }, c: '#c9d1dc', fn: (t, L, k) => fmtN((k.th - theta(TL.cnt0)) / TAU / 2 * (t > TL.cnt0 ? 1 : 0), 2, L) + (L === 'tr' ? ' tur' : ' turns') },
  ],
  overlay(t, k, ctx) {
    const o = fade(t, 11.1, 33.0, 0.5); if (o < 0.01) return '';
    const cx = 540, cy = 290, r = 100, m = mod(k.th, 2 * TAU), names = NAMES[ctx.L];
    let s = `<g opacity="${o}"><circle cx="${cx}" cy="${cy}" r="${r + 24}" fill="rgba(10,18,34,.78)"/>`;
    for (let i = 0; i < 4; i++) {
      const a0 = -Math.PI / 2 + i * Math.PI / 2, a1 = a0 + Math.PI / 2, act = STROKE(k.th) === i;
      const p0 = [cx + r * Math.cos(a0), cy + r * Math.sin(a0)], p1 = [cx + r * Math.cos(a1), cy + r * Math.sin(a1)];
      s += `<path d="M ${p0[0]} ${p0[1]} A ${r} ${r} 0 0 1 ${p1[0]} ${p1[1]}" fill="none" stroke="${SCOL[i]}" stroke-width="${act ? 26 : 14}" opacity="${act ? 1 : 0.45}"/>`;
      const am = (a0 + a1) / 2, lr = r - 40;
      s += `<text x="${cx + lr * Math.cos(am)}" y="${cy + lr * Math.sin(am) + 9}" fill="#fff" font-size="22" font-weight="${act ? 800 : 600}" text-anchor="middle" opacity="${act ? 1 : 0.6}">${i + 1}</text>`;
    }
    const ap = -Math.PI / 2 + m / 2, tip = [cx + (r + 14) * Math.cos(ap), cy + (r + 14) * Math.sin(ap)];
    s += `<line x1="${cx}" y1="${cy}" x2="${tip[0]}" y2="${tip[1]}" stroke="#ffcf5c" stroke-width="7" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="12" fill="#ffcf5c"/>`;
    s += `<text x="${cx}" y="${cy + r + 70}" fill="${SCOL[STROKE(k.th)]}" font-size="34" font-weight="800" text-anchor="middle" style="paint-order:stroke;stroke:#0b1220;stroke-width:6px">${Math.round(m * 180 / Math.PI)}° · ${names[STROKE(k.th)]}</text></g>`;
    return s;
  },
  build(ctx) {
    const { scene, mats } = ctx, M = (g, mt) => { const x = new THREE.Mesh(g, mt); x.castShadow = true; x.receiveShadow = true; return x; };
    // crank, counterweights, flywheel, crank pulley
    S.crank = new THREE.Group(); S.crank.position.y = CY; scene.add(S.crank);
    for (const z of [-0.45, 0.45]) {
      const cw = new THREE.Shape(); cw.absarc(0, 0, 1.45, Math.PI * 1.15, Math.PI * 1.85, false); cw.absarc(0, 0, 0.55, -0.3, Math.PI + 0.3, false);
      const web = M(extrude(cw, 0.22), mats.bronze); web.position.z = z; S.crank.add(web);
      const arm = M(extrude(capsuleShape(R, 0.45), 0.22), mats.bronze); arm.rotation.z = Math.PI / 2; arm.position.z = z; S.crank.add(arm);
    }
    const cpin = M(cylZ(0.24, 1.1), mats.steel); cpin.position.y = R; S.crank.add(cpin);
    const main = M(cylZ(0.3, 3.6), mats.steel); main.position.z = -1.0; S.crank.add(main);
    const fw = new THREE.Shape(); fw.absarc(0, 0, 1.75, 0, TAU, false); for (let i = 0; i < 6; i++) { const h = new THREE.Path(), a = i * TAU / 6; h.absarc(1.05 * Math.cos(a), 1.05 * Math.sin(a), 0.36, 0, TAU, true); fw.holes.push(h); }
    const fly = M(extrude(fw, 0.32, 0.03, 48), mats.dark); fly.position.z = -2.4; S.crank.add(fly);
    const cpul = M(cylZ(RCP, 0.3, 24), mats.dark); cpul.position.z = ZBELT - CY * 0; cpul.position.set(0, 0, ZBELT); S.crank.add(cpul);
    // connecting rod
    const rs = new THREE.Shape(); rs.absarc(0, 0, 0.5, Math.PI * 0.85, Math.PI * 2.15, false); rs.absarc(0, LR, 0.32, Math.PI * 0.1, Math.PI * 0.9, false); rs.closePath();
    for (const [x, y, rr] of [[0, 0, 0.25], [0, LR, 0.15]]) { const h = new THREE.Path(); h.absarc(x, y, rr, 0, TAU, true); rs.holes.push(h); }
    S.rod = M(extrude(rs, 0.42), mats.blue); scene.add(S.rod);
    // piston
    S.piston = new THREE.Group(); scene.add(S.piston);
    const pb = M(cylY(1.0, PH, 48), mats.steel); pb.position.y = 0.25; S.piston.add(pb);
    for (const y of [0.55, 0.66, 0.77]) { const rg = M(new THREE.TorusGeometry(1.005, 0.025, 8, 48).rotateX(Math.PI / 2), mats.dark); rg.position.y = y; S.piston.add(rg); }
    S.piston.add(M(cylZ(0.15, 1.6), mats.dark));
    // cylinder, head, ports
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(BORE, BORE, YH - 0.0, 48, 1, true), mats.glass); sleeve.position.y = YH / 2; scene.add(sleeve);
    const glassD = new THREE.MeshStandardMaterial({ color: 0x9cc7ff, transparent: true, opacity: 0.12, roughness: 0.1, depthWrite: false, side: THREE.DoubleSide });
    const head = new THREE.Mesh(new THREE.BoxGeometry(3.0, 1.0, 2.3), glassD); head.position.y = YH + 0.5; scene.add(head);
    const deck = M(new THREE.TorusGeometry(BORE + 0.05, 0.06, 8, 48).rotateX(Math.PI / 2), mats.steel); deck.position.y = YH; scene.add(deck);
    const portM = side => new THREE.MeshStandardMaterial({ color: side < 0 ? 0x4da3ff : 0x9aa5b5, transparent: true, opacity: 0.25, depthWrite: false, roughness: 0.3 });
    for (const [cv, side] of [[CI, -1], [CE, 1]]) { const tube = new THREE.Mesh(new THREE.TubeGeometry(cv, 40, 0.26, 16, false), portM(side)); scene.add(tube); }
    const manI = M(cylY(0.32, 0.8), mats.blue); manI.rotation.z = Math.PI / 2; manI.position.set(-2.9, YH + 1.05, 0); scene.add(manI);
    const manE = M(cylY(0.32, 0.8), mats.red); manE.rotation.z = Math.PI / 2; manE.position.set(2.9, YH + 1.05, 0); scene.add(manE);
    // valves + tappets + springs
    const mkValve = (side, mt) => { const g = new THREE.Group(); scene.add(g); const disc = M(cylY(VR, 0.1, 32), mt); disc.position.y = -0.05; g.add(disc);
      const stem = M(cylY(0.065, 1.75, 12), mats.steel); stem.position.y = 0.875; g.add(stem); const tap = M(cylY(0.27, 0.26, 24), mats.steel); tap.position.y = 1.75 - 0.13 + 0.0; g.add(tap); g.position.x = side * VX; return g; };
    S.vI = mkValve(-1, mats.blue); S.vE = mkValve(1, mats.red);
    const springG = (() => { const pts = []; for (let i = 0; i <= 300; i++) { const s = i / 300; pts.push(new THREE.Vector3(0.2 * Math.cos(s * 9 * TAU), s - 0.5, 0.2 * Math.sin(s * 9 * TAU))); } return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 300, 0.03, 6, false); })();
    S.spI = M(springG, mats.green); S.spE = M(springG, mats.green); scene.add(S.spI, S.spE);
    // camshafts + pulleys
    const cs = new THREE.Shape(); PROF.forEach(([x, y], i) => i ? cs.lineTo(x, y) : cs.moveTo(x, y)); cs.closePath();
    const mkCam = side => { const g = new THREE.Group(); g.position.set(side * VX, YCAM, 0); scene.add(g); g.add(M(extrude(cs, 0.42, 0.02, 24), mats.dark));
      const sh = M(cylZ(0.1, 2.1), mats.steel); sh.position.z = -0.6; g.add(sh); const pul = M(cylZ(RCAM, 0.3, 40), mats.dark); pul.position.z = ZBELT; g.add(pul);
      const mk = M(new THREE.BoxGeometry(RCAM * 1.6, 0.09, 0.05), mats.gold); mk.position.z = ZBELT + 0.18; g.add(mk); return g; };
    S.cI = mkCam(-1); S.cE = mkCam(1);
    // belt
    S.belt = []; const tooth = new THREE.BoxGeometry(1, 0.09, 0.34); const NB = 110;
    for (let i = 0; i < NB; i++) { const m = new THREE.Mesh(tooth, i % 2 ? mats.dark : new THREE.MeshStandardMaterial({ color: 0x3a3f4a, roughness: 0.8 })); m.position.z = ZBELT; scene.add(m); S.belt.push(m); }
    S.NB = NB;
    // spark plug (front, angled into chamber)
    S.plug = new THREE.Group(); S.plug.position.set(0, YH, 0.6); scene.add(S.plug);
    const ins = M(cylY(0.13, 1.1, 20), new THREE.MeshStandardMaterial({ color: 0xf2f2ee, roughness: 0.4 })); ins.position.y = 0.95; S.plug.add(ins);
    const hex = M(new THREE.CylinderGeometry(0.2, 0.2, 0.22, 6), mats.gold); hex.position.y = 0.35; S.plug.add(hex);
    const tipM = M(cylY(0.05, 0.3, 8), mats.steel); tipM.position.y = 0.05; S.plug.add(tipM);
    S.spark = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), new THREE.MeshBasicMaterial({ color: 0xbfe2ff, transparent: true, opacity: 0 })); S.spark.position.set(0, YH - 0.1, 0.6); scene.add(S.spark);
    S.fireLight = new THREE.PointLight(0xff8a30, 0, 9); S.fireLight.position.set(0, YH - 0.3, 0.4); scene.add(S.fireLight);
    // gas particles
    const pg = new THREE.SphereGeometry(0.06, 8, 6);
    S.gas = new THREE.InstancedMesh(pg, new THREE.MeshBasicMaterial(), GAS.length); S.port = new THREE.InstancedMesh(pg, new THREE.MeshBasicMaterial(), PORT.length);
    for (let i = 0; i < GAS.length; i++) S.gas.setColorAt(i, C.fresh); for (let i = 0; i < PORT.length; i++) S.port.setColorAt(i, C.fresh);
    scene.add(S.gas, S.port); S.m4 = new THREE.Matrix4(); S.col = new THREE.Color();
    // block / stand
    const back = M(new THREE.BoxGeometry(4.6, YCAM + 1.3 - CY + 1.6, 0.25), mats.dark); back.position.set(0, (YCAM + 1.3 + CY - 1.6) / 2, -1.9); scene.add(back);
    const bed = M(new THREE.BoxGeometry(5.2, 0.5, 2.6), mats.block); bed.position.set(0, -5.05, -0.6); scene.add(bed);
    const brg = M(new THREE.BoxGeometry(1.2, 1.5, 0.7), mats.block); brg.position.set(0, -4.2, -1.35); scene.add(brg);
    ctx.arrow(0xffcf5c, 1.9, [0, CY, 1.0], [0, 0, 1], -1, scene, 0.8);
    ctx.arrow(0xc9d1dc, 0.85, [-VX, YCAM, 0.5], [0, 0, 1], -1, scene, 0.4);
  },
  update(k, t) {
    S.crank.rotation.z = -k.th;
    S.rod.position.set(k.pin[0], k.pin[1], 0); S.rod.rotation.z = Math.atan2(k.pin[0], k.w - k.pin[1]);
    S.piston.position.set(0, k.w, 0);
    S.cI.rotation.z = k.pI; S.cE.rotation.z = k.pE;
    S.vI.position.y = YH - k.lI; S.vE.position.y = YH - k.lE;
    for (const [sp, l, x] of [[S.spI, k.lI, -VX], [S.spE, k.lE, VX]]) { const a = YH + 1.0, b = YH + 1.75 - 0.26 - l; const hgt = Math.max(0.05, b - a); sp.position.set(x, (a + b) / 2, 0); sp.scale.set(1, hgt, 1); }
    // belt
    const sb = -RCP * k.th, step = HULL.L / S.NB;
    for (let i = 0; i < S.NB; i++) { const a = beltPt(sb + i * step), b = beltPt(sb + (i + 1) * step), m = S.belt[i]; m.position.x = (a[0] + b[0]) / 2; m.position.y = (a[1] + b[1]) / 2; m.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]); m.scale.x = Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.8; }
    // combustion light + spark
    const mth = mod(k.th, 2 * TAU), dp = mth - 2 * Math.PI;
    const sparkOn = dp > -0.06 && dp < 0.18;
    S.spark.material.opacity = sparkOn ? 1 : 0; S.spark.scale.setScalar(sparkOn ? 0.7 + 0.6 * Math.sin(t * 90) ** 2 : 1);
    S.fireLight.intensity = dp > 0 && dp < Math.PI ? 60 * Math.exp(-dp * 2.2) : 0;
    // chamber gas
    const col = gasColor(k.th, S.col), hgt = YH - k.top;
    GAS.forEach((q, i) => {
      const y = k.top + 0.04 + q.u * Math.max(0.02, hgt - 0.08), amp = 0.03 + 0.05 * (STROKE(k.th) === 2 ? 1 : 0);
      S.m4.makeTranslation(q.r * Math.cos(q.a) + amp * Math.sin(t * q.f + q.p), y, q.r * Math.sin(q.a) + amp * Math.cos(t * q.f * 1.3 + q.p));
      S.gas.setMatrixAt(i, S.m4); S.gas.setColorAt(i, col);
    });
    // port flow: intake particles stream in, exhaust particles stream out (only while the valve is open)
    PORT.forEach((q, i) => {
      const intake = i < PORT.length / 2, lift = intake ? k.lI : k.lE, cv = intake ? CI : CE;
      if (lift < 0.02) { S.m4.makeScale(0, 0, 0); S.port.setMatrixAt(i, S.m4); return; }
      let u = mod(q.u + (intake ? -1 : 1) * t * 0.9, 1); if (intake) u = 1 - mod(q.u + t * 0.9, 1);
      const p = cv.getPoint(u); S.m4.makeTranslation(p.x + q.o, p.y + q.o * 0.7, p.z + q.o); S.port.setMatrixAt(i, S.m4);
      S.port.setColorAt(i, intake ? C.fresh : C.exh);
    });
    S.gas.instanceMatrix.needsUpdate = true; S.gas.instanceColor.needsUpdate = true; S.port.instanceMatrix.needsUpdate = true; S.port.instanceColor.needsUpdate = true;
  },
};
