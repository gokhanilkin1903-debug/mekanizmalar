// Zipper: a Y-shaped slider guides alternating teeth together (closing) or wedges them apart (opening)
import { THREE, TAU, ss, clamp, fade, cylY, cylZ, mergeGeometries } from '../engine.js';

const DURATION = 46, P = 0.3, Y0 = -3.4, Y1 = 3.9, NT_ = Math.round((Y1 - Y0) / P), TW = 0.5, TC = 0.13, THR = 0.45;
const kf = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const [a, va] = K[i - 1], [b, vb] = K[i]; return va + (vb - va) * ss((t - a) / (b - a)); } return K[K.length - 1][1]; };
const YK = [[0, -3.0], [0.4, -3.0], [3.9, 3.0], [4.9, 3.0], [10.6, -1.0], [15.2, -1.0], [19.3, 0.5], [19.7, 0.5], [23.8, 1.25], [28.7, 1.25], [32.8, -1.6], [33.4, -1.6], [37.6, 3.0], [46, 3.0]];
const off = (s, ys) => { const d = s - (ys - THR); return d <= 0 ? 0 : 0.42 * d * d / (d + 0.7); };
const kin = t => ({ t, ys: kf(t, YK) });
let S = {};
const pill = (c, s) => `<span style="display:inline-block;padding:4px 26px;margin-bottom:10px;border-radius:40px;background:${c};color:#fff;text-shadow:none">${s}</span>`;

export default {
  id: '42',
  dur: DURATION,
  tl: { hook: [0.2, 4.3], lab: 4.7, labEnd: 10.9, arr: [11.1, 14.9], slow: [-1, -1], fact: [33.3, 38.2], cnt0: 33.3, uses: [38.4, 46.3], cta: [42.6, 46.3] },
  caps: [{ k: 'c1', t: [4.6, 10.9] }, { k: 'c2', t: [11.1, 14.9] }, { k: 's1', t: [15.05, 19.45] }, { k: 's2', t: [19.55, 23.95] }, { k: 's3', t: [24.05, 28.45] }, { k: 's4', t: [28.55, 33.0] }],
  view: { az: 0, el: 10, dist: 19, target: [0, 0.3, 0] },
  cam: [
    [0, 26, 16, 22, 0, 1.8, 0], [4.3, 16, 12, 20, 0, 0.9, 0], [10.9, 10, 10, 17, 0, -0.4, 0],
    [14.6, 18, 12, 11, 0, -0.4, 0], [19.4, 14, 10, 7.5, 0, 0.6, 0], [23.9, 4, 6, 5.0, 0, 0.0, 0],
    [28.4, 8, 8, 5.5, 0, 0.3, 0], [32.9, 18, 12, 12, 0, -0.6, 0],
    [35.2, 20, 12, 19, 0, 0.3, 0], [38.2, 26, 14, 19, 0, 0.3, 0], [39.6, 30, 16, 22, 0, -2.6, 0], [46.3, 50, 20, 22, 0, -2.6, 0],
  ],
  floorY: -4.6,
  text: {
    tr: { hook: 'Fermuar nasıl<br>kapanır?', hookSub: 'Fermuarın sırrı', labels: ['Kızak', 'Çekme tırnağı', 'Sol dişler', 'Sağ dişler', 'Kumaş bant', 'Alt durdurucu'],
      c1: 'İki sıra diş<br>ve bir kızak', c2: 'Kızak dişleri<br><b>sırayla</b> kilitler',
      s1: pill('#2f7fe0', '1 · Kızak yukarı çıkar') + '<br>Y kanal iki bandı birleştirir', s2: pill('#e8a33a', '2 · Bir sağdan, bir soldan') + '<br>Dişler sırayla iç içe geçer',
      s3: pill('#7b5fd6', '3 · Çıkıntı yuvaya oturur') + '<br>Her diş komşusuna kilitlenir', s4: pill('#d6453d', '4 · Aşağı çek, ayrılsın') + '<br>Kama dişleri birbirinden ayırır',
      fbig: '1913', fsub: 'Gideon Sundback modern fermuarı<br>geliştirdi; bugün her yerde', uses: ['Mont ve pantolonlar', 'Çanta ve bavullar', 'Çadır ve uyku tulumları', 'Botlar'] },
    en: { hook: 'How does a zipper<br>close?', hookSub: 'The secret of the zipper', labels: ['Slider', 'Pull tab', 'Left teeth', 'Right teeth', 'Fabric tape', 'Bottom stop'],
      c1: 'Two rows of teeth<br>and a slider', c2: 'The slider locks teeth<br><b>one by one</b>',
      s1: pill('#2f7fe0', '1 · The slider moves up') + '<br>Its Y channel joins the tapes', s2: pill('#e8a33a', '2 · Left, right, left') + '<br>Teeth slot in alternately',
      s3: pill('#7b5fd6', '3 · Bump meets socket') + '<br>Each tooth locks to its neighbours', s4: pill('#d6453d', '4 · Pull down to open') + '<br>A wedge pries the teeth apart',
      fbig: '1913', fsub: 'Gideon Sundback developed the<br>modern zipper; now it’s everywhere', uses: ['Jackets and jeans', 'Bags and suitcases', 'Tents and sleeping bags', 'Boots'] },
  },
  kin,
  labels: [
    { c: '#c9d1dc', mat: 'steel', at: [880, 330], p: k => [0.45, k.ys + 0.3, 0.3] },
    { c: '#ff6b6b', mat: 'red', at: [880, 760], p: k => [0.05, k.ys - 0.75, 0.5] },
    { c: '#ffcf5c', mat: 'gold', at: [200, 330], p: k => { const s = k.ys + 1.9; return [-(TC + off(s, k.ys)), s, 0.12]; } },
    { c: '#9cc7ff', mat: 'blue', at: [880, 1100], p: k => [TC, k.ys - 1.6, 0.12] },
    { c: '#6fe0a4', mat: null, at: [200, 1290], p: k => [-0.9, k.ys - 2.0, 0.05] },
    { c: '#ff9d5a', mat: null, at: [880, 1290], p: [0, Y0 - 0.3, 0.2] },
  ],
  counters: [
    { label: { tr: 'Her diş', en: 'Each tooth' }, c: '#ffcf5c', fn: (t, L) => L === 'tr' ? '2 komşuya kilitli' : 'locks 2 neighbours' },
    { label: { tr: 'Yıllık üretim', en: 'Made every year' }, c: '#6fe0a4', fn: (t, L) => L === 'tr' ? 'Milyarlarca' : 'Billions' },
  ],
  overlay(t, k, ctx) {
    const o = fade(t, 24.1, 28.5, 0.4); if (o < 0.01) return '';
    let s = '';
    for (let i = 0; i < 3; i++) {
      const y = Y0 + (Math.round((k.ys - 1.0 - Y0) / P) - i) * P + P / 2, [x, yy] = ctx.project([0, y, 0.15]);
      s += `<circle cx="${x}" cy="${yy}" r="26" fill="none" stroke="#b28cff" stroke-width="5" opacity="${o}"/>`;
    }
    return s;
  },
  sfxEvents() {
    const ev = []; let prev = Math.floor(kin(0).ys / P);
    for (let t = 0.02; t < DURATION; t += 1 / 120) { const n = Math.floor(kin(t).ys / P); if (n !== prev) ev.push({ t, type: 'tick', a: 0.16 }); prev = n; }
    return ev;
  },
  build(ctx) {
    const { scene, mats } = ctx, M = (g, mt) => { const x = new THREE.Mesh(g, mt); x.castShadow = true; x.receiveShadow = true; return x; };
    // tooth: body + nub on top at the tip, built for the left side (tip at +x)
    const body = new THREE.BoxGeometry(TW, 0.15, 0.2); const nub = new THREE.SphereGeometry(0.055, 12, 8); nub.translate(TW / 2 - 0.1, 0.085, 0);
    const head = new THREE.CylinderGeometry(0.1, 0.1, 0.2, 16).rotateX(Math.PI / 2); head.translate(TW / 2 - 0.08, 0, 0);
    const tg = mergeGeometries([body.toNonIndexed(), nub.toNonIndexed(), head.toNonIndexed()]);
    S.tl = new THREE.InstancedMesh(tg, mats.gold, NT_); S.tl.castShadow = true; scene.add(S.tl);
    S.tr = new THREE.InstancedMesh(tg, mats.blue, NT_); S.tr.castShadow = true; scene.add(S.tr);
    S.m4 = new THREE.Matrix4(); S.q = new THREE.Quaternion(); S.e = new THREE.Euler(); S.v = new THREE.Vector3(); S.one = new THREE.Vector3(1, 1, 1);
    // tapes
    const tapeM = new THREE.MeshStandardMaterial({ color: 0x2c6f5a, roughness: 0.95, side: THREE.DoubleSide });
    S.tapes = [-1, 1].map(sg => { const g = new THREE.PlaneGeometry(1.1, Y1 - Y0 + 0.6, 1, 160); const m = new THREE.Mesh(g, tapeM); m.receiveShadow = true; scene.add(m); return { m, g, sg, base: g.attributes.position.array.slice() }; });
    // stops
    const bstop = M(new THREE.BoxGeometry(0.75, 0.3, 0.26), mats.steel); bstop.position.set(0, Y0 - 0.3, 0); scene.add(bstop);
    S.tops = [-1, 1].map(() => { const b = M(new THREE.BoxGeometry(0.3, 0.2, 0.24), mats.steel); scene.add(b); return b; });
    // slider: front (translucent) + back plates, wedge, bridge, pull tab
    S.sl = new THREE.Group(); scene.add(S.sl);
    const plateShape = new THREE.Shape(); plateShape.moveTo(-0.36, -0.55); plateShape.lineTo(0.36, -0.55); plateShape.lineTo(0.62, 0.55); plateShape.lineTo(-0.62, 0.55); plateShape.closePath();
    const plateG = new THREE.ExtrudeGeometry(plateShape, { depth: 0.07, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.02, bevelSegments: 2 });
    const frontM = new THREE.MeshStandardMaterial({ color: 0xc9d1dc, metalness: 0.9, roughness: 0.25, transparent: true, opacity: 0.55 }); S.frontM = frontM;
    const fp = new THREE.Mesh(plateG, frontM); fp.position.z = 0.16; S.sl.add(fp);
    const bp = M(plateG, mats.steel); bp.position.z = -0.25; S.sl.add(bp);
    const wedge = M(new THREE.BoxGeometry(0.22, 0.22, 0.42).rotateZ(Math.PI / 4), mats.steel); wedge.position.set(0, 0.38, 0); wedge.scale.y = 1.6; S.sl.add(wedge);
    for (const sg of [-1, 1]) { const flange = M(new THREE.BoxGeometry(0.06, 1.1, 0.48), mats.steel); flange.position.set(sg * 0.52, 0, -0.02); flange.rotation.z = -sg * 0.23; S.sl.add(flange); }
    const bridge = M(new THREE.TorusGeometry(0.12, 0.04, 8, 16, Math.PI).rotateY(Math.PI / 2), mats.steel); bridge.position.set(0, 0.0, 0.3); S.sl.add(bridge);
    S.tab = new THREE.Group(); S.tab.position.set(0, 0.0, 0.34); S.sl.add(S.tab);
    const tabS = new THREE.Shape(); tabS.moveTo(-0.13, 0); tabS.lineTo(0.13, 0); tabS.lineTo(0.2, -0.85); tabS.absarc(0, -0.85, 0.2, 0, Math.PI, true); tabS.lineTo(-0.13, 0);
    const hole = new THREE.Path(); hole.absarc(0, -0.78, 0.08, 0, TAU, true); tabS.holes.push(hole);
    const tab = M(new THREE.ExtrudeGeometry(tabS, { depth: 0.05, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015 }), mats.red); S.tab.add(tab);
  },
  update(k, t) {
    const ys = k.ys;
    for (const [im, sg, ph] of [[S.tl, -1, 0], [S.tr, 1, P / 2]]) {
      for (let i = 0; i < NT_; i++) {
        const s = Y0 + i * P + ph, o = off(s, ys), d = (off(s + 0.02, ys) - off(s - 0.02, ys)) / 0.04;
        S.e.set(0, sg > 0 ? Math.PI : 0, -sg * Math.atan(d) * (sg > 0 ? -1 : 1));
        S.q.setFromEuler(S.e); S.v.set(sg * (TC + o), s, 0); S.m4.compose(S.v, S.q, S.one); im.setMatrixAt(i, S.m4);
      }
      im.instanceMatrix.needsUpdate = true;
    }
    S.tapes.forEach(({ g, sg, base }) => {
      const a = g.attributes.position.array;
      for (let i = 0; i < a.length; i += 3) { const s = base[i + 1] + (Y0 + Y1) / 2 - 0.15; a[i] = base[i] + sg * (TC + TW / 2 + 0.5 + off(s, ys)); a[i + 1] = s; a[i + 2] = 0; }
      g.attributes.position.needsUpdate = true; g.computeVertexNormals();
    });
    S.tops.forEach((b, j) => { const sg = j ? 1 : -1, s = Y1 + 0.2; b.position.set(sg * (0.22 + off(s, ys)), s, 0); });
    S.sl.position.set(0, ys, 0);
    S.tab.rotation.x = -0.35 - 0.1 * Math.sin(t * 2.3) - 2.5 * fade(t, 19.2, 29.0, 0.7);
    S.frontM.opacity = 0.55 - 0.35 * fade(t, 19.4, 28.6, 0.6);
  },
};
