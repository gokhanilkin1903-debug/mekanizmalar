// Archimedes screw: a helical blade turning in a tilted tube; water sits at the bottom of each pocket while the pocket itself walks up the tube and spills at the top
import { THREE, TAU, ss, clamp, fade, cylY } from '../engine.js';

const DURATION = 46, AL = Math.PI / 6, L = 4.0, P = 0.5, RO = 0.5, RI = 0.1, CX = 0.05, CY = 0.1, OM = 0.6 * TAU, NP = 10;
const UX = CX + L / 2 * Math.cos(AL), UY = CY + L / 2 * Math.sin(AL);
function kinAt(t) { const ph = OM * t; return { t, ph, turns: Math.floor(ph / TAU), base: (ph / TAU) % 1 }; }
const pocketY = (k, j) => (j + k.base) * P - L / 2 + P / 2;
let S = {};
const pill = (c, s) => `<span style="display:inline-block;padding:4px 26px;margin-bottom:10px;border-radius:40px;background:${c};color:#fff;text-shadow:none">${s}</span>`;
const toWorld = (lx, ly) => [CX + lx * Math.cos(-Math.PI / 2 + AL) - ly * Math.sin(-Math.PI / 2 + AL), CY + lx * Math.sin(-Math.PI / 2 + AL) + ly * Math.cos(-Math.PI / 2 + AL)];

function helicoid() {
  const NS = Math.round(L / P * 72), NR = 4, pos = [], idx = [];
  for (let i = 0; i <= NS; i++) { const th = i / NS * (L / P) * TAU, y = i / NS * L - L / 2; for (let j = 0; j <= NR; j++) { const r = RI + (RO - RI) * j / NR; pos.push(r * Math.cos(th), y, r * Math.sin(th)); } }
  for (let i = 0; i < NS; i++) for (let j = 0; j < NR; j++) { const a = i * (NR + 1) + j, b = a + NR + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

export default {
  id: '62',
  dur: DURATION,
  tl: { hook: [0.2, 4.3], lab: 4.7, labEnd: 10.9, arr: [11.1, 14.9], slow: [-1, -1], fact: [33.3, 38.2], cnt0: 33.3, uses: [38.4, 46.3], cta: [42.6, 46.3] },
  caps: [{ k: 'c1', t: [4.6, 10.9] }, { k: 'c2', t: [11.1, 14.9] }, { k: 's1', t: [15.05, 19.45] }, { k: 's2', t: [19.55, 23.95] }, { k: 's3', t: [24.05, 28.45] }, { k: 's4', t: [28.55, 33.0] }],
  view: { az: -15, el: 14, dist: 10, target: [0.1, 0, 0] },
  cam: [
    [0, -10, 12, 14.5, 0.3, 0.1, 0], [4.3, -16, 15, 14.5, 0.3, 0.0, 0], [10.9, -24, 18, 14.5, 0.3, 0.0, 0],
    [14.6, -30, 22, 4.6, -1.6, -0.8, 0], [19.4, -42, 24, 4.6, -1.6, -0.8, 0],
    [19.9, 30, 16, 6.0, 2.1, 1.2, 0], [23.9, 42, 18, 6.0, 2.1, 1.2, 0],
    [24.4, -6, 6, 4.4, -0.5, -0.25, 0], [28.4, -6, 6, 4.4, 0.54, 0.35, 0],
    [28.9, -25, 14, 4.8, 1.9, 0.4, 0], [32.9, -36, 18, 4.8, 1.9, 0.4, 0],
    [35.2, -15, 15, 14.5, 0.3, 0.2, 0], [38.2, -10, 15, 14.5, 0.3, 0.2, 0], [39.6, -15, 22, 15, 0.3, -1.0, 0], [46.3, 18, 26, 15, 0.3, -1.0, 0],
  ],
  floorY: -1.6,
  text: {
    tr: { hook: 'Arşimet vidası<br>suyu nasıl taşır?', hookSub: 'Helis ve cepler', labels: ['Helis kanat', 'Boru', 'Mil', 'Krank kolu', 'Su cepleri', 'Üst oluk'],
      c1: 'Eğik bir boru içinde<br>dönen bir vida', c2: 'Su dipte kalır ama<br><b>cep yukarı yürür</b>',
      s1: pill('#2f7fe0', '1 · Alt uç suya dalar') + '<br>Her tur bir cep su alır', s2: pill('#e8a33a', '2 · Kolu çevir') + '<br>Kanatlar cepleri iter',
      s3: pill('#3fbf80', '3 · Cepler tırmanır') + '<br>Su hep cebin dibinde', s4: pill('#7b5fd6', '4 · Tepeden dökülür') + '<br>Her tur bir cep su',
      fbig: 'MÖ 3. yy', fsub: 'Arşimet’e atfedilir; bugün hâlâ<br>atık su tesislerinde çalışır', uses: ['Sulama', 'Atık su tesisleri', 'Balık dostu türbinler', 'Tahıl helezonları'] },
    en: { hook: 'How does an<br>Archimedes screw work?', hookSub: 'Helix and pockets', labels: ['Helical blade', 'Tube', 'Shaft', 'Crank', 'Water pockets', 'Top trough'],
      c1: 'A screw turning<br>inside a tilted tube', c2: 'The water stays low, yet<br><b>the pocket walks up</b>',
      s1: pill('#2f7fe0', '1 · The low end dips in') + '<br>Each turn scoops a pocket', s2: pill('#e8a33a', '2 · Turn the crank') + '<br>The blades push the pockets',
      s3: pill('#3fbf80', '3 · Pockets climb') + '<br>Water sits at each pocket’s bottom', s4: pill('#7b5fd6', '4 · It spills at the top') + '<br>One pocket per turn',
      fbig: '3rd c. BC', fsub: 'Credited to Archimedes; still<br>used in wastewater plants', uses: ['Irrigation', 'Wastewater plants', 'Fish-safe turbines', 'Grain augers'] },
  },
  kin: t => kinAt(t),
  labels: [
    { c: '#ffcf5c', mat: 'gold', at: [200, 330], p: [...toWorld(0, -0.6), 0.45] },
    { c: '#9cc7ff', at: [880, 330], p: [...toWorld(-0.56, 0.6), 0] },
    { c: '#c9d3e6', mat: 'steel', at: [880, 760], p: [...toWorld(0, 1.0), 0.12] },
    { c: '#ff6b6b', mat: 'red', at: [880, 1150], p: [...toWorld(0, L / 2 + 0.45), 0.3] },
    { c: '#7fb0ff', mat: 'blue', at: [200, 1150], p: [...toWorld(0.3, -0.25), 0.25] },
    { c: '#b79cff', mat: 'purple', at: [200, 760], p: [2.2, -0.15, 0.5] },
  ],
  counters: [
    { label: { tr: 'Eğim', en: 'Tilt' }, c: '#3fbf80', fn: () => '30°' },
    { label: { tr: 'Kanat turu', en: 'Blade turns' }, c: '#ffcf5c', fn: () => '8' },
  ],
  overlay(t, k, ctx) {
    const o = fade(t, 11.1, 33.0, 0.4); if (o < 0.01) return '';
    const L2 = ctx.L, lit = Math.max(0, (k.ph - OM * 11.1) / TAU) * 1.5;
    let s = `<g opacity="${o}"><rect x="140" y="200" width="260" height="150" rx="26" fill="rgba(14,20,34,0.85)" stroke="#ffcf5c" stroke-width="4"/>`;
    s += `<text x="270" y="248" text-anchor="middle" font-size="30" fill="#ffcf5c" font-weight="700">${L2 === 'tr' ? 'TUR' : 'TURNS'}</text><text x="270" y="320" text-anchor="middle" font-size="64" fill="#fff" font-weight="800">${Math.floor((k.ph - OM * 11.1) / TAU)}</text>`;
    s += `<rect x="440" y="200" width="300" height="150" rx="26" fill="rgba(14,20,34,0.85)" stroke="#7fb0ff" stroke-width="4"/>`;
    s += `<text x="590" y="248" text-anchor="middle" font-size="30" fill="#7fb0ff" font-weight="700">${L2 === 'tr' ? 'TAŞINAN SU' : 'WATER LIFTED'}</text><text x="590" y="320" text-anchor="middle" font-size="64" fill="#fff" font-weight="800">${Math.floor(lit)}<tspan font-size="30" fill="#c9d3e6"> L</tspan></text></g>`;
    return s;
  },
  sfxEvents() {
    const ev = [{ t: 0.2, type: 'hum', a: 0.12, len: 45.5, f: 70 }];
    for (let n = 1; n < DURATION * 0.6; n++) { const t = n / 0.6 + 0.35; if (t < DURATION - 0.5) ev.push({ t, type: 'whoosh', a: 0.16, len: 0.7 }); }
    return ev;
  },
  build(ctx) {
    const { scene, mats } = ctx, M = (g, mt) => { const x = new THREE.Mesh(g, mt); x.castShadow = true; x.receiveShadow = true; return x; };
    mats.gold.side = THREE.DoubleSide;
    S.ax = new THREE.Group(); S.ax.position.set(CX, CY, 0); S.ax.rotation.z = -Math.PI / 2 + AL; scene.add(S.ax);
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(RO + 0.06, RO + 0.06, L, 48, 1, true), mats.glass); S.ax.add(tube);
    for (const s of [-1, 1]) { const rim = M(new THREE.TorusGeometry(RO + 0.06, 0.025, 8, 48).rotateX(Math.PI / 2), mats.steel); rim.position.y = s * L / 2; S.ax.add(rim); }
    S.spin = new THREE.Group(); S.ax.add(S.spin);
    S.spin.add(M(helicoid(), mats.gold));
    S.spin.add(M(cylY(RI, L + 0.9, 24), mats.steel)).position.y = 0.45;
    const arm = M(new THREE.BoxGeometry(0.55, 0.1, 0.12), mats.red); arm.position.set(0.27, L / 2 + 0.85, 0); S.spin.add(arm);
    const hdl = M(cylY(0.06, 0.4, 16), mats.red); hdl.position.set(0.5, L / 2 + 1.05, 0); S.spin.add(hdl);
    // water pockets ride in the tube frame (not spinning), always on the low side
    S.pk = []; for (let j = 0; j < NP; j++) { const m = M(new THREE.SphereGeometry(1, 24, 16), mats.blue); m.position.x = RO - 0.2; S.ax.add(m); S.pk.push(m); }
    // pond, supports, trough + spill
    const wat = new THREE.MeshStandardMaterial({ color: 0x3f8fe0, roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.45, depthWrite: false });
    const pond = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.7, 2.0), wat); pond.position.set(-2.3, -1.1, 0); scene.add(pond);
    const basin = M(new THREE.BoxGeometry(2.8, 0.15, 2.2), mats.dark); basin.position.set(-2.3, -1.55, 0); scene.add(basin);
    const post = M(new THREE.BoxGeometry(0.2, 2.2, 0.2), mats.dark); post.position.set(1.45, -0.5, 0); scene.add(post);
    const tr = M(new THREE.BoxGeometry(1.0, 0.5, 1.2), mats.purple); tr.position.set(2.35, -0.35, 0); scene.add(tr);
    const tw = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.05, 1.05), wat); tw.position.set(2.35, -0.08, 0); scene.add(tw);
    const tl = M(new THREE.BoxGeometry(0.2, 1.25, 0.2), mats.dark); tl.position.set(2.35, -1.0, 0); scene.add(tl);
    S.fall = M(new THREE.CylinderGeometry(0.07, 0.13, 1, 16), mats.blue); scene.add(S.fall);
  },
  update(k) {
    S.spin.rotation.y = k.ph;
    S.pk.forEach((m, j) => { const y = pocketY(k, j), f = clamp((y + L / 2) / 0.35) * clamp((L / 2 - y) / 0.3); m.visible = f > 0.02; m.position.y = y; m.scale.set(0.2 * f, 0.2 * Math.max(f, 0.2), 0.3 * f); });
    const top = pocketY(k, NP - 1) > L / 2 - 0.3 || pocketY(k, NP - 2) > L / 2 - 0.3 ? 1 : 0.55;
    const [mx, my] = toWorld(RO - 0.15, L / 2 + 0.05); const h = my + 0.05;
    S.fall.scale.set(top, h, top); S.fall.position.set(mx + 0.1, my - h / 2, 0);
  },
};
