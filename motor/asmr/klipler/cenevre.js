// Örnek 1 — Sonsuz döngü: Cenevre mekanizması. Yazı yok, 12 sn kusursuz döngü.
import { THREE, TAU, mod, arcPts, extrudeShape, chamferCyl, boltGeo, roundBox, gearGeo } from '../studio.js';

const A = 4.0, N = 6, R_CR = A * Math.sin(Math.PI / N), R_W = A * Math.cos(Math.PI / N);
const PIN = 0.2, SLOT_H = 0.23, R_LOCK = 1.45, LOCK_C = R_LOCK + 0.05;
const DUR = 12, REVS = 6;                      // sürücü 6 tur → teker 1 tam tur → döngü
const DX = -A / 2, WX = A / 2;                 // sürücü ve teker merkezleri (x)
const ENG = Math.PI / 2 - Math.PI / N;         // ±60° kavrama

function wheelShape() {
  const pts = [], slotBot = A - R_CR - 0.02, rimA = Math.asin(SLOT_H / R_W);
  const dl = Math.acos((R_W * R_W + A * A - LOCK_C * LOCK_C) / (2 * R_W * A));
  for (let i = 0; i < N; i++) {
    const a = i * TAU / N, u = [Math.cos(a), Math.sin(a)], v = [-u[1], u[0]];
    const P = (rho, s) => new THREE.Vector2(rho * u[0] + s * v[0], rho * u[1] + s * v[1]);
    // yuva: sağ kenardan aşağı, dip yarım daire, sol kenardan yukarı
    const rimRho = Math.sqrt(R_W * R_W - SLOT_H * SLOT_H);
    pts.push(P(rimRho, -SLOT_H), P(slotBot, -SLOT_H));
    const bc = P(slotBot, 0); for (let k = 1; k < 16; k++) { const q = -Math.PI / 2 - Math.PI * k / 16; pts.push(new THREE.Vector2(bc.x + SLOT_H * (Math.cos(a) * Math.cos(q) - Math.sin(a) * Math.sin(q)), bc.y + SLOT_H * (Math.sin(a) * Math.cos(q) + Math.cos(a) * Math.sin(q)))); }
    pts.push(P(slotBot, SLOT_H), P(rimRho, SLOT_H));
    // dış çember → içbükey kilit yayı → dış çember
    const m = a + Math.PI / N;
    pts.push(...arcPts(0, 0, R_W, a + rimA, m - dl, 8).slice(1));
    const c = [A * Math.cos(m), A * Math.sin(m)], p1 = [R_W * Math.cos(m - dl), R_W * Math.sin(m - dl)], p2 = [R_W * Math.cos(m + dl), R_W * Math.sin(m + dl)];
    let a1 = Math.atan2(p1[1] - c[1], p1[0] - c[0]), a2 = Math.atan2(p2[1] - c[1], p2[0] - c[0]);
    // yay merkeze bakan taraftan geçmeli (m+π yönünde)
    while (a2 > a1) a2 -= TAU; // saat yönünde
    pts.push(...arcPts(c[0], c[1], LOCK_C, a1, a2, 40).slice(1));
    pts.push(...arcPts(0, 0, R_W, m + dl, a + TAU / N - rimA, 8).slice(1, -1));
  }
  const s = new THREE.Shape(pts);
  // hafifletme delikleri
  for (let i = 0; i < N; i++) { const m = (i + 0.5) * TAU / N, h = new THREE.Path(); h.absarc(1.28 * Math.cos(m), 1.28 * Math.sin(m), 0.36, 0, TAU, true); s.holes.push(h); }
  const hh = new THREE.Path(); hh.absarc(0, 0, 0.32, 0, TAU, true); s.holes.push(hh);
  return s;
}
function lockShape() {
  // kilit diski: pim yönündeki (+x) teker ayak izi kadar oyulmuş
  const pts = [], cx = A, rc = R_W + 0.06;
  for (let i = 0; i < 256; i++) {
    const a = i / 256 * TAU; let x = R_LOCK * Math.cos(a), y = R_LOCK * Math.sin(a);
    const dx = x - cx, dy = y, d = Math.hypot(dx, dy);
    if (d < rc) { x = cx + dx / d * rc; y = dy / d * rc; }
    pts.push(new THREE.Vector2(x, y));
  }
  const s = new THREE.Shape(pts); const h = new THREE.Path(); h.absarc(0, 0, 0.32, 0, TAU, true); s.holes.push(h); return s;
}
function crankShape() {
  // sürücü kolu: göbekten pime uzanan damla biçimi
  const s = new THREE.Shape(), rh = 0.95, rp = 0.48;
  const d = R_CR, ang = Math.asin((rh - rp) / d);
  s.moveTo(rh * Math.cos(Math.PI / 2 + ang), rh * Math.sin(Math.PI / 2 + ang));
  s.absarc(0, 0, rh, Math.PI / 2 + ang, TAU * 1.5 - Math.PI / 2 - ang - Math.PI, false);
  s.absarc(d, 0, rp, -Math.PI / 2 + ang, Math.PI / 2 - ang, false);
  s.closePath();
  const h = new THREE.Path(); h.absarc(0, 0, 0.32, 0, TAU, true); s.holes.push(h); return s;
}

// kinematik
function kin(t) {
  const th = (t / DUR) * REVS * TAU - Math.PI;          // sürücü açısı, −π'den başlar
  const k = Math.floor((th + Math.PI) / TAU), loc = mod(th + Math.PI, TAU) - Math.PI;
  let w;
  if (loc < -ENG) w = Math.PI / 6 - k * TAU / N;
  else if (loc > ENG) w = Math.PI / 6 - (k + 1) * TAU / N;
  else { let psi = Math.atan2(R_CR * Math.sin(loc), R_CR * Math.cos(loc) - A); if (psi > 0) psi -= TAU; w = Math.PI / 6 - k * TAU / N + (psi + 5 * Math.PI / 6); }
  return { th, w, loc, k };
}

let S = {};
export default {
  dur: DUR, fps: 30, wrap: true, fastMB: false, fov: 26, motionBlur: 5, shutter: 0.55,
  floorY: -0.62, floorColor: 0x1d1b1a, exposure: 1.05,
  light: { key: 2.6, keyPos: [4, 11, 7], shadowR: 7, rim: 1.8, fill: 0.5 },
  dof: { aperture: 0.00055, maxblur: 0.0055 },
  bloom: { strength: 0.25, radius: 0.55, threshold: 0.9 },
  cam(t) {
    // kendi içinde dönen (periyodik) yavaş kamera
    const u = t / DUR * TAU, az = Math.PI / 2 + 0.22 + 0.12 * Math.sin(u), el = 0.92 + 0.05 * Math.sin(2 * u + 0.6), d = 36.5 + 0.8 * Math.cos(u);
    const tg = [0.35, -0.2, 0.0];
    const pos = [tg[0] + d * Math.cos(el) * Math.sin(az), tg[1] + d * Math.sin(el), tg[2] + d * Math.cos(el) * Math.cos(az)];
    return { pos, target: tg, focus: d - 0.3 };
  },
  build(ctx) {
    const { mesh, group, M } = ctx;
    // taban plakası (koyu çelik), havşalı cıvatalar
    const base = mesh(roundBox(11.6, 7.4, 0.5, 0.35), M.blackSteel); base.rotation.x = -Math.PI / 2; base.position.set(0, -0.37, 0);
    for (const [x, z] of [[-5.2, -3.1], [5.2, -3.1], [-5.2, 3.1], [5.2, 3.1]]) { const b = mesh(boltGeo(0.2, 0.1), M.steel); b.position.set(x, -0.08, z); }
    // yataklar
    for (const x of [DX, WX]) { const bs = mesh(chamferCyl(0.62, 0.22, 0.05), M.brushed); bs.position.set(x, -0.02, 0); const sh = mesh(chamferCyl(0.3, 1.5, 0.04), M.chrome); sh.position.set(x, 0.55, 0); }
    // sürücü (pirinç): kilit diski + kol + pim
    S.drv = group(); S.drv.position.set(DX, 0.42, 0);
    const lock = mesh(extrudeShape(lockShape(), 0.4, { bevel: 0.035, curve: 64 }), M.brass, S.drv); lock.rotation.x = -Math.PI / 2;
    const cr = mesh(extrudeShape(crankShape(), 0.22, { bevel: 0.03, curve: 48 }), M.brass, S.drv); cr.rotation.x = -Math.PI / 2; cr.position.y = -0.33;
    const pin = mesh(chamferCyl(PIN, 0.72, 0.04), M.chrome, S.drv); pin.position.set(R_CR, -0.1, 0);
    const hub = mesh(chamferCyl(0.55, 0.5, 0.06), M.brass, S.drv); hub.position.y = 0.2;
    const cap = mesh(chamferCyl(0.36, 0.14, 0.04), M.chrome, S.drv); cap.position.y = 0.5;
    // Cenevre tekeri (eloksal mavi)
    S.whl = group(); S.whl.position.set(WX, 0.12, 0);
    const wh = mesh(extrudeShape(wheelShape(), 0.4, { bevel: 0.035, curve: 32 }), M.anoBlue, S.whl); wh.rotation.x = -Math.PI / 2;
    const wh2 = mesh(chamferCyl(0.62, 0.62, 0.06), M.anoBlue, S.whl); wh2.position.y = 0.1;
    const wc = mesh(chamferCyl(0.36, 0.14, 0.04), M.chrome, S.whl); wc.position.y = 0.46;
    for (let i = 0; i < N; i++) { const m = (i + 0.5) * TAU / N, b = mesh(boltGeo(0.09, 0.06), M.chrome, S.whl); b.position.set(0.48 * Math.cos(m), 0.43, -0.48 * Math.sin(m)); }
  },
  update(t) {
    const k = kin(t);
    S.drv.rotation.y = k.th;
    S.whl.rotation.y = k.w;
  },
  sfx() {
    // kavrama başı (pim yuvaya girer) ve kavrama sonu (teker kilitlenir) olayları
    const ev = [], per = DUR / REVS;
    for (let r = 0; r < REVS; r++) {
      const t0 = r * per;              // th = −π
      const tin = t0 + per * (Math.PI - ENG) / TAU, tout = t0 + per * (Math.PI + ENG) / TAU;
      ev.push({ t: tin, type: 'tick', g: 0.5 }, { t: tout, type: 'clack', g: 1.0 }, { t: (tin + tout) / 2, type: 'slide', g: 0.5, d: tout - tin });
    }
    return { dur: DUR, loop: true, bed: 'whir', ev };
  },
};
