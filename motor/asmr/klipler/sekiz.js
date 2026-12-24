// Döngü 20 — Sekiz: 17 bilye sekiz çizen kanalda son hızla akar, kavşakta birbirinin arasından kıl payı geçer.
import { THREE, TAU, chamferCyl, roundBox, extrudeShape } from '../studio.js';
import { TEMA, orb, yatik, supur, V3, top3, renk, cokgen } from '../parca.js';
const N = 17, RB = 0.4, A = 5.0, B = 3.0, S = { b: [] };
const YOL = new (class extends THREE.Curve { getPoint(s) { const a = s * TAU + Math.PI / 2; return V3(B * Math.sin(2 * a), A * Math.cos(a), 0); } })(); YOL.arcLengthDivisions = 2000; const LU = YOL.getLength();
export default {
  dur: 6, tekrar: 2, fps: 30, wrap: true, fov: 26, motionBlur: 5, floorY: -0.9, ...TEMA.petrol, arka: 0.7, exposure: 0.98,
  light: { key: 2.3, keyPos: [-6, 13, 4], shadowR: 9 }, dof: { aperture: 0.0002, maxblur: 0.004 },
  cam(t) { const u = t / 6 * TAU; return orb({ tg: [0, 0, 0.1], az: 0.3 + 0.12 * Math.sin(u), el: 0.98 + 0.05 * Math.cos(u), d: 45 }, t); },
  build(ctx) {
    const { mesh, group, M } = ctx, g = yatik(ctx), w = M.wood; mesh(roundBox(8.0, 11.9, 0.7, 0.35), w, g).position.z = -0.36;
    const fr = s => { const p = YOL.getPointAt(s % 1), t = YOL.getTangentAt(s % 1); return { p, u: V3(-t.y, t.x, 0), v: V3(0, 0, 1) }; };
    mesh(supur([[-0.4, 0.01], [0.4, 0.01], [0.4, 0.03], [-0.4, 0.03]], 500, fr, { kapali: true }), renk(M.plBlack, 0x15110d, { roughness: 0.7, side: THREE.DoubleSide }), g);
    for (const s of [-1, 1]) for (const k of [0, 0.5]) mesh(supur([[s * 0.42 - 0.045, 0], [s * 0.42 + 0.045, 0], [s * 0.42 + 0.045, 0.14], [s * 0.42 - 0.045, 0.14]], 240, q => fr(k + 0.034 + 0.432 * q)), renk(M.gold, 0xe0a848, { side: THREE.DoubleSide }), g);
    for (const x of [-1, 1]) for (const y of [-1, 1]) mesh(chamferCyl(0.22, 0.12, 0.04, 40, 'z'), M.gold, g).position.set(x * 3.45, y * 5.4, 0.03);
    for (let i = 0; i < N; i++) S.b.push(mesh(top3(RB, 48), i % 1 ? M.chrome : renk(M.plWhite, new THREE.Color().setHSL(i / N, 0.85, 0.48)), g));
  },
  update(t) { S.b.forEach((b, i) => { const s = (i / N + t / 6) % 1, p = YOL.getPointAt(s), q = YOL.getTangentAt(s); b.position.set(p.x, p.y, RB * 0.72 + 0.02); b.quaternion.setFromAxisAngle(V3(-q.y, q.x, 0), s * LU / RB); }); },
  sfx() { const ev = [], P = [1, 1.125, 1.25, 1.5, 1.667, 2, 1.667, 1.5]; for (let k = 0; k < 2 * N; k++) { const t = ((k + 0.5) * 6 / (2 * N)) % 6; ev.push({ t, type: 'tick', g: 0.5, f: k % 2 ? 1.2 : 0.95, p: k % 2 ? 0.25 : -0.25 }); if (k % 2 === 0) ev.push({ t, type: 'marimba', g: 0.32, f: P[(k / 2 * 3) % 8] * 0.75, p: k % 4 ? 0.3 : -0.3 }); } for (let k = 0; k < 4; k++) ev.push({ t: k * 1.5, type: 'roll', d: 1.6, g: 0.45, p: k % 2 ? 0.4 : -0.4 }); return { dur: 6, loop: true, bed: 'room', ev }; },
};
