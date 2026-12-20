// Örnek 6 — Zincirleme reaksiyon: bilye → kaldıraç → mandal → kremayer → dişliler → salyangoz kam → çekiç → zil → bayrak.
import { THREE, TAU, ss, s5, clamp, lerp, keys, backOut, gearShape, gearGeo, extrudeShape, chamferCyl, roundBox, boltGeo } from '../studio.js';

const DUR = 12;
const BR = 0.3;                                   // bilye yarıçapı
const RAMP = { a: [-3.6, 10.9], b: [0.3, 9.7] };   // rampa üst yüzeyi
const LV = { p: [3.0, 8.3], L: 2.45, a0: -0.2, a1: 0.24 };   // kaldıraç
const m = 0.1, NP = 11, NB = 30, NS = 12, RPn = NP * m / 2, RBg = NB * m / 2, RSg = NS * m / 2;
const PIN = [5.25, 5.6], SML = [PIN[0] - RBg - RSg, 5.6];
const RACKX = PIN[0] + RPn;                        // kremayer hatve çizgisi
const FALL = 2.8, R0 = 0.35, R1 = 1.25, ROL = 0.17;
const Q = [-1.9, 6.45], LR = SML[0] - Q[0], LH = 2.25;  // çekiç kolu
const TL = { gate: 0.35, roll: [0.45, 2.05], fly: [2.05, 2.5], tip: [2.5, 2.85], free: 2.85, fall: [2.9, 5.7], flag: 6.0 };
const rollS = t => { const u = clamp((t - TL.roll[0]) / (TL.roll[1] - TL.roll[0])); return u * u; };
const rackD = t => { const u = clamp((t - TL.fall[0]) / (TL.fall[1] - TL.fall[0])), a = 0.25; return FALL * (u < a ? u * u / (2 * a) : u - a / 2) / (1 - a / 2); };
const lvA = t => TL.tip[0] > t ? LV.a0 : lerp(LV.a0, LV.a1, (clamp((t - TL.tip[0]) / (TL.tip[1] - TL.tip[0]))) ** 2) - (t > TL.tip[1] ? 0.03 * Math.sin((t - TL.tip[1]) * 30) * Math.exp(-(t - TL.tip[1]) / 0.15) : 0);
const camR = phi => { const f = ((phi % TAU) + TAU) % TAU / TAU; return R0 + (R1 - R0) * (1 - f); };
const CAM0 = TAU - 0.05;                           // başlangıçta üstteki şekil açısı (düşüşten hemen sonra)
const camTop = t => CAM0 - rackD(t) / RPn * (RBg / RSg);   // üst yöndeki şekil açısı (kam saat yönü tersine döner)
const armA = t => Math.asin((SML[1] + camR(camTop(t)) + ROL - Q[1]) / LR);
const ARM_MIN = Math.asin((SML[1] + R0 + ROL - Q[1]) / LR);

const rot2 = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
const lvPt = (t, rel) => { const [x, y] = rot2(rel, lvA(t)); return [LV.p[0] + x, LV.p[1] + y]; };
const CUP = [-2.0, 0.28];
function ballPos(t) {
  const d = [RAMP.b[0] - RAMP.a[0], RAMP.b[1] - RAMP.a[1]], L = Math.hypot(...d), n = [-d[1] / L, d[0] / L];
  if (t < TL.fly[0]) { const s = rollS(t); return [RAMP.a[0] + 0.35 * d[0] / L + d[0] * s * 0.93 + n[0] * BR, RAMP.a[1] + 0.35 * d[1] / L + d[1] * s * 0.93 + n[1] * BR, L * s * 0.93 / BR]; }
  const e = [RAMP.a[0] + d[0] * 0.98 + n[0] * BR, RAMP.a[1] + d[1] * 0.98 + n[1] * BR], c = lvPt(TL.fly[1], CUP);
  if (t < TL.fly[1]) { const u = (t - TL.fly[0]) / (TL.fly[1] - TL.fly[0]); return [lerp(e[0], c[0], u), lerp(e[1], c[1], u ** 1.7) + 0.25 * Math.sin(u * Math.PI) * 0.6, L * 0.93 / BR + u * 6]; }
  const p = lvPt(t, CUP); return [p[0], p[1], L * 0.93 / BR + 6];
}
function rackShape(len) {
  const s = new THREE.Shape(), p = Math.PI * m, w = 0.32;
  s.moveTo(w, 0); s.lineTo(w, len); s.lineTo(0, len);
  // dişler sol kenarda: hatve çizgisi x=0, diş ucu x=−m, dip x=+1.25m
  const n = Math.floor(len / p);
  for (let k = n - 1; k >= 0; k--) { const y = k * p; s.lineTo(1.25 * m, y + p); s.lineTo(1.25 * m, y + 0.8 * p); s.lineTo(-m, y + 0.62 * p); s.lineTo(-m, y + 0.38 * p); s.lineTo(1.25 * m, y + 0.2 * p); }
  s.lineTo(1.25 * m, 0); s.closePath(); return s;
}
function camShape() { const pts = []; for (let i = 0; i <= 200; i++) { const a = i / 200 * TAU * 0.999; pts.push(new THREE.Vector2(camR(a) * Math.cos(a), camR(a) * Math.sin(a))); } const s = new THREE.Shape(pts); const h = new THREE.Path(); h.absarc(0, 0, 0.1, 0, TAU, true); s.holes.push(h); return s; }

let S = {}, PH = {};
export default {
  dur: DUR, fps: 30, fov: 30, motionBlur: 3, shutter: 0.5, floorY: 1.2, exposure: 1.05, floorCenter: [1, 0],
  light: { key: 2.5, keyPos: [4, 9, 10], target: [1, 7, 0], shadowR: 9, rim: 1.6, fill: 0.6 },
  dof: { aperture: 0.0003, maxblur: 0.004 },
  cam(t) {
    const tg = keys([[0, [-2.0, 10.0, 0]], [1.6, [-0.6, 9.6, 0]], [2.6, [2.0, 8.7, 0]], [3.3, [4.4, 7.4, 0]], [4.3, [3.0, 6.3, 0]], [5.8, [1.0, 6.3, 0]], [7.2, [1.4, 7.0, 0]], [12, [1.4, 7.1, 0]]], t);
    const d = keys([[0, 13], [2.6, 14.5], [4.3, 14.5], [5.8, 14.5], [7.4, 33], [12, 35]], t), az = keys([[0, 0.32], [4, 0.12], [6, -0.05], [12, -0.28]], t), el = keys([[0, 0.12], [6, 0.08], [12, 0.12]], t);
    return { pos: [tg[0] + d * Math.cos(el) * Math.sin(az), tg[1] + d * Math.sin(el), tg[2] + d * Math.cos(el) * Math.cos(az)], target: tg, focus: d };
  },
  build(ctx) {
    const { mesh, group, M } = ctx;
    const ZB = -0.9;
    const wd = M.wood.clone(); wd.color.set(0x5e4c40); wd.clearcoat = 0.3; const board = mesh(roundBox(13.5, 11.2, 0.35, 0.25), wd); board.position.set(1.4, 7.0, ZB - 0.2);
    // rampa (U kanal)
    const d = [RAMP.b[0] - RAMP.a[0], RAMP.b[1] - RAMP.a[1]], L = Math.hypot(...d), ang = Math.atan2(d[1], d[0]);
    S.ramp = group(); S.ramp.position.set((RAMP.a[0] + RAMP.b[0]) / 2, (RAMP.a[1] + RAMP.b[1]) / 2, 0); S.ramp.rotation.z = ang;
    mesh(roundBox(L, 0.12, 0.7, 0.04), M.anoBlue, S.ramp).position.y = -0.06;
    for (const z of [-0.36, 0.36]) { const w = mesh(roundBox(L, 0.36, 0.06, 0.02), M.anoBlue, S.ramp); w.position.set(0, 0.1, z); }
    for (const x of [-L * 0.35, L * 0.3]) { const b = mesh(roundBox(0.25, 0.25, Math.abs(ZB) + 0.2, 0.04), M.gunmetal, S.ramp); b.position.set(x, -0.2, ZB / 2); }
    S.gate = group(); S.gate.position.set(RAMP.a[0] + 0.85 * Math.cos(ang), RAMP.a[1] + 0.85 * Math.sin(ang) + 0.05, 0);
    mesh(roundBox(0.08, 0.7, 0.7, 0.02), M.anoRed, S.gate).position.y = 0.35;
    S.ball = mesh(new THREE.SphereGeometry(BR, 64, 48), M.chrome);
    // kaldıraç + kap + mesnet
    S.lever = group(); S.lever.position.set(...LV.p, 0);
    mesh(roundBox(2 * LV.L + 0.3, 0.2, 0.42, 0.05), M.brass, S.lever);
    const cup = new THREE.LatheGeometry([[0, -0.06], [0.42, -0.06], [0.46, 0.0], [0.46, 0.3], [0.4, 0.3], [0.4, 0.02], [0, 0.02]].map(p => new THREE.Vector2(...p)), 48);
    const cm = mesh(cup, M.brass, S.lever); cm.position.set(CUP[0], 0.08, 0);
    mesh(chamferCyl(0.14, 1.3, 0.03, 32, 'z'), M.chrome).position.set(...LV.p, ZB / 2 + 0.1);
    const brk = mesh(roundBox(0.5, 0.9, 0.25, 0.06), M.gunmetal); brk.position.set(LV.p[0], LV.p[1] - 0.35, ZB + 0.05);
    // mandal (kremayeri tutar)
    S.latch = group(); S.latch.position.set(RACKX + 0.55, 8.85, 0.3);
    const la = mesh(roundBox(0.9, 0.14, 0.18, 0.04), M.anoRed, S.latch); la.position.set(-0.45, 0, 0);
    mesh(chamferCyl(0.09, 1.4, 0.02, 24, 'z'), M.chrome).position.set(RACKX + 0.55, 8.85, ZB / 2 + 0.2);
    // kremayer + kılavuz
    S.rack = group(); S.rack.position.set(RACKX, 0, 0);
    const rl = 4.4; mesh(extrudeShape(rackShape(rl), 0.36, { bevel: 0.02, curve: 4 }), M.steel, S.rack);
    S.rackY0 = PIN[1] - 4 * Math.PI * m;      // kremayer alt ucunun ilk y'si
    for (const y of [4.8, 7.6]) { const g = mesh(roundBox(0.18, 0.4, 0.9, 0.04), M.gunmetal); g.position.set(RACKX + 0.45, y, -0.25); }
    const stop = mesh(roundBox(0.6, 0.25, 0.5, 0.05), M.rubber); stop.position.set(RACKX + 0.16, S.rackY0 - FALL - 0.14, 0);
    // dişliler
    S.pin = group(); S.pin.position.set(...PIN, 0); mesh(gearGeo(NP, m, 0.36, { hole: 0.1 }), M.steel, S.pin);
    const bg = mesh(gearGeo(NB, m, 0.24, { hole: 0.1, spokes: 5 }), M.copper, S.pin); bg.position.z = -0.42;
    mesh(chamferCyl(0.1, 1.2, 0.02, 24, 'z'), M.chrome).position.set(...PIN, -0.25);
    S.sml = group(); S.sml.position.set(...SML, 0); const sg = mesh(gearGeo(NS, m, 0.24, { hole: 0.1 }), M.brass, S.sml); sg.position.z = -0.42;
    const cam = mesh(extrudeShape(camShape(), 0.3, { bevel: 0.03, curve: 4 }), M.plYellow, S.sml); cam.position.z = 0.12; S.cam = cam;
    mesh(chamferCyl(0.1, 1.3, 0.02, 24, 'z'), M.chrome).position.set(...SML, -0.2);
    // çekiç kolu
    S.arm = group(); S.arm.position.set(...Q, 0.12);
    const ab = mesh(roundBox(LR + 0.3, 0.16, 0.16, 0.04), M.blackSteel, S.arm); ab.position.x = LR / 2;
    const rol = mesh(chamferCyl(ROL, 0.34, 0.03, 32, 'z'), M.chrome, S.arm); rol.position.set(LR, -0.0, 0);
    const hh = mesh(roundBox(0.14, 0.5, 0.14, 0.03), M.blackSteel, S.arm); hh.position.set(LH, -0.25, 0);
    const head = mesh(chamferCyl(0.22, 0.62, 0.05, 32, 'z'), M.brass, S.arm); head.position.set(LH, -0.55, 0); S.headLocal = [LH, -0.55];
    mesh(chamferCyl(0.12, 1.2, 0.02, 24, 'z'), M.chrome).position.set(...Q, -0.3);
    // zil (servis zili)
    const hp = rot2(S.headLocal, ARM_MIN); const hx = Q[0] + hp[0], hy = Q[1] + hp[1] - 0.22;
    S.bell = group(); S.bell.position.set(hx, hy, 0);
    const dome = []; for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI / 2; dome.push(new THREE.Vector2(0.75 * Math.sin(a) + 0.001, -0.55 * (1 - Math.cos(a)))); }
    mesh(new THREE.LatheGeometry(dome.reverse().map(v => new THREE.Vector2(v.x, v.y)), 64), M.gold, S.bell);
    mesh(chamferCyl(0.06, 0.12, 0.02, 16), M.chrome, S.bell).position.y = 0.04;
    const bb = mesh(chamferCyl(0.85, 0.22, 0.06, 64), M.plBlack); bb.position.set(hx, hy - 0.66, 0);
    const bst = mesh(roundBox(0.5, hy - 0.77 - 1.2, 0.5, 0.06), M.gunmetal); bst.position.set(hx, (hy - 0.77 + 1.2) / 2, 0);
    // bayrak
    S.flag = group(); S.flag.position.set(-3.2, 4.0, -0.2);
    mesh(chamferCyl(0.05, 2.0, 0.01, 16), M.chrome, S.flag).position.y = 1.0;
    const fc = document.createElement('canvas'); fc.width = 256; fc.height = 160; const g = fc.getContext('2d');
    for (let i = 0; i < 8; i++) for (let j = 0; j < 5; j++) { g.fillStyle = (i + j) % 2 ? '#111' : '#f4f4f4'; g.fillRect(i * 32, j * 32, 32, 32); }
    const ft = new THREE.CanvasTexture(fc); ft.colorSpace = THREE.SRGBColorSpace;
    const fl = mesh(new THREE.PlaneGeometry(1.2, 0.75, 24, 4), new THREE.MeshPhysicalMaterial({ map: ft, side: THREE.DoubleSide, roughness: 0.6 }), S.flag); fl.position.set(0.62, 1.6, 0); S.flagM = fl; S.flagP = fl.geometry.attributes.position.array.slice();
    const fb = mesh(roundBox(0.7, 0.3, 0.5, 0.06), M.gunmetal); fb.position.set(-3.2, 3.85, -0.2);
    // kavrama fazları
    const wrapP = (x, p) => ((x + p / 2) % p + p) % p - p / 2;
    PH.pin = 0;
    PH.sml = 0 + wrapP(Math.PI - PH.pin, TAU / NB) * RBg / RSg - TAU / NS / 2;
    PH.pinRack = 0;
    S.cam.rotation.z = Math.PI / 2 - PH.sml - CAM0;
  },
  update(t) {
    S.gate.rotation.z = -1.4 * s5((t - TL.gate) / 0.3);
    const b = ballPos(t); S.ball.position.set(b[0], b[1], 0); S.ball.rotation.z = -b[2];
    S.lever.rotation.z = lvA(t);
    const lu = clamp((t - TL.tip[0]) / (TL.tip[1] - TL.tip[0] + 0.05)); S.latch.rotation.z = 0.9 * s5(lu);
    const d = rackD(t); S.rack.position.y = S.rackY0 - d;
    const th = -d / RPn; S.pin.rotation.z = th;
    S.sml.rotation.z = PH.sml - th * RBg / RSg;
    S.arm.rotation.z = armA(t);
    // zil titreşimi
    let wob = 0; for (const tb of S.dings || []) { const x = t - tb; if (x > 0) wob += Math.sin(x * 70) * Math.exp(-x / 0.35) * 0.03; } S.bell.rotation.z = wob; S.bell.scale.y = 1 - Math.abs(wob) * 0.3;
    const fu = clamp((t - TL.flag) / 0.45); S.flag.position.y = 4.0 - 2.1 * (1 - backOut(fu, 2.2)); S.flag.visible = t > TL.flag - 0.05;
    const pa = S.flagM.geometry.attributes.position; for (let i = 0; i < pa.count; i++) { const x = S.flagP[i * 3] + 0.6; pa.array[i * 3 + 2] = Math.sin(x * 4 - t * 7) * 0.08 * x; } pa.needsUpdate = true; S.flagM.geometry.computeVertexNormals();
  },
  sfx() {
    const ev = [];
    ev.push({ t: TL.gate, type: 'tick', g: 0.7, f: 0.7 }, { t: TL.roll[0], type: 'roll', d: TL.roll[1] - TL.roll[0] + 0.05, g: 0.9, p: -0.4 });
    ev.push({ t: TL.fly[1], type: 'clack', g: 0.9, f: 1.4 }, { t: TL.fly[1], type: 'knock', g: 0.5 });
    ev.push({ t: TL.tip[1], type: 'knock', g: 0.7, f: 0.8 }, { t: TL.tip[1] + 0.03, type: 'snap', g: 0.8, f: 0.9, p: 0.4 });
    // kremayer dişleri: her diş geçişinde tık
    let last = 0; const p = Math.PI * m;
    for (let t = TL.fall[0]; t < TL.fall[1]; t += 1 / 1000) { const k = Math.floor(rackD(t) / p); if (k > last) { last = k; ev.push({ t, type: 'tick', g: 0.22, f: 1.5, p: 0.5 }); } }
    ev.push({ t: TL.fall[1], type: 'thud', g: 0.8, f: 1.2 }, { t: TL.fall[1], type: 'clack', g: 0.6, f: 0.9, p: 0.5 });
    // kam düşüşleri → zil
    const dings = []; let prev = camR(camTop(0));
    for (let t = TL.fall[0]; t < TL.fall[1] + 0.1; t += 1 / 1000) { const r = camR(camTop(t)); if (prev - r > 0.3) dings.push(t); prev = r; }
    dings.forEach(t => ev.push({ t, type: 'bell', g: 1.0, f: 1.0 }, { t, type: 'knock', g: 0.4, f: 1.6 }));
    S.dings = dings;
    ev.push({ t: TL.flag, type: 'whoosh', d: 0.4, g: 0.4 }, { t: TL.flag + 0.25, type: 'snap', g: 0.7, f: 0.7 }, { t: TL.flag + 0.3, type: 'chime', g: 0.5 });
    return { dur: DUR, ev, beds: [{ kind: 'whir', a: TL.fall[0], b: TL.fall[1] + 0.3, g: 0.6, fi: 0.4, fo: 0.4 }, { kind: 'room', a: 0, b: DUR }] };
  },
};
