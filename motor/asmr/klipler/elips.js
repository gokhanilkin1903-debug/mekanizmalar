// Döngü 7 — Eliptik dişliler: odaklarından dönen üç eş elips; aradaki mesafe hiç değişmez.
import { THREE, TAU, chamferCyl, roundBox, boltGeo, extrudeShape } from '../studio.js';
import { TEMA, orb, yatik, delik, kolShape } from '../parca.js';
const a = 1.9, e = 0.52, b = a * Math.sqrt(1 - e * e), c = a * e, N = 27, PER = 6, S = {};
// yay uzunluğu tablosu (merkez açısı E, yakın köşe = +x, dönme odağı = (+c,0))
const T = [0]; const nt = 7200, pt = q => [a * Math.cos(q), b * Math.sin(q)]; for (let i = 1; i <= nt; i++) { const p = pt((i - 1) / nt * TAU), q = pt(i / nt * TAU); T.push(T[i - 1] + Math.hypot(p[0] - q[0], p[1] - q[1])); }
const LEN = T[nt], P = LEN / N, m = P / Math.PI;
const nokta = s => { s = ((s % LEN) + LEN) % LEN; let lo = 0, hi = nt; while (hi - lo > 1) { const k = (lo + hi) >> 1; T[k] <= s ? lo = k : hi = k; } const q = (lo + (s - T[lo]) / (T[hi] - T[lo])) / nt * TAU, p = pt(q); let n = [Math.cos(q) / a, Math.sin(q) / b]; const l = Math.hypot(...n); return { p, n: n.map(v => v / l) }; };
function sekil() {
  const pr = [[-0.5, -1.25], [-0.3, -1.25], [-0.255, -0.8], [-0.225, 0], [-0.16, 0.5], [-0.11, 0.92], [-0.09, 1], [0.09, 1], [0.11, 0.92], [0.16, 0.5], [0.225, 0], [0.255, -0.8], [0.3, -1.25]], pts = [];
  for (let i = 0; i < N; i++) for (const [f, h] of pr) { const { p, n } = nokta((i + f) * P); pts.push(new THREE.Vector2(p[0] + n[0] * h * m - c, p[1] + n[1] * h * m)); }
  const s = new THREE.Shape(pts); s.holes.push(delik(0, 0, 0.2)); for (const [x, r] of [[-0.85, 0.34], [-1.95, 0.42]]) s.holes.push(delik(x, 0, r)); return s;
}
// θ (odak açısı, yakın köşeden) → eş dişlinin açısı: tan(φ/2) = (1+e)/(1-e)·tan(θ/2)… uzak köşeden ölçülür
const es = th => { const k = Math.floor((th + Math.PI) / TAU), x = th - k * TAU; return k * TAU + 2 * Math.atan((1 + e) / (1 - e) * Math.tan(x / 2)); };
const es2 = th => { const k = Math.floor((th + Math.PI) / TAU), x = th - k * TAU; return k * TAU + 2 * Math.atan((1 - e) / (1 + e) * Math.tan(x / 2)); };
export default {
  dur: 6, tekrar: 2, fps: 30, wrap: true, fov: 26, motionBlur: 4, floorY: -0.75, ...TEMA.petrol, exposure: 1.08,
  light: { key: 2.7, keyPos: [5, 12, 4], shadowR: 9 }, dof: { aperture: 0.0004, maxblur: 0.005 },
  cam(t) { const u = t / 6 * TAU; return orb({ tg: [0, 0, 0.2], az: 0.22 + 0.1 * Math.sin(u), el: 1.05 + 0.04 * Math.cos(u), d: 40 }, t); },
  build(ctx) {
    const { mesh, M } = ctx, g = yatik(ctx), D = 2 * a;
    mesh(roundBox(3.4, D * 2 + 3.2, 0.3, 0.6), M.blackSteel, g).position.z = -0.6;
    for (const [x, y] of [[-1.3, -5], [1.3, -5], [-1.3, 5], [1.3, 5]]) { const q = mesh(boltGeo(0.17, 0.1), M.gold, g); q.rotation.x = Math.PI / 2; q.position.set(x, y, -0.4); }
    const geo = extrudeShape(sekil(), 0.42, { bevel: 0.03, seg: 2, curve: 32 });
    S.g = [M.anoTeal, M.gold, M.anoOrange].map((mt, i) => { const q = ctx.group(g); q.position.set(0, (1 - i) * D, 0); mesh(geo, mt, q); mesh(chamferCyl(0.42, 0.2, 0.04, 48, 'z'), mt, q).position.z = 0.24; mesh(chamferCyl(0.19, 1.1, 0.03, 32, 'z'), M.chrome, q).position.z = -0.02; mesh(chamferCyl(0.5, 0.25, 0.04, 48, 'z'), M.brushed, g).position.set(0, (1 - i) * D, -0.38); return q; });
  },
  update(t) {
    // orta dişli yakın köşe yönü: üsttekine göre açı; şekil +x = yakın köşe
    const th = t / PER * TAU; S.g[1].rotation.z = th;
    // temas yönü yukarı (π/2): orta dişlide temas açısı x = π/2 − th (yakın köşeden)
    const x = Math.PI / 2 - th, y = -Math.PI / 2 - th;
    // eş dişlide aynı yay uzunluğu, uzak köşeden ters yönde → yakın köşeden açı = π − φ(x)
    S.g[0].rotation.z = -Math.PI / 2 - (Math.PI - es2p(x)); S.g[2].rotation.z = Math.PI / 2 - (Math.PI - es2p(y));
  },
  sfx() { const ev = []; for (let k = 0; k < 54; k++) { const t = k * 6 / 54; ev.push({ t, type: 'tick', g: 0.2 + 0.1 * Math.sin(k / 54 * TAU) ** 2, f: 1.1 + 0.35 * Math.sin(k / 27 * TAU), p: k % 2 ? 0.35 : -0.35 }); } for (let k = 0; k < 4; k++) ev.push({ t: k * 1.5, type: 'clack', g: 0.35, f: 0.75 + 0.15 * (k % 2) }, { t: k * 1.5, type: 'slide', d: 1.6, g: 0.5 }); return { dur: 6, loop: true, bed: 'whir', ev }; },
};
// temas: r1(x)+r2=2a, r1 = a(1-e²)/(1+e·cos x) (yakın köşe en KISA: +c odağı); eş dişli açısı uzak köşeden φ
function es2p(x) { const r1 = a * (1 - e * e) / (1 + e * Math.cos(x)), r2 = 2 * a - r1; let q = Math.acos(Math.max(-1, Math.min(1, (a * (1 - e * e) / r2 - 1) / e))); const k = Math.floor((x + Math.PI) / TAU), y = x - k * TAU; const phi = Math.PI - q; return k * TAU + (y < 0 ? -phi : phi); }
export const _t = { pts: () => sekil().getPoints(), es2p, a };
