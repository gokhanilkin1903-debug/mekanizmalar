// Montaj 10 — Turbofan: göbek, 20 burulmuş kanat tek tek yuvasına, burun konisi, gövde halkası… ve kalkış.
import { THREE, TAU, chamferCyl, roundBox, boltGeo, extrudeShape, lerp } from '../studio.js';
import { TEMA, orb, torna, Montaj, disk, cift, supur, V3, delik } from '../parca.js';
const N = 20, RG = 1.25, RU = 3.95, DUR = 14, RUN = 9.3, S = { k: [] }, mo = new Montaj(), z = g => { g.rotateX(Math.PI / 2); return g; };
const w = t => { const x = Math.max(0, t - RUN), W = 26, T = 3.2; return x < T ? W * x ** 3 / (3 * T * T) : W * T / 3 + W * (x - T); };
export default {
  dur: DUR, fps: 30, fov: 24, motionBlur: 6, shutter: 0.75, floorY: -5.2, ...TEMA.lacivert, on: 0.9, exposure: 1.04,
  light: { key: 2.6, keyPos: [-5, 8, 11], shadowR: 9 }, dof: { aperture: 0.00025, maxblur: 0.004 }, bloom: { strength: 0.2, radius: 0.5, threshold: 0.92 },
  cam: t => orb({ tg: [0, 0, 0], az: [[0, 0.75], [7, 0.42], [DUR, 0.1]], el: [[0, 0.2], [DUR, 0.06]], d: [[0, 40], [6, 42], [DUR, 48]] }, t),
  build(ctx) {
    const { mesh, group, M } = ctx;
    S.a = group(); mesh(z(chamferCyl(0.6, 3.6, 0.08, 48)), M.gunmetal, S.a).position.z = -2.7; mesh(roundBox(1.5, 5.2, 0.7, 0.2), M.gunmetal, S.a).position.set(0, -2.6, -4.0); mesh(roundBox(4.2, 0.4, 2.8, 0.15), M.gunmetal, S.a).position.set(0, -5.0, -3.4);
    S.r = group(); const h = []; for (let i = 0; i < N; i++) h.push([1.08 * Math.cos(i * TAU / N), 1.08 * Math.sin(i * TAU / N), 0.075]); mesh(extrudeShape(disk(RG, [...h, [0, 0, 0.35]]), 1.5, { bevel: 0.06, curve: 96 }), M.brushed, S.r).position.z = -0.2; mesh(z(chamferCyl(0.75, 0.3, 0.05, 64)), M.gold, S.r).position.z = 0.6;
    // burulmuş kanat: kesit kanat profili, kökten uca burulma + incelme
    const pf = []; for (let i = 0; i <= 14; i++) { const u = i / 14, x = -0.5 + u; pf.push([x, 0.085 * Math.sin(Math.PI * u ** 0.7) + 0.10 * Math.sin(Math.PI * u)]); } for (let i = 13; i >= 1; i--) { const u = i / 14, x = -0.5 + u; pf.push([x, -0.02 * Math.sin(Math.PI * u ** 0.7) + 0.10 * Math.sin(Math.PI * u)]); }
    const kg = supur(pf, 40, s => { const r = lerp(RG - 0.05, RU, s), c = lerp(1.05, 1.75, Math.sin(s * 1.9)) * (1 - 0.18 * s ** 6), b = lerp(1.25, 0.42, s ** 0.8), q = -0.18 * Math.sin(s * Math.PI) + 0.25 * s * s; return { p: V3(r, q, 0), u: V3(0, Math.cos(b), Math.sin(b)).multiplyScalar(c), v: V3(0, -Math.sin(b), Math.cos(b)).multiplyScalar(c * 0.8) }; }, { yumusak: true });
    for (let i = 0; i < N; i++) { const y = group(S.r); y.rotation.z = i * TAU / N; const g = group(y); mesh(kg, cift(i % 2 ? M.steel : M.brushed), g); mesh(roundBox(0.16, 0.2, 1.2, 0.04), M.gold, g).position.set(RG + 0.02, 0, -0.2); S.k.push(g); }
    S.b = group(S.r); const kn = []; for (let i = 0; i <= 22; i++) { const u = i / 22; kn.push([1.24 * Math.sin(u * Math.PI / 2) ** 0.9, 0.5 + 1.75 * Math.cos(u * Math.PI / 2)]); } mesh(z(new THREE.LatheGeometry(kn.map(p => new THREE.Vector2(p[0], p[1])), 96)), cift(M.anoRed), S.b);
    { const sp = supur([[-0.07, -0.012], [0.07, -0.012], [0.07, 0.02], [-0.07, 0.02]], 160, s => { const u = 0.12 + 0.75 * s, a = s * 1.35 * TAU, r = 1.24 * Math.sin(u * Math.PI / 2) ** 0.9 + 0.01, zz = 0.5 + 1.75 * Math.cos(u * Math.PI / 2); const n = V3(Math.cos(a) * 0.75, Math.sin(a) * 0.75, 0.66); return { p: V3(r * Math.cos(a), r * Math.sin(a), zz), u: V3(-Math.sin(a) * 0.2 + Math.cos(a) * 0.6, Math.cos(a) * 0.2 + Math.sin(a) * 0.6, -0.7), v: n }; }); mesh(sp, cift(M.plWhite), S.b); }
    S.g = group(); mesh(z(torna([[RU + 0.2, 0.9], [RU + 0.2, -1.3], [RU + 0.55, -1.3], [RU + 0.62, 0.4], [RU + 0.5, 1.0], [RU + 0.3, 1.15], [RU + 0.22, 1.05], [RU + 0.2, 0.9]], 192, false)), cift(M.plWhite), S.g); mesh(z(torna([[RU + 0.62, -0.4], [RU + 0.66, -0.38], [RU + 0.66, -0.1], [RU + 0.62, -0.08]], 160)), cift(M.anoRed), S.g);
    const A = (g, a, b, d, o) => mo.ekle(g, a, b, d, { ek: 'z', ...o });
    A(S.a, 0.1, 0.75, [0, 6, 0], { ses: 'agir', f: 0.8 }); A(S.r, 1.05, 1.75, [0, 0, 8], { ses: 'klak', sp: 3 });
    let t = 2.05; S.k.forEach((g, i) => { const d = lerp(0.36, 0.13, Math.min(1, i / 11)); A(g, t, t + 0.34, [4.2, 0, 0], { ses: 'cit', f: 0.8 + 0.035 * i, k: 0.85, w: 0.12, p: 0.6 * Math.cos(i * TAU / N) }); t += d; }); S.son = t;
    A(S.b, 6.5, 7.2, [0, 0, 7], { ses: 'klak', sp: 5, f: 0.9 }); A(S.g, 7.6, 8.5, [0, 0, 9], { ses: 'agir', f: 0.9 });
  },
  update(t) { mo.guncelle(t); S.r.rotation.z += -w(t); },
  sfx() { return { dur: DUR, ev: [...mo.sesler(), { t: RUN, type: 'rise', d: 4.6, g: 0.5, f: 1.2 }, ...[0, 1, 2, 3].map(i => ({ t: RUN + 0.3 + i * 1.0, type: 'whoosh', d: 1.4, g: 0.4 + 0.2 * i }))], beds: [{ kind: 'ruzgar', a: RUN + 0.2, b: DUR, g: 2.2, f: 13, fi: 3, fo: 0.4 }, { kind: 'motor', a: RUN + 0.2, b: DUR, g: 0.7, f: 90, fi: 3, fo: 0.4 }, { kind: 'room', a: 0, b: DUR }] }; },
};
