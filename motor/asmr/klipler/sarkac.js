// Döngü 9 — Sarkaç dalgası: 15 sarkaç, 12 saniyede 11…25 tam salınım; hepsi başa aynı anda döner.
import { THREE, TAU, chamferCyl, roundBox, boltGeo } from '../studio.js';
import { TEMA, orb, top3, renk, V3 } from '../parca.js';
const N = 15, T = 12, n0 = 11, L0 = 6.6, AMP = 1.55, Y = 8.6, DZ = 0.72, S = { p: [] };
const L = i => L0 * (n0 / (n0 + i)) ** 2, Z = i => (i - (N - 1) / 2) * DZ, nota = [1, 1.125, 1.25, 1.5, 1.6667];
const aci = (i, t) => Math.asin(AMP / L(i) * Math.cos(t / T * (n0 + i) * TAU)) * 1;
export default {
  dur: T, fps: 30, wrap: true, fov: 26, motionBlur: 4, floorY: 0, ...TEMA.mor, arka: 0, exposure: 1.08,
  light: { key: 2.6, keyPos: [6, 11, 7], target: [0, 4, 0], shadowR: 9 }, dof: { aperture: 0.0003, maxblur: 0.004 },
  cam(t) { const u = t / T * TAU; return orb({ tg: [0, 4.4, 0.6], az: 0.42 + 0.3 * Math.sin(u), el: 0.2 + 0.06 * Math.cos(u), d: 43 }, t); },
  build(ctx) {
    const { mesh, group, M } = ctx, D = N * DZ + 0.8;
    const tb = M.wood.clone(); tb.color.set(0x5e4636); tb.clearcoat = 0.15; tb.roughness = 0.75; const b = mesh(roundBox(5.6, D + 1.4, 0.4, 0.3), tb); b.rotation.x = -Math.PI / 2; b.position.y = 0.2;
    for (const z of [-1, 1]) for (const x of [-1, 1]) { const c = mesh(chamferCyl(0.13, Y + 0.3, 0.03), M.gold); const a = V3(x * 2.2, 0.4, z * D / 2), e = V3(x * 0.28, Y + 0.1, z * D / 2); c.position.copy(a.clone().add(e).multiplyScalar(0.5)); c.quaternion.setFromUnitVectors(V3(0, 1, 0), e.clone().sub(a).normalize()); }
    for (const x of [-0.28, 0.28]) mesh(chamferCyl(0.12, D + 0.5, 0.03, 32, 'z'), M.gold).position.set(x, Y + 0.1, 0);
    for (let i = 0; i < N; i++) {
      mesh(roundBox(0.8, 0.14, 0.2, 0.04), M.blackSteel).position.set(0, Y + 0.02, Z(i));
      const p = group(); p.position.set(0, Y, Z(i)); const ip = mesh(new THREE.CylinderGeometry(0.022, 0.022, L(i), 10), M.chrome, p); ip.position.y = -L(i) / 2;
      mesh(top3(0.33, 48), renk(M.plWhite, new THREE.Color().setHSL(0.98 - 0.8 * i / N, 0.78, 0.53)), p).position.y = -L(i); mesh(chamferCyl(0.1, 0.12, 0.03, 24), M.gold, p).position.y = -L(i) + 0.35; S.p.push(p);
    }
  },
  update(t) { S.p.forEach((p, i) => { p.rotation.z = aci(i, t); }); },
  sfx() { const ev = []; for (let i = 0; i < N; i++) { const f = nota[i % 5] * 2 ** Math.floor(i / 5) * 0.75, n = n0 + i; for (let k = 0; k < n; k++) { const t = (k + 0.25) * T / n; ev.push({ t, type: 'marimba', g: 0.2, f, p: (i / N - 0.5) * 1.1 }); } } for (let k = 0; k < 11; k++) ev.push({ t: k * T / 11, type: 'whoosh', d: 0.9, g: 0.1 }); return { dur: T, loop: true, bed: 'room', ev, wet: 0.4 }; },
};
