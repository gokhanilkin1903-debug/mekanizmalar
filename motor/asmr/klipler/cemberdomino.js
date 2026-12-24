// Döngü 31 — Sonsuz domino: devrilme dalgası çemberi dolaşır, arkasından gelen kol dominoları yeniden kaldırır.
import { THREE, TAU, chamferCyl, roundBox, ss, mod, clamp } from '../studio.js';
import { TEMA, orb, renk, top3, V3, torna, cift } from '../parca.js';
const N = 44, R = 3.95, H = 1.5, D = 0.17, W = 0.95, T = 6, S = { d: [] }, KA = 3.75, YATIK = 1.13; // KA: kaldırıcı dalganın kaç radyan gerisinde
const egim = b => { // b: dalga önünün dominoyu geçeli beri açı (0..2π)
  const u = b / (TAU / N); if (u < 4.2) { const x = clamp(u / 4.2); return YATIK * (0.28 * x + 0.72 * x * x * (3 - 2 * x)); } if (b > KA - 0.3 && b < KA + 0.05) return YATIK * (1 - ss((b - KA + 0.3) / 0.35)); return b >= KA + 0.05 ? 0 : YATIK; };
export default {
  dur: 6, tekrar: 2, fps: 30, wrap: true, fov: 26, motionBlur: 3, floorY: 0, ...TEMA.mor, arka: 0.75, exposure: 1.0,
  light: { key: 2.0, keyPos: [-7, 13, 7], target: [0, 0.5, 0], shadowR: 9 }, dof: { aperture: 0.0002, maxblur: 0.004 },
  cam(t) { const u = t / 6 * TAU; return orb({ tg: [0, 0.4, 0], az: 0.25 + 0.12 * Math.sin(u), el: 0.72 + 0.06 * Math.cos(u), d: 41 }, t); },
  build(ctx) {
    const { mesh, group, M } = ctx; mesh(chamferCyl(5.3, 0.4, 0.12, 180), M.blackSteel).position.y = -0.12; mesh(torna([[3.3, 0.08], [4.7, 0.08], [4.7, 0.12], [3.3, 0.12], [3.3, 0.08]], 180), cift(renk(M.wood, 0x8a5a3a))); for (const r of [3.28, 4.72, 5.1]) mesh(new THREE.TorusGeometry(r, 0.045, 10, 180).rotateX(Math.PI / 2), M.gold).position.y = 0.1;
    for (let i = 0; i < N; i++) { const a = i * TAU / N, g = group(); g.position.set(R * Math.cos(a), 0.12, -R * Math.sin(a)); g.rotation.y = a; const p = group(g); mesh(roundBox(W, H, D, 0.045), renk(M.plWhite, new THREE.Color().setHSL(i / N, 0.82, 0.5)), p).position.set(0, H / 2, D / 2); S.d.push(p); } // yerel -z: saat yönünün tersi (artan a)
    S.k = group(); mesh(chamferCyl(0.6, 0.5, 0.1, 72), M.gunmetal, S.k).position.y = 0.35; mesh(roundBox(R + 0.1, 0.16, 0.34, 0.06), M.chrome, S.k).position.set(R / 2, 1.98, 0); mesh(chamferCyl(0.2, 2.0, 0.04, 40), M.chrome, S.k).position.y = 1.1; mesh(top3(0.3, 40), M.gold, S.k).position.y = 2.15; const e = group(S.k); e.position.set(R, 0, 0); mesh(roundBox(0.24, 1.2, 0.2, 0.05), M.chrome, e).position.set(0.62, 1.4, 0); mesh(chamferCyl(0.2, W + 0.5, 0.05, 40, 'x'), M.anoRed, e).position.set(0.05, 0.85, 0); mesh(roundBox(1.4, 0.16, 0.3, 0.05), M.chrome, e).position.set(0.0, 1.98, 0); mesh(roundBox(0.24, 1.2, 0.2, 0.05), M.chrome, e).position.set(-0.66, 1.4, 0); S.g = mesh(chamferCyl(0.95, 0.24, 0.05, 72), M.gold); S.g.position.y = 0.2; for (let i = 0; i < 6; i++) { const a = i * TAU / 6; mesh(chamferCyl(0.09, 0.12, 0.02, 20), M.chrome, S.g).position.set(0.76 * Math.cos(a), 0.12, 0.76 * Math.sin(a)); }
  },
  update(t) { const f = TAU * t / T; S.d.forEach((p, i) => { p.rotation.x = -egim(mod(f - i * TAU / N, TAU)); }); S.k.rotation.y = f - KA + 0.12; S.g.rotation.y = -f; },
  sfx() { const ev = [], P = [1, 1.125, 1.25, 1.5, 1.667, 2, 1.667, 1.5, 1.25, 1.125, 1.25]; for (let i = 0; i < N; i++) { const t = i * T / N, a = i * TAU / N; ev.push({ t, type: 'domino', g: 0.75, f: 1 + 0.15 * Math.sin(i * 1.7), p: 0.6 * Math.cos(a) }, { t: (t + 0.05) % 6, type: 'tick', g: 0.3, f: 1.3, p: 0.6 * Math.cos(a) }, { t: (t + T / N / 2) % 6, type: 'latch', g: 0.22, f: 1.2, p: 0.6 * Math.cos(a - KA) }); if (i % 4 === 0) ev.push({ t, type: 'marimba', g: 0.4, f: P[i / 4] * 0.75, p: 0.4 * Math.cos(a) }); } return { dur: 6, loop: true, bed: 'room', ev }; },
};
