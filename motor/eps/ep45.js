// Door latch: the handle's cam pulls the latch in; when the door closes the sloped face is pushed in by the strike,
// then the spring snaps it into the strike hole
import { THREE, TAU, ss, clamp, fade, cylZ, cylX, helixGeo } from '../engine.js';

const DURATION = 46, D2R = Math.PI / 180, AMAX = 48.6 * D2R, STROKE = 0.45, HUB = [0, 0.6], CAM = 0.6, POSTX = 2.0;
const kf = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const [a, va] = K[i - 1], [b, vb] = K[i]; return va + (vb - va) * ss((t - a) / (b - a)); } return K[K.length - 1][1]; };
const AK = [[0, 0], [0.3, 0], [0.8, 1], [2.2, 1], [2.6, 0], [6.2, 0], [7.0, 1], [7.8, 1], [8.6, 0], [15.4, 0], [19.0, 1], [23.0, 1], [23.7, 0], [33.6, 0], [34.0, 1], [35.0, 1], [35.4, 0], [46, 0]];
const ZK = [[0, 0], [0.8, 0], [2.0, 2.0], [2.7, 2.0], [3.9, 0], [19.8, 0], [22.4, 2.0], [24.3, 2.0], [28.3, 0.1], [28.8, 0.1], [29.2, 0], [34.0, 0], [35.0, 2.0], [36.0, 2.0], [37.2, 0], [46, 0]];
const slopeR = dz => dz > 0.6 || dz < 0.05 ? 0 : dz >= 0.2 ? (0.6 - dz) * 1.125 : STROKE;
function kinAt(t) {
  const a = kf(t, AK) * AMAX, dz = kf(t, ZK), rh = CAM * Math.sin(a), rs = slopeR(dz);
  return { t, a, dz, rh, rs, r: Math.max(rh, rs) };
}
let S = {};
const pill = (c, s) => `<span style="display:inline-block;padding:4px 26px;margin-bottom:10px;border-radius:40px;background:${c};color:#fff;text-shadow:none">${s}</span>`;

export default {
  id: '45',
  dur: DURATION,
  tl: { hook: [0.2, 4.3], lab: 4.7, labEnd: 10.9, arr: [11.1, 14.9], slow: [-1, -1], fact: [33.3, 38.2], cnt0: 33.3, uses: [38.4, 46.3], cta: [42.6, 46.3] },
  caps: [{ k: 'c1', t: [4.6, 10.9] }, { k: 'c2', t: [11.1, 14.9] }, { k: 's1', t: [15.05, 19.45] }, { k: 's2', t: [19.55, 23.95] }, { k: 's3', t: [24.05, 28.45] }, { k: 's4', t: [28.55, 33.0] }],
  view: { az: 30, el: 28, dist: 15, target: [0.6, 0, 0] },
  cam: [
    [0, 36, 30, 16, 0.6, 0.4, 0.6], [4.3, 24, 24, 15, 0.6, 0.2, 0.3], [10.9, 18, 20, 14, 0.6, 0.2, 0.3],
    [14.6, 8, 10, 9, 0.4, 0.4, 0.3], [19.4, 24, 50, 12, 1.0, 0.0, 1.0], [23.9, 18, 55, 9, 1.6, 0.0, 0.8],
    [28.4, 18, 55, 8.5, 1.7, 0.0, 0.4], [32.9, 30, 26, 14, 0.6, 0.2, 0.3],
    [35.2, 26, 24, 16, 0.6, 0.4, 0.6], [38.2, 30, 26, 16, 0.6, 0.4, 0.6], [39.6, 30, 26, 18, 0.6, -1.6, 0.4], [46.3, 50, 26, 18, 0.6, -1.6, 0.4],
  ],
  floorY: -3.4,
  text: {
    tr: { hook: 'Kapı kendini<br>nasıl kilitler?', hookSub: 'Kapı mandalı', labels: ['Kapı kolu', 'Göbek kamı', 'Mandal dili', 'Geri itme yayı', 'Karşılık sacı', 'Kilit kutusu'],
      c1: 'Kol, kam, dil<br>ve bir yay', c2: 'Dil <b>iki yoldan</b><br>içeri girer',
      s1: pill('#2f7fe0', '1 · Kolu indir') + '<br>Kam, dili içeri çeker', s2: pill('#7b5fd6', '2 · Kapı açılır') + '<br>Kolu bırakınca yay dili iter',
      s3: pill('#e8661f', '3 · Kapıyı kapat') + '<br>Eğimli yüz dili içeri iter', s4: pill('#3fbf80', '4 · Klik!') + '<br>Yay, dili yuvaya oturtur',
      fbig: '2 yol', fsub: 'Dil hem kolla hem de eğimli<br>yüzüne basılınca içeri girer', uses: ['Ev ve oda kapıları', 'Dolap mandalları', 'Bahçe kapıları', 'Araç kapı kilitleri'] },
    en: { hook: 'How does a door<br>latch itself?', hookSub: 'The door latch', labels: ['Door handle', 'Hub cam', 'Latch bolt', 'Return spring', 'Strike plate', 'Lock case'],
      c1: 'A handle, a cam,<br>a bolt and a spring', c2: 'The bolt goes in<br><b>two ways</b>',
      s1: pill('#2f7fe0', '1 · Turn the handle') + '<br>The cam pulls the bolt in', s2: pill('#7b5fd6', '2 · The door opens') + '<br>Let go, the spring pushes it out',
      s3: pill('#e8661f', '3 · Close the door') + '<br>The slope pushes the bolt in', s4: pill('#3fbf80', '4 · Click!') + '<br>The spring snaps it home',
      fbig: '2 ways', fsub: 'The bolt retracts by the handle<br>or by pushing on its slope', uses: ['Home and room doors', 'Cabinet catches', 'Garden gates', 'Car door locks'] },
  },
  kin: t => kinAt(t),
  labels: [
    { c: '#ff6b6b', mat: 'red', at: [200, 330], p: k => [-0.9 * Math.cos(k.a), HUB[1] - 0.9 * Math.sin(k.a), 0.75 + k.dz] },
    { c: '#ffcf5c', mat: 'gold', at: [200, 1290], p: k => [0, HUB[1], 0.15 + k.dz] },
    { c: '#c9d1dc', mat: 'steel', at: [880, 330], p: k => [2.1 - k.r, 0.1, 0.2 + k.dz] },
    { c: '#6fe0a4', mat: 'green', at: [200, 900], p: k => [-0.6, 0, 0.15 + k.dz] },
    { c: '#9cc7ff', mat: 'blue', at: [880, 1290], p: [POSTX + 0.3, -0.6, 0.45] },
    { c: '#e6dfc8', mat: null, at: [880, 900], p: k => [1.2, -0.9, 0.3 + k.dz] },
  ],
  counters: [
    { label: { tr: 'Kol dönüşü', en: 'Handle turn' }, c: '#ff6b6b', fn: () => '≈ 45°' },
    { label: { tr: 'Dil hareketi', en: 'Bolt travel' }, c: '#c9d1dc', fn: (t, L) => L === 'tr' ? '≈ 12 mm' : '≈ 12 mm' },
  ],
  overlay(t, k, ctx) {
    const o = fade(t, 24.1, 28.5, 0.4); if (o < 0.01 || k.rs < 0.02) return '';
    const [x0, y0] = ctx.project([2.35 - k.r, 0, 0.25 + k.dz]), [x1, y1] = ctx.project([1.55 - k.r, 0, 0.25 + k.dz]);
    const ang = Math.atan2(y1 - y0, x1 - x0), hx = x1 - 24 * Math.cos(ang), hy = y1 - 24 * Math.sin(ang);
    return `<g opacity="${o}"><line x1="${x0}" y1="${y0}" x2="${hx}" y2="${hy}" stroke="#ff9d3a" stroke-width="12" stroke-linecap="round"/><polygon points="${x1},${y1} ${hx - 20 * Math.sin(ang)},${hy + 20 * Math.cos(ang)} ${hx + 20 * Math.sin(ang)},${hy - 20 * Math.cos(ang)}" fill="#ff9d3a"/></g>`;
  },
  sfxEvents() {
    const ev = []; let prev = kinAt(0);
    for (let t = 0.02; t < DURATION; t += 1 / 120) { const k = kinAt(t); if (prev.r > 0.3 && k.r < 0.05 && k.dz < 0.06) ev.push({ t, type: 'clunk', a: 0.6 }); else if (prev.r - k.r > 0.25) ev.push({ t, type: 'tick', a: 0.4 }); prev = k; }
    return ev;
  },
  build(ctx) {
    const { scene, mats } = ctx, M = (g, mt) => { const x = new THREE.Mesh(g, mt); x.castShadow = true; x.receiveShadow = true; return x; };
    S.door = new THREE.Group(); scene.add(S.door);
    const wood = new THREE.MeshStandardMaterial({ color: 0xc08a55, roughness: 0.7, transparent: true, opacity: 0.22, depthWrite: false });
    const slab = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.9, 0.8), wood); slab.position.set(1.65 - 1.7, 0.15, 0); S.door.add(slab);
    const edge = M(new THREE.BoxGeometry(0.06, 2.4, 0.7), mats.steel); edge.position.set(1.63, 0.1, 0); S.door.add(edge);
    const caseM = new THREE.MeshStandardMaterial({ color: 0x9aa4b2, metalness: 0.6, roughness: 0.35, transparent: true, opacity: 0.25, depthWrite: false });
    const cs = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.3, 0.5), caseM); cs.position.set(0.2, 0.15, 0); S.door.add(cs);
    // handles (front + back) on the hub
    S.hub = new THREE.Group(); S.hub.position.set(HUB[0], HUB[1], 0); S.door.add(S.hub);
    S.hub.add(M(cylZ(0.3, 0.3, 24), mats.gold));
    const sq = M(new THREE.BoxGeometry(0.16, 0.16, 2.2), mats.steel); S.hub.add(sq);
    const arm = M(new THREE.BoxGeometry(0.14, CAM, 0.22), mats.gold); arm.position.y = CAM / 2; S.hub.add(arm);
    for (const z of [0.75, -0.75]) { const lev = M(new THREE.BoxGeometry(1.5, 0.16, 0.2), mats.red); lev.position.set(-0.65, 0, z); S.hub.add(lev); const ro = M(cylZ(0.42, 0.08, 32), mats.steel); ro.position.z = z * 0.62; S.door.add(Object.assign(ro, {})); ro.position.set(HUB[0], HUB[1], z * 0.6); }
    // latch bolt (body + sloped tip) + tail bar
    S.bolt = new THREE.Group(); S.door.add(S.bolt);
    const tipS = new THREE.Shape(); tipS.moveTo(-0.15, -0.2); tipS.lineTo(2.0, -0.2); tipS.lineTo(2.45, 0.2); tipS.lineTo(-0.15, 0.2); tipS.closePath();
    const tipG = new THREE.ExtrudeGeometry(tipS, { depth: 0.5, bevelEnabled: false }); tipG.rotateX(Math.PI / 2); tipG.translate(0, 0.25, 0);
    S.bolt.add(M(tipG, mats.steel));
    const tail = M(new THREE.BoxGeometry(0.12, 1.4, 0.3), mats.steel); tail.position.set(-0.21, 0.6, 0); S.bolt.add(tail);
    S.spring = M(helixGeo(0.16, 7, 0.03, 1).rotateZ(Math.PI / 2), mats.green); S.door.add(S.spring);
    const wall = M(new THREE.BoxGeometry(0.1, 0.7, 0.45), mats.dark); wall.position.set(-1.1, 0, 0); S.door.add(wall);
    // frame post + strike
    const post = M(new THREE.BoxGeometry(1.0, 2.6, 0.8), new THREE.MeshStandardMaterial({ color: 0x8a6440, roughness: 0.7, transparent: true, opacity: 0.55 })); post.position.set(POSTX + 0.5, 0, 0); scene.add(post);
    const strike = M(new THREE.BoxGeometry(0.06, 1.6, 0.8), mats.blue); strike.position.set(POSTX - 0.02, 0, 0); scene.add(strike);
    const hole = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.62, 0.52), new THREE.MeshStandardMaterial({ color: 0x0c1220 })); hole.position.set(POSTX + 0.33, 0, 0); scene.add(hole);
    const lip = M(new THREE.BoxGeometry(0.5, 1.6, 0.06), mats.blue); lip.position.set(POSTX - 0.25, 0, 0.42); lip.rotation.y = -0.25; scene.add(lip);
  },
  update(k) {
    S.door.position.z = k.dz;
    S.hub.rotation.z = k.a;
    S.bolt.position.x = -k.r;
    const a = -1.1 + 0.05, b = -0.27 - k.r; S.spring.position.set((a + b) / 2, 0, 0); S.spring.scale.set(1, b - a, 1);
  },
};
