// Montaj 6 — Mekanik klavye tuşu: kasa, yaprak, yay, piston, kapak, tuş… sonra bütün tuş takımı.
import { THREE, TAU, chamferCyl, roundBox, extrudeShape, clamp, s5, ss, lerp, cyl } from '../studio.js';
import { TEMA, orb, torna, Montaj, yay, cokgen, renk, delik, supur, V3 } from '../parca.js';
const DUR = 14.5, S = { k: [] }, mo = new Montaj(), AR = 2.35, YOL = 0.36;
const BAS = [6.1, 6.55, 7.0, 7.25, 7.5]; // tek tuşa basışlar
const RENK = [0xf3efe6, 0xf26a4b, 0xf3efe6, 0x2fb3a5, 0xf5c542, 0x3d7bd9, 0xf3efe6, 0x8a5ad6, 0xf26a4b, 0x2fb3a5, 0xf3efe6, 0xf5c542];
// 3×4 ızgara, montajı yapılan tuş (1,1)
const HK = []; for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) HK.push([(i - 1) * AR, (j - 1) * AR, i, j]);
const DAL = []; { const t0 = 10.1; HK.forEach(([x, z, i, j], k) => DAL.push([k, t0 + (i + j) * 0.11])); [4, 1, 3, 7, 5, 4, 10, 8, 2, 0, 6, 11, 9, 4].forEach((k, n) => DAL.push([k, 11.35 + n * 0.135])); HK.forEach(([x, z, i, j], k) => DAL.push([k, 13.45])); }
const bas = (t, t0) => { const x = t - t0; return x < 0 ? 0 : x < 0.055 ? ss(x / 0.055) : x < 0.1 ? 1 : 1 - ss((x - 0.1) / 0.09); };
export default {
  dur: DUR, fps: 30, fov: 24, motionBlur: 3, floorY: -1.75, ...TEMA.mor, exposure: 0.86,
  light: { key: 2.6, keyPos: [5, 12, 6], target: [0, 0, 1.5], shadowR: 9 }, dof: { aperture: 0.0004, maxblur: 0.005 },
  cam: t => orb({ tg: [[0, [0, 0.3, 0]], [5.4, [0, 0.4, 0]], [7.8, [0, 0.2, 0]], [9.6, [0, -0.2, 1.1]], [DUR, [0, -0.2, 1.1]]], az: [[0, 0.72], [7.8, 0.35], [DUR, -0.3]], el: [[0, 0.5], [7.8, 0.5], [9.8, 0.88], [DUR, 0.95]], d: [[0, 21], [5, 19], [7.8, 20], [9.8, 43], [DUR, 46]] }, t),
  build(ctx) {
    const { mesh, group, M } = ctx, YAT = g => { g.rotateX(-Math.PI / 2); return g; };
    // ortak geometriler
    const altS = cokgen([[-0.78, -0.78], [0.78, -0.78], [0.78, 0.78], [-0.78, 0.78]]); const alt = YAT(extrudeShape((() => { const s = cokgen([[-0.78, -0.78], [0.78, -0.78], [0.78, 0.78], [-0.78, 0.78]]); s.holes.push(new THREE.Path([[-0.66, -0.66], [-0.66, 0.66], [0.66, 0.66], [0.66, -0.66]].map(p => new THREE.Vector2(...p)))); return s; })(), 0.62, { bevel: 0.03 })), dip = YAT(roundBox(1.56, 1.56, 0.14, 0.06)), kol = chamferCyl(0.16, 0.6, 0.03, 28);
    const ustS = cokgen([[-0.76, -0.76], [0.76, -0.76], [0.76, 0.76], [-0.76, 0.76]]); ustS.holes.push(new THREE.Path([[-0.36, -0.46], [-0.36, 0.46], [0.36, 0.46], [0.36, -0.46]].map(p => new THREE.Vector2(...p)))); const ust = YAT(extrudeShape(ustS, 0.5, { bevel: 0.07 }));
    const kap = (() => { const n = 8, L = [[0, 0.98, 0.17], [0.86, 0.74, 0.16], [0.93, 0.68, 0.16]], pos = [], halka = (y, h, r) => { const o = []; for (const [sx, sz, a0] of [[1, 1, 0], [-1, 1, Math.PI / 2], [-1, -1, Math.PI], [1, -1, 1.5 * Math.PI]]) for (let i = 0; i <= n; i++) { const a = a0 + i / n * Math.PI / 2; o.push([sx * (h - r) + r * Math.cos(a), y, sz * (h - r) + r * Math.sin(a)]); } return o; };
      const R = L.map(l => halka(...l)), K = R[0].length, idx = []; const uv = []; R.forEach(r => r.forEach(p => { pos.push(...p); uv.push(p[0], p[2]); })); for (let l = 0; l < 2; l++) for (let i = 0; i < K; i++) { const a = l * K + i, b = l * K + (i + 1) % K; idx.push(a, a + K, b, b, a + K, b + K); }
      const m = 10, b0 = pos.length / 3; for (let q = 1; q <= m; q++) R[2].forEach(p => { const f = 1 - q / m; pos.push(p[0] * f, p[1] - 0.09 * (1 - f * f), p[2] * f); uv.push(0, 0); }); const at = (q, i) => q === 0 ? 2 * K + i % K : b0 + (q - 1) * K + i % K; for (let q = 0; q < m; q++) for (let i = 0; i < K; i++) idx.push(at(q, i), at(q + 1, i), at(q, i + 1), at(q, i + 1), at(q + 1, i), at(q + 1, i + 1));
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; })();
    const cz = m => { const c = m.clone(); c.side = THREE.DoubleSide; return c; };
    const seffaf = new THREE.MeshPhysicalMaterial({ color: 0xdfe9ff, metalness: 0, roughness: 0.08, transparent: true, opacity: 0.34, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false });
    // alt plaka
    S.pl = group(); const ps = cokgen([[-3.9, -3.9], [3.9, -3.9], [3.9, 6.2], [-3.9, 6.2]].map(([x, y]) => [x, -y]).reverse()); HK.forEach(([x, z]) => ps.holes.push(new THREE.Path([[-0.8, -0.8], [-0.8, 0.8], [0.8, 0.8], [0.8, -0.8]].map(p => new THREE.Vector2(p[0] + x, p[1] - z))))); mesh(YAT(extrudeShape(ps, 0.16, { bevel: 0.03 })), M.blackSteel, S.pl).position.y = -0.55; const tb = mesh(YAT(roundBox(8.2, 10.5, 0.5, 0.5)), M.anoPurple, S.pl); tb.position.set(0, -1.45, 1.15); for (const [x, z] of [[-3.6, -3.6], [3.6, -3.6], [-3.6, 5.9], [3.6, 5.9]]) mesh(chamferCyl(0.12, 0.8, 0.03), M.gold, S.pl).position.set(x, -0.85, z);
    HK.forEach(([x, z], k) => {
      const ana = k === 4, g = group(); g.position.set(x, 0, z); const o = { g, ana };
      o.alt = group(g); mesh(alt, M.plBlack, o.alt).position.y = -0.55; mesh(dip, M.plBlack, o.alt).position.y = -0.8; mesh(kol, M.plBlack, o.alt).position.y = -0.55;
      o.yap = group(g); const y1 = mesh(roundBox(0.3, 0.9, 0.04, 0.02), M.gold, o.yap); y1.position.set(-0.42, -0.3, 0.4); y1.rotation.z = 0.12; const y2 = mesh(roundBox(0.3, 0.6, 0.04, 0.02), M.gold, o.yap); y2.position.set(0.3, -0.4, 0.5);
      o.yay = group(g); o.yay.position.y = -0.62; o.ym = mesh(yay(0.24, 0.028, 7, 1, ana ? 26 : 12), M.chrome, o.yay);
      o.sap = group(g); mesh(YAT(roundBox(0.62, 0.8, 0.5, 0.06)), M.plRed, o.sap).position.y = 0.3; mesh(roundBox(0.42, 0.42, 0.13, 0.02), M.plRed, o.sap).position.y = 0.72; const h2 = mesh(roundBox(0.42, 0.42, 0.13, 0.02), M.plRed, o.sap); h2.rotation.y = Math.PI / 2; h2.position.y = 0.72;
      o.ust = group(g); const um = mesh(ust, ana ? seffaf : M.plBlack, o.ust); um.position.y = 0.05; if (ana) um.castShadow = false;
      o.kap = group(g); o.kap.position.y = 0.55; mesh(kap, cz(renk(M.plWhite, RENK[k], { clearcoat: 0.35, roughness: 0.42 })), o.kap);
      o.h0 = { sap: 0, kap: 0.55 }; S.k.push(o);
    });
    const o = S.k[4], Y = [0, 4.5, 0]; 
    mo.ekle(S.pl, 0.05, 0.6, [0, 4, 0], { ses: 'agir' }); mo.ekle(o.alt, 0.75, 1.3, Y, { ses: 'plastik', sp: 1.5, f: 0.8 }); mo.ekle(o.yap, 1.35, 1.85, Y, { ses: 'tik', f: 1.2 }); mo.ekle(o.yay, 2.15, 2.75, Y, { ses: 'cit', f: 1.35, sp: 6 }); mo.ekle(o.sap, 3.05, 3.6, Y, { ses: 'plastik', f: 1.15 }); mo.ekle(o.ust, 3.9, 4.5, Y, { ses: 'plastik', f: 0.95, sp: 1 }); mo.ekle(o.kap, 4.85, 5.5, [0, 5, 0], { ses: 'klak', f: 1.1, sp: 1.2 });
  },
  update(t) {
    mo.guncelle(t); const yer = 8.0; // diğer tuşlar yağar
    
    S.k.forEach((o, k) => { let p = 0; if (o.ana) for (const b of BAS) p = Math.max(p, bas(t, b)); for (const [q, b] of DAL) if (q === k) p = Math.max(p, bas(t, b));
      if (!o.ana) { const a = yer + 0.55 + (HK[k][2] + HK[k][3] * 3) * 0.075, u = clamp((t - a) / 0.42); o.g.visible = t > a; o.g.position.y = 9 * (1 - s5(u)) ** 1.8; o.a = a + 0.42; o.sap.position.y = 0; o.kap.position.y = 0.55; }
      if (o.ana ? t > 5.9 : t > 9.9) { o.sap.position.y = -YOL * p; o.kap.position.y = 0.55 - YOL * p; } const boy = o.sap.position.y + 0.68; o.ym.scale.y = t > 3.0 || !o.ana ? Math.min(1, Math.max(0.2, boy)) : 1; });
  },
  sfx() { const ev = mo.sesler(); BAS.forEach((t, i) => ev.push({ t, type: 'tus', g: 1.1, f: 1 + 0.03 * i }, { t: t + 0.15, type: 'tusy', g: 0.9 })); ev.push({ t: 8.1, type: 'whoosh', d: 1.2, g: 0.6 }); S.k.forEach((o, k) => { if (!o.ana) ev.push({ t: 8.55 + (HK[k][2] + HK[k][3] * 3) * 0.075 + 0.4, type: 'knock', g: 0.6, f: 1.4 + 0.05 * k, p: (HK[k][2] - 1) * 0.5 }); });
    DAL.forEach(([k, t], n) => { const son = t > 13.4; ev.push({ t: t + (son ? 0.004 * k : 0), type: 'tus', g: son ? 0.45 : 0.85, f: 0.9 + 0.025 * k, p: (HK[k][2] - 1) * 0.55 }, { t: t + 0.15, type: 'tusy', g: son ? 0.3 : 0.6, p: (HK[k][2] - 1) * 0.55 }); }); return { dur: DUR, ev, beds: [{ kind: 'room', a: 0, b: DUR }], wet: 0.12 }; },
};
