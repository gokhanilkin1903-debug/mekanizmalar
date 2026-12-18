// Winged corkscrew: twisting drives the worm into the cork and the rack lifts the wings; pushing the wings down drives the rack (and the cork) up
import { THREE, TAU, ss, clamp, fade, cylY, setRod, gearGeo, helixGeo } from '../engine.js';

const DURATION = 46, SM = 0.6, RP = 0.25, PX = 0.37, PY = 1.55, PITCH = 0.2, WL = 1.25;
const kf = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const [a, va] = K[i - 1], [b, vb] = K[i]; return va + (vb - va) * ss((t - a) / (b - a)); } return K[K.length - 1][1]; };
const lin = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const [a, va] = K[i - 1], [b, vb] = K[i]; return va + (vb - va) * (t - a) / (b - a); } return K[K.length - 1][1]; };
const SK = [[0, 0], [15.2, 0], [23.6, SM], [24.6, SM], [28.2, 0], [46, 0]];
const POP = [[0, 0], [29.6, 0], [30.5, 0.75], [32.0, 0.95], [46, 0.95]];
const TW = [[0, 0], [15.2, 0], [23.6, SM / PITCH * TAU], [46, SM / PITCH * TAU]];
const TH0 = -78 * Math.PI / 180;
function kinAt(t) {
  const s = lin(t, SK), lift = t > 24 ? SM - s : 0, pop = kf(t, POP);
  const th = TH0 + s / RP;
  return { t, s, lift, pop, th, rot: lin(t, TW), corkTop: lift + pop, deg: Math.round(th * 180 / Math.PI) };
}
let S = {};
const pill = (c, s) => `<span style="display:inline-block;padding:4px 26px;margin-bottom:10px;border-radius:40px;background:${c};color:#fff;text-shadow:none">${s}</span>`;
const ARROW = (x0, y0, x1, y1, c) => { const ang = Math.atan2(y1 - y0, x1 - x0), hx = x1 - 24 * Math.cos(ang), hy = y1 - 24 * Math.sin(ang); return `<line x1="${x0}" y1="${y0}" x2="${hx}" y2="${hy}" stroke="${c}" stroke-width="12" stroke-linecap="round"/><polygon points="${x1},${y1} ${hx - 20 * Math.sin(ang)},${hy + 20 * Math.cos(ang)} ${hx + 20 * Math.sin(ang)},${hy - 20 * Math.cos(ang)}" fill="${c}"/>`; };
const wingTip = (k, sx) => [sx * (PX + WL * Math.cos(k.th)), PY + k.pop + WL * Math.sin(k.th), 0];

export default {
  id: '54',
  dur: DURATION,
  tl: { hook: [0.2, 4.3], lab: 4.7, labEnd: 10.9, arr: [11.1, 14.9], slow: [-1, -1], fact: [33.3, 38.2], cnt0: 33.3, uses: [38.4, 46.3], cta: [42.6, 46.3] },
  caps: [{ k: 'c1', t: [4.6, 10.9] }, { k: 'c2', t: [11.1, 14.9] }, { k: 's1', t: [15.05, 19.45] }, { k: 's2', t: [19.55, 23.95] }, { k: 's3', t: [24.05, 28.45] }, { k: 's4', t: [28.55, 33.0] }],
  view: { az: 0, el: 8, dist: 11, target: [0, 0.4, 0] },
  cam: [
    [0, 25, 10, 9.5, 0, 0.9, 0], [4.3, 15, 8, 9.5, 0, 0.5, 0], [10.9, 8, 8, 9.5, 0, 0.5, 0],
    [14.6, 20, 18, 6, 0, 0.6, 0], [19.4, 5, 6, 4.2, 0.2, 1.4, 0], [23.9, -5, 6, 4.2, 0.2, 1.4, 0],
    [24.3, 15, 8, 6.5, 0, 0.8, 0], [28.4, 25, 10, 6.5, 0, 0.8, 0], [32.9, 10, 8, 8, 0, 0.9, 0],
    [35.2, 15, 8, 9.5, 0, 1.2, 0], [38.2, 20, 10, 9.5, 0, 1.2, 0], [39.6, 25, 10, 10, 0, -0.3, 0], [46.3, 45, 14, 10, 0, -0.3, 0],
  ],
  floorY: -3.6,
  text: {
    tr: { hook: 'Kanatlı tirbuşon<br>nasıl çalışır?', hookSub: 'Kremayer ve dişli', labels: ['Sap', 'Kanatlar', 'Dişliler', 'Kremayer mil', 'Burgu', 'Mantar'],
      c1: 'Bir burgu, bir kremayer<br>ve iki dişli kanat', c2: 'Kanatlar uzun kaldıraç:<br>kuvvet <b>katlanır</b>',
      s1: pill('#2f7fe0', '1 · Sapı çevir') + '<br>Burgu mantara girer', s2: pill('#e8a33a', '2 · Kanatlar kalkar') + '<br>Kremayer dişlileri döndürür',
      s3: pill('#3fbf80', '3 · Kanatlara bas') + '<br>Dişliler mili yukarı iter', s4: pill('#7b5fd6', '4 · Pop!') + '<br>Mantar şişeden çıkar',
      fbig: '≈ 5×', fsub: 'Uzun kanatlar, küçük dişliye göre<br>kuvveti yaklaşık 5 kat artırır', uses: ['Kanatlı tirbuşonlar', 'Direksiyon kutuları', 'Matkap sehpaları', 'Dişli raylı trenler'] },
    en: { hook: 'How does a winged<br>corkscrew work?', hookSub: 'Rack and pinion', labels: ['Handle', 'Wings', 'Pinions', 'Rack shaft', 'Worm', 'Cork'],
      c1: 'A worm, a rack<br>and two geared wings', c2: 'The wings are long levers:<br>force gets <b>multiplied</b>',
      s1: pill('#2f7fe0', '1 · Twist the handle') + '<br>The worm bites into the cork', s2: pill('#e8a33a', '2 · The wings rise') + '<br>The rack turns the pinions',
      s3: pill('#3fbf80', '3 · Push the wings') + '<br>The pinions drive the rack up', s4: pill('#7b5fd6', '4 · Pop!') + '<br>The cork comes out',
      fbig: '≈ 5×', fsub: 'Long wings on small pinions<br>multiply your force about five times', uses: ['Winged corkscrews', 'Steering racks', 'Drill presses', 'Rack railways'] },
  },
  kin: t => kinAt(t),
  labels: [
    { c: '#ff6b6b', mat: 'red', at: [880, 330], p: k => [0.3, 2.75 - k.s + k.lift * 0 + k.pop, 0] },
    { c: '#7fb0ff', mat: 'blue', at: [200, 330], p: k => { const p = wingTip(k, -1); return [p[0] * 0.8, p[1], 0]; } },
    { c: '#ffcf5c', mat: 'gold', at: [880, 760], p: k => [PX, PY + k.pop, 0.1] },
    { c: '#c9d1dc', mat: 'steel', at: [200, 760], p: k => [0, 2.05 - k.s + k.pop, 0.1] },
    { c: '#b79cff', mat: 'purple', at: [880, 1150], p: k => [0.12, 0.55 - k.s + k.pop, 0.1] },
    { c: '#e8a35a', mat: 'bronze', at: [200, 1150], p: k => [-0.2, k.corkTop - 0.5, 0.2] },
  ],
  counters: [
    { label: { tr: 'Mantarı çekmek', en: 'Pulling the cork' }, c: '#e8a35a', fn: () => '≈ 300 N' },
    { label: { tr: 'Senin kuvvetin', en: 'Your push' }, c: '#7fb0ff', fn: () => '≈ 60 N' },
  ],
  overlay(t, k, ctx) {
    let s = '';
    const o = fade(t, 24.1, 28.4, 0.4);
    if (o > 0.01) for (const sx of [-1, 1]) { const p = wingTip(k, sx), [x, y] = ctx.project(p); s += `<g opacity="${o}">${ARROW(x + sx * 30, y - 120, x + sx * 30, y - 20, '#3fbf80')}</g>`; }
    const o2 = fade(t, 24.1, 33.0, 0.4);
    if (o2 > 0.01) { const [x, y] = ctx.project([0, 2.75 - k.s + k.pop, 0]); s += `<g opacity="${o2}">${ARROW(x + 160, y + 60, x + 160, y - 40, '#ff9d3a')}</g>`; }
    return s;
  },
  sfxEvents() {
    const ev = []; let prev = 0;
    for (let t = 15.2; t < 23.6; t += 1 / 120) { const n = Math.floor(kinAt(t).rot / (TAU / 3)); if (n !== prev) ev.push({ t, type: 'tick', a: 0.18 }); prev = n; }
    ev.push({ t: 24.6, type: 'whoosh', a: 0.3, len: 3.4 }, { t: 30.2, type: 'thump', a: 0.9 }, { t: 30.22, type: 'clunk', a: 0.5 });
    return ev;
  },
  build(ctx) {
    const { scene, mats } = ctx, M = (g, mt) => { const x = new THREE.Mesh(g, mt); x.castShadow = true; x.receiveShadow = true; return x; };
    // bottle
    const gl = new THREE.MeshStandardMaterial({ color: 0x3f7f5a, roughness: 0.1, metalness: 0.1, transparent: true, opacity: 0.38, depthWrite: false, side: THREE.DoubleSide });
    const pts = [[0.9, -3.6], [0.9, -2.3], [0.75, -1.9], [0.38, -1.4], [0.36, -0.1], [0.42, -0.05], [0.42, 0.0]].map(([r, y]) => new THREE.Vector2(r, y));
    const bottle = new THREE.Mesh(new THREE.LatheGeometry(pts, 48), gl); scene.add(bottle);
    const wine = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.86, 1.4, 40), new THREE.MeshStandardMaterial({ color: 0x6a1328, roughness: 0.3, transparent: true, opacity: 0.85 })); wine.position.y = -2.85; scene.add(wine);
    S.cork = M(cylY(0.27, 1.0, 32), mats.bronze); scene.add(S.cork);
    // tool (moves up with the pop)
    S.tool = new THREE.Group(); scene.add(S.tool);
    const cage = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.48, 1.6, 40, 1, true), mats.glass); cage.position.y = 0.85; S.tool.add(cage);
    const foot = M(new THREE.TorusGeometry(0.46, 0.05, 10, 40).rotateX(Math.PI / 2), mats.steel); foot.position.y = 0.06; S.tool.add(foot);
    const cap = M(cylY(0.46, 0.12, 40), mats.steel); cap.position.y = 1.78; S.tool.add(cap);
    for (const a of [0.6, 2.5, 3.8, 5.6]) { const rib = M(new THREE.BoxGeometry(0.05, 1.7, 0.05), mats.steel); rib.position.set(0.46 * Math.cos(a), 0.9, 0.46 * Math.sin(a)); S.tool.add(rib); }
    // shaft with rack, worm and handle (moves down by s, up by lift handled through s)
    S.shaft = new THREE.Group(); S.tool.add(S.shaft);
    const rod = M(cylY(0.07, 1.6, 16), mats.steel); rod.position.y = 1.85; S.shaft.add(rod);
    for (let i = 0; i < 14; i++) { const r = M(cylY(0.12, 0.045, 20), mats.steel); r.position.y = 1.15 + i * 0.085; S.shaft.add(r); }
    S.worm = new THREE.Group(); S.shaft.add(S.worm);
    const w = M(helixGeo(0.13, 5, 0.03, 1.0), mats.purple); w.position.y = 0.05; S.worm.add(w);
    const wc = M(cylY(0.035, 1.0, 10), mats.purple); wc.position.y = 0.55; S.worm.add(wc);
    S.handle = new THREE.Group(); S.handle.position.y = 2.7; S.shaft.add(S.handle);
    const hb = M(new THREE.BoxGeometry(1.1, 0.16, 0.18), mats.red); S.handle.add(hb);
    const hk = M(new THREE.SphereGeometry(0.14, 16, 12), mats.red); hk.position.y = 0.05; S.handle.add(hk);
    // wings with pinions
    S.wings = [-1, 1].map(sx => {
      const g = new THREE.Group(); g.position.set(sx * PX, PY, 0); S.tool.add(g);
      const pin = M(gearGeo(10, 2 * RP / 10, 0.16, 0.04), mats.gold); pin.geometry.center(); g.add(pin);
      const arm = M(new THREE.BoxGeometry(WL, 0.14, 0.12), mats.blue); arm.position.x = WL / 2; g.add(arm);
      const tip = M(new THREE.SphereGeometry(0.12, 16, 12), mats.blue); tip.position.x = WL; g.add(tip);
      if (sx < 0) g.scale.x = -1;
      return g;
    });
  },
  update(k) {
    S.tool.position.y = k.pop;
    S.shaft.position.y = -k.s; S.worm.rotation.y = -k.rot; S.handle.rotation.y = -k.rot;
    S.wings.forEach(g => { g.rotation.z = g.scale.x < 0 ? -k.th : k.th; });
    S.cork.position.y = -0.5 + k.corkTop;
  },
};
