// Döngü 2 — Sonsuz bilye asansörü: vida bilyeleri yukarı taşır, spiral ray aşağı indirir.
import { THREE, TAU, chamferCyl, roundBox, boltGeo, ss, lerp, mod } from '../studio.js';
import { TEMA, orb, supur, V3, top3, renk, torna } from '../parca.js';
const T0 = 1.2, P = 1.0, TUR = 10, H = P * TUR, R = 2.6, RI = 0.78, BR = 0.32, KT = 5, NB = 25, TOP = NB * T0, TL = TUR * T0, TR = TOP - TL, Y0 = 0.55;
const renkler = [0xe8443a, 0xf6b42e, 0x35b56a, 0x2f7fe6, 0xf3f1ea];
const yol = u => { const a = u * KT * TAU, r = lerp(RI, R, ss(u * KT / 0.45) * ss((1 - u) * KT / 0.45)); return V3(r * Math.cos(a), Y0 + H - H * u, r * Math.sin(a)); };
const A = 0.02, g = u => (u - A * (1 - Math.exp(-u / A))) / (1 - A);
function yer(s) { s = mod(s, TOP); if (s < TL) return V3(RI, Y0 + H * s / TL, 0); return yol(g((s - TL) / TR)); }
const S = { b: [] };
export default {
  dur: 6, tekrar: 2, fps: 30, wrap: true, fov: 26, motionBlur: 3, floorY: -0.6, ...TEMA.petrol, exposure: 1.1,
  light: { key: 2.7, keyPos: [6, 11, 8], target: [0, 5, 0], shadowR: 10 }, dof: { aperture: 0.00035, maxblur: 0.005 },
  cam(t) { const u = t / 6 * TAU; return orb({ tg: [0, 5.3, 0], az: 0.35 + 0.14 * Math.sin(u), el: 0.3 + 0.03 * Math.cos(u), d: 33 }, t); },
  build(ctx) {
    const { mesh, group, M } = ctx;
    mesh(chamferCyl(4.1, 0.5, 0.12, 128), M.blackSteel).position.y = -0.35; mesh(chamferCyl(1.5, 0.2, 0.05, 96), M.gold).position.y = -0.02;
    S.v = group(); mesh(chamferCyl(0.34, H + 1.9, 0.05), M.chrome, S.v).position.y = H / 2 + 0.4;
    // helis kanat: üst yüzeyi bilyenin altından geçer
    const n = 900, tur = TUR + 0.4, yb = Y0 - BR - 0.06;
    const kan = supur([[0.3, -0.05], [1.12, -0.05], [1.12, 0.05], [0.3, 0.05]], n, s => { const a = s * tur * TAU - 0.4 * TAU; return { p: V3(0, yb + P * a / TAU, 0), u: V3(Math.cos(a), 0, Math.sin(a)), v: V3(0, 1, 0) }; });
    mesh(kan, Object.assign(M.gold.clone(), { side: THREE.DoubleSide }), S.v);
    const bas = mesh(chamferCyl(0.6, 0.4, 0.08), M.anoRed, S.v); bas.position.y = H + 1.3; for (let i = 0; i < 3; i++) { const k = mesh(chamferCyl(0.07, 0.8, 0.02, 20, 'x'), M.chrome, S.v); k.rotation.y = i * TAU / 3; k.position.set(0.6 * Math.cos(i * TAU / 3), H + 1.3, -0.6 * Math.sin(i * TAU / 3)); }
    // bilye kılavuz çubukları
    for (const s of [-1, 1]) { const c = mesh(chamferCyl(0.06, H - 0.7, 0.02, 20), M.steel); c.position.set(1.22, H / 2 + 0.5, s * 0.27); }
    // ray: yarım boru
    const pr = [], ri = 0.4, ro = 0.46; for (let i = 0; i <= 12; i++) { const a = Math.PI + 0.25 + (Math.PI - 0.5) * i / 12; pr.push([ro * Math.cos(a), ro * Math.sin(a)]); } for (let i = 12; i >= 0; i--) { const a = Math.PI + 0.25 + (Math.PI - 0.5) * i / 12; pr.push([ri * Math.cos(a), ri * Math.sin(a)]); }
    const u0 = 0.028, ray = supur(pr, 900, s => { const u = lerp(u0, 1 - u0, s), p = yol(u), q = yol(u + 1e-4), tg = q.clone().sub(p).normalize(), up = V3(0, 1, 0), yan = V3().crossVectors(up, tg).normalize(); return { p: p.clone().add(V3(0, 0.06, 0)), u: yan, v: V3().crossVectors(tg, yan) }; });
    mesh(ray, Object.assign(M.steel.clone(), { side: THREE.DoubleSide }));
    for (let i = 0; i < 4; i++) { const a = (i + 0.5) * TAU / 4, c = mesh(chamferCyl(0.1, H + 0.9, 0.03, 28), M.chrome); c.position.set(3.2 * Math.cos(a), H / 2 + 0.1, 3.2 * Math.sin(a)); mesh(top3(0.18, 32), M.gold).position.set(3.2 * Math.cos(a), H + 0.6, 3.2 * Math.sin(a));
      for (let k = 0; k < KT; k++) { const u = (k + a / TAU) / KT; if (u < 0.05 || u > 0.95) continue; const p = yol(u), b = mesh(chamferCyl(0.05, 0.5, 0.01, 16, 'x'), M.chrome); b.position.set(2.95 * Math.cos(a), p.y - 0.36, 2.95 * Math.sin(a)); b.rotation.y = -a; } }
    const bg = top3(BR, 48); for (let i = 0; i < NB; i++) S.b.push(mesh(bg, renk(M.plWhite, renkler[i % 5])));
  },
  update(t) { S.v.rotation.y = t / T0 * TAU; S.b.forEach((b, i) => b.position.copy(yer(t + i * T0))); },
  sfx() {
    const ev = [], nota = [1, 1.125, 1.25, 1.5, 1.6667];
    for (let i = 0; i < 5; i++) ev.push({ t: i * T0 + 0.02, type: 'marimba', g: 0.6, f: nota[i], p: -0.2 }, { t: i * T0 + 0.05, type: 'tick', g: 0.35, f: 0.9 }, { t: (i * T0 + 0.75) % 6, type: 'knock', g: 0.25, f: 1.7, p: 0.3 }, { t: i * T0, type: 'roll', d: T0 * 1.15, g: 0.5, p: 0.3 * Math.sin(i * 2) });
    return { dur: 6, loop: true, bed: 'whir', ev };
  },
};
