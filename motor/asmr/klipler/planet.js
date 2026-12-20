// Örnek 2 — Parçalar yerine oturuyor: planet dişli seti tek tek "tık" diye monte edilir, sonra çalışır.
import { THREE, TAU, ss, s5, clamp, lerp, mod, backOut, gearShape, gearGeo, extrudeShape, chamferCyl, boltGeo, roundBox, arcPts } from '../studio.js';

const m = 0.2, NS = 18, NP = 9, NR = 36, TH = 0.5;
const RS = NS * m / 2, RP = NP * m / 2, RR = NR * m / 2, RC = RS + RP;
const PS = TAU / NS, PP = TAU / NP, PR = TAU / NR;
const DUR = 15;
// montaj zaman çizelgesi: [başlangıç, iniş]
const TL = { ring: [0.5, 1.25], sun: [1.6, 2.25], p: [[2.6, 3.2], [3.3, 3.9], [4.0, 4.6]], car: [5.0, 5.6], scr: [[6.0, 6.5], [6.25, 6.75], [6.5, 7.0]], knob: [7.3, 7.8], run: 8.3 };
const wrapPi = (x, p) => mod(x + p / 2, p) - p / 2;

function ringShape() {
  const s = new THREE.Shape(); s.absarc(0, 0, RR + 0.75, 0, TAU, false);
  const g = gearShape(NR, m, { hole: 0, addendum: -1, dedendum: -1.25 });
  const h = new THREE.Path(g.getPoints().reverse()); s.holes.push(h); return s;
}
function carrierShape() {
  const pts = [];
  for (let i = 0; i < 720; i++) {
    const a = i / 720 * TAU; let r = 1.15;
    for (let k = 0; k < 3; k++) {
      const d = wrapPi(a - k * TAU / 3, TAU), c = Math.cos(d), sn = Math.abs(Math.sin(d)), q = 0.52, w = 0.42;
      if (q * q >= RC * RC * sn * sn) r = Math.max(r, RC * c + Math.sqrt(q * q - RC * RC * sn * sn));
      if (c > 0) r = Math.max(r, Math.min(w / Math.max(sn, 1e-6), RC / c));
    }
    pts.push(new THREE.Vector2(r * Math.cos(a), r * Math.sin(a)));
  }
  const s = new THREE.Shape(pts);
  for (let k = 0; k < 3; k++) { const a = k * TAU / 3, h = new THREE.Path(); h.absarc(RC * Math.cos(a), RC * Math.sin(a), 0.16, 0, TAU, true); s.holes.push(h); }
  const h = new THREE.Path(); h.absarc(0, 0, 0.3, 0, TAU, true); s.holes.push(h); return s;
}
// sürücü açısı: montajdan sonra yumuşak hızlanma
const sunAng = t => { const x = Math.max(0, t - TL.run); return 0.55 * (x - 1.4 * (1 - Math.exp(-x / 1.4))); };

let S = {};
const land = (t, [a, b]) => clamp((t - a) / (b - a));
export default {
  dur: DUR, fps: 30, fov: 24, motionBlur: 3, shutter: 0.5, floorY: -0.31, exposure: 1.08,
  light: { key: 2.7, keyPos: [5, 12, 5], shadowR: 7, rim: 1.7, fill: 0.55 },
  dof: { aperture: 0.0005, maxblur: 0.005 },
  cam(t) {
    const u = ss(t / DUR);
    const az = lerp(0.65, -0.55, s5(t / DUR)), el = lerp(0.62, 1.18, ss((t - 7.5) / 6.5)), d = lerp(36, 41, ss((t - 7.5) / 6)) - 2 * Math.sin(u * Math.PI);
    const tg = [0, lerp(0.6, 0.2, u), 0];
    return { pos: [tg[0] + d * Math.cos(el) * Math.sin(az), tg[1] + d * Math.sin(el), tg[2] + d * Math.cos(el) * Math.cos(az)], target: tg, focus: d };
  },
  build(ctx) {
    const { mesh, group, M } = ctx;
    const flat = (geo, mat, parent) => { const x = mesh(geo, mat, parent); x.rotation.x = -Math.PI / 2; return x; };
    const base = mesh(chamferCyl(RR + 1.6, 0.3, 0.08, 128), M.blackSteel); base.position.y = -0.15;
    for (let i = 0; i < 8; i++) { const a = i * TAU / 8, b = mesh(boltGeo(0.15, 0.08), M.steel); b.position.set((RR + 1.15) * Math.cos(a), 0.04, (RR + 1.15) * Math.sin(a)); }
    const shaft = mesh(chamferCyl(0.28, 1.6, 0.04), M.chrome); shaft.position.y = 0.6;
    S.ring = group(); flat(extrudeShape(ringShape(), TH, { bevel: 0.035, curve: 128 }), M.anoTeal, S.ring);
    S.sun = group(); flat(gearGeo(NS, m, TH, { hole: 0.29, spokes: 0 }), M.steel, S.sun); mesh(chamferCyl(0.5, 0.7, 0.05), M.steel, S.sun).position.y = 0.1;
    S.pl = [0, 1, 2].map(() => { const g = group(); flat(gearGeo(NP, m, TH, { hole: 0.17 }), M.brass, g); return g; });
    S.car = group(); flat(extrudeShape(carrierShape(), 0.22, { bevel: 0.04, curve: 4 }), M.anoRed, S.car);
    S.scr = [0, 1, 2].map(() => { const g = group(); mesh(chamferCyl(0.26, 0.16, 0.04), M.chrome, g).position.y = 0.08; mesh(chamferCyl(0.14, 0.9, 0.02), M.steel, g).position.y = -0.4; const sl = mesh(new THREE.BoxGeometry(0.36, 0.05, 0.07), M.blackSteel, g); sl.position.y = 0.16; return g; });
    S.knob = group(); mesh(chamferCyl(0.62, 0.32, 0.08), M.anoOrange, S.knob); const ar = mesh(new THREE.BoxGeometry(1.7, 0.18, 0.4), M.anoOrange, S.knob); ar.position.set(0.85, 0.0, 0);
    const hd = mesh(chamferCyl(0.2, 0.7, 0.05), M.plBlack, S.knob); hd.position.set(1.6, 0.4, 0);
  },
  update(t) {
    const th = sunAng(t), tc = th * NS / (NS + NR);
    // halka: yukarıdan düşer, hafif döner, oturur
    let u = land(t, TL.ring); S.ring.visible = t > TL.ring[0] - 0.05;
    S.ring.position.y = 6 * (1 - s5(u)) ** 2 + 0.25 - 0.06 * Math.sin(clamp((t - TL.ring[1]) / 0.25) * Math.PI); S.ring.rotation.y = -PR / 2 + 0.9 * (1 - s5(u));
    // güneş: şaft boyunca iner, dönerek
    u = land(t, TL.sun); S.sun.visible = t > TL.sun[0] - 0.05;
    S.sun.position.y = 0.25 + 5 * (1 - s5(u)) ** 2 + 0.05 * Math.sin(clamp((t - TL.sun[1]) / 0.2) * Math.PI); S.sun.rotation.y = th + 3 * (1 - s5(u));
    // planetler: dışarıdan süzülüp kavrama açısıyla yerine iner
    S.pl.forEach((g, i) => {
      const [a, b] = TL.p[i]; const q = land(t, [a, b]); g.visible = t > a - 0.05;
      const al = tc + i * TAU / 3, e = wrapPi(al - th, PS), tp = al + Math.PI + e * RS / RP - PP / 2;
      const r = RC + 3.5 * (1 - s5(q)) ** 2, y = 0.25 + 3 * (1 - s5(q)) ** 1.5 + 0.04 * Math.sin(clamp((t - b) / 0.18) * Math.PI);
      g.position.set(r * Math.cos(al), y, -r * Math.sin(al)); g.rotation.y = tp + 4 * (1 - s5(q));
    });
    // taşıyıcı
    u = land(t, TL.car); S.car.visible = t > TL.car[0] - 0.05;
    S.car.position.y = 0.66 + 4 * (1 - s5(u)) ** 2; S.car.rotation.y = tc + 1.2 * (1 - s5(u));
    S.scr.forEach((g, i) => { const q = land(t, TL.scr[i]); g.visible = t > TL.scr[i][0] - 0.05; const a = tc + i * TAU / 3;
      g.position.set(RC * Math.cos(a), 0.79 + 2.2 * (1 - s5(clamp(q * 1.6))) ** 2 + 0.35 * (1 - s5(q)), -RC * Math.sin(a)); g.rotation.y = a - 9 * (1 - s5(q)); });
    // kol
    u = land(t, TL.knob); S.knob.visible = t > TL.knob[0] - 0.05;
    S.knob.position.y = 1.25 + 3.2 * (1 - backOut(u, 1.2)); S.knob.rotation.y = th + 1.5 * (1 - s5(u));
  },
  sfx() {
    const ev = [];
    const L = (t, ty, g = 1, f = 1, p = 0) => ev.push({ t, type: ty, g, f, p });
    ev.push({ t: TL.ring[0] - 0.1, type: 'whoosh', d: 0.8, g: 0.5 }); L(TL.ring[1], 'thud', 1.0, 0.9); L(TL.ring[1] + 0.01, 'clack', 0.7, 0.8);
    ev.push({ t: TL.sun[0], type: 'whoosh', d: 0.6, g: 0.35 }); L(TL.sun[1], 'snap', 0.9, 0.8); L(TL.sun[1] + 0.005, 'thud', 0.4, 1.4);
    TL.p.forEach(([a, b], i) => { ev.push({ t: a, type: 'whoosh', d: 0.55, g: 0.28, p: [0.5, -0.5, 0][i] }); L(b, 'snap', 0.9, 1 + 0.08 * i, [0.4, -0.4, 0][i]); });
    ev.push({ t: TL.car[0], type: 'whoosh', d: 0.7, g: 0.4 }); L(TL.car[1], 'clack', 1.0, 1.1); L(TL.car[1], 'thud', 0.6, 1.2);
    TL.scr.forEach(([a, b], i) => { ev.push({ t: a + 0.1, type: 'turn', d: b - a - 0.1, g: 0.5 }); L(b, 'tick', 0.9, 0.8 + 0.1 * i, [0.4, -0.4, 0][i]); });
    L(TL.knob[1], 'snap', 1.0, 0.7); L(TL.knob[1], 'thud', 0.5, 1.6);
    // çalışırken diş kavrama tıkırtıları: güneşin her diş geçişinde hafif tik
    let last = 0; for (let t = TL.run; t < DUR; t += 1 / 600) { const k = Math.floor(sunAng(t) / PS); if (k > last) { last = k; L(t, 'tick', 0.16 + 0.1 * clamp((t - TL.run) / 3), 1.6 + 0.2 * (k % 3), (k % 2) * 0.4 - 0.2); } }
    return { dur: DUR, ev, beds: [{ kind: 'whir', a: TL.run, b: DUR, g: 0.8, fi: 1.5, fo: 0.5 }, { kind: 'room', a: 0, b: DUR, g: 1 }] };
  },
};
