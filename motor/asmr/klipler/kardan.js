// Döngü 18 — Kardan kemeri: altı kardan mafsalı dönüşü 180° büker; bir uçtan giren dönüş öbür uçtan aynı hızla çıkar.
import { THREE, TAU, chamferCyl, roundBox, boltGeo } from '../studio.js';
import { TEMA, orb, V3, torna, renk } from '../parca.js';
const NS = 7, L = 2.05, S = { s: [], x: [] }, ACI = [...Array(NS).keys()].map(i => Math.PI / 2 - i * Math.PI / (NS - 1)), DR = ACI.map(a => V3(Math.cos(a), Math.sin(a), 0));
const J = [V3(0, 0, 0)]; DR.forEach((d, i) => J.push(J[i].clone().addScaledVector(d, L))); const ox = (J[0].x + J[NS].x) / 2; J.forEach(j => { j.x -= ox; });
export default {
  dur: 6, tekrar: 2, fps: 30, wrap: true, fov: 26, motionBlur: 4, floorY: -1.7, ...TEMA.bordo, arka: 0.8, exposure: 1.0,
  light: { key: 2.6, keyPos: [-6, 12, 10], target: [0, 3, 0], shadowR: 9 }, dof: { aperture: 0.0002, maxblur: 0.004 },
  cam(t) { const u = t / 6 * TAU; return orb({ tg: [0, 2.1, 0], az: 0.3 + 0.16 * Math.sin(u), el: 0.24 + 0.05 * Math.cos(u), d: 40 }, t); },
  build(ctx) {
    const { mesh, group, M } = ctx, mt = [M.anoRed, M.gold, M.anoOrange, M.chrome, M.anoTeal, M.gold, M.anoBlue];
    for (let i = 0; i < NS; i++) { const g = group(), k = mt[i], a = i ? 0.5 : -0.9, b = i < NS - 1 ? L - 0.5 : L + 0.9; mesh(chamferCyl(0.27, b - a - 0.5, 0.05, 48, 'x'), k, g).position.x = (a + b) / 2; mesh(chamferCyl(0.31, 0.12, 0.03, 48, 'x'), M.blackSteel, g).position.x = L / 2;
      for (const [x, s, v] of [[0, 1, i > 0], [L, -1, i < NS - 1]]) if (v) { mesh(roundBox(0.24, 1.16, 0.5, 0.08), k, g).position.x = x + s * 0.62; for (const y of [-1, 1]) { mesh(roundBox(0.72, 0.18, 0.46, 0.07), k, g).position.set(x + s * 0.27, y * 0.5, 0); mesh(chamferCyl(0.25, 0.19, 0.04, 40), k, g).position.set(x, y * 0.5, 0); mesh(chamferCyl(0.12, 0.08, 0.02, 28), M.chrome, g).position.set(x, y * 0.6, 0); } } S.s.push(g); }
    for (let i = 0; i < NS - 1; i++) { const g = group(); mesh(chamferCyl(0.115, 1.12, 0.02, 28, 'y'), M.chrome, g); mesh(chamferCyl(0.115, 1.12, 0.02, 28, 'z'), M.chrome, g); mesh(roundBox(0.36, 0.36, 0.36, 0.08), M.gunmetal, g); S.x.push(g); }
    mesh(roundBox(10.2, 0.4, 3.0, 0.14), M.blackSteel).position.y = -1.5; for (const e of [0, 1]) { const x = e ? J[NS].x : J[0].x; mesh(torna([[0.36, -0.45], [0.85, -0.45], [0.85, -0.1], [0.62, 0.35], [0.36, 0.35], [0.36, -0.45]], 80), M.gunmetal).position.set(x, -0.85, 0); for (let i = 0; i < 6; i++) { const a = i * TAU / 6; mesh(boltGeo(0.08, 0.08), M.gold).position.set(x + 0.73 * Math.cos(a), -0.95 + 0.0, 0.73 * Math.sin(a)); } }
    S.k = []; for (const i of [0, NS - 1]) { const g = group(); mesh(chamferCyl(0.95, 0.2, 0.05, 80), mt[i], g); for (let q = 0; q < 8; q++) { const a = q * TAU / 8; mesh(chamferCyl(0.12, 0.24, 0.03, 24), q ? M.chrome : M.emissiveRed, g).position.set(0.7 * Math.cos(a), 0, 0.7 * Math.sin(a)); } g.position.set(i ? J[NS].x : J[0].x, i ? J[NS].y + 0.15 : J[0].y + 0.15, 0); S.k.push(g); }
  },
  update(t) {
    const th = t / 3 * TAU, B = new THREE.Matrix4(); let p = V3(0, 0, 0); const yan = V3(-Math.sin(ACI[0]), Math.cos(ACI[0]), 0); p.copy(yan).multiplyScalar(Math.cos(th)).addScaledVector(V3(0, 0, 1), Math.sin(th)); const p0 = p.clone();
    for (let i = 0; i < NS; i++) { const d = DR[i]; if (i > 0) { const q = V3().crossVectors(d, p).normalize(); B.makeBasis(V3().crossVectors(p, q), p, q); S.x[i - 1].quaternion.setFromRotationMatrix(B); S.x[i - 1].position.copy(J[i]); p = q; } B.makeBasis(d, p, V3().crossVectors(d, p)); S.s[i].quaternion.setFromRotationMatrix(B); S.s[i].position.copy(J[i]); }
    S.k[0].rotation.y = Math.atan2(-p0.z, p0.x); S.k[1].rotation.y = Math.atan2(-p.z, p.x);
  },
  sfx() { const ev = [], P = [1, 1.125, 1.25, 1.5, 1.667, 2]; for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) { const t = r * 1.5 + i * 0.25; ev.push({ t, type: 'tick', g: 0.45, f: 0.8 + 0.06 * i, p: -0.6 + 0.24 * i }, { t, type: 'cam', g: 0.16, f: P[i] * 0.75, p: -0.6 + 0.24 * i }); if (i === 0) ev.push({ t, type: 'clack', g: 0.35, f: 1.1, p: -0.5 }, { t, type: 'whoosh', d: 1.3, g: 0.1 }); } return { dur: 6, loop: true, bed: 'whir', ev }; },
};
