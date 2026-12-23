// Montaj 2 — Tek silindirli motor: gövde, krank, biyel, piston, silindir, kapak, buji, volan… ve çalışır.
import { THREE, TAU, chamferCyl, roundBox, boltGeo, extrudeShape, mod } from '../studio.js';
import { TEMA, orb, torna, kolShape, disk, cokgen, cift, Montaj, kalkis, tikler } from '../parca.js';
const R = 0.95, L = 3.0, RP = 1.05, DUR = 14, RUN = 9.4, S = {}, mo = new Montaj(), W = 13, aci = t => kalkis(t, RUN, W, 1.5);
export default {
  dur: DUR, fps: 30, fov: 25, motionBlur: 4, floorY: -2.6, ...TEMA.toprak, on: 0.8, exposure: 0.98,
  light: { key: 2.5, keyPos: [-4, 9, 11], target: [0, 1.5, 0], shadowR: 8 }, dof: { aperture: 0.0003, maxblur: 0.004 }, bloom: { strength: 0.2, radius: 0.55, threshold: 0.9 },
  cam: t => orb({ tg: [[0, [0, 0.2, 0]], [4, [0, 1.6, 0]], [DUR, [0, 1.7, 0]]], az: [[0, 0.75], [7, 0.3], [DUR, -0.35]], el: [[0, 0.35], [DUR, 0.17]], d: [[0, 32], [6, 36], [DUR, 37]] }, t),
  build(ctx) {
    const { mesh, group, M } = ctx;
    S.gv = group(); const gs = cokgen([[-2.3, -2.4], [2.3, -2.4], [2.3, -1.9], [1.75, -1.6], [1.75, 1.35], [-1.75, 1.35], [-1.75, -1.6], [-2.3, -1.9]], [[0, 0, 0.42]]); mesh(extrudeShape(gs, 0.4, { bevel: 0.06 }), M.anoBlue, S.gv).position.z = -1.35;
    for (const s of [-1, 1]) { mesh(roundBox(0.4, 3.7, 1.7, 0.1), M.anoBlue, S.gv).position.set(s * 1.55, -0.45, -0.35); mesh(roundBox(0.7, 0.4, 2.2, 0.08), M.anoBlue, S.gv).position.set(s * 2.0, -2.2, -0.3); const b = mesh(boltGeo(0.17, 0.14), M.gold, S.gv); b.position.set(s * 2.1, -1.95, 0.4); }
    mesh(roundBox(3.6, 0.35, 1.7, 0.08), M.anoBlue, S.gv).position.set(0, -2.2, -0.35); mesh(chamferCyl(0.62, 0.55, 0.05, 48, 'z'), M.brushed, S.gv).position.z = -1.35;
    S.k = group(); const w = []; for (let i = 0; i <= 24; i++) { const a = Math.PI - 1.0 + 2.0 * i / 24; w.push([1.3 * Math.cos(a), 1.3 * Math.sin(a)]); } w.push([0.3, -0.45], [R + 0.25, -0.3], [R + 0.36, 0], [R + 0.25, 0.3], [0.3, 0.45]);
    mesh(extrudeShape(cokgen(w), 0.32, { bevel: 0.05 }), M.steel, S.k).position.z = -0.5; mesh(chamferCyl(0.28, 0.85, 0.03, 40, 'z'), M.chrome, S.k).position.set(R, 0, -0.05); mesh(chamferCyl(0.38, 2.4, 0.04, 48, 'z'), M.chrome, S.k).position.z = -1.7;
    S.b = group(); mesh(extrudeShape(kolShape(L, 0.52, 0.36, 0.28, 0.2, 0.6), 0.34, { bevel: 0.05, curve: 32 }), M.gold, S.b);
    S.p = group(); mesh(torna([[0, 0.75], [RP - 0.05, 0.75], [RP - 0.01, 0.7], [RP - 0.01, 0.58], [RP - 0.06, 0.58], [RP - 0.06, 0.5], [RP - 0.01, 0.5], [RP - 0.01, 0.4], [RP - 0.06, 0.4], [RP - 0.06, 0.32], [RP - 0.01, 0.32], [RP - 0.01, 0.2]], 96), M.steel, S.p);
    { const g = new THREE.LatheGeometry([[RP - 0.01, 0.2], [RP - 0.01, -0.7], [RP - 0.16, -0.7], [RP - 0.16, 0.2]].map(p => new THREE.Vector2(...p)), 72, Math.PI / 2 + 0.0, Math.PI).toNonIndexed(); g.computeVertexNormals(); mesh(g, cift(M.steel), S.p); mesh(chamferCyl(RP - 0.02, 0.06, 0.01, 72), M.steel, S.p).position.y = 0.2; } mesh(chamferCyl(0.19, 1.5, 0.03, 36, 'z'), M.chrome, S.p).position.z = -0.2;
    S.s = group(); S.s.position.y = 1.45; const pr = [[RP + 0.02, 0], [RP + 0.02, 3.55], [RP + 0.7, 3.55]]; for (let i = 8; i >= 0; i--) { const y = 0.6 + i * 0.32; pr.push([RP + 0.72, y + 0.12], [RP + 0.72, y], [RP + 0.2, y - 0.02], [RP + 0.2, y - 0.18]); } pr.push([RP + 0.5, 0.25], [RP + 0.5, 0], [RP + 0.02, 0]);
    const sg = new THREE.LatheGeometry(pr.map(p => new THREE.Vector2(...p)), 72, Math.PI / 2, Math.PI).toNonIndexed(); sg.computeVertexNormals(); const sm = cift(M.brushed); sm.color.set(0x7b838e); mesh(sg, sm, S.s);
    S.kp = group(); S.kp.position.y = 5.15; const kg = new THREE.LatheGeometry([[0, -0.12], [RP, -0.12], [RP, 0], [RP + 0.72, 0], [RP + 0.72, 0.35], [RP + 0.2, 0.55], [0.4, 0.6], [0, 0.6]].map(p => new THREE.Vector2(...p)), 72, Math.PI / 2, Math.PI).toNonIndexed(); kg.computeVertexNormals(); const km = cift(M.anoRed); mesh(kg, km, S.kp);
    const ks = cokgen([[-RP - 0.72, 0], [-RP - 0.72, 0.35], [-RP - 0.2, 0.55], [0, 0.6], [RP + 0.2, 0.55], [RP + 0.72, 0.35], [RP + 0.72, 0], [RP, 0], [RP, -0.12], [-RP, -0.12], [-RP, 0]]); mesh(extrudeShape(ks, 0.06, { bevel: 0.01 }), M.anoRed, S.kp).position.z = -0.03;
    S.bj = group(); S.bj.position.set(0, 5.6, -0.15); mesh(boltGeo(0.27, 0.25), M.steel, S.bj).position.y = 0.2; mesh(chamferCyl(0.16, 0.85, 0.05), M.plWhite, S.bj).position.y = 0.7; mesh(chamferCyl(0.08, 0.25, 0.02), M.gold, S.bj).position.y = 1.2; mesh(chamferCyl(0.13, 0.6, 0.02), M.steel, S.bj).position.y = -0.2;
    S.v = group(); S.v.position.z = -2.5; mesh(extrudeShape(disk(2.35, [0, 1, 2, 3, 4].map(i => [1.45 * Math.cos(i * TAU / 5), 1.45 * Math.sin(i * TAU / 5), 0.45])), 0.5, { bevel: 0.07, curve: 96 }), M.anoOrange, S.v);
    S.f = mesh(new THREE.CylinderGeometry(RP * 0.94, RP * 0.94, 1, 48), new THREE.MeshBasicMaterial({ color: 0xff8a2a, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); S.f.castShadow = S.f.receiveShadow = false;
    S.p.position.y = R + L; S.b.position.y = R; S.k.rotation.z = Math.PI / 2; S.b.rotation.z = Math.PI / 2;
    const A = (g, a, b, d, o) => mo.ekle(g, a, b, d, { ek: 'z', ...o });
    A(S.gv, 0.3, 1.0, [0, 6, 0], { ses: 'agir', f: 0.9 }); A(S.k, 1.4, 2.1, [0, 0, 6], { ses: 'klak', sp: 2.5 }); A(S.v, 2.4, 3.05, [0, 0, -7], { ses: 'agir', sp: 3, f: 1.1 }); A(S.b, 3.4, 4.0, [0, 3, 4], { ses: 'cit' }); A(S.p, 4.35, 4.95, [0, 5, 0], { ses: 'klak', f: 1.2 });
    A(S.s, 5.3, 6.05, [0, 6, 0], { ses: 'agir', f: 1.15 }); A(S.kp, 6.4, 7.0, [0, 5, 0], { ses: 'klak', f: 0.9 }); mo.ekle(S.bj, 7.3, 8.4, [0, 4, 0], { ses: 'vida', sp: 16, vida: 0.5 });
  },
  update(t) { mo.guncelle(t); const w = aci(t), th = Math.PI / 2 + w, P = [R * Math.cos(th), R * Math.sin(th)], y = P[1] + Math.sqrt(L * L - P[0] * P[0]);
    if (t > 6) { S.k.rotation.z = th; S.b.position.set(P[0], P[1], 0); S.b.rotation.z = Math.atan2(y - P[1], -P[0]); S.p.position.y = y; S.v.rotation.z = w; }
    const f = w % (2 * TAU), on = t > RUN + 0.15, I = on ? Math.exp(-f / 0.75) : 0, u = 5.02, a = y + 0.76; S.f.visible = I > 0.02; S.f.position.y = (u + a) / 2; S.f.scale.y = Math.max(0.05, u - a); S.f.material.color.setRGB(3 * I, 1.2 * I, 0.3 * I); },
  sfx() { return { dur: DUR, ev: [...mo.sesler(), ...tikler(aci, RUN, DUR, 2 * TAU, (t) => ({ t, type: 'puf', g: 1.1 })), ...tikler(aci, RUN, DUR, TAU, (t) => ({ t: t + 0.05, type: 'tick', g: 0.35, f: 0.6 }))], beds: [{ kind: 'whir', a: RUN, b: DUR, g: 1, fi: 1.5, fo: 0.4 }, { kind: 'room', a: 0, b: DUR }] }; },
};
