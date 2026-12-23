// Montaj 9 — Tükenmez kalem (kesit): gövde, yay, uç, döner kam, itici, klips… sonra klik-klik.
import { THREE, TAU, chamferCyl, roundBox, clamp, ss, s5, lerp } from '../studio.js';
import { TEMA, orb, torna, Montaj, yay, cift, top3, V3, boru, renk } from '../parca.js';
const DUR = 13, S = {}, mo = new Montaj(), KL = [7.9, 8.75, 9.5, 10.05, 10.5, 10.95, 11.4, 11.85]; // tek: uç çıkar, çift: girer
const ACIK = 0.62, FAZLA = 0.25;
// itici ve uç konumu (aşağı yön pozitif)
function dur(t) { let uc = 0, it = 0, ro = 0; for (let i = 0; i < KL.length; i++) { const x = t - KL[i]; if (x < 0) break; const son = i % 2 === 0, a = son ? 0 : ACIK, b = son ? ACIK : 0; const u = x < 0.09 ? ss(x / 0.09) : 1 - ss((x - 0.12) / 0.1); if (x < 0.105) { uc = lerp(a, ACIK + FAZLA, ss(x / 0.09)); } else uc = lerp(ACIK + FAZLA, b, ss((x - 0.12) / 0.08)); it = u; ro = (i + ss((x - 0.1) / 0.08)) * TAU / 8; } return { uc, it: Math.max(it * (ACIK + FAZLA), 0), ro }; }
const kes = (pts, seg = 72) => { const g = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), seg, Math.PI / 2, Math.PI).toNonIndexed(); g.computeVertexNormals(); return g; };
export default {
  dur: DUR, fps: 30, fov: 24, motionBlur: 3, floor: false, ...TEMA.petrol, on: 0.8, exposure: 1.05,
  light: { key: 2.6, keyPos: [-5, 6, 11], shadowR: 9 }, dof: { aperture: 0.0002, maxblur: 0.003 },
  cam: t => orb({ tg: [[0, [0, -3.2, 0]], [3, [0, -1.4, 0]], [6.5, [0, 0.6, 0]], [7.8, [0, 0, 0]], [DUR, [0, 0, 0]]], az: [[0, 0.5], [7, 0.15], [DUR, -0.3]], el: [[0, 0.12], [DUR, 0.06]], d: [[0, 35], [3.5, 37], [7.6, 43], [DUR, 41]] }, t),
  build(ctx) {
    const { mesh, group, M } = ctx, mk = cift(renk(M.anoBlue, 0x3d8fe0)), sr = cift(renk(M.brushed, 0x6b7480));
    // eksen y; uç aşağıda. alt gövde: y −8…0, üst gövde: 0…6.6
    S.alt = group(); mesh(kes([[0.22, -7.6], [0.3, -7.6], [0.86, -5.7], [1.0, -4.6], [1.0, -0.1], [0.82, -0.1], [0.82, -4.5], [0.62, -5.6], [0.2, -6.9], [0.22, -7.6]]), mk, S.alt); mesh(kes([[0.2, -7.75], [0.33, -7.6], [0.52, -6.95], [0.44, -6.95], [0.2, -7.6]]), cift(M.chrome), S.alt); for (let i = 0; i < 5; i++) mesh(kes([[1.0, -4.3 + i * 0.45], [1.05, -4.2 + i * 0.45], [1.05, -4.1 + i * 0.45], [1.0, -4.0 + i * 0.45]]), cift(M.rubber), S.alt);
    S.bilezik = group(); mesh(kes([[1.0, -0.1], [1.12, -0.05], [1.12, 0.25], [1.0, 0.3], [0.8, 0.3], [0.8, -0.1], [1.0, -0.1]]), cift(M.gold), S.bilezik);
    S.yay = group(); S.yay.position.y = -5.45; S.ym = mesh(yay(0.36, 0.035, 9, 1, 30), M.chrome, S.yay);
    S.uc = group(); mesh(torna([[0, -8.0 + 0.62], [0.05, -7.36], [0.13, -6.9], [0.16, -6.4], [0.2, -6.35], [0.2, -5.6], [0.3, -5.55], [0.3, -5.3]], 48), M.gold, S.uc); mesh(top3(0.045, 20), M.chrome, S.uc).position.y = -7.38; mesh(chamferCyl(0.3, 0.25, 0.04, 40), M.gold, S.uc).position.y = -3.35;
    const tup = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.3, roughness: 0.1, clearcoat: 1, depthWrite: false }); mesh(chamferCyl(0.27, 6.0, 0.03, 40), tup, S.uc).position.y = -0.3; mesh(chamferCyl(0.2, 4.4, 0.03, 40), new THREE.MeshPhysicalMaterial({ color: 0x0c2a9a, roughness: 0.25, clearcoat: 1 }), S.uc).position.y = -1.1; for (const y of [-3.25, 2.7]) mesh(chamferCyl(0.29, 0.14, 0.03, 40), M.gold, S.uc).position.y = y;
    // döner kam (8 diş) ve itici
    S.kam = group(); { const p = []; mesh(chamferCyl(0.42, 0.7, 0.05, 48), M.anoOrange, S.kam).position.y = 3.15; for (let i = 0; i < 4; i++) { const a = i * TAU / 4, k = mesh(roundBox(0.24, 0.8, 0.24, 0.04), M.anoOrange, S.kam); k.position.set(0.52 * Math.cos(a), 3.25, 0.52 * Math.sin(a)); k.rotation.y = -a; } }
    S.it = group(); mesh(chamferCyl(0.44, 1.5, 0.05, 48), M.plWhite, S.it).position.y = 4.4; for (let i = 0; i < 8; i++) { const a = (i + 0.5) * TAU / 8, k = new THREE.ConeGeometry(0.15, 0.26, 4); k.rotateX(Math.PI); mesh(k, M.plWhite, S.it).position.set(0.36 * Math.cos(a), 3.6, 0.36 * Math.sin(a)); } mesh(chamferCyl(0.3, 2.3, 0.04, 40), M.chrome, S.it).position.y = 6.2; 
    S.ust = group(); mesh(kes([[1.0, 0.3], [1.0, 5.6], [0.92, 6.0], [0.6, 6.2], [0.36, 6.2], [0.36, 6.0], [0.72, 5.7], [0.72, 0.3], [1.0, 0.3]]), sr, S.ust); for (let i = 0; i < 6; i++) { const a = Math.PI + 0.25 + i * (Math.PI - 0.5) / 5; const k = mesh(roundBox(0.08, 1.5, 0.12, 0.02), M.gold, S.ust); k.position.set(0.68 * Math.cos(a), 4.2, 0.68 * Math.sin(a)); }
    S.dug = group(); mesh(torna([[0, 8.2], [0.4, 8.12], [0.46, 7.95], [0.46, 7.3], [0.3, 7.25]], 64), M.anoRed, S.dug);
    S.kl = group(); const c = mesh(boru(s => V3(lerp(1.0, 1.28, ss(s * 6)) - 0.12 * s, 5.6 - 4.2 * s, -0.05), 0.11, 80, 14), M.gold, S.kl); mesh(top3(0.2, 32), M.gold, S.kl).position.set(1.14, 1.4, -0.05); mesh(kes([[1.0, 5.3], [1.1, 5.35], [1.1, 5.75], [1.0, 5.8]]), cift(M.gold), S.kl);
    mo.ekle(S.alt, 0.3, 1.0, [0, 0, 8], { ses: 'plastik', f: 0.8 }); mo.ekle(S.yay, 1.35, 1.95, [0, 8, 0], { ses: 'cit', f: 1.4, sp: 6 }); mo.ekle(S.uc, 2.3, 3.1, [0, 12, 0], { ses: 'klak', f: 1.2 }); mo.ekle(S.bilezik, 3.4, 3.9, [0, 0, 7], { ses: 'tik' }); mo.ekle(S.kam, 4.2, 4.75, [0, 7, 0], { ses: 'plastik', f: 1.3, sp: 3 }); mo.ekle(S.it, 5.0, 5.55, [0, 7, 0], { ses: 'plastik', f: 1.1 }); mo.ekle(S.ust, 5.8, 6.4, [0, 0, 8], { ses: 'klak', f: 1.0 }); mo.ekle(S.dug, 6.6, 7.0, [0, 5, 0], { ses: 'cit', f: 1.0 }); mo.ekle(S.kl, 7.1, 7.5, [5, 0, 0], { ses: 'cit', f: 1.3, p: 0.4 });
  },
  update(t) { mo.guncelle(t); const d = dur(t); for (const g of [S.uc, S.kam]) g.position.y -= d.uc; S.kam.rotation.y += d.ro; const ip = Math.max(d.it, 0); S.it.position.y -= ip; S.dug.position.y -= ip; S.ym.scale.y = t > 2.9 ? 2.0 - 0.0 - d.uc : 2.0; },
  sfx() { const ev = mo.sesler(); KL.forEach((t, i) => ev.push({ t: t + 0.05, type: 'tus', g: 1.2, f: i % 2 ? 0.85 : 1.05 }, { t: t + 0.17, type: 'snap', g: 0.8, f: i % 2 ? 0.8 : 1.15 }, { t: t + 0.12, type: 'yay', g: 0.12, f: 2.4 })); return { dur: DUR, ev, beds: [{ kind: 'room', a: 0, b: DUR }], wet: 0.14 }; },
};
