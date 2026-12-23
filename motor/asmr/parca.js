// ASMR klipleri için ortak parça / kinematik / montaj / kamera yardımcıları
import { THREE, TAU, ss, s5, clamp, lerp, mod, keys, gearShape, gearGeo, extrudeShape, chamferCyl, roundBox, boltGeo, cyl } from './studio.js';
export const V2 = (x, y) => new THREE.Vector2(x, y), V3 = (x, y, z) => new THREE.Vector3(x, y, z);
export const wrapP = (x, p) => mod(x + p / 2, p) - p / 2;

// düzlemsel mekanizma grubu: XY'de çiz, +z yukarı bakar (yere yatık)
export const yatik = (ctx, parent) => { const g = ctx.group(parent); g.rotation.x = -Math.PI / 2; return g; };
// A dişlisi rotA açısındayken δ yönündeki B dişlisinin kavrama açısı (dış / iç)
export const kavra = (NA, rotA, NB, d = 0) => { const pA = TAU / NA, fA = mod((d - rotA) / pA, 1); return d + Math.PI - (0.5 - fA) * TAU / NB; };
export const kavraIc = (NA, rotA, NR, d = 0) => { const pA = TAU / NA, fA = mod((d - rotA) / pA, 1); return d - (fA + 0.5) * TAU / NR; };
export function halkaDis(N, m, rOut, holes = []) { // iç dişli halka
  const s = new THREE.Shape(); s.absarc(0, 0, rOut, 0, TAU, false);
  s.holes.push(new THREE.Path(gearShape(N, m, { hole: 0, addendum: -1, dedendum: -1.25 }).getPoints().reverse()));
  for (const [x, y, r] of holes) s.holes.push(delik(x, y, r)); return s;
}
export const delik = (x, y, r) => { const h = new THREE.Path(); h.absarc(x, y, r, 0, TAU, true); return h; };
export const disk = (R, holes = []) => { const s = new THREE.Shape(); s.absarc(0, 0, R, 0, TAU, false); for (const [x, y, r] of holes) s.holes.push(delik(x, y, r)); return s; };
export const cokgen = (pts, holes = []) => { const s = new THREE.Shape(pts.map(p => p.isVector2 ? p : V2(...p))); for (const [x, y, r] of holes) s.holes.push(delik(x, y, r)); return s; };
// iki uçlu kol: merkezler (0,0) ve (L,0)
export function kolShape(L, r1, r2, h1 = 0, h2 = 0, bel = 1) {
  const s = new THREE.Shape(), a = Math.acos(clamp((r1 - r2) / L, -1, 1));
  s.absarc(0, 0, r1, a, TAU - a, false); if (bel < 1) { const w = Math.min(r1, r2) * bel; s.quadraticCurveTo(r1 * 1.0, -w, L / 2, -w); s.quadraticCurveTo(L - r2, -w, L + r2 * Math.cos(-a), r2 * Math.sin(-a)); }
  s.absarc(L, 0, r2, -a, a, false); if (bel < 1) { const w = Math.min(r1, r2) * bel; s.quadraticCurveTo(L - r2, w, L / 2, w); s.quadraticCurveTo(r1, w, r1 * Math.cos(a), r1 * Math.sin(a)); }
  s.closePath(); if (h1) s.holes.push(delik(0, 0, h1)); if (h2) s.holes.push(delik(L, 0, h2)); return s;
}
// dönel yüzey: [[r, y], ...]
export const torna = (pts, seg = 96, keskin = true) => {
  if (!keskin) return new THREE.LatheGeometry(pts.map(p => V2(...p)), seg);
  // her kenar kendi normaline sahip olsun: noktaları çok az aralıkla çiftle
  const o = []; pts.forEach((p, i) => { const a = pts[i - 1], b = pts[i + 1], e = 0.004; if (a) { const L = Math.hypot(p[0] - a[0], p[1] - a[1]) || 1; o.push([p[0] - (p[0] - a[0]) / L * e, p[1] - (p[1] - a[1]) / L * e]); } o.push(p); if (b) { const L = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1; o.push([p[0] + (b[0] - p[0]) / L * e, p[1] + (b[1] - p[1]) / L * e]); } });
  return new THREE.LatheGeometry(o.map(p => V2(Math.max(p[0], 0), p[1])), seg);
};
// profil süpürme: prof [[u,v]...] kapalı; fr(s) -> {p,u,v}
export function supur(prof, n, fr, { yumusak = false, kapali = false } = {}) {
  const pos = [], uv = [], idx = [], K = prof.length, F = []; for (let i = 0; i <= n; i++) F.push(fr(i / n));
  const at = (f, q) => f.p.clone().addScaledVector(f.u, q[0]).addScaledVector(f.v, q[1]);
  const serit = (q0, q1) => { const b = pos.length / 3; for (let i = 0; i <= n; i++) for (const q of [q0, q1]) { const P = at(F[i], q); pos.push(P.x, P.y, P.z); uv.push(i / n * 8, q === q0 ? 0 : 0.1); } for (let i = 0; i < n; i++) { const a = b + i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } };
  if (yumusak) { for (let i = 0; i <= n; i++) for (let k = 0; k < K; k++) { const P = at(F[i], prof[k]); pos.push(P.x, P.y, P.z); uv.push(i / n * 8, k / K); } for (let i = 0; i < n; i++) for (let k = 0; k < K; k++) { const a = i * K + k, b = i * K + (k + 1) % K; idx.push(a, b, a + K, b, b + K, a + K); } }
  else for (let k = 0; k < K; k++) serit(prof[k], prof[(k + 1) % K]);
  if (!kapali) for (const [f, s] of [[F[0], 1], [F[n], -1]]) { const tri = THREE.ShapeUtils.triangulateShape(prof.map(q => V2(...q)), []), b = pos.length / 3; prof.forEach(q => { const P = at(f, q); pos.push(P.x, P.y, P.z); uv.push(0, 0); }); tri.forEach(([a, c, d]) => idx.push(...(s > 0 ? [b + a, b + d, b + c] : [b + a, b + c, b + d]))); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
export const daire = (r, n = 14) => [...Array(n).keys()].map(i => [r * Math.cos(i / n * TAU), r * Math.sin(i / n * TAU)]);
// uzay eğrisi boyunca boru: pts ya da fn(s)->Vector3
export function boru(fn, r, n = 200, seg = 14) { const c = new (class extends THREE.Curve { getPoint(s) { return fn(s); } })(); return new THREE.TubeGeometry(c, n, r, seg, false); }
export const yay = (R, r, tur, L, n = 40) => boru(s => { const q = clamp((s - 0.04) / 0.92); return V3(R * Math.cos(s * tur * TAU), L * q, R * Math.sin(s * tur * TAU)); }, r, Math.round(tur * n), 10);
export const top3 = (r, d = 48) => new THREE.SphereGeometry(r, d, Math.round(d * 0.7));
export const cift = m => { const c = m.clone(); c.side = THREE.DoubleSide; return c; };
export const renk = (m, c, ek = {}) => { const x = m.clone(); x.color.set(c); Object.assign(x, ek); return x; };

// kamera: her değer sabit ya da [[t,v]...] anahtar listesi
const kv = (k, t) => Array.isArray(k) && Array.isArray(k[0]) ? keys(k, t) : k;
export const orb = ({ tg = [0, 0, 0], az = 0, el = 0.5, d = 30, fov }, t) => { const T = kv(tg, t), a = kv(az, t), e = kv(el, t), D = kv(d, t);
  return { pos: [T[0] + D * Math.cos(e) * Math.sin(a), T[1] + D * Math.sin(e), T[2] + D * Math.cos(e) * Math.cos(a)], target: T, focus: D, fov: fov && kv(fov, t) }; };

// arka plan / zemin temaları
export const TEMA = {
  komur: { arka: 1.5, tavan: 4, bg: ['#2b2a2c', '#141416', '#060607'], floorColor: 0x1a1918 },
  lacivert: { arka: 1.5, tavan: 4, bg: ['#24344f', '#111a2c', '#05080f'], floorColor: 0x121a28 },
  bordo: { arka: 1.5, tavan: 4, bg: ['#4a2430', '#251118', '#0c0508'], floorColor: 0x241318 },
  petrol: { arka: 1.5, tavan: 4, bg: ['#1d4448', '#0d2327', '#040c0e'], floorColor: 0x0f2225 },
  mor: { arka: 1.5, tavan: 4, bg: ['#3a2c55', '#1b142b', '#08060f'], floorColor: 0x1a1526 },
  toprak: { arka: 1.5, tavan: 4, bg: ['#4d3826', '#261b13', '#0d0906'], floorColor: 0x251b14 },
  haki: { arka: 1.5, tavan: 4, bg: ['#36402a', '#1a1f14', '#090b06'], floorColor: 0x1a1e15 },
};

// ---- montaj: parçalar sırayla uçup yerine oturur ----
// adım: {g, a, b, d:[dx,dy,dz], sp, ses, f, k(kazanç), p(pan), y(whoosh kazancı)}
const SES = {
  agir: (t, f, k, p) => [{ t, type: 'thud', g: 1.0 * k, f: 0.9 * f, p }, { t: t + 0.01, type: 'clack', g: 0.7 * k, f: 0.8 * f, p }],
  cit: (t, f, k, p) => [{ t, type: 'snap', g: 0.9 * k, f, p }, { t: t + 0.004, type: 'thud', g: 0.35 * k, f: 1.5, p }],
  klak: (t, f, k, p) => [{ t, type: 'clack', g: 1.0 * k, f: 1.1 * f, p }, { t, type: 'thud', g: 0.5 * k, f: 1.2, p }],
  tik: (t, f, k, p) => [{ t, type: 'tick', g: 0.95 * k, f: 0.85 * f, p }, { t, type: 'snap', g: 0.35 * k, f: 1.3 * f, p }],
  bilye: (t, f, k, p) => [{ t, type: 'ding', g: 0.22 * k, f: 2.2 * f, p }, { t, type: 'tick', g: 0.8 * k, f: 1.1 * f, p }],
  vida: (t, f, k, p) => [{ t, type: 'tick', g: 0.9 * k, f: 0.8 * f, p }, { t, type: 'latch', g: 0.35 * k, f: 1.6, p }],
  plastik: (t, f, k, p) => [{ t, type: 'knock', g: 0.8 * k, f: 1.6 * f, p }, { t, type: 'snap', g: 0.5 * k, f: 0.8 * f, p }],
};
export class Montaj {
  constructor() { this.A = []; }
  ekle(g, a, b, d, o = {}) { const s = { g, a, b, d, ev: g.position.clone(), sp0: { y: 0, x: 0, z: 0, ...{ [o.ek || 'y']: 0 } }, eks: o.ek || 'y', sp: o.sp || 0, r0: g.rotation[o.ek || 'y'], ses: o.ses || 'cit', f: o.f || 1, k: o.k || 1, p: o.p || 0, w: o.w ?? 0.3, vida: o.vida }; this.A.push(s); return s; }
  u(s, t) { return clamp((t - s.a) / (s.b - s.a)); }
  guncelle(t) {
    for (const s of this.A) {
      s.g.visible = t > s.a - 0.02; const u = this.u(s, t);
      const L = Math.hypot(...s.d) || 1;
      if (s.vida) { // önce yaklaş, sonra dönerek otur
        const e1 = (1 - s5(clamp(u / 0.55))) ** 2, e2 = 1 - ss(clamp((u - 0.5) / 0.5)); const v = s.vida;
        s.g.position.set(...[0, 1, 2].map(i => s.ev.getComponent(i) + s.d[i] * e1 + s.d[i] / L * v * e2)); s.g.rotation[s.eks] = s.r0 + s.sp * e2; continue;
      }
      const e = (1 - s5(u)) ** 1.8, ot = 0.035 * Math.sin(clamp((t - s.b) / 0.2) * Math.PI);
      s.g.position.set(...[0, 1, 2].map(i => s.ev.getComponent(i) + s.d[i] * e + s.d[i] / L * ot)); s.g.rotation[s.eks] = s.r0 + s.sp * (1 - s5(u));
    }
  }
  sesler() { const ev = []; for (const s of this.A) { if (s.w) ev.push({ t: s.a, type: 'whoosh', d: Math.max(0.35, s.b - s.a + 0.1), g: s.w, p: s.p }); if (s.vida) ev.push({ t: s.a + (s.b - s.a) * 0.5, type: 'turn', d: (s.b - s.a) * 0.5, g: 0.6, p: s.p }); ev.push(...SES[s.ses](s.b, s.f, s.k, s.p)); } return ev; }
}
// çalışma açısı: t0'dan sonra w rad/s'ye tau ile yumuşak hızlanma
export const kalkis = (t, t0, w, tau = 1.2) => { const x = Math.max(0, t - t0); return w * (x - tau * (1 - Math.exp(-x / tau))); };
// açı fonksiyonundan diş/adım tıkırtıları
export function tikler(fn, a, b, adim, yap) { const ev = []; let k0 = Math.floor(fn(a) / adim); for (let t = a; t < b; t += 1 / 1000) { const k = Math.floor(fn(t) / adim); if (k !== k0) { k0 = k; ev.push(yap(t, k)); } } return ev; }
// düz tahta üstü zincirleme sahne parçaları
export function rampaG({ mesh, group, M }, a, b, mat, zb = -0.75) { if (a[0] > b[0]) [a, b] = [b, a];
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), g = group(); g.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0); g.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]);
  mesh(roundBox(L, 0.12, 0.76, 0.04), mat, g).position.y = -0.06; for (const z of [-0.38, 0.38]) mesh(roundBox(L, 0.26, 0.05, 0.02), mat, g).position.set(0, 0.03, z);
  for (const x of [-L * 0.36, L * 0.36]) mesh(roundBox(0.22, 0.22, Math.abs(zb), 0.04), M.gunmetal, g).position.set(x, -0.2, zb / 2 - 0.1); return g; }
export function pano({ mesh, M }, w, h, c = 0x23262d, y = 0, x = 0) { const m = mesh(roundBox(w, h, 0.35, 0.35), renk(M.plBlack, c, { clearcoat: 0.25, roughness: 0.55 })); m.position.set(x, y, -0.98); for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) mesh(chamferCyl(0.14, 0.12, 0.03, 32, 'z'), M.gold).position.set(x + i * (w / 2 - 0.4), y + j * (h / 2 - 0.4), -0.78); return m; }
export function kova({ mesh, group, M }, r, h, mat, parent) { const g = group(parent); mesh(torna([[0, 0.06], [r * 0.8 - 0.06, 0.06], [r - 0.06, h], [r + 0.03, h], [r + 0.03, h - 0.08], [r, h - 0.08], [r * 0.8, 0], [0, 0]], 64), cift(mat), g); const k = mesh(new THREE.TorusGeometry(r, 0.035, 12, 48, Math.PI), M.chrome, g); k.position.y = h - 0.05; return g; }
export const yildizS = (r, k = 0.45) => { const p = []; for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * TAU / 10, q = i % 2 ? r * k : r; p.push([q * Math.cos(a), q * Math.sin(a)]); } return cokgen(p); };
// konfeti: t0'da merkezden saçılır, dönerek süzülür
export function konfeti({ mesh }, n, m, { v = 7, g = 5.5, p = [0, 0, 0], yay = 1, sd = 3, by = 0.17 } = {}) { let s = sd; const R = () => (s = (s * 16807) % 2147483647) / 2147483647; const ge = new THREE.PlaneGeometry(by, by * 1.6), o = []; const mt = [0xe8443a, 0xf6b42e, 0x35b56a, 0x2f7fe6, 0xf3f1ea, 0xb35be0].map(c => new THREE.MeshPhysicalMaterial({ color: c, side: THREE.DoubleSide, roughness: 0.4, metalness: 0.1 }));
  for (let i = 0; i < n; i++) { const k = mesh(ge, mt[i % 6]), a = R() * TAU, e = (R() * 2 - 1), q = v * (0.35 + 0.65 * R()); o.push({ k, d: [Math.cos(a) * Math.sqrt(1 - e * e) * q * yay, e * q + 2.2, Math.sin(a) * Math.sqrt(1 - e * e) * q * 0.55 + 1.2], r: [R() * 6, R() * 6, R() * 9 - 4.5, R() * 9 - 4.5], f: R() * 6 }); }
  return t => o.forEach(({ k, d, r, f }) => { k.visible = t > 0; if (t <= 0) return; const u = (1 - Math.exp(-2.4 * t)) / 2.4; k.position.set(p[0] + d[0] * u + 0.18 * Math.sin(t * 3 + f), Math.max(m, p[1] + d[1] * u - g * 0.42 * (t - u)), p[2] + d[2] * u); const son = k.position.y <= m; k.rotation.set(r[0] + (son ? 0 : r[2] * t), r[1] + (son ? 0 : r[3] * t), f); }); }
