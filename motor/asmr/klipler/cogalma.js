// Zincir 9 — Çoğalma: her bilye çarptığı kefedeki bilyeyi de uçurur. 1 → 2 → 4 → 8 → 16 → 32, sonda 32 çan birden.
import { THREE, TAU, chamferCyl, roundBox, clamp, lerp, ss } from '../studio.js';
import { TEMA, orb, renk, top3, V3, torna, cift, rampaG, pano } from '../parca.js';
const DUR = 11, SV = 5, G = 24, GEN = 10.6, T0 = 1.55, HOP = 0.98, S = { b: [], k: [], c: [] }; let sd = 21; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
const YS = [5.6, 3.3, 1.0, -1.3, -3.5, -5.6], RS = [0.32, 0.29, 0.25, 0.21, 0.165, 0.13], X = (s, i) => (i + 0.5) / 2 ** s * GEN - GEN / 2;
// düğümler: varış anları; her düğümde bekleyen bilye + gelen bilye iki çocuğa sıçrar
const V = [[T0]]; for (let s = 1; s <= SV; s++) V.push([...Array(2 ** s).keys()].map(i => V[s - 1][i >> 1] + HOP * (0.94 + 0.13 * rnd() + (s > 2 ? 0.1 * rnd() : 0))));
// bilyeler: yaprak başına bir tane; bilye j'nin yolu: önce bir kefede bekler
const YOL = []; YOL.push({ s0: -1, leaf: 0 }); for (let s = 0; s < SV; s++) for (let i = 0; i < 2 ** s; i++) YOL.push({ s0: s, i0: i, leaf: i * 2 + 1 }); // bekleyen hep sağa, gelen hep sola gider
const renkS = s => new THREE.Color().setHSL([0.0, 0.07, 0.13, 0.36, 0.56, 0.78][s], 0.85, 0.47);
const dugum = (b, s) => b.s0 < 0 ? 0 : (s <= b.s0 ? b.i0 : (b.i0 * 2 + 1) * 2 ** (s - b.s0 - 1)); // s seviyesindeki düğüm no
function yer(b, t) {
  const bas = Math.max(0, b.s0), pt = (s, w) => [X(s, dugum(b, s)) + w * RS[s] * 0.85, YS[s] + RS[s] + 0.04]; // kefede: gelen solda, bekleyen sağda
  if (b.s0 < 0 && t < V[0][0]) { const a = [-3.1, 8.0], c = [-1.05, 7.35], tk = 0.55, tr = V[0][0] - 0.38; if (t < tr) { const u = clamp((t - tk) / (tr - tk)); return [lerp(a[0], c[0], u * u), lerp(a[1], c[1], u * u) + 0.32]; } const p = pt(0, -1), d = 0.38, u = (t - tr) / d; return [lerp(c[0], p[0], u), lerp(c[1] + 0.32, p[1], u) + 0.5 * G * d * d * u * (1 - u)]; }
  let s = bas; const v = k => V[k][dugum(b, k)]; if (t < v(bas)) return pt(bas, 1); while (s < SV && t >= v(s + 1)) s++;
  if (s >= SV) { const x = t - v(SV), p = [X(SV, dugum(b, SV)), YS[SV] + RS[SV] + 0.04], z = [0.3, 0.19, 0.12]; let q = x, h = 0; for (const d of z) { if (q < d) { h = 0.5 * G * q * (d - q); break; } q -= d; } return [p[0], p[1] + h]; }
  const w = s === bas && b.s0 >= 0 ? 1 : -1, A = pt(s, w), B = s + 1 === SV ? [X(SV, dugum(b, SV)), YS[SV] + RS[SV] + 0.04] : pt(s + 1, -1), d = v(s + 1) - v(s), u = (t - v(s)) / d; return [lerp(A[0], B[0], u), lerp(A[1], B[1], u) + 0.5 * G * d * d * u * (1 - u)]; }
export default {
  dur: DUR, fps: 30, fov: 27, motionBlur: 4, floorY: -7.6, ...TEMA.lacivert, arka: 0.7, on: 0.5, exposure: 1.08,
  light: { key: 2.5, keyPos: [-4, 9, 12], shadowR: 11 }, dof: { aperture: 0.0002, maxblur: 0.003 }, bloom: { strength: 0.34, radius: 0.6, threshold: 0.9 },
  cam: t => orb({ tg: [[0, [-1.4, 7.2, 0]], [T0, [-0.4, 6.2, 0]], [T0 + HOP, [0, 5.0, 0]], [T0 + 3 * HOP, [0, 2.0, 0]], [T0 + 5 * HOP, [0, 0.6, 0]], [DUR, [0, 0.9, 0]]], az: [[0, 0.42], [T0 + 2 * HOP, 0.12], [DUR, -0.2]], el: [[0, 0.1], [DUR, 0.05]], d: [[0, 14], [T0, 16.5], [T0 + HOP, 21], [T0 + 2.4 * HOP, 32], [T0 + 4.5 * HOP, 42], [DUR, 42]] }, t),
  build(ctx) {
    const { mesh, group, M } = ctx; pano(ctx, 11.8, 15.6, 0x1c212c, 0.7); rampaG(ctx, [-3.6, 8.16], [-1.0, 7.33], M.gold);
    for (let s = 0; s < SV; s++) for (let i = 0; i < 2 ** s; i++) { const r = RS[s], g = group(); g.position.set(X(s, i), YS[s], 0); const pr = [[0, 0], [r * 1.6, 0.0], [r * 2.0, r * 0.45], [r * 2.1, r * 0.45], [r * 1.75, -r * 0.18], [0, -r * 0.18]]; mesh(torna(pr, 56), cift(M.gold), g).position.y = 0.02; mesh(chamferCyl(r * 0.24, r * 1.1, 0.02, 24), M.steel, g).position.y = -r * 0.6; const k = mesh(roundBox(r * 0.6, r * 0.6, 0.8, 0.04), M.gunmetal); k.position.set(X(s, i), YS[s] - r * 1.4, -0.42); S.k.push({ g, s, i }); }
    for (let i = 0; i < 2 ** SV; i++) { const c = new THREE.Color().setHSL(0.92 * i / 32, 0.85, 0.46), m = renk(M.anoRed, c); m.emissive = c.clone(); m.emissiveIntensity = 0; const h = 0.75 + 0.45 * Math.sin(Math.PI * (i + 0.5) / 32), g = mesh(chamferCyl(0.135, h, 0.03, 32), m); g.position.set(X(SV, i), YS[SV] - h / 2, 0); S.c.push({ m, g, y: YS[SV] - h / 2 }); } mesh(roundBox(GEN + 0.3, 0.16, 0.7, 0.05), M.gold).position.set(0, YS[SV] - 1.3, -0.2);
    for (const b of YOL) S.b.push({ b, g: mesh(top3(1, 40), renk(M.plRed, 0xffffff)) });
  },
  update(t) {
    S.b.forEach(({ b, g }) => { const [x, y] = yer(b, t); g.position.set(x, y, 0); let s = Math.max(0, b.s0), v = k => V[k][dugum(b, k)]; while (s < SV && t >= v(s + 1)) s++; const f = s < SV && t >= v(s) ? clamp((t - v(s)) / (v(s + 1) - v(s))) : 0; g.scale.setScalar(lerp(RS[s], RS[Math.min(SV, s + 1)], f)); g.material.color.copy(renkS(s)).lerp(renkS(Math.min(SV, s + 1)), ss((f - 0.25) / 0.5)); });
    S.k.forEach(({ g, s, i }) => { const x = t - V[s][i]; g.position.y = YS[s] - (x > 0 ? RS[s] * 0.55 * Math.sin(x * 34) * Math.exp(-x / 0.11) : 0); });
    S.c.forEach(({ m, g, y }, i) => { const x = t - V[SV][i]; g.position.y = y - (x > 0 ? 0.05 * Math.sin(x * 40) * Math.exp(-x / 0.08) : 0); m.emissiveIntensity = x > 0 ? 0.55 + 1.6 * Math.exp(-x / 0.22) + 0.3 * Math.max(0, Math.sin(t * 6 - i * 0.4)) * ss((x - 0.8) / 0.4) : 0; });
  },
  sfx() { const ev = [{ t: 0.55, type: 'tick', g: 0.6 }, { t: 0.57, type: 'roll', d: 0.62, g: 0.7, p: -0.3 }], P = [1, 1.125, 1.25, 1.5, 1.667]; V.forEach((q, s) => q.forEach((t, i) => { if (s < SV) ev.push({ t, type: 'marimba', g: 0.75 / 2 ** (s * 0.42), f: P[(i * 2 + s * 2) % 5] * [0.5, 0.75, 1, 1, 1.5][s], p: X(s, i) / 7 }, { t, type: 'clack', g: 0.45 / 2 ** (s * 0.4), f: 0.9 + 0.2 * s, p: X(s, i) / 7 }); else ev.push({ t, type: 'cam', g: 0.26, f: 0.5 * P[i % 5] * 2 ** (Math.floor(i / 5) % 3), p: X(s, i) / 7 }, { t: t + 0.3, type: 'pin', g: 0.12, f: 1, p: X(s, i) / 7 }); })); ev.push({ t: Math.max(...V[SV]) + 0.5, type: 'chime', g: 0.8 }); return { dur: DUR, ev, beds: [{ kind: 'room', a: 0, b: DUR }], wet: 0.3 }; },
};
