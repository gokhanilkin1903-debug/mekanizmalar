// Zincir 5 — Ksilofon merdiveni: üç bilye kanon halinde sarmal çubuklardan seker, her vuruş bir nota; sonda bütün merdiven yanar.
import { THREE, TAU, chamferCyl, roundBox, clamp, lerp, ss } from '../studio.js';
import { TEMA, orb, renk, top3, V3, torna, cift, rampaG } from '../parca.js';
const NB = 20, VUR = 0.34, BAS = 1.15, KAN = 4 * VUR, R = 2.7, DA = 0.52, DUR = 13, G = 34, RB = 0.3, S = { c: [], b: [] };
// özgün pentatonik ezgi: [nota derecesi, süre (vuruş)]
const EZ = [[9, 1], [7, 1], [8, 1], [5, 1], [7, .5], [6, .5], [5, 1], [4, 1], [6, 1], [5, .5], [4, .5], [2, 1], [4, 1], [3, 1], [1, .5], [2, .5], [3, 1], [1, 1], [2, 1], [0, 1]];
const PEN = [1, 1.125, 1.25, 1.5, 1.6667], hz = d => 0.5 * PEN[d % 5] * 2 ** Math.floor(d / 5);
const TV = [0]; EZ.forEach(([, s]) => TV.push(TV[TV.length - 1] + s * VUR)); const YB = i => 9.6 - 0.42 * i, A = i => 0.6 + i * DA, P = i => [R * Math.cos(A(i)), YB(i) + 0.08 + RB, -R * Math.sin(A(i))];
const BT = [0, 1, 2].map(k => BAS + k * KAN), SON = [R * 0.0, 0.62, 0]; // son: ortadaki huninin dibi
const RP = { a: [P(0)[0] + 2.3, P(0)[1] + 2.9, P(0)[2] + 0.6], b: [P(0)[0] + 0.55, P(0)[1] + 1.5, P(0)[2] + 0.15] };
const LN = P(NB - 1), DUS = 0.62, T_SON = BT[2] + TV[NB - 1] + DUS;
function yer(k, t) {
  const x = t - BT[k], a = RP.a, b = RP.b; if (x < 0) { const T = 0.62, d = 0.32, u = clamp((x + d + T) / T), sr = k * 0.62; if (x < -d) { const s = u * u * (1 + sr / 3) - sr / 3; const q = Math.max(s, 0) * 0 + s; return [0, 1, 2].map(i => lerp(a[i], b[i], q)); } const w = (x + d) / d, P0 = P(0); return [lerp(b[0], P0[0], w), lerp(b[1], P0[1], w) + 0.5 * G * d * d * w * (1 - w) * 0.55, lerp(b[2], P0[2], w)]; }
  if (x < TV[NB - 1]) { let i = 0; while (x >= TV[i + 1]) i++; const d = TV[i + 1] - TV[i], u = (x - TV[i]) / d, p = P(i), q = P(i + 1), an = lerp(A(i), A(i + 1), u); return [R * Math.cos(an), lerp(p[1], q[1], u) + 0.5 * G * d * d * u * (1 - u), -R * Math.sin(an)]; }
  const z = x - TV[NB - 1], hd = [[0, 0.62, 0.0], [0.5, 0.62, 0.35], [-0.42, 0.62, 0.42]][k], u = clamp(z / DUS), y = lerp(LN[1], hd[1], u) + 0.5 * G * DUS * DUS * u * (1 - u); const s = z - DUS; return [lerp(LN[0], hd[0], u), y + (s > 0 && s < 0.22 ? 0.9 * (s / 0.22) * (1 - s / 0.22) : 0), lerp(LN[2], hd[2], u)]; }
export default {
  dur: DUR, fps: 30, fov: 26, motionBlur: 3, floorY: -0.4, ...TEMA.mor, arka: 0.8, exposure: 0.95,
  light: { key: 2.6, keyPos: [6, 12, 9], target: [0, 5, 0], shadowR: 9 }, dof: { aperture: 0.0003, maxblur: 0.004 }, bloom: { strength: 0.3, radius: 0.6, threshold: 0.9 },
  cam: t => orb({ tg: [[0, [1.0, 10.2, 0]], [1.6, [0.6, 8.9, 0]], [6.5, [0, 5.6, 0]], [10.5, [0, 4.9, 0]], [DUR, [0, 5.4, 0]]], az: [[0, 1.25], [6, 0.4], [DUR, -0.55]], el: [[0, 0.24], [6, 0.3], [DUR, 0.24]], d: [[0, 22], [1.6, 25], [8, 31], [DUR, 37]] }, t),
  build(ctx) {
    const { mesh, group, M } = ctx;
    mesh(chamferCyl(3.9, 0.4, 0.12, 128), M.blackSteel).position.y = -0.2; mesh(chamferCyl(0.3, 10.8, 0.06, 64), M.gold).position.y = 5.2; mesh(top3(0.5), M.gold).position.y = 10.9;
    mesh(torna([[0, 0.02], [1.3, 0.02], [1.9, 0.55], [2.0, 0.55], [1.4, -0.06], [0, -0.06]], 96), cift(M.anoBlue)).position.y = 0.12; S.dg = mesh(chamferCyl(1.15, 0.12, 0.04, 80), new THREE.MeshPhysicalMaterial({ color: 0x7a1510, emissive: 0xff4422, emissiveIntensity: 0, roughness: 0.35, clearcoat: 1 })); S.dg.position.y = 0.24;
    EZ.forEach(([d], i) => { const g = group(); g.position.set(0, YB(i), 0); g.rotation.y = A(i); const L = 2.15 - 0.1 * d, c = new THREE.Color().setHSL((0.02 + d * 0.085) % 1, 0.82, 0.45), m = renk(M.anoRed, c); m.emissive = c.clone(); m.emissiveIntensity = 0; const lv = mesh(roundBox(L, 0.14, 0.72, 0.05), m, g); lv.position.set(R, 0, 0); for (const s of [-1, 1]) mesh(chamferCyl(0.07, 0.08, 0.02, 20), M.chrome, g).position.set(R + s * L * 0.4, 0.09, 0); mesh(chamferCyl(0.06, R - L * 0.3, 0.02, 20, 'x'), M.chrome, g).position.set((R - L * 0.3) / 2, -0.14, 0); S.c.push({ g, m, lv }); });
    { const a = V3(...RP.a), b = V3(...RP.b), L = a.distanceTo(b), g = group(); g.position.copy(a.clone().add(b).multiplyScalar(0.5)); g.position.y -= RB; g.quaternion.setFromRotationMatrix(new THREE.Matrix4().lookAt(a, b, V3(0, 1, 0))); mesh(roundBox(0.72, 0.08, L + 1.6, 0.03), M.gold, g).position.z = 0.7; for (const s of [-1, 1]) mesh(roundBox(0.06, 0.3, L + 1.6, 0.02), M.gold, g).position.set(s * 0.36, 0.1, 0.7); }
    [0xf3f1ea, 0xf6b42e, 0x2f7fe6].forEach(c => S.b.push(mesh(top3(RB, 56), renk(M.plWhite, c)))); mesh(chamferCyl(0.09, 12.6, 0.02, 24), M.gunmetal).position.set(RP.a[0] + 0.25, 5.95, RP.a[2] + 0.1);
  },
  update(t) { S.b.forEach((b, k) => b.position.set(...yer(k, t))); S.c.forEach((c, i) => { let e = 0, tt = 0; BT.forEach(b => { const x = t - b - TV[i]; if (x >= 0) { e = Math.max(e, Math.exp(-x / 0.16)); tt += Math.sin(x * 55) * Math.exp(-x / 0.12); } }); const y = t - T_SON - 0.1 - (NB - 1 - i) * 0.045; if (y > 0) e = Math.max(e, 0.45 + 0.6 * Math.exp(-y / 0.25) + 0.12 * Math.sin(t * 9 - i * 0.7)); c.m.emissiveIntensity = 1.7 * e; c.g.position.y = YB(i) - 0.06 * tt; }); S.dg.material.emissiveIntensity = t > T_SON ? 1.8 : 0; S.dg.position.y = t > BT[0] + TV[NB - 1] + DUS ? 0.21 : 0.24; },
  sfx() { const ev = []; BT.forEach((b, k) => { ev.push({ t: b - 0.95, type: 'roll', d: 0.62, g: 0.4, p: 0.4 }); EZ.forEach(([d], i) => { const f = hz(d); ev.push({ t: b + TV[i], type: 'cam', g: [0.6, 0.42, 0.42][k], f, p: 0.6 * Math.cos(A(i)) }, { t: b + TV[i], type: 'marimba', g: 0.25, f: f * 2 }); }); ev.push({ t: b + TV[NB - 1] + DUS, type: 'knock', g: 0.8, f: 0.9 }); }); ev.push({ t: T_SON, type: 'snap', g: 0.6 }, { t: T_SON, type: 'alev', g: 0.4 }); for (let i = 0; i < NB; i += 2) ev.push({ t: T_SON + 0.1 + i * 0.045, type: 'cam', g: 0.28, f: hz(Math.floor(i / 2)), p: 0.4 * Math.sin(i) }); [0, 2, 3, 5].forEach(d => ev.push({ t: T_SON + 1.05, type: 'cam', g: 0.4, f: hz(d) })); return { dur: DUR, ev, beds: [{ kind: 'room', a: 0, b: DUR }], wet: 0.34 }; },
};
