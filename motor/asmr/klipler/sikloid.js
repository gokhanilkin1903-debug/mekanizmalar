// Döngü 5 — Sikloid redüktör: 12 makara, 11 loblu iki disk; 11 tur giriş = 1 tur çıkış.
import { THREE, TAU, chamferCyl, boltGeo, extrudeShape } from '../studio.js';
import { TEMA, orb, yatik, disk, cokgen, delik } from '../parca.js';
const Z = 12, K = Z - 1, R = 3.75, RR = 0.45, E = 0.24, PER = 2, RO = 2.15, PR = 0.17;
const pr = f => { const c = (1 - Z) * f, ps = Math.atan2(Math.sin(c), R / (E * Z) - Math.cos(c)); return [R * Math.cos(f) - RR * Math.cos(f + ps) - E * Math.cos(Z * f), -R * Math.sin(f) + RR * Math.sin(f + ps) + E * Math.sin(Z * f)]; };
const P = [...Array(1100).keys()].map(i => pr(i / 1100 * TAU));
// θ=0'da diskin faz açısını makaralara tam değecek şekilde bul
const hata = (o) => { let s = 0; for (let k = 0; k < Z; k++) { const a = k * TAU / Z, x = R * Math.cos(a) - E, y = R * Math.sin(a), c = Math.cos(-o), n = Math.sin(-o), X = x * c - y * n, Y = x * n + y * c; let d = 9; for (const p of P) d = Math.min(d, Math.hypot(p[0] - X, p[1] - Y)); s += Math.abs(d - RR); } return s; };
let F0 = 0, best = 1e9; for (let i = 0; i < 120; i++) { const o = i / 120 * TAU / K, h = hata(o); if (h < best) { best = h; F0 = o; } }
const S = { d: [] };
export default {
  dur: 6, tekrar: 2, fps: 30, wrap: true, fov: 26, motionBlur: 4, floorY: -0.95, ...TEMA.mor, exposure: 1.08,
  light: { key: 2.7, keyPos: [5, 12, 4], shadowR: 8 }, dof: { aperture: 0.0004, maxblur: 0.005 },
  cam(t) { const u = t / 6 * TAU; return orb({ tg: [0, 0, 0.1], az: -0.3 + 0.12 * Math.sin(u), el: 1.08 + 0.04 * Math.cos(u), d: 45 }, t); },
  build(ctx) {
    console.log('sikloid temas hatasi', best / Z);
    const { mesh, M } = ctx, g = yatik(ctx);
    mesh(chamferCyl(5.0, 0.3, 0.08, 128, 'z'), M.blackSteel, g).position.z = -0.8;
    const h = disk(5.0); const ic = []; for (let i = 0; i < 480; i++) { const a = i / 480 * TAU, d = Math.abs(((a + TAU / Z / 2) % (TAU / Z)) - TAU / Z / 2) * R; ic.push(new THREE.Vector2((R + 0.12 + (d < 0.6 ? Math.sqrt(0.36 - d * d) * 0.55 : 0)) * Math.cos(a), (R + 0.12 + (d < 0.6 ? Math.sqrt(0.36 - d * d) * 0.55 : 0)) * Math.sin(a))); } h.holes.push(new THREE.Path(ic.reverse()));
    mesh(extrudeShape(h, 0.95, { bevel: 0.05, curve: 128 }), M.brushed, g).position.z = -0.17;
    for (let i = 0; i < Z; i++) { const a = i * TAU / Z; mesh(chamferCyl(RR, 0.95, 0.05, 48, 'z'), M.chrome, g).position.set(R * Math.cos(a), R * Math.sin(a), -0.12); const b = mesh(boltGeo(0.14, 0.1), M.gold, g); b.rotation.x = Math.PI / 2; b.position.set(4.6 * Math.cos(a + TAU / 24), 4.6 * Math.sin(a + TAU / 24), 0.33); mesh(chamferCyl(0.14, 0.1, 0.02, 24, 'z'), M.gold, g).position.set(R * Math.cos(a), R * Math.sin(a), 0.4); }
    [M.copper, M.anoBlue].forEach((m, i) => { const s = cokgen(P.slice().reverse()); s.holes.push(delik(0, 0, 1.0)); for (let k = 0; k < K; k++) s.holes.push(delik(RO * Math.cos(k * TAU / K), RO * Math.sin(k * TAU / K), PR + E)); const d = ctx.group(g); mesh(extrudeShape(s, 0.34, { bevel: 0.035, seg: 2, curve: 24 }), m, d); d.position.z = i ? 0.16 : -0.24; S.d.push(d); });
    S.o = ctx.group(g); for (let k = 0; k < K; k++) mesh(chamferCyl(PR, 1.2, 0.03, 32, 'z'), M.chrome, S.o).position.set(RO * Math.cos(k * TAU / K), RO * Math.sin(k * TAU / K), -0.15);
    S.k = ctx.group(g); mesh(chamferCyl(0.94, 0.4, 0.04, 64, 'z'), M.gold, S.k).position.set(E, 0, 0.17); mesh(chamferCyl(0.94, 0.4, 0.04, 64, 'z'), M.gold, S.k).position.set(-E, 0, -0.24); mesh(chamferCyl(0.42, 1.3, 0.05, 48, 'z'), M.chrome, S.k).position.z = 0.1;
    const an = mesh(extrudeShape(cokgen([[-0.6, -0.1], [0.6, -0.1], [0.6, 0.1], [-0.6, 0.1]]), 0.12, { bevel: 0.02 }), M.anoRed, S.k); an.position.z = 0.42;
  },
  update(t) { const th = t / PER * TAU; S.k.rotation.z = th; S.o.rotation.z = -th / K + F0;
    S.d.forEach((d, i) => { const a = th + (i ? 0 : Math.PI); d.position.x = E * Math.cos(a); d.position.y = E * Math.sin(a); d.rotation.z = -a / K + F0 + (i ? 0 : 0); }); S.o.rotation.z = -th / K + F0; S.d[0].rotation.z = -(th + Math.PI) / K + F0; },
  sfx() { const ev = [], n = Math.round(6 / PER * Z); for (let k = 0; k < n; k++) ev.push({ t: k * 6 / n, type: 'tick', g: 0.3 + 0.12 * (k % 3 === 0), f: 0.7 + 0.1 * (k % 4), p: 0.6 * Math.sin(k * TAU / Z) }, { t: k * 6 / n, type: 'knock', g: 0.16, f: 1.5, p: 0.6 * Math.sin(k * TAU / Z) }); for (let k = 0; k < 3; k++) ev.push({ t: k * 2, type: 'clack', g: 0.4, f: 0.7 }, { t: k * 2, type: 'slide', d: 2, g: 0.6 }); return { dur: 6, loop: true, bed: 'whir', ev }; },
};
