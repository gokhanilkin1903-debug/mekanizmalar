// Döngü 23 — Deniz kabuğu dişliler: üç logaritmik spiral dişli hiç kopmadan döner; ortadaki sabit hızda, diğerleri bir yavaş bir hızlı.
import { THREE, TAU, chamferCyl, roundBox, extrudeShape, mod, ss } from '../studio.js';
import { TEMA, orb, renk, tikler, V2 } from '../parca.js';
const A = 1.35, K = 2.4, B = Math.log(K) / TAU, BB = A * K, C = A + BB, CP = B / Math.hypot(1, B), L = (BB - A) / CP, N = 24, P = L / N, T = 3, S = {};
const rr = f => A * Math.exp(B * mod(f, TAU)), ff = r => Math.log(Math.min(BB, Math.max(A, r)) / A) / B;
function sekil(kay) { // hatve eğrisi boyunca trapez dişler
  const p = [], ha = 0.3 * P, hd = 0.38 * P, h = s => { const w = Math.abs(mod(s / P - kay, 1) - 0.5) * 2; const q = 1 - w; return q < 0.24 ? ha : q > 0.76 ? -hd : ha - (ha + hd) * (q - 0.24) / 0.52; }; // kay=.5 → merkez k·P
  const n = N * 20; for (let i = 0; i <= n; i++) { const s = L * i / n, r = A + s * CP, f = ff(r), u = Math.atan2(1, B), a = f - (Math.PI / 2 - u), H = h(s); p.push(V2(r * Math.cos(f) + H * Math.cos(a), r * Math.sin(f) + H * Math.sin(a))); }
  const sh = new THREE.Shape(p); for (let i = 0; i < 9; i++) { const f = (i + 0.62) / 9.3 * TAU, r = rr(f), o = new THREE.Path(); o.absarc(0.63 * r * Math.cos(f), 0.63 * r * Math.sin(f), 0.165 * r, 0, TAU, true); sh.holes.push(o); } const o = new THREE.Path(); o.absarc(0, 0, 0.26, 0, TAU, true); sh.holes.push(o); return sh; }
const f2 = t => TAU * t / T + 0.6, acilar = t => { const p2 = f2(t), r1 = C - rr(p2), p1 = ff(r1), q = C - rr(p2 - Math.PI), p3 = ff(q); return [-Math.PI / 2 - p1, Math.PI / 2 - p2, Math.PI / 2 - p3]; };
export default {
  dur: 6, tekrar: 2, fps: 30, wrap: true, fov: 26, motionBlur: 4, floorY: -10, ...TEMA.lacivert, arka: 0.7, exposure: 1.0,
  light: { key: 2.5, keyPos: [-8, 9, 13], shadowR: 11 }, dof: { aperture: 0.0002, maxblur: 0.003 },
  cam(t) { const u = t / 6 * TAU; return orb({ tg: [0, 0, 0], az: 0.24 * Math.sin(u) - 0.12, el: 0.1 + 0.05 * Math.cos(u), d: 46 }, t); },
  build(ctx) {
    const { mesh, group, M } = ctx; mesh(roundBox(7.6, 17.2, 0.5, 0.4), renk(M.plBlack, 0x1a2230, { roughness: 0.5, clearcoat: 0.3 })).position.z = -0.95; for (const x of [-1, 1]) for (const y of [-1, 1]) mesh(chamferCyl(0.2, 0.2, 0.05, 32, 'z'), M.gold).position.set(x * 3.3, y * 8.1, -0.65);
    const mt = [M.gold, M.copper, M.brushed]; S.g = [C, 0, -C].map((y, i) => { const g = group(); g.position.y = y; const ge = extrudeShape(sekil(i === 1 ? 0.5 : 0), 0.5, { bevel: 0.035, seg: 2, curve: 24 }); mesh(ge, mt[i], g); const c = mesh(chamferCyl(0.55, 0.22, 0.06, 64, 'z'), M.blackSteel, g); c.position.z = 0.32; mesh(chamferCyl(0.24, 1.6, 0.05, 48, 'z'), M.chrome, g).position.z = -0.1; mesh(chamferCyl(0.13, 0.12, 0.03, 24, 'z'), [M.anoRed, M.anoTeal, M.anoOrange][i], g).position.set(0.4, 0, 0.42); return g; });
  },
  update(t) { acilar(t).forEach((a, i) => { S.g[i].rotation.z = a; }); },
  sfx() { const ev = [], P5 = [1, 1.125, 1.25, 1.5, 1.667]; for (let k = 0; k < N * 2; k++) { const f = ff(A + (k % N + 0.5) * P * CP), t = mod((f + (k >= N ? TAU : 0) - 0.6) / TAU * T, 6); ev.push({ t, type: 'tick', g: 0.55, f: 0.75 + 0.5 * (k % N) / N }); if (k % 3 === 0) ev.push({ t, type: 'marimba', g: 0.22, f: P5[(k / 3) % 5 | 0] * (k % N > N / 2 ? 1.5 : 0.75) }); } for (let j = 0; j < 2; j++) { const t0 = mod((TAU - 0.6) / TAU * T + j * T, 6), t1 = mod(t0 + T / 2, 6); ev.push({ t: t0, type: 'clack', g: 0.8, f: 0.9 }, { t: t0, type: 'thud', g: 0.6, f: 1.1 }, { t: t1, type: 'clack', g: 0.6, f: 1.1 }, { t: t1, type: 'cam', g: 0.3, f: 1.5 }, { t: t0, type: 'cam', g: 0.35, f: 1 }); } return { dur: 6, loop: true, bed: 'whir', ev }; },
};
