// Döngü 10 — Yılan zincir: tek makaralı zincir altı dişlinin arasından kıvrılır.
import { THREE, TAU, chamferCyl, roundBox, boltGeo, extrudeShape, mod } from '../studio.js';
import { TEMA, orb, yatik, disk, delik, kolShape, cokgen, renk } from '../parca.js';
const S = { g: [], l: [] }, PT = 0.46, RR = 0.15;
// dişliler: [x, y, diş, yön] ; yön +1: zincir saat yönü tersine sarar
const rN = n => PT / 2 / Math.sin(Math.PI / n);
const K = [[-1.55, 4.3, 18, 1], [-2.15, 0.2, 14, -1], [-1.55, -4.3, 18, 1], [1.75, -3.9, 16, 1], [0.95, -0.2, 14, -1], [1.75, 3.9, 16, 1]];
function hat(ek) { // teğetler + yaylar
  const k = K.map(q => q.slice()); k[4][0] += ek; const seg = [], n = k.length, tg = [];
  for (let i = 0; i < n; i++) { const A = k[i], B = k[(i + 1) % n], r1 = rN(A[2]) * A[3], r2 = rN(B[2]) * B[3], dx = B[0] - A[0], dy = B[1] - A[1], D = Math.hypot(dx, dy), f = Math.atan2(dy, dx), a = Math.acos((r1 - r2) / D);
    const na = f - a; tg.push([[A[0] + r1 * Math.cos(na), A[1] + r1 * Math.sin(na)], [B[0] + r2 * Math.cos(na), B[1] + r2 * Math.sin(na)]]); }
  let L = 0; for (let i = 0; i < n; i++) { const P = tg[(i + n - 1) % n][1], Q = tg[i][0], c = k[i], r = rN(c[2]); let a0 = Math.atan2(P[1] - c[1], P[0] - c[0]), a1 = Math.atan2(Q[1] - c[1], Q[0] - c[0]); if (c[3] > 0) while (a1 < a0) a1 += TAU; else while (a1 > a0) a1 -= TAU; const l = r * Math.abs(a1 - a0); seg.push({ y: 1, c, r, a0, a1, l, s: L, i }); L += l; const [U, W] = tg[i], d = Math.hypot(W[0] - U[0], W[1] - U[1]); seg.push({ U, W, l: d, s: L }); L += d; }
  return { seg, L, k };
}
// zincir uzunluğu adımın tam katı olsun: 5. dişliyi (gergi) kaydır
let lo = -1.2, hi = 1.2; const L0 = hat(0).L, M0 = Math.round(L0 / PT / 6) * 6; const f = x => hat(x).L - M0 * PT; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; (f(lo) * f(m) <= 0) ? hi = m : lo = m; }
const H = hat((lo + hi) / 2), NL = M0;
const nok = s => { s = mod(s, H.L); const g = H.seg.find(q => s >= q.s && s < q.s + q.l) || H.seg[0], u = (s - g.s) / g.l; if (g.y) { const a = g.a0 + (g.a1 - g.a0) * u; return [g.c[0] + g.r * Math.cos(a), g.c[1] + g.r * Math.sin(a)]; } return [g.U[0] + (g.W[0] - g.U[0]) * u, g.U[1] + (g.W[1] - g.U[1]) * u]; };
const HIZ = 6 * 2 * PT / 6 * 1.5; // birim/sn: 6 sn'de 18 bakla (renk deseni 6'da bir tekrar)
function zd(n) { const r = rN(n), p = TAU / n;
  // roller yuvaları: dış çember rT, yuva yarım daire
  const out = [], q = RR + 0.02, rt = r + 0.13; for (let i = 0; i < n; i++) { const c = i * p, C = [r * Math.cos(c), r * Math.sin(c)]; for (let j = 0; j <= 10; j++) { const b = c - Math.PI / 2 - Math.PI * j / 10; out.push([C[0] + q * Math.cos(b), C[1] + q * Math.sin(b)]); } out.push([rt * Math.cos(c + p * 0.43), rt * Math.sin(c + p * 0.43)], [rt * Math.cos(c + p * 0.57), rt * Math.sin(c + p * 0.57)]); } return cokgen(out); }
export default {
  dur: 6, tekrar: 2, fps: 30, wrap: true, fov: 26, motionBlur: 4, floorY: -0.7, ...TEMA.komur, exposure: 1.1,
  light: { key: 2.8, keyPos: [5, 12, 4], shadowR: 9 }, dof: { aperture: 0.0004, maxblur: 0.005 },
  cam(t) { const u = t / 6 * TAU; return orb({ tg: [0.1, 0, 0.2], az: 0.2 + 0.1 * Math.sin(u), el: 1.05 + 0.04 * Math.cos(u), d: 44 }, t); },
  build(ctx) {
    console.log('zincir bakla', NL, 'uzunluk', H.L.toFixed(3), (NL * PT).toFixed(3), 'gergi', ((lo + hi) / 2).toFixed(3));
    const { mesh, M } = ctx, g = yatik(ctx); mesh(roundBox(7.4, 13.2, 0.3, 0.7), M.blackSteel, g).position.z = -0.55;
    const mt = [M.anoBlue, M.gold, M.anoRed, M.anoTeal, M.gold, M.anoOrange];
    H.k.forEach((k, i) => { const s = zd(k[2]), r = rN(k[2]); s.holes.push(delik(0, 0, 0.2)); const nd = { 18: 6, 14: 7, 16: 8 }[k[2]]; // 18 diş ilerleyince desen başa dönsün
      for (let j = 0; j < nd; j++) s.holes.push(delik(r * 0.58 * Math.cos(j * TAU / nd), r * 0.58 * Math.sin(j * TAU / nd), r * 0.155)); const q = ctx.group(g); q.position.set(k[0], k[1], 0); mesh(extrudeShape(s, 0.16, { bevel: 0.025, seg: 2, curve: 20 }), mt[i], q); mesh(chamferCyl(0.34, 0.5, 0.04, 40, 'z'), mt[i], q); mesh(chamferCyl(0.2, 0.14, 0.03, 40, 'z'), M.chrome, q).position.z = 0.32; mesh(chamferCyl(0.45, 0.3, 0.04, 40, 'z'), M.brushed, g).position.set(k[0], k[1], -0.33); S.g.push(q); });
    const ic = extrudeShape(kolShape(PT, 0.2, 0.2, 0, 0, 0.75), 0.05, { bevel: 0.012, seg: 1, curve: 14 }), rl = chamferCyl(RR, 0.24, 0.02, 24, 'z'), pm = chamferCyl(0.075, 0.46, 0.015, 16, 'z'), kirmizi = M.anoRed;
    for (let i = 0; i < NL; i++) { const q = ctx.group(g), dis = i % 2, m = i % 6 === 1 ? M.gold : dis ? M.steel : M.brushed; for (const s of [-1, 1]) mesh(ic, m, q).position.z = s * (dis ? 0.19 : 0.135); mesh(rl, M.chrome, q); mesh(pm, M.chrome, q); S.l.push(q); }
  },
  update(t) {
    const s0 = HIZ * t; for (let i = 0; i < NL; i++) { const A = nok(s0 + i * PT), B = nok(s0 + (i + 1) * PT); S.l[i].position.set(A[0], A[1], 0); S.l[i].rotation.z = Math.atan2(B[1] - A[1], B[0] - A[0]); }
    H.seg.filter(q => q.y).forEach((q, j) => { // makara yuvada: yay başındaki açı + ilerleme
      const [x, y, n, yn] = q.c, per = TAU / n, ds = mod(s0 - q.s, PT); S.g[q.i].rotation.z = q.a0 + yn * ds / PT * per + yn * Math.floor((s0 - q.s) / PT) * per; });
  },
  sfx() { const ev = [], n = 18; for (let k = 0; k < n; k++) ev.push({ t: k * 6 / n, type: 'tick', g: 0.5, f: 0.75 + 0.1 * (k % 2), p: k % 2 ? 0.4 : -0.4 }, { t: k * 6 / n + 0.08, type: 'tick', g: 0.25, f: 1.2, p: k % 2 ? -0.5 : 0.5 }, { t: k * 6 / n, type: 'knock', g: 0.2, f: 1.8 }); return { dur: 6, loop: true, bed: 'whir', ev }; },
};
