// Döngü 19 — Oldham kavraması: iki mil aynı hizada değil; ortadaki disk iki kanalda birden kayarak dönüşü eksiksiz aktarır.
import { THREE, TAU, chamferCyl, roundBox, extrudeShape, boltGeo } from '../studio.js';
import { TEMA, orb, V3, torna, renk, cokgen, disk, delik } from '../parca.js';
const E = 1.5, R = 2.35, W = 0.42, Z = 1.25, S = {};
export default {
  dur: 6, tekrar: 2, fps: 30, wrap: true, fov: 26, motionBlur: 4, floorY: -4.1, ...TEMA.toprak, arka: 0.8, exposure: 1.0,
  light: { key: 2.6, keyPos: [7, 11, 9], shadowR: 9 }, dof: { aperture: 0.0002, maxblur: 0.004 },
  cam(t) { const u = t / 6 * TAU; return orb({ tg: [0, -0.8, 0.1], az: -0.95 + 0.14 * Math.sin(u), el: 0.26 + 0.05 * Math.cos(u), d: 37 }, t); },
  build(ctx) {
    const { mesh, group, M } = ctx, kanal = (yon) => { const g = [], n = 80; for (let i = 0; i <= n; i++) { const a = Math.asin(W / 2 / R) + i / n * (Math.PI - 2 * Math.asin(W / 2 / R)); g.push([R * Math.cos(a), R * Math.sin(a)]); } return cokgen(g); };
    // orta disk: ince göbek + iki yüzünde birbirine dik kanal (her yüz iki yarım ay)
    S.o = group(); mesh(extrudeShape(disk(R), 0.2, { bevel: 0.0, curve: 128 }), M.anoRed, S.o); for (const [z, r] of [[-0.29, 0], [0.29, Math.PI / 2]]) for (const s of [0, Math.PI]) { const y = mesh(extrudeShape(kanal(), 0.38, { bevel: 0.04 }), M.anoRed, S.o); y.position.z = z; y.rotation.z = r + s; }
    const uc = (z, mt, s) => { const g = group(); g.position.z = z; mesh(chamferCyl(R, 0.42, 0.06, 128, 'z'), mt, g); mesh(roundBox(2 * R - 0.12, W - 0.05, 0.72, 0.03), M.chrome, g).position.z = s * 0.5; if (s < 0) g.children[1].rotation.z = Math.PI / 2; mesh(chamferCyl(0.42, 2.6, 0.06, 48, 'z'), M.chrome, g).position.z = -s * 1.4; mesh(chamferCyl(0.8, 0.5, 0.08, 64, 'z'), mt, g).position.z = -s * 0.4; for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.3, b = mesh(boltGeo(0.15, 0.12), i ? M.gold : M.emissiveRed, g); b.rotation.x = Math.PI / 2; b.position.set(1.65 * Math.cos(a), 1.65 * Math.sin(a), -s * 0.26); } return g; };
    S.a = uc(-Z, M.anoBlue, 1); S.a.position.x = 0; S.b = uc(Z, M.gold, -1); S.a.position.y = E / 2; S.b.position.y = -E / 2;
    for (const [z, y, mt] of [[-Z - 2.0, E / 2, M.anoBlue], [Z + 2.0, -E / 2, M.gold]]) { const h = y + 3.7; mesh(torna([[0.45, -0.3], [0.95, -0.3], [0.95, 0.3], [0.45, 0.3], [0.45, -0.3]], 80), M.gunmetal).position.set(0, y, z); const l = mesh.length; const r = ctx.group(); r.position.set(0, y, z); mesh(roundBox(1.1, h - 0.7, 0.5, 0.1), M.gunmetal, r).position.y = -(h + 0.7) / 2; }
    mesh(roundBox(3.6, 0.36, 8.6, 0.14), M.blackSteel).position.y = -3.9;
    ctx.scene?.traverse?.(o => o);
  },
  update(t) { const th = t / 3 * TAU + 0.4, c = E * Math.cos(th); /* giriş merkezinden çıkış merkezine vektör (0,-E); u: giriş dili yönü */ const u = [Math.cos(th), Math.sin(th)], k = -E * u[1]; S.a.rotation.z = th; S.b.rotation.z = th; S.o.rotation.z = th; S.o.position.set(k * u[0], E / 2 + k * u[1], 0); },
  sfx() { const ev = []; for (let i = 0; i < 8; i++) { const t = i * 0.75; ev.push({ t, type: 'slide', d: 0.7, g: 0.9, p: i % 2 ? 0.3 : -0.3 }, { t, type: 'thud', g: 0.35, f: 1.3 }, { t, type: 'cam', g: 0.2, f: [0.75, 1, 1.125, 1][i % 4] }, { t: t + 0.375, type: 'tick', g: 0.4, f: 0.9 }); } return { dur: 6, loop: true, bed: 'whir', ev }; },
};
