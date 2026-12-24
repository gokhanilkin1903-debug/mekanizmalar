// Döngü 15 — Yürüyen makine: tek krank, 12 bacak (Jansen bağlantısı); ayaklar yerde dümdüz kayar, gövde hiç sallanmaz.
import { THREE, TAU, chamferCyl, roundBox, extrudeShape, mod, clamp } from '../studio.js';
import { TEMA, orb, kolShape, cokgen, renk } from '../parca.js';
const K = 0.058, PER = 2, SL = 6, DZ = 0.62, S = { l: [], s: [] };
const kes = (A, a, B, b, s) => { const dx = B[0] - A[0], dy = B[1] - A[1], d = Math.hypot(dx, dy), x = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - x * x)); return [A[0] + (x * dx - s * h * dy) / d, A[1] + (x * dy + s * h * dx) / d]; };
const Q = [-38, -7.8];
const bacak = th => { const P = [15 * Math.cos(th), 15 * Math.sin(th)], J = kes(Q, 41.5, P, 50, 1), Kk = kes(Q, 40.1, J, 55.8, 1), L = kes(Q, 39.3, P, 61.9, -1), Mm = kes(Kk, 39.4, L, 36.7, -1), F = kes(L, 49, Mm, 65.7, 1); return { P, J, K: Kk, L, M: Mm, F }; };
// yere basma yüksekliği ve hızı
const IZ = [...Array(360).keys()].map(i => bacak(i * TAU / 360).F), YB = Math.min(...IZ.map(f => f[1])), VB = (() => { const v = []; IZ.forEach((f, i) => { const n = IZ[(i + 1) % 360]; if (f[1] < YB + 1.5) v.push((n[0] - f[0]) * 360 / PER); }); return v.reduce((a, b) => a + b, 0) / v.length * K; })();
const PT = Math.abs(VB) * 6 / 16; // çizgi aralığı: 6 sn'de tam 16 adım
export default {
  dur: 6, tekrar: 2, fps: 30, wrap: true, fov: 26, motionBlur: 3, floorY: YB * K - 0.75, ...TEMA.toprak, arka: 0.9, exposure: 1.0,
  light: { key: 2.0, keyPos: [6, 12, 9], shadowR: 9 }, dof: { aperture: 0.0002, maxblur: 0.004 },
  cam(t) { const u = t / 6 * TAU; return orb({ tg: [0, -1.9, 0], az: 0.5 + 0.12 * Math.sin(u), el: 0.26 + 0.04 * Math.cos(u), d: 47 }, t); },
  rapor() { console.log('VB', VB, 'YB', YB * K, 'x', Math.min(...IZ.map(f => f[0])) * K, Math.max(...IZ.map(f => f[0])) * K, JSON.stringify(bacak(1))); },
  build(ctx) {
    const { mesh, group, M } = ctx, zt = SL * DZ + 1.2;
    const cub = (L, mt, w = 0.17, t = 0.14) => mesh(extrudeShape(kolShape(L * K, w, w, 0.07, 0.07), t, { bevel: 0.02, curve: 20 }), mt);
    for (let i = 0; i < SL; i++) { const z = (i - (SL - 1) / 2) * DZ; for (const y of [1, -1]) { const g = group(); g.position.z = z; if (y < 0) g.scale.x = -1; const ren = new THREE.Color().setHSL(0.55 + 0.09 * i, 0.75, 0.5), a = renk(M.plWhite, ren), b = M.wood; const k = { y, faz: i * TAU / 6 * (i % 2 ? 1 : 1) + (i % 2 ? Math.PI : 0), b: [] };
        const ek = (A, B, L, mt, dz) => { const c = cub(L, mt); g.add(c); c.position.z = dz; k.b.push({ c, A, B }); };
        ek('P', 'J', 50, M.chrome, y * 0.12); ek('P', 'L', 61.9, M.chrome, y * 0.12); ek('Q', 'J', 41.5, a, 0); ek('Q', 'K', 40.1, a, 0); ek('J', 'K', 55.8, a, 0); ek('Q', 'L', 39.3, b, -0.12); ek('K', 'M', 39.4, b, -0.12); ek('L', 'M', 36.7, a, 0); ek('L', 'F', 49, a, 0); ek('M', 'F', 65.7, a, 0);
        k.pim = ['J', 'K', 'L', 'M', 'P'].map(n => { const p = mesh(chamferCyl(0.085, 0.46, 0.02, 20, 'z'), M.gold, g); return { p, n }; }); k.ay = mesh(chamferCyl(0.2, 0.3, 0.05, 32, 'z'), M.rubber, g); S.l.push(k); } }
    for (const s of [-1, 1]) mesh(chamferCyl(0.12, zt, 0.03, 32, 'z'), M.brushed).position.set(s * 38 * K, -7.8 * K, 0); S.kr = group(); mesh(chamferCyl(0.13, zt + 0.5, 0.03, 32, 'z'), M.brushed, S.kr);
    for (let i = 0; i < SL; i++) { const k = mesh(extrudeShape(kolShape(15 * K, 0.26, 0.2, 0, 0), 0.1, { bevel: 0.02 }), M.gunmetal, S.kr); k.rotation.z = i * TAU / 6 + (i % 2 ? Math.PI : 0); k.position.z = (i - (SL - 1) / 2) * DZ + DZ / 2; }
    for (const s of [-1, 1]) { const p = mesh(extrudeShape(cokgen([[-38 * K - 0.35, -7.8 * K - 0.35], [38 * K + 0.35, -7.8 * K - 0.35], [38 * K + 0.35, -7.8 * K + 0.3], [0.55, 0.6], [-0.55, 0.6], [-38 * K - 0.35, -7.8 * K + 0.3]]), 0.16, { bevel: 0.04 }), M.anoOrange); p.position.z = s * (zt / 2 + 0.02); }
    S.v = group(S.kr); S.v.position.z = zt / 2 + 0.35; mesh(chamferCyl(0.62, 0.22, 0.05, 64, 'z'), M.gold, S.v); mesh(chamferCyl(0.14, 0.7, 0.04, 24, 'z'), M.anoRed, S.v).position.set(0.42, 0, 0.35);
    // yürüyen bant
    const yb = YB * K - 0.2; mesh(roundBox(12.4, 0.36, zt + 0.5, 0.17), M.rubber).position.y = yb - 0.34; for (let i = 0; i < Math.ceil(11.8 / PT) + 1; i++) S.s.push(mesh(roundBox(PT * 0.45, 0.07, zt + 0.35, 0.02), renk(M.wood, 0xd9a066))); S.yb = yb; for (const s of [-1, 1]) mesh(roundBox(12.7, 0.5, 0.18, 0.08), M.gold).position.set(0, yb - 0.2, s * (zt / 2 + 0.32));
  },
  update(t) {
    const th = -Math.sign(VB) * 0 + t / PER * TAU; S.kr.rotation.z = th; S.l.forEach(k => { const a0 = th + k.faz, p = bacak(k.y > 0 ? a0 : Math.PI - a0); p.Q = Q; k.b.forEach(({ c, A, B }) => { const a = p[A], b = p[B]; c.position.x = a[0] * K; c.position.y = a[1] * K; c.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]); }); k.pim.forEach(({ p: q, n }) => q.position.set(p[n][0] * K, p[n][1] * K, 0)); k.ay.position.set(p.F[0] * K, p.F[1] * K, 0); });
    const n = S.s.length, L = n * PT; S.s.forEach((s, i) => { const x = mod(i * PT + VB * t, L) - L / 2; s.position.set(x, S.yb - 0.04, 0); s.visible = Math.abs(x) < 6.0; });
  },
  sfx() { const ev = []; for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) { const t = (r * PER + i * PER / 6) % 6; ev.push({ t, type: 'knock', g: 0.55, f: 1.1 + 0.08 * i, p: (i % 2 ? 0.35 : -0.35) }, { t: (t + 0.03) % 6, type: 'tick', g: 0.4, f: 0.9 }, { t: (t + PER / 12) % 6, type: 'clack', g: 0.2, f: 1.5, p: (i % 2 ? -0.35 : 0.35) }); } return { dur: 6, loop: true, bed: 'whir', ev }; },
};
