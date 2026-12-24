// Döngü 14 — İç içe halkalar: yedi halka, her biri bir öncekinin içinde başka eksende döner; ortadaki küre hiç kıpırdamaz.
import { THREE, TAU, chamferCyl, roundBox } from '../studio.js';
import { TEMA, orb, torna, renk, top3 } from '../parca.js';
const N = 7, R0 = 4.3, DR = 0.5, TUR = [1, -1, 1, -2, 2, -2, 3], S = { r: [] };
export default {
  dur: 6, tekrar: 2, fps: 30, wrap: true, fov: 26, motionBlur: 4, floorY: -5.6, ...TEMA.mor, arka: 0.8, exposure: 1.0,
  light: { key: 2.6, keyPos: [6, 11, 9], shadowR: 9 }, dof: { aperture: 0.0002, maxblur: 0.004 }, bloom: { strength: 0.3, radius: 0.6, threshold: 0.9 },
  cam(t) { const u = t / 6 * TAU; return orb({ tg: [0, -0.35, 0], az: 0.35 + 0.18 * Math.sin(u), el: 0.24 + 0.05 * Math.cos(u), d: 46 }, t); },
  build(ctx) {
    const { mesh, group, M } = ctx, mt = [M.gunmetal, M.gold, M.anoBlue, M.chrome, M.anoRed, M.gold, M.anoTeal]; let par = group();
    mesh(chamferCyl(2.6, 0.45, 0.12, 128), M.blackSteel).position.y = -5.37; mesh(chamferCyl(0.35, 1.0, 0.05, 48), M.brushed).position.y = -4.95;
    { const s = new THREE.TorusGeometry(R0 + 0.62, 0.17, 20, 120, Math.PI); const y = mesh(s, M.brushed); y.rotation.z = Math.PI; }
    for (const s of [-1, 1]) { mesh(chamferCyl(0.33, 0.5, 0.06, 40, 'x'), M.gold).position.set(s * (R0 + 0.62), 0, 0); mesh(chamferCyl(0.12, 0.7, 0.02, 24, 'x'), M.chrome).position.set(s * (R0 + 0.3), 0, 0); }
    for (let i = 0; i < N; i++) { const r = R0 - i * DR, g = group(par), h = 0.52 - 0.035 * i, k = mesh(torna([[r - 0.2, -h / 2], [r - 0.04, -h / 2], [r, -h / 2 + 0.04], [r, h / 2 - 0.04], [r - 0.04, h / 2], [r - 0.2, h / 2], [r - 0.24, h / 2 - 0.04], [r - 0.24, -h / 2 + 0.04], [r - 0.2, -h / 2]], 160), mt[i], g); k.rotation.x = Math.PI / 2; S.r.push({ g, x: i % 2 === 0 });
      const ek = i % 2 === 0 ? 'y' : 'x', q = r - 0.26; for (const s of [-1, 1]) { const p = mesh(chamferCyl(0.085, DR + 0.02, 0.02, 24, ek), M.chrome, g), w = mesh(chamferCyl(0.15, 0.1, 0.02, 32, ek), M.gold, g); ek === 'y' ? (p.position.y = s * q, w.position.y = s * (r - 0.28)) : (p.position.x = s * q, w.position.x = s * (r - 0.28)); } par = g; }
    S.k = mesh(top3(0.62, 64), new THREE.MeshPhysicalMaterial({ color: 0xffd9a0, emissive: 0xff9a35, emissiveIntensity: 1.5, roughness: 0.25, clearcoat: 1 }));
  },
  update(t) { S.r.forEach(({ g, x }, i) => { g.rotation[x ? 'x' : 'y'] = TUR[i] * t / 6 * TAU; }); S.k.material.emissiveIntensity = 1.4 + 0.5 * Math.sin(t / 1.5 * TAU); },
  sfx() { const ev = [], P = [0.5, 0.75, 1, 1.125, 1.25, 1.5, 2]; TUR.forEach((n, i) => { const k = 2 * Math.abs(n); for (let j = 0; j < k; j++) { const t = (j / k * 6 + i * 0.09) % 6; ev.push({ t, type: 'cam', g: 0.2, f: P[i], p: (i % 2 ? 1 : -1) * 0.1 * i }, { t, type: 'whoosh', d: 0.9, g: 0.09, p: (j % 2 ? 1 : -1) * 0.5 }, { t, type: 'tick', g: 0.25, f: 0.8 + 0.08 * i }); } }); return { dur: 6, loop: true, bed: 'whir', ev }; },
};
