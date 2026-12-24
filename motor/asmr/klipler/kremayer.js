// Döngü 22 — Yarım dişli: dişlerin yarısı kesik; dişli hep aynı yöne döner ama çerçeve yukarı aşağı gidip gelir.
import { THREE, TAU, chamferCyl, roundBox, extrudeShape, gearShape, mod } from '../studio.js';
import { TEMA, orb, cokgen, renk, disk, delik, V2 } from '../parca.js';
const N = 20, m = 0.1, r = N * m / 2, p = Math.PI * m, ST = Math.PI * r, PER = 3, GY = ST + r + 0.6 + 0.55 + 0.3, S = { u: [] }, XD = 3.12;
const yk = th => { const u = mod(th / TAU, 1), f = 0.012; let v = u < 0.5 ? -1 + 4 * u : 3 - 4 * u; const d = Math.min(Math.abs(u - 0.5), u, 1 - u); if (d < f) { const k = 1 - 4 * (f / 2 + d * d / (2 * f)); v = Math.abs(u - 0.5) < 0.25 ? k : -k; } return v * ST / 2; };
export default {
  dur: 6, tekrar: 2, fps: 30, wrap: true, fov: 26, motionBlur: 4, floorY: -GY - 0.55, ...TEMA.bordo, arka: 0.8, exposure: 1.0,
  light: { key: 2.6, keyPos: [-6, 10, 12], shadowR: 9 }, dof: { aperture: 0.0002, maxblur: 0.004 },
  cam(t) { const u = t / 6 * TAU; return orb({ tg: [0, -0.1, 0], az: 0.28 + 0.14 * Math.sin(u), el: 0.16 + 0.05 * Math.cos(u), d: 56 }, t); },
  build(ctx) {
    const { mesh, group, M } = ctx, HI = ST / 2 + r + 0.6, xk = r + 1.25 * m, W = xk + 0.36;
    // kesik dişli: tam dişli ∩ yarım + göbek
    const tam = gearShape(N, m, { hole: 0 }).getPoints(4).map(q => [q.x, q.y]), rb = r - 1.35 * m, yar = tam.map(([x, y]) => { const a = Math.atan2(y, x), R = Math.hypot(x, y), ok = Math.abs(a) < Math.PI / 2 - 0.62 * TAU / N; return ok ? [x, y] : [rb * Math.cos(a), rb * Math.sin(a)]; }), gs = cokgen(yar, [[0, 0, 0.2]]); for (let i = 0; i < 5; i++) gs.holes.push(delik(0.55 * Math.cos(i * TAU / 5 + 0.63), 0.55 * Math.sin(i * TAU / 5 + 0.63), 0.15));
    const RN = [M.anoBlue, M.anoOrange, M.anoTeal];
    [-1, 0, 1].forEach((k, i) => {
      const c = group(); c.position.x = k * XD; const dis = cokgen([[-W, -HI - 0.55], [W, -HI - 0.55], [W, HI + 0.55], [-W, HI + 0.55]]), L = []; // iç boşluk: iki yanda diş sırası
      const yan = s => { const q = []; const n = Math.floor((2 * HI) / p); const y0 = s > 0 ? Y0S : Y0L; for (let j = -Math.ceil(n / 2) - 1; j <= Math.ceil(n / 2) + 1; j++) { const y = y0 + j * p; if (y - p / 2 < -HI || y + p / 2 > HI) continue; q.push([s * (xk), y - 0.39 * p], [s * (r - 0.95 * m), y - 0.13 * p], [s * (r - 0.95 * m), y + 0.13 * p], [s * (xk), y + 0.39 * p]); } return q; };
      const sag = yan(1), sol = yan(-1).reverse(); const h = [[xk, -HI], ...sag, [xk, HI], [-xk, HI], ...sol, [-xk, -HI]]; dis.holes.push(new THREE.Path(h.reverse().map(q => V2(...q)))); mesh(extrudeShape(dis, 0.42, { bevel: 0.03, seg: 2 }), RN[i], c);
      for (const s of [-1, 1]) { mesh(chamferCyl(0.17, 3.7, 0.04, 40), M.chrome, c).position.y = s * (HI + 0.55 + 1.75); }
      const g = group(); g.position.x = k * XD; mesh(extrudeShape(gs, 0.4, { bevel: 0.025, seg: 2 }), M.gold, g); mesh(chamferCyl(0.19, 1.5, 0.03, 40, 'z'), M.chrome, g).position.z = -0.3; mesh(chamferCyl(0.36, 0.2, 0.04, 48, 'z'), M.gunmetal, g).position.z = 0.28; mesh(chamferCyl(0.1, 0.1, 0.02, 24, 'z'), M.emissiveRed, g).position.set(0.74, 0, 0.22);
      for (const s of [-1, 1]) mesh(roundBox(1.0, 0.42, 1.0, 0.1), M.anoRed).position.set(k * XD, s * GY, 0); S.u.push({ c, g, f: i * TAU / 3 });
    });
    for (const s of [-1, 1]) mesh(roundBox(10.0, 0.36, 0.7, 0.1), M.gunmetal).position.set(0, s * GY, -0.55); mesh(roundBox(0.8, 2 * GY + 0.3, 0.36, 0.1), M.gunmetal).position.set(-4.62, 0, -0.85); mesh(roundBox(0.8, 2 * GY + 0.3, 0.36, 0.1), M.gunmetal).position.set(4.62, 0, -0.85); mesh(roundBox(9.6, 0.7, 0.3, 0.1), M.gunmetal).position.set(0, 0, -0.9); mesh(roundBox(10.6, 0.36, 3, 0.14), M.blackSteel).position.y = -GY - 0.35;
  },
  update(t) { const w = t / PER * TAU; S.u.forEach(({ c, g, f }) => { const th = w + f; g.rotation.z = th - Math.PI / 2 + 0; c.position.y = yk(th); }); },
  sfx() { const ev = [], P = [1, 1.25, 1.5]; for (let k = 0; k < 12; k++) { const t = k * 0.5; ev.push({ t, type: 'clack', g: 0.7, f: 0.9 + 0.1 * (k % 3), p: (k % 3 - 1) * 0.4 }, { t, type: 'thud', g: 0.4, f: 1.2 }, { t, type: 'cam', g: 0.25, f: P[k % 3] * 0.75, p: (k % 3 - 1) * 0.4 }); } for (let k = 0; k < 40; k++) ev.push({ t: k * 0.15, type: 'tick', g: 0.25, f: 1 + 0.1 * (k % 3) }); return { dur: 6, loop: true, bed: 'whir', ev }; },
};
// diş hizası: dişli dönüşü θ−π/2; sağ temas (açı 0) çerçeveyi yukarı, sol temas (açı π) aşağı iter
// sağ: dişli dişi k açısı θ−π/2+k·q → y = r·(θ−π/2+k·q); çerçeve y = −ST/2 + 2ST·θ/2π = r(θ−π/2) → yerel diş boşluğu y = r·k·q ⇒ kremayer dişi yarım adım kayık
const Y0S = p / 2, Y0L = p / 2 + ((N / 2) % 1) * p;
