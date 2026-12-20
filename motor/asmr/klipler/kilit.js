// Örnek 3 — Röntgen: silindir kilit opak görünür, tarama çizgisi geçince içi görünür;
// anahtar girer, pimler tek tek kesme çizgisine hizalanır, kilit döner.
import { THREE, TAU, ss, s5, clamp, lerp, keys, chamferCyl, extrudeShape, arcPts } from '../studio.js';

const DUR = 13, RP = 0.8, RB = 1.55, X0 = -2.6, X1 = 2.4;      // tapa yarıçapı, gövde, uzunluk (yerel x)
const NPIN = 5, XS = [1.6, 0.8, 0.0, -0.8, -1.6], CUT = [0.05, 0.3, -0.05, 0.22, 0.12];
const TIP_END = -2.2, TIP_START = 9.5, REST = -0.32, TOPY = 2.45, DRV = 0.55, PINR = 0.16;
const TL = { ins: [1.0, 8.4], scan: [2.3, 4.0], set: 8.5, rot: [9.1, 10.0] };
const cutU = XS.map(x => x - TIP_END);
// anahtar üst profili (anahtar ucu u=0)
const PROF = (() => { const p = [[0, -0.42], [0.3, -0.02]]; const cs = cutU.map((u, i) => [u, CUT[i]]).sort((a, b) => a[0] - b[0]);
  cs.forEach(([u, c], i) => { if (i > 0) { const pu = cs[i - 1][0]; p.push([(pu + u) / 2, 0.42]); } p.push([u - 0.08, c], [u + 0.08, c]); });
  p.push([4.25, 0.42], [4.6, 0.42]); return p.filter((q, i) => i === 0 || q[0] > p[i - 1][0]); })();
const keyTop = u => { if (u < 0) return -9; if (u >= PROF[PROF.length - 1][0]) return 0.42; let i = 0; while (PROF[i + 1][0] < u) i++; const a = PROF[i], b = PROF[i + 1]; return a[1] + (b[1] - a[1]) * (u - a[0]) / (b[0] - a[0]); };
const tipX = t => lerp(TIP_START, TIP_END, s5((t - TL.ins[0]) / (TL.ins[1] - TL.ins[0])) * 0.15 + 0.85 * clamp((t - TL.ins[0]) / (TL.ins[1] - TL.ins[0])) ** 1.0 * 0 + 0.85 * ss((t - TL.ins[0]) / (TL.ins[1] - TL.ins[0])));
// pim yüksekliği (anahtar pimi alt ucu): yay pimi aşağı iter, anahtar yukarı
const pinBot = (i, tx) => Math.max(REST, keyTop(XS[i] - tx));
const rotA = t => s5((t - TL.rot[0]) / (TL.rot[1] - TL.rot[0])) * Math.PI / 2;
const scanX = t => lerp(X1 + 0.3, X0 - 0.3, s5((t - TL.scan[0]) / (TL.scan[1] - TL.scan[0])));

function bodyShape() { // gövde kesiti (yerel YZ düzlemi): daire + üstte pim kulesi
  const s = new THREE.Shape(); const w = 0.62, top = TOPY + 0.25, a0 = Math.asin(w / RB);
  s.moveTo(w, Math.sqrt(RB * RB - w * w)); s.lineTo(w, top - 0.15); s.quadraticCurveTo(w, top, w - 0.15, top); s.lineTo(-w + 0.15, top); s.quadraticCurveTo(-w, top, -w, top - 0.15); s.lineTo(-w, Math.sqrt(RB * RB - w * w));
  s.absarc(0, 0, RB, Math.PI / 2 + a0, TAU + Math.PI / 2 - a0, false);
  const h = new THREE.Path(); h.absarc(0, 0, RP + 0.015, 0, TAU, true); s.holes.push(h); return s;
}
function plugShape() { // tapa kesiti: daire + anahtar yolu
  const s = new THREE.Shape(); s.absarc(0, 0, RP, 0, TAU, false);
  const k = new THREE.Path([[-0.12, -0.62], [0.12, -0.62], [0.12, -0.2], [0.04, -0.1], [0.12, 0.05], [0.12, 0.5], [-0.12, 0.5], [-0.12, 0.1], [-0.04, 0.0], [-0.12, -0.15]].map(p => new THREE.Vector2(p[1] * 0 + p[0], p[1])).reverse());
  s.holes.push(k); return s;
}
function keyShape() { // anahtar: yerel x (u) boyunca, y yukarı
  const pts = PROF.map(([u, y]) => new THREE.Vector2(u, y));
  const s = new THREE.Shape(); s.moveTo(0, -0.42); s.lineTo(0.05, -0.55);
  s.lineTo(4.6, -0.55); s.lineTo(4.6, -0.75);
  // baş (yuvarlak, delikli)
  arcPts(5.75, 0.0, 1.25, -Math.PI * 0.62, Math.PI * 0.62, 40).forEach(p => s.lineTo(p.x, p.y));
  s.lineTo(4.6, 0.75); s.lineTo(4.6, 0.42);
  for (let i = pts.length - 1; i >= 0; i--) s.lineTo(pts[i].x, pts[i].y);
  const h = new THREE.Path(); h.absarc(6.3, 0, 0.32, 0, TAU, true); s.holes.push(h); return s;
}
function ghostMat(color, k = 1) {
  return new THREE.ShaderMaterial({
    uniforms: { c: { value: new THREE.Color(color) }, o: { value: 1 }, k: { value: k } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, clipping: true,
    vertexShader: `#include <clipping_planes_pars_vertex>
      varying vec3 vN; varying vec3 vV; void main(){
      #include <begin_vertex>
      #include <project_vertex>
      #include <clipping_planes_vertex>
      vN = normalize(normalMatrix * normal); vV = normalize(-mvPosition.xyz); }`,
    fragmentShader: `#include <clipping_planes_pars_fragment>
      uniform vec3 c; uniform float o, k; varying vec3 vN; varying vec3 vV;
      void main(){
      #include <clipping_planes_fragment>
      float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.2); gl_FragColor = vec4(c * (0.015 + 0.9 * f) * k * o, 1.0); }`,
  });
}

let S = {};
export default {
  dur: DUR, fps: 30, fov: 28, motionBlur: 3, shutter: 0.5, floorY: 0, exposure: 1.05, bg: ['#232831', '#12151b', '#050608'],
  light: { key: 2.6, keyPos: [4, 10, 7], target: [0, 2.5, 0], shadowR: 6, rim: 2.0, fill: 0.55 },
  dof: { aperture: 0.0004, maxblur: 0.004 },
  bloom: { strength: 0.3, radius: 0.5, threshold: 0.85 },
  cam(t) {
    const az = keys([[0, 0.75], [2.2, 0.6], [4.6, 0.12], [8.5, 0.05], [10.4, -0.32], [13, -0.5]], t), el = keys([[0, 0.62], [2.2, 0.55], [4.6, 0.12], [8.5, 0.1], [13, 0.24]], t), d = keys([[0, 25], [2.2, 23.5], [4.6, 20.5], [8.5, 19.5], [13, 21.5]], t);
    const tg = keys([[0, [0, 4.0, 0]], [2.2, [-0.2, 3.9, 0]], [4.6, [-0.6, 4.3, 0]], [13, [-0.5, 4.3, 0]]], t);
    return { pos: [tg[0] + d * Math.cos(el) * Math.sin(az), tg[1] + d * Math.sin(el), tg[2] + d * Math.cos(el) * Math.cos(az)], target: tg, focus: d };
  },
  build(ctx) {
    const { mesh, group, M, renderer } = ctx; renderer.localClippingEnabled = true;
    S.pOp = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0); S.pGh = new THREE.Plane(new THREE.Vector3(1, 0, 0), 0);
    S.root = group(); S.root.rotation.z = Math.PI / 2; S.root.position.y = -X0 + 0.02;   // yerel x → dünya y
    const alongX = g => { g.rotateY(Math.PI / 2); return g; };                            // ZY şekli → x boyunca
    const bodyG = alongX(extrudeShape(bodyShape(), X1 - X0, { bevel: 0.05, curve: 64 })); bodyG.translate((X0 + X1) / 2, 0, 0);
    const opBody = new THREE.MeshPhysicalMaterial({ color: 0x6a7584, metalness: 0.35, roughness: 0.42, clearcoat: 0.7, clearcoatRoughness: 0.2 }); opBody.clippingPlanes = [S.pOp]; opBody.clipShadows = true;
    S.body = mesh(bodyG, opBody, S.root);
    S.ghB = new THREE.Mesh(bodyG, ghostMat(0x4fb3ff)); S.ghB.material.clippingPlanes = [S.pGh]; S.root.add(S.ghB);
    // ön bilezik (flanş)
    const fl = new THREE.Shape(); fl.absarc(0, 0, RB + 0.28, 0, TAU, false); const fh = new THREE.Path(); fh.absarc(0, 0, RP + 0.015, 0, TAU, true); fl.holes.push(fh);
    const flG = alongX(extrudeShape(fl, 0.28, { bevel: 0.06, curve: 64 })); flG.translate(X1 + 0.14, 0, 0);
    const opFl = M.brass.clone(); opFl.clippingPlanes = [S.pOp]; S.fl = mesh(flG, opFl, S.root);
    S.ghF = new THREE.Mesh(flG, ghostMat(0xffc46b, 0.8)); S.ghF.material.clippingPlanes = [S.pGh]; S.root.add(S.ghF);
    // tapa (döner) + içindeki anahtar pimleri + anahtar
    S.plug = new THREE.Group(); S.root.add(S.plug);
    const plG = alongX(extrudeShape(plugShape(), X1 - X0 + 0.28, { bevel: 0.03, curve: 64 })); plG.translate((X0 + X1 + 0.28) / 2, 0, 0);
    const opPl = M.gold.clone(); opPl.clippingPlanes = [S.pOp]; S.plugM = mesh(plG, opPl, S.plug);
    S.ghP = new THREE.Mesh(plG, ghostMat(0xffb347, 0.7)); S.ghP.material.clippingPlanes = [S.pGh]; S.plug.add(S.ghP);
    // pim yuvaları (hayalet silindirler, sadece röntgende)
    S.chG = []; XS.forEach(x => { const g = new THREE.Mesh(chamferCyl(PINR + 0.03, TOPY - REST + 0.1, 0.0, 32), ghostMat(0x7cc8ff, 0.5)); g.position.set(x, (TOPY + REST) / 2, 0); g.material.clippingPlanes = [S.pGh]; S.root.add(g); S.chG.push(g); });
    // pimler ve yaylar
    const pinGeo = (len) => { const p = [new THREE.Vector2(0, 0), new THREE.Vector2(PINR * 0.55, 0.02), new THREE.Vector2(PINR * 0.95, 0.12), new THREE.Vector2(PINR, 0.2), new THREE.Vector2(PINR, len - 0.03), new THREE.Vector2(PINR - 0.03, len), new THREE.Vector2(0, len)]; return new THREE.LatheGeometry(p, 40); };
    const spr = []; for (let i = 0; i <= 400; i++) { const s = i / 400; spr.push(new THREE.Vector3(0.13 * Math.cos(s * 9 * TAU), s, 0.13 * Math.sin(s * 9 * TAU))); }
    const sprG = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(spr), 400, 0.025, 8, false);
    S.kp = []; S.dp = []; S.sp = [];
    XS.forEach((x, i) => {
      const kp = mesh(pinGeo(RP - CUT[i]), M.anoRed, S.plug); kp.position.x = x; S.kp.push(kp);
      const dp = mesh(pinGeo(DRV).rotateX(Math.PI).translate(0, DRV, 0), M.steel, S.root); dp.position.x = x; S.dp.push(dp);
      const sp = mesh(sprG, M.chrome, S.root); sp.position.x = x; S.sp.push(sp);
    });
    // anahtar
    S.key = new THREE.Group(); S.plug.add(S.key);
    const kg = extrudeShape(keyShape(), 0.16, { bevel: 0.025, curve: 32 });
    S.keyM = mesh(kg, new THREE.MeshPhysicalMaterial({ color: 0xd4dae2, metalness: 0.75, roughness: 0.3, roughnessMap: ctx.TEX.brushed }), S.key); S.key.position.z = 0;
    // tarama halkası (kesit çevresinde parlayan çizgi)
    const rs = bodyShape(); const outline = new THREE.Shape(rs.getPoints(64)); const inner = new THREE.Path(rs.getPoints(64).map(p => p.clone().multiplyScalar(0.965)).reverse()); outline.holes = [inner];
    S.scan = new THREE.Mesh(alongX(new THREE.ShapeGeometry(outline, 64)), new THREE.MeshBasicMaterial({ color: new THREE.Color(0x8fd3ff).multiplyScalar(6), side: THREE.DoubleSide, transparent: true }));
    S.scan.scale.set(1, 1.04, 1.04); S.root.add(S.scan);
    // kesme çizgisi parlaması
    S.shear = new THREE.Mesh(chamferCyl(RP + 0.01, X1 - X0, 0, 96, 'x'), ghostMat(0x6dffb0, 3));
    S.shear.position.x = (X0 + X1) / 2; S.root.add(S.shear);
  },
  update(t) {
    const sx = scanX(t); S.pOp.constant = sx; S.pGh.constant = -sx;   // dünya koordinatında: yerel x = dünya y − kayma
    // kırpma düzlemleri dünya uzayında: yerel x ekseni dünya y eksenine döndü
    S.pOp.normal.set(0, -1, 0); S.pOp.constant = sx + S.root.position.y; S.pGh.normal.set(0, 1, 0); S.pGh.constant = -(sx + S.root.position.y);
    const sOn = t > TL.scan[0] - 0.05 && t < TL.scan[1] + 0.05; S.scan.visible = sOn; S.scan.position.x = sx;
    const tx = tipX(t); S.key.position.x = tx; S.key.visible = tx < 9.4;
    XS.forEach((x, i) => {
      const b = pinBot(i, tx); S.kp[i].position.y = b; const top = b + (RP - CUT[i]);
      S.dp[i].position.y = top; const sb = top + DRV; S.sp[i].position.y = sb; S.sp[i].scale.y = Math.max(0.05, TOPY - sb);
    });
    const ra = rotA(t); S.plug.rotation.x = ra;
    const f = t - TL.set; S.shear.material.uniforms.o.value = f > 0 ? Math.exp(-f / 0.6) * ss(f / 0.06) : 0; S.shear.visible = S.shear.material.uniforms.o.value > 0.003;
  },
  sfx() {
    const ev = []; let prev = XS.map((_, i) => pinBot(i, tipX(0)));
    let lastCross = XS.map(() => -1);
    for (let t = 0; t < DUR; t += 1 / 300) {
      const tx = tipX(t); const cur = XS.map((_, i) => pinBot(i, tx));
      cur.forEach((b, i) => { const v = (b - prev[i]) * 300; // düşen pim: hızlı aşağı hareketin bittiği an
        if (prev[i] - b > 0.01 && t - lastCross[i] > 0.12) { ev.push({ t, type: 'pin', g: 0.55, f: 0.9 + 0.06 * i, p: -0.3 + 0.15 * i }); lastCross[i] = t; } });
      prev = cur;
    }
    ev.push({ t: TL.ins[0] + 0.5, type: 'turn', d: TL.ins[1] - TL.ins[0] - 0.6, g: 0.35 });
    ev.push({ t: TL.scan[0], type: 'whoosh', d: TL.scan[1] - TL.scan[0] + 0.3, g: 0.55 }, { t: TL.scan[0], type: 'rise', d: TL.scan[1] - TL.scan[0], g: 0.5, f: 2 });
    ev.push({ t: TL.ins[1], type: 'clack', g: 0.6, f: 1.3 }, { t: TL.set, type: 'ding', g: 0.7 });
    ev.push({ t: TL.rot[0] + 0.05, type: 'turn', d: TL.rot[1] - TL.rot[0], g: 0.5 }, { t: TL.rot[1], type: 'latch', g: 1.0 });
    return { dur: DUR, ev, beds: [{ kind: 'room', a: 0, b: DUR }] };
  },
};
