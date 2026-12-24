// Döngü 12 — Düz çizgi yanılsaması: 8 bilyenin her biri yalnızca düz gider, birlikte dönen bir çember olurlar (Tûsî çifti).
import { THREE, TAU, chamferCyl, extrudeShape, ss, cyl } from '../studio.js';
import { TEMA, orb, yatik, disk, renk, top3 } from '../parca.js';
const N = 8, R = 3.7, RD = 4.75, W = 0.66, RB = 0.4, PER = 3, S = { b: [] };
export default {
  dur: 6, tekrar: 2, fps: 30, wrap: true, fov: 26, motionBlur: 4, floorY: -0.75, ...TEMA.lacivert, exposure: 1.02,
  light: { key: 2.6, keyPos: [5, 12, 4], shadowR: 8 }, dof: { aperture: 0.0003, maxblur: 0.004 }, bloom: { strength: 0.25, radius: 0.6, threshold: 0.92 },
  cam(t) { const u = t / 6 * TAU; return orb({ tg: [0, 0, 0.1], az: 0.16 * Math.sin(u), el: 1.2 + 0.05 * Math.cos(u), d: 47 }, t); },
  build(ctx) {
    const { mesh, group, M } = ctx, g = yatik(ctx), pts = [], q = W / 2, n = 2 * N;
    for (let i = 0; i < n; i++) { const t = i * TAU / n, u = [Math.cos(t), Math.sin(t)], v = [-u[1], u[0]]; for (let j = 0; j <= 12; j++) { const b = -Math.PI / 2 + Math.PI * j / 12, x = R + q * Math.cos(b), y = q * Math.sin(b); pts.push(new THREE.Vector2(x * u[0] + y * v[0], x * u[1] + y * v[1])); } const m = t + TAU / n / 2, k = q / Math.sin(Math.PI / n); pts.push(new THREE.Vector2(k * Math.cos(m), k * Math.sin(m))); }
    const s = disk(RD); s.holes.push(new THREE.Path(pts.reverse())); const w = M.wood.clone(); w.color.set(0x9a6238); w.map = w.map.clone(); w.map.repeat.set(0.09, 0.09); w.map.offset.set(0.5, 0.5); mesh(extrudeShape(s, 0.4, { bevel: 0.05, curve: 128 }), w, g).position.z = -0.2;
    mesh(chamferCyl(RD + 0.12, 0.26, 0.06, 128, 'z'), M.gold, g).position.z = -0.55; mesh(chamferCyl(RD - 0.3, 0.1, 0.02, 128, 'z'), M.blackSteel, g).position.z = -0.42;
    for (let i = 0; i < N; i++) { const m = renk(M.plWhite, new THREE.Color().setHSL(i / N, 0.85, 0.48)); S.b.push(mesh(top3(RB, 56), m, g)); }
    S.h = group(g); S.hm = new THREE.MeshPhysicalMaterial({ color: 0xffffff, emissive: 0x9fd0ff, emissiveIntensity: 0.6, transparent: true, opacity: 0, roughness: 0.2 }); S.hr = mesh(new THREE.TorusGeometry(R / 2, 0.055, 16, 120), S.hm, S.h); S.hr.position.z = 0.42; S.hr.castShadow = false;
  },
  update(t) { const th = t / PER * TAU; S.b.forEach((b, i) => { const a = i * Math.PI / N, d = R * Math.cos(th - a); b.position.set(d * Math.cos(a), d * Math.sin(a), 0.02); b.rotation.set(0, d / RB, 0); }); S.h.position.set(R / 2 * Math.cos(th), R / 2 * Math.sin(th), 0); S.hm.opacity = 0.95 * ss((t - 2.4) / 0.6) * (1 - ss((t - 5.2) / 0.6)); S.hr.visible = S.hm.opacity > 0.01; },
  sfx() { const ev = [], P = [1, 1.125, 1.25, 1.5, 1.667, 2, 1.667, 1.25]; for (let k = 0; k < 4 * N; k++) { const i = k % N, t = (k * PER / 2 / N) % 6, a = i * TAU / N / 2 + (Math.floor(k / N) % 2 ? Math.PI : 0); ev.push({ t, type: 'marimba', g: 0.42, f: P[i] * 0.75, p: 0.7 * Math.cos(a) }, { t, type: 'tick', g: 0.25, f: 0.8 + 0.05 * i, p: 0.7 * Math.cos(a) }); } return { dur: 6, loop: true, bed: 'whir', ev }; },
};
