// Döngü 6 — İris diyafram: 14 kanat aynı anda açılıp kapanır, ortadaki küre bir görünür bir kaybolur.
import { THREE, TAU, chamferCyl, boltGeo, extrudeShape, s5 } from '../studio.js';
import { TEMA, orb, yatik, disk, top3, cokgen } from '../parca.js';
const N = 16, RP = 4.05, RA = 4.05, PER = 6, S = { b: [] };
// kanat: pivotu (0,0), yay biçimli bant (yarıçap RA), diğer ucunda tahrik pimi
const ORT = [-RA, 0], YAY = 1.22, BW = 1.14;
const ucu = f => [ORT[0] + RA * Math.cos(f), ORT[1] + RA * Math.sin(f)];
const ac = t => { const u = (t / PER) % 1; return u < 0.42 ? s5(u / 0.42) : u < 0.5 ? 1 : u < 0.92 ? 1 - s5((u - 0.5) / 0.42) : 0; };
const FI0 = 0.93, FI1 = 0.0; // kapalı / açık kanat açısı
export default {
  dur: 6, tekrar: 2, fps: 30, wrap: true, fov: 26, motionBlur: 4, floorY: -1.7, ...TEMA.toprak, exposure: 1.05,
  light: { key: 2.6, keyPos: [5, 12, 4], shadowR: 8 }, dof: { aperture: 0.0003, maxblur: 0.004 },
  cam(t) { const u = t / 6 * TAU; return orb({ tg: [0, 0, 0.1], az: 0.2 + 0.12 * Math.sin(u), el: 1.1 + 0.05 * Math.cos(u), d: 47 }, t); },
  build(ctx) {
    const { mesh, M } = ctx, g = yatik(ctx); S.g = g;
    mesh(chamferCyl(5.2, 0.3, 0.08, 128, 'z'), M.blackSteel, g).position.z = -1.5;
    mesh(extrudeShape(disk(5.2, [[0, 0, 4.72]]), 1.7, { bevel: 0.07, curve: 128 }), M.blackSteel, g).position.z = -0.5;
    S.top = mesh(top3(1.25, 72), new THREE.MeshPhysicalMaterial({ color: 0xffb347, emissive: 0xff7a1a, emissiveIntensity: 0.9, roughness: 0.25, clearcoat: 1 }), g); S.top.position.z = -0.95;
    mesh(chamferCyl(1.6, 0.3, 0.08, 96, 'z'), M.gold, g).position.z = -1.35;
    const s = new THREE.Shape(); const h = BW / 2; s.absarc(ORT[0], ORT[1], RA + h, -0.1, YAY, false); { const e = ucu(YAY); s.absarc(e[0], e[1], h, YAY, YAY + Math.PI, false); } s.absarc(ORT[0], ORT[1], RA - h, YAY, -0.1, true); { const e = ucu(-0.1); s.absarc(e[0], e[1], h, -0.1 + Math.PI, -0.1 + TAU, false); }
    const geo = extrudeShape(s, 0.022, { bevel: 0.005, seg: 1, curve: 64 }), mt = [M.anoOrange, M.copper].map(m => { const c = m.clone(); c.roughness = 0.36; return c; });
    for (let i = 0; i < N; i++) { const p = ctx.group(g); const a = i * TAU / N; p.position.set(RP * Math.cos(a), RP * Math.sin(a), 0.028 * i - 0.1); p.userData.a = a; mesh(geo, mt[i % 2], p); S.b.push(p); }
    // üst halka + pivot vidaları; tahrik halkası + kol
    mesh(extrudeShape(disk(5.2, [[0, 0, 3.4]]), 0.16, { bevel: 0.05, curve: 128 }), M.brushed, g).position.z = 0.5;
    S.h = ctx.group(g); mesh(extrudeShape(disk(4.9, [[0, 0, 4.35]]), 0.16, { bevel: 0.04, curve: 128 }), M.gold, S.h).position.z = 0.67;
    for (let i = 0; i < N; i++) { const a = i * TAU / N; const b = mesh(chamferCyl(0.15, 0.14, 0.03, 32, 'z'), M.chrome, g); b.position.set(RP * Math.cos(a), RP * Math.sin(a), 0.62); const c = mesh(boltGeo(0.1, 0.08), M.chrome, S.h); c.rotation.x = Math.PI / 2; c.position.set(4.62 * Math.cos(a), 4.62 * Math.sin(a), 0.78); }
    const kl = mesh(chamferCyl(0.12, 1.0, 0.03, 24, 'x'), M.chrome, S.h); kl.position.set(5.3, 0, 0.67); mesh(top3(0.27), M.plBlack, S.h).position.set(5.85, 0, 0.67);
  },
  update(t) { const u = ac(t); S.b.forEach(p => { p.rotation.z = p.userData.a + FI0 + (FI1 - FI0) * u; }); S.h.rotation.z = -1.35 + 0.7 * u; S.top.position.z = -0.95 + 0.25 * u; },
  sfx() { const ev = [{ t: 0.05, type: 'kesis', d: 2.4, g: 1, f: 1 }, { t: 2.5, type: 'clack', g: 0.6, f: 1.2 }, { t: 2.5, type: 'marimba', g: 0.5, f: 1.5 }, { t: 3.05, type: 'kesis', d: 2.4, g: 1, f: 0.85 }, { t: 5.5, type: 'snap', g: 0.9, f: 0.7 }, { t: 5.5, type: 'thud', g: 0.5, f: 1.4 }]; for (let i = 0; i < N; i++) ev.push({ t: 0.5 + 1.5 * i / N, type: 'tick', g: 0.13, f: 1.4 + i * 0.04, p: Math.sin(i) * 0.6 }, { t: 3.5 + 1.5 * i / N, type: 'tick', g: 0.13, f: 1.9 - i * 0.04, p: -Math.sin(i) * 0.6 }); return { dur: 6, loop: true, bed: 'room', ev }; },
};
