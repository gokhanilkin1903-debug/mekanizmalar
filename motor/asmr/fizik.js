// Zincirleme reaksiyonlar için 3B fizik (Rapier): önceden simüle edilir, konumlar kaydedilir, render sırasında oynatılır.
// Tarayıcıda da Node'da da çalışır (asmr/sim_dene.mjs ile hızlı ayar yapılabilir).
let R; const HZ = 240, KAY = 2; // adım/sn, kaç adımda bir kayıt
export async function dunya({ g = -30, dur = 12, sim, isi = 0 }) {
  if (!R) { const m = await import('rapier'); R = m.default?.init ? m.default : m; await R.init(); }
  const w = new R.World({ x: 0, y: g, z: 0 }); w.timestep = 1 / HZ; w.integrationParameters.numSolverIterations = 8;
  const D = { R, w, cis: [], ad: {}, ev: [], olay: {}, t: 0, dur, tetik: [] }, col = new Map(), eq = new R.EventQueue(true);
  // cisim ekle: {ad, tip:'d'|'s'|'k', p, r(z açısı)|q, sekil:[{k:'kutu',h:[hx,hy,hz],p,r}|{k:'top',r}|{k:'sil',r,h,eks}|{k:'dis',pts}], ro, sur, sek, ses, duz(XY düzleminde kal), uyku}
  D.ekle = o => {
    const bd = o.tip === 's' ? R.RigidBodyDesc.fixed() : o.tip === 'k' ? R.RigidBodyDesc.kinematicPositionBased() : R.RigidBodyDesc.dynamic();
    bd.setTranslation(...(o.p || [0, 0, 0])); bd.setRotation(o.q || kz(o.r || 0)); if (o.v) bd.setLinvel(...o.v); if (o.sonum) bd.setLinearDamping(o.sonum); if (o.asonum) bd.setAngularDamping(o.asonum); if (o.ccd) bd.setCcdEnabled(true);
    const b = w.createRigidBody(bd); if (o.duz) { b.setEnabledTranslations(true, true, false, true); b.setEnabledRotations(false, false, true, true); } if (o.uyku) b.sleep(); if (o.sabit) b.lockTranslations(true, true);
    const c = { o, b, ad: o.ad, kay: [], v: [0, 0, 0] };
    for (const s of o.sekil) {
      const cd = s.k === 'top' ? R.ColliderDesc.ball(s.r) : s.k === 'sil' ? R.ColliderDesc.cylinder(s.h / 2, s.r) : s.k === 'dis' ? R.ColliderDesc.convexHull(new Float32Array(s.pts.flat())) : s.k === 'ag' ? R.ColliderDesc.trimesh(s.v, s.i) : R.ColliderDesc.cuboid(...s.h);
      if (s.p) cd.setTranslation(...s.p); if (s.q) cd.setRotation(s.q); else if (s.eks === 'z') cd.setRotation({ x: Math.SQRT1_2, y: 0, z: 0, w: Math.SQRT1_2 }); else if (s.eks === 'x') cd.setRotation({ x: 0, y: 0, z: Math.SQRT1_2, w: Math.SQRT1_2 }); else if (s.r_ !== undefined) cd.setRotation(kz(s.r_));
      cd.setDensity(o.ro ?? 1); cd.setFriction(o.sur ?? 0.4); cd.setRestitution(o.sek ?? 0.2); cd.setActiveEvents(R.ActiveEvents.COLLISION_EVENTS); if (s.sensor) cd.setSensor(true); if (o.grup) cd.setCollisionGroups(o.grup);
      const h = w.createCollider(cd, b); col.set(h.handle, c);
    }
    D.cis.push(c); if (o.ad) D.ad[o.ad] = c; return c;
  };
  D.mentese = (a, b, pa, pb, eks = { x: 0, y: 0, z: 1 }) => w.createImpulseJoint(R.JointData.revolute(vv(pa), vv(pb), eks), a.b, b.b, true);
  // koşullu tetik: kos(D) doğru olunca bir kez yap(D)
  D.bir = (kos, yap) => D.tetik.push({ kos, yap });
  D.bekle = (sn, yap) => { const t = D.t + sn; D.bir(() => D.t >= t, yap); };
  D.ses = (type, o = {}) => D.ev.push({ t: D.t, type, g: 0.7, ...o });
  await sim(D);
  for (let i = 0; i < isi * HZ; i++) w.step(eq); eq.clear();
  const N = Math.ceil(dur * HZ) + KAY + 1, sonSes = new Map();
  for (let n = 0; n <= N; n++) {
    D.t = n / HZ;
    if (n % KAY === 0) for (const c of D.cis) { if (c.o.tip === 's') continue; const p = c.b.translation(), q = c.b.rotation(); c.kay.push(p.x, p.y, p.z, q.x, q.y, q.z, q.w); }
    for (const k of D.tetik.slice()) if (k.kos(D)) { D.tetik.splice(D.tetik.indexOf(k), 1); k.yap(D); }
    if (D.her) D.her(D.t, D);
    for (const c of D.cis) { const v = c.b.linvel(); c.v = [v.x, v.y, v.z]; const a = c.b.angvel(); c.a = Math.hypot(a.x, a.y, a.z); }
    w.step(eq);
    eq.drainCollisionEvents((h1, h2, bas) => { if (!bas) return; const a = col.get(h1), b = col.get(h2); if (!a || !b) return; const dv = Math.hypot(a.v[0] - b.v[0], a.v[1] - b.v[1], a.v[2] - b.v[2]);
      if (D.temas) D.temas(a, b, dv, D);
      const s = a.o.ses && b.o.ses ? (a.o.onc || 0) >= (b.o.onc || 0) ? a.o.ses : b.o.ses : null; if (!s || dv < 0.35) return; const k = a.b.handle * 4096 + b.b.handle; if (D.t - (sonSes.get(k) ?? -1) < 0.07) return; sonSes.set(k, D.t);
      const p = (a.o.tip === 's' ? b : a).b.translation(), f = (a.o.ses === s ? a : b).o.f || 1; D.ev.push({ t: D.t, type: s, g: Math.min(1, dv / (s === 'domino' ? 5 : 9)) * ((a.o.ses === s ? a : b).o.sg || 0.8), f, p: Math.max(-0.7, Math.min(0.7, p.x / 8)) }); });
  }
  if (D.bitti) D.bitti(D);
  D.poz = (c, t, P, Q) => { // ara değerli konum
    if (typeof c === 'string') c = D.ad[c]; if (c.o.tip === 's') { P.set(...(c.o.p || [0, 0, 0])); const q = c.o.q || kz(c.o.r || 0); Q.set(q.x, q.y, q.z, q.w); return; }
    const x = Math.max(0, Math.min(t * HZ / KAY, c.kay.length / 7 - 1.001)), i = Math.floor(x), u = x - i, K = c.kay, a = i * 7, b = a + 7; P.set(K[a] + (K[b] - K[a]) * u, K[a + 1] + (K[b + 1] - K[a + 1]) * u, K[a + 2] + (K[b + 2] - K[a + 2]) * u);
    const s = K[a + 3] * K[b + 3] + K[a + 4] * K[b + 4] + K[a + 5] * K[b + 5] + K[a + 6] * K[b + 6] < 0 ? -1 : 1; Q.set(K[a + 3] + (s * K[b + 3] - K[a + 3]) * u, K[a + 4] + (s * K[b + 4] - K[a + 4]) * u, K[a + 5] + (s * K[b + 5] - K[a + 5]) * u, K[a + 6] + (s * K[b + 6] - K[a + 6]) * u).normalize(); };
  D.oyna = t => { for (const c of D.cis) if (c.g) D.poz(c, t, c.g.position, c.g.quaternion); };
  // sesleri seyrelt: aynı anda en fazla ~60 olay/sn
  D.sesler = (enc = 60) => { const e = D.ev.filter(x => x.t < dur - 0.02).sort((a, b) => a.t - b.t), o = []; for (let i = 0; i < e.length;) { let j = i; while (j < e.length && e[j].t < e[i].t + 0.1) j++; o.push(...e.slice(i, j).sort((a, b) => b.g - a.g).slice(0, Math.max(3, Math.round(enc / 10)))); i = j; } return o; };
  D.w = null; w.free(); return D;
}
const vv = a => ({ x: a[0], y: a[1], z: a[2] }); export const kz = a => ({ x: 0, y: 0, z: Math.sin(a / 2), w: Math.cos(a / 2) }); export const ky = a => ({ x: 0, y: Math.sin(a / 2), z: 0, w: Math.cos(a / 2) });
export const kutu = (x, y, z, p, r_) => ({ k: 'kutu', h: [x / 2, y / 2, z / 2], p, r_ });
// düz (XY) rampa: a → b üst yüzey çizgisi; fizik gövdesi
export function rampaF(D, a, b, o = {}) { if (a[0] > b[0]) [a, b] = [b, a]; const L = Math.hypot(b[0] - a[0], b[1] - a[1]), r = Math.atan2(b[1] - a[1], b[0] - a[0]); return D.ekle({ tip: 's', p: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0], r, sekil: [kutu(L, 0.12, 1, [0, -0.06, 0])], sur: 0.6, sek: 0.1, ses: 'knock', sg: 0.6, f: 1.3, ...o }); }
