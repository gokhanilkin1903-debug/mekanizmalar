// Döngü 3 — Yıldız motor: 7 silindir, tek krank pimi; ana biyel + 6 yardımcı biyel, ateşleme 1-3-5-7-2-4-6.
import { THREE, TAU, chamferCyl, roundBox, boltGeo, extrudeShape, mod } from '../studio.js';
import { TEMA, orb, kolShape, disk, cift, torna, cokgen } from '../parca.js';
const N = 7, RK = 0.95, L = 3.3, Q = 0.62, LA = L - Q, RP = 0.72, PER = 6; // PER = 2 tur
const ak = k => Math.PI / 2 + k * TAU / N, S = { p: [], r: [], f: [] };
function coz(th) {
  const P = [RK * Math.cos(th), RK * Math.sin(th)], sm = P[1] + Math.sqrt(L * L - P[0] * P[0]), be = Math.atan2(sm - P[1], -P[0]), o = [];
  for (let k = 0; k < N; k++) { const a = ak(k), u = [Math.cos(a), Math.sin(a)];
    const K = k ? [P[0] + Q * Math.cos(be + k * TAU / N), P[1] + Q * Math.sin(be + k * TAU / N)] : P, l = k ? LA : L, b = K[0] * u[0] + K[1] * u[1], s = b + Math.sqrt(b * b - (K[0] ** 2 + K[1] ** 2) + l * l);
    o.push({ K, s, a, r: Math.atan2(s * u[1] - K[1], s * u[0] - K[0]) }); }
  return { P, be, o };
}
export default {
  dur: 6, tekrar: 2, fps: 30, wrap: true, fov: 26, motionBlur: 4, floor: false, ...TEMA.komur, exposure: 1.1,
  light: { key: 2.6, keyPos: [-5, 7, 12], shadowR: 7 }, dof: { aperture: 0.0003, maxblur: 0.004 }, bloom: { strength: 0.25, radius: 0.5, threshold: 0.9 },
  cam(t) { const u = t / PER * TAU; return orb({ tg: [0, 0, 0], az: 0.3 + 0.16 * Math.sin(u), el: 0.16 + 0.05 * Math.cos(u), d: 46 }, t); },
  build(ctx) {
    const { mesh, group, M } = ctx; S.root = group(); const g0 = S.root;
    const arka = mesh(extrudeShape(disk(2.75, [[0, 0, 0.3]]), 0.35, { bevel: 0.05, curve: 96 }), M.blackSteel, g0); arka.position.z = -1.15;
    const cem = mesh(extrudeShape(disk(2.75, [[0, 0, 2.45]]), 1.3, { bevel: 0.05, curve: 96 }), M.anoBlue, g0); cem.position.z = -0.75;
    for (let i = 0; i < 14; i++) { const a = ak(0) + (i + 0.5) * TAU / 14, b = mesh(boltGeo(0.1, 0.1), M.gold, g0); b.rotation.x = Math.PI / 2; b.position.set(2.6 * Math.cos(a), 2.6 * Math.sin(a), -0.07); }
    // kesit silindir (yarım, arkada) + kanatçıklar
    const prof = [[RP + 0.02, 0], [RP + 0.02, 2.85], [0, 2.85], [0, 3.02], [RP + 0.35, 3.02]]; for (let i = 9; i >= 0; i--) { const y = 0.75 + i * 0.22; prof.push([RP + 0.42, y + 0.09], [RP + 0.42, y], [RP + 0.14, y], [RP + 0.14, y - 0.13]); } prof.push([RP + 0.14, 0], [RP + 0.02, 0]);
    const sg = new THREE.LatheGeometry(prof.flatMap(p => [new THREE.Vector2(...p)]), 64, Math.PI / 2, Math.PI).toNonIndexed(); sg.computeVertexNormals();
    const cg2 = cift(M.brushed); cg2.color.set(0x59606b); cg2.roughness = 0.5; const pg = torna([[0, 0.62], [RP - 0.05, 0.62], [RP, 0.57], [RP, 0.5], [RP - 0.04, 0.5], [RP - 0.04, 0.44], [RP, 0.44], [RP, 0.36], [RP - 0.04, 0.36], [RP - 0.04, 0.3], [RP, 0.3], [RP, -0.42], [RP - 0.12, -0.42], [RP - 0.12, 0.1], [0, 0.1]], 72);
    for (let k = 0; k < N; k++) {
      const cg = group(g0); cg.rotation.z = ak(k) - Math.PI / 2; const c = mesh(sg, cg2, cg); c.position.y = 2.35;
      const buji = mesh(chamferCyl(0.13, 0.5, 0.03), M.plWhite, cg); buji.position.set(0, 5.6, -0.25); mesh(boltGeo(0.2, 0.14), M.steel, cg).position.set(0, 5.42, -0.25);
      const p = group(cg); const pm = mesh(pg, M.steel, p); mesh(chamferCyl(0.16, 1.3, 0.02, 32, 'z'), M.chrome, p); S.p.push(p);
      const fl = mesh(new THREE.SphereGeometry(1, 32, 20), new THREE.MeshBasicMaterial({ color: 0xff8a2a, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), cg); fl.castShadow = fl.receiveShadow = false; S.f.push(fl);
      const r = group(g0); mesh(extrudeShape(kolShape(k ? LA : L, k ? 0.2 : 0.3, 0.27, k ? 0.1 : 0, 0.15, 0.62), 0.24, { bevel: 0.035, curve: 24 }), k ? M.steel : M.gold, r); r.position.z = k ? 0.02 : 0.02; S.r.push(r);
    }
    // ana biyel başı (yardımcı biyel pimleri üstünde)
    S.m = group(g0); for (const z of [-0.24, 0.28]) mesh(extrudeShape(disk(0.9, [[0, 0, 0.3]]), 0.13, { bevel: 0.03, curve: 48 }), M.gold, S.m).position.z = z;
    for (let k = 1; k < N; k++) mesh(chamferCyl(0.1, 0.75, 0.02, 24, 'z'), M.chrome, S.m).position.set(Q * Math.cos(k * TAU / N), Q * Math.sin(k * TAU / N), 0.03);
    // krank: kol + karşı ağırlık + pim
    S.k = group(g0); const w = []; for (let i = 0; i <= 30; i++) { const a = Math.PI - 1.05 + 2.1 * i / 30; w.push([2.0 * Math.cos(a), 2.0 * Math.sin(a)]); } w.push([0.35, -0.5], [RK + 0.35, -0.32], [RK + 0.5, 0], [RK + 0.35, 0.32], [0.35, 0.5]);
    mesh(extrudeShape(cokgen(w), 0.3, { bevel: 0.05, curve: 12 }), M.anoRed, S.k).position.z = -0.6; mesh(chamferCyl(0.29, 1.2, 0.03, 40, 'z'), M.chrome, S.k).position.set(RK, 0, 0); mesh(chamferCyl(0.28, 1.4, 0.03, 40, 'z'), M.chrome, S.k).position.z = -1.0;
  },
  update(t) {
    const th = Math.PI / 2 + t / PER * 2 * TAU, c = coz(th); S.k.rotation.z = th; S.m.position.set(...c.P, 0); S.m.rotation.z = c.be;
    c.o.forEach((o, k) => { S.p[k].position.y = o.s; S.r[k].position.set(...o.K, 0.02); S.r[k].rotation.z = o.r;
      const at = (k % 2 ? TAU + k * TAU / N : k * TAU / N) / (2 * TAU) * PER, x = mod(t - at, PER), I = x < 0.55 ? Math.exp(-x / 0.16) * Math.min(1, x / 0.03 + 0.2) : 0, f = S.f[k]; f.visible = I > 0.01; const top = 5.18, alt = o.s + 0.62, y = (top + alt) / 2; f.position.y = y; f.scale.set(RP * 0.92, Math.max(0.06, (top - alt) / 2), RP * 0.92); f.material.color.setRGB(3.2 * I, 1.35 * I, 0.35 * I); });
  },
  sfx() { const ev = []; for (let k = 0; k < N; k++) { const at = (k % 2 ? TAU + k * TAU / N : k * TAU / N) / (2 * TAU) * PER; ev.push({ t: at, type: 'puf', g: 0.9, f: 1 + 0.04 * (k % 3), p: -Math.cos(ak(k)) * -0.6 }, { t: at + PER / 14, type: 'tick', g: 0.3, f: 0.6, p: 0.2 }); } return { dur: 6, loop: true, bed: 'whir', ev }; },
};
