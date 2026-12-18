// Scissor jack: turning the lead screw pulls the side joints together, the rhombus grows taller and lifts the car
import { THREE, TAU, ss, clamp, fade, cylX, cylZ, setRod, gearGeo } from '../engine.js';

const DURATION = 46, A = 2.2, YB = -2.3, PITCH = 0.12, W0 = 2.0;
const kf = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const [a, va] = K[i - 1], [b, vb] = K[i]; return va + (vb - va) * ss((t - a) / (b - a)); } return K[K.length - 1][1]; };
const WK = [[0, 2.0], [0.4, 2.0], [4.0, 1.45], [15.4, 1.45], [19.3, 1.32], [19.7, 1.32], [23.8, 1.12], [24.2, 1.12], [28.3, 0.9], [37.0, 0.9], [45.5, 1.7], [46, 1.7]];
function kinAt(t) {
  const w = kf(t, WK), h = Math.sqrt(A * A - w * w), top = YB + 2 * h, mid = YB + h;
  return { t, w, h, top, mid, phi: (W0 - w) / PITCH * TAU, th: Math.atan2(h, w) };
}
let S = {};
const pill = (c, s) => `<span style="display:inline-block;padding:4px 26px;margin-bottom:10px;border-radius:40px;background:${c};color:#fff;text-shadow:none">${s}</span>`;
const ARROW = (x0, y0, x1, y1, c) => { const ang = Math.atan2(y1 - y0, x1 - x0), hx = x1 - 24 * Math.cos(ang), hy = y1 - 24 * Math.sin(ang); return `<line x1="${x0}" y1="${y0}" x2="${hx}" y2="${hy}" stroke="${c}" stroke-width="12" stroke-linecap="round"/><polygon points="${x1},${y1} ${hx - 20 * Math.sin(ang)},${hy + 20 * Math.cos(ang)} ${hx + 20 * Math.sin(ang)},${hy - 20 * Math.cos(ang)}" fill="${c}"/>`; };

export default {
  id: '47',
  dur: DURATION,
  tl: { hook: [0.2, 4.3], lab: 4.7, labEnd: 10.9, arr: [11.1, 14.9], slow: [-1, -1], fact: [33.3, 38.2], cnt0: 33.3, uses: [38.4, 46.3], cta: [42.6, 46.3] },
  caps: [{ k: 'c1', t: [4.6, 10.9] }, { k: 'c2', t: [11.1, 14.9] }, { k: 's1', t: [15.05, 19.45] }, { k: 's2', t: [19.55, 23.95] }, { k: 's3', t: [24.05, 28.45] }, { k: 's4', t: [28.55, 33.0] }],
  view: { az: 0, el: 8, dist: 20, target: [0.4, 0, 0] },
  cam: [
    [0, 28, 14, 21, 0.4, 0.4, 0], [4.3, 16, 10, 20, 0.4, 0.2, 0], [10.9, 10, 8, 19, 0.4, 0.2, 0],
    [14.6, 34, 14, 11, 2.4, -0.6, 0], [19.4, 8, 6, 15, 0.4, -0.6, 0], [23.9, 6, 6, 18, 0.2, 0.4, 0],
    [28.4, 18, 10, 13, 1.4, -0.6, 0], [32.9, 18, 10, 20, 0.4, 0.2, 0],
    [35.2, 20, 12, 21, 0.4, 0.6, 0], [38.2, 26, 14, 21, 0.4, 0.6, 0], [39.6, 30, 16, 23, 0.4, -2.0, 0], [46.3, 50, 20, 23, 0.4, -2.0, 0],
  ],
  floorY: -2.75,
  text: {
    tr: { hook: 'Küçük kriko arabayı<br>nasıl kaldırır?', hookSub: 'Makas kriko', labels: ['Kol', 'Vidalı mil', 'Somun mafsalı', 'Makas kolları', 'Taşıma tablası', 'Taban'],
      c1: 'Bir vida ve dört<br>kollu bir makas', c2: 'Vida, dönmeyi<br><b>kaldırmaya</b> çevirir',
      s1: pill('#2f7fe0', '1 · Kolu çevir') + '<br>Vidalı mil kendi ekseninde döner', s2: pill('#e8a33a', '2 · Yanlar yaklaşır') + '<br>Somun vida boyunca kayar',
      s3: pill('#3fbf80', '3 · Makas yükselir') + '<br>Daralan dörtgen boyca uzar', s4: pill('#7b5fd6', '4 · Vida geri kaçmaz') + '<br>Diş sürtünmesi yükü tutar',
      fbig: '2 mm', fsub: 'Her tur vidayı sadece 2 mm ilerletir:<br>küçük kuvvet, büyük kaldırma', uses: ['Stepne krikoları', 'Makaslı platformlar', 'Laboratuvar krikoları', 'Ayarlanabilir masalar'] },
    en: { hook: 'How does a small jack<br>lift a car?', hookSub: 'The scissor jack', labels: ['Crank', 'Lead screw', 'Nut joint', 'Scissor arms', 'Saddle', 'Base'],
      c1: 'A screw and a<br>four-arm scissor', c2: 'The screw turns rotation<br>into <b>lift</b>',
      s1: pill('#2f7fe0', '1 · Turn the crank') + '<br>The lead screw spins', s2: pill('#e8a33a', '2 · The sides close in') + '<br>The nut travels along the screw',
      s3: pill('#3fbf80', '3 · The scissor rises') + '<br>A narrower rhombus grows taller', s4: pill('#7b5fd6', '4 · It won’t slip back') + '<br>Thread friction holds the load',
      fbig: '2 mm', fsub: 'Each turn moves the screw only 2 mm:<br>small force, big lift', uses: ['Spare-tyre jacks', 'Scissor lift platforms', 'Lab jacks', 'Adjustable tables'] },
  },
  kin: t => kinAt(t),
  labels: [
    { c: '#ff6b6b', mat: 'red', at: [880, 1290], p: k => [k.w + 1.55, k.mid - 0.4, 0.2] },
    { c: '#c9d1dc', mat: 'steel', at: [880, 760], p: k => [0.3, k.mid, 0.1] },
    { c: '#ffcf5c', mat: 'gold', at: [200, 760], p: k => [-k.w, k.mid, 0.4] },
    { c: '#7fb0ff', mat: 'blue', at: [200, 1150], p: k => [-k.w / 2, YB + k.h / 2, 0.4] },
    { c: '#6fe0a4', mat: 'green', at: [200, 330], p: k => [0, k.top + 0.15, 0.4] },
    { c: '#e6dfc8', mat: 'block', at: [880, 1150], p: [0.6, YB - 0.15, 0.6] },
  ],
  counters: [
    { label: { tr: 'Vida adımı', en: 'Thread pitch' }, c: '#c9d1dc', fn: () => '2 mm' },
    { label: { tr: 'Kol yarıçapı', en: 'Crank radius' }, c: '#ff6b6b', fn: () => '15 cm' },
  ],
  overlay(t, k, ctx) {
    let s = '';
    const o2 = fade(t, 19.6, 24.0, 0.4);
    if (o2 > 0.01) for (const sg of [-1, 1]) { const [x0, y0] = ctx.project([sg * (k.w + 0.9), k.mid + 0.55, 0.3]), [x1, y1] = ctx.project([sg * (k.w + 0.15), k.mid + 0.55, 0.3]); s += `<g opacity="${o2}">${ARROW(x0, y0, x1, y1, '#ff9d3a')}</g>`; }
    const o3 = fade(t, 24.1, 28.5, 0.4);
    if (o3 > 0.01) { const [x0, y0] = ctx.project([0.0, k.top + 0.6, 0.3]), [x1, y1] = ctx.project([0.0, k.top + 1.6, 0.3]); s += `<g opacity="${o3}">${ARROW(x0 + 140, y0, x1 + 140, y1, '#3fbf80')}</g>`; }
    return s;
  },
  sfxEvents() {
    const ev = []; let prev = 0;
    for (let t = 0.02; t < DURATION; t += 1 / 120) { const n = Math.floor(kinAt(t).phi / (TAU / 4)); if (n !== prev) ev.push({ t, type: 'tick', a: 0.2 }); prev = n; }
    return ev;
  },
  build(ctx) {
    const { scene, mats } = ctx, M = (g, mt) => { const x = new THREE.Mesh(g, mt); x.castShadow = true; x.receiveShadow = true; return x; };
    const base = M(new THREE.BoxGeometry(3.4, 0.3, 1.4), mats.block); base.position.set(0, YB - 0.15, 0); scene.add(base);
    const bstand = M(new THREE.BoxGeometry(0.9, 0.3, 0.9), mats.dark); bstand.position.set(0, YB + 0.05, 0); scene.add(bstand);
    S.arms = []; for (const z of [-0.32, 0.32]) for (let i = 0; i < 4; i++) { const m = M(new THREE.BoxGeometry(0.26, 1, 0.12), mats.blue); scene.add(m); S.arms.push({ m, z, i }); }
    S.gears = [0, 1, 2, 3].map(() => { const g = M(gearGeo(10, 0.045, 0.12, 0.03), mats.blue); scene.add(g); return g; });
    S.sad = new THREE.Group(); scene.add(S.sad);
    const sd = M(new THREE.BoxGeometry(1.0, 0.25, 0.9), mats.green); sd.position.y = 0.15; S.sad.add(sd);
    const lipL = M(new THREE.BoxGeometry(0.12, 0.25, 0.9), mats.green); lipL.position.set(-0.44, 0.38, 0); S.sad.add(lipL);
    const lipR = lipL.clone(); lipR.position.x = 0.44; S.sad.add(lipR);
    // car sill + body
    S.car = new THREE.Group(); scene.add(S.car);
    const body = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.9, 2.0), new THREE.MeshStandardMaterial({ color: 0x9b7bea, transparent: true, opacity: 0.45, depthWrite: false, roughness: 0.4 })); body.position.set(0.2, 1.0, -0.6); S.car.add(body);
    const sill = M(new THREE.BoxGeometry(5.6, 0.2, 0.25), mats.dark); sill.position.set(0.2, 0.4, 0); S.car.add(sill);
    const wheel = M(new THREE.TorusGeometry(0.6, 0.28, 12, 32), mats.dark); wheel.position.set(2.3, 0.3, -0.2); S.car.add(wheel); S.wheel = wheel;
    // joints, screw, nut, crank
    S.jl = M(cylZ(0.18, 0.95, 20), mats.gold); scene.add(S.jl);
    S.jr = M(cylZ(0.18, 0.95, 20), mats.steel); scene.add(S.jr);
    S.screw = new THREE.Group(); scene.add(S.screw);
    const rod = M(cylX(0.08, 1, 12), mats.steel); S.screw.add(rod); S.rod = rod;
    S.threads = []; for (let i = 0; i < 26; i++) { const r = M(new THREE.TorusGeometry(0.09, 0.025, 6, 16).rotateY(Math.PI / 2), mats.steel); S.screw.add(r); S.threads.push(r); }
    S.crank = new THREE.Group(); scene.add(S.crank);
    const eye = M(new THREE.TorusGeometry(0.16, 0.05, 8, 16).rotateY(Math.PI / 2), mats.red); S.crank.add(eye);
    const c1 = M(new THREE.BoxGeometry(0.08, 0.9, 0.08), mats.red); c1.position.set(0.25, 0.45, 0); S.crank.add(c1);
    const c2 = M(cylX(0.1, 0.7, 12), mats.red); c2.position.set(0.6, 0.9, 0); S.crank.add(c2);
    const link = M(cylX(0.05, 0.3, 10), mats.red); link.position.set(0.12, 0, 0); S.crank.add(link);
  },
  update(k) {
    const P = { b: [0, YB + 0.2], t: [0, k.top], l: [-k.w, k.mid], r: [k.w, k.mid] };
    const pairs = [[P.b, P.l], [P.l, P.t], [P.b, P.r], [P.r, P.t]];
    S.arms.forEach(({ m, z, i }) => { const [a, b] = pairs[i]; setRod(m, [a[0], a[1], z], [b[0], b[1], z]); });
    const ga = k.th; [[P.b, -1, 1], [P.b, 1, 1], [P.t, -1, -1], [P.t, 1, -1]].forEach(([p, sx, sy], i) => { S.gears[i].position.set(p[0] + sx * 0.12, p[1] + sy * 0.05, 0.42); S.gears[i].rotation.z = sx * sy * ga * 2; });
    S.sad.position.set(0, k.top, 0); S.car.position.set(0, k.top + 0.1, 0);
    S.jl.position.set(-k.w, k.mid, 0); S.jr.position.set(k.w, k.mid, 0);
    const x0 = -k.w - 0.4, x1 = k.w + 0.55, L = x1 - x0; S.rod.position.x = (x0 + x1) / 2; S.rod.scale.x = L;
    S.screw.position.y = k.mid; S.screw.rotation.x = k.phi;
    S.threads.forEach((r, i) => { r.position.x = -2.4 + i * 0.2; r.visible = r.position.x > x0 && r.position.x < k.w - 0.2; });
    S.crank.position.set(x1 + 0.05, k.mid, 0); S.crank.rotation.x = k.phi;
  },
};
