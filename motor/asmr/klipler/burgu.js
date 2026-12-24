// Döngü 17 — Burgulu sütunlar: dört uzun helis dişli birbirine sürtünmeden akar; dişler hiç durmadan yukarı tırmanıyor gibi görünür.
import { THREE, TAU, chamferCyl, roundBox, gearShape } from '../studio.js';
import { TEMA, orb, supur, V3, kavra, cift, renk } from '../parca.js';
const N = 9, m = 0.4, H = 8.4, TW = TAU * 0.42, D = N * m / 2, S = { c: [] };
export default {
  dur: 6, tekrar: 2, fps: 30, wrap: true, fov: 26, motionBlur: 3, floorY: -5.0, ...TEMA.lacivert, arka: 0.8, exposure: 1.0,
  light: { key: 2.6, keyPos: [-6, 10, 10], shadowR: 9 }, dof: { aperture: 0.0002, maxblur: 0.004 }, bloom: { strength: 0.22, radius: 0.6, threshold: 0.92 },
  cam(t) { const u = t / 6 * TAU; return orb({ tg: [0, -0.1, 0], az: 0.42 + 0.14 * Math.sin(u), el: 0.26 + 0.05 * Math.cos(u), d: 45 }, t); },
  build(ctx) {
    const { mesh, group, M } = ctx, pr = gearShape(N, m, { hole: 0 }).getPoints(6).map(p => [p.x, p.y]); const o = pr.filter((p, i) => { const q = pr[(i + 1) % pr.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-4; });
    const mt = [M.anoBlue, M.gold, M.anoRed, M.gold], yr = [[-1, 1, 0], [1, 1, 1], [1, -1, 0], [-1, -1, 1]];
    yr.forEach(([x, y, k], i) => { const g = group(), s = k ? -1 : 1; g.position.set(x * D, 0, -y * D); const geo = supur(o, 90, q => { const a = s * TW * (q - 0.5); return { p: V3(0, (q - 0.5) * H, 0), u: V3(Math.cos(a), 0, -Math.sin(a)), v: V3(-Math.sin(a), 0, -Math.cos(a)) }; }); mesh(geo, cift(mt[i]), g); mesh(chamferCyl(0.45, H + 1.5, 0.08, 48), M.chrome, g); for (const e of [-1, 1]) mesh(chamferCyl(0.75, 0.12, 0.03, 64), M.blackSteel, g).position.y = e * (H / 2 + 0.07); S.c.push({ g, k }); });
    for (const e of [-1, 1]) { mesh(roundBox(6.4, 0.36, 6.4, 0.16), M.blackSteel).position.y = e * (H / 2 + 0.42); for (const [x, y] of yr) mesh(chamferCyl(0.78, 0.2, 0.05, 64), M.brushed).position.set(x * D, e * (H / 2 + 0.66), y * D); }
    for (const x of [-1, 1]) for (const z of [-1, 1]) if (!(x > 0 && z > 0)) mesh(chamferCyl(0.13, H + 0.9, 0.03, 28), M.gunmetal).position.set(x * 2.95, 0, z * 2.95);
  },
  update(t) { const a = t / 6 * 5 * TAU / N, b = kavra(N, a, N, 0); S.c.forEach(({ g, k }, i) => { g.rotation.y = i === 0 ? a : i === 1 ? b : i === 2 ? a + Math.PI : 2 * Math.PI / 2 * 1 + kavra(N, a, N, -Math.PI / 2) - Math.PI; }); },
  sfx() { const ev = [], P = [1, 1.25, 1.5, 1.25, 1.125]; for (let i = 0; i < 20; i++) { const t = i * 0.3; ev.push({ t, type: 'tick', g: 0.35, f: 0.7 + 0.1 * (i % 2), p: i % 2 ? 0.3 : -0.3 }); if (i % 4 === 0) ev.push({ t, type: 'cam', g: 0.22, f: P[i / 4] * 0.75 }, { t, type: 'slide', d: 1.1, g: 0.5 }); } return { dur: 6, loop: true, bed: 'whir', ev }; },
};
