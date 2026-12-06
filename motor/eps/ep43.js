// Click pen: plunger pushes a rotator below the barrel ribs, it turns 45 deg per click and alternates
// between a long channel (tip retracted) and a short notch (tip out)
import { THREE, TAU, ss, clamp, fade, mod, cylY, helixGeo } from '../engine.js';

const DURATION = 46, D2R = Math.PI / 180;
const YR = 1.0, YE = 0.4, YB = -0.05, RIB0 = 0.2, LUGH = 0.25, TOP = 2.2, CART = 3.65;
const lin = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const [a, va] = K[i - 1], [b, vb] = K[i]; return va + (vb - va) * (t - a) / (b - a); } return K[K.length - 1][1]; };
// clicks: [start, duration] or a custom phase map; state after n clicks: n odd -> extended
const CLICKS = [[0.5, 1.3], [2.5, 1.3], [6.4, 1.5], [9.0, 1.5], 'slow', [29.2, 2.4], [34.6, 1.4], [37.0, 1.4], [40.4, 1.4], [43.2, 1.4]];
const SLOW = [[15.3, 0], [19.2, 0.3], [19.7, 0.3], [23.7, 0.62], [24.2, 0.62], [28.2, 1.0]];
function clickState(t) {
  let n = 0;
  for (const c of CLICKS) {
    let a, b, ph;
    if (c === 'slow') { a = SLOW[0][0]; b = SLOW[SLOW.length - 1][0]; if (t < a) break; if (t >= b) { n++; continue; } return { n, ph: lin(t, SLOW) }; }
    [a, b] = [c[0], c[0] + c[1]]; if (t < a) break; if (t >= b) { n++; continue; } return { n, ph: (t - a) / c[1] };
  }
  return { n, ph: -1 };
}
const rest = n => (n % 2 ? YE : YR);
function kinAt(t) {
  const { n, ph } = clickState(t), y0 = rest(n), y1 = rest(n + 1), psi0 = n * 45;
  let y = y0, psi = psi0, push = 0;
  if (ph >= 0) {
    if (ph < 0.3) { const u = ss(ph / 0.3); y = y0 + (YB - y0) * u; push = u; }
    else if (ph < 0.45) { y = YB; psi = psi0 + 22.5 * ss((ph - 0.3) / 0.15); push = 1; }
    else if (ph < 0.62) { const u = ss((ph - 0.45) / 0.17); y = YB + (RIB0 - YB) * u; psi = psi0 + 22.5 + 22.5 * u; push = 1 - u; }
    else { const u = ss((ph - 0.62) / 0.38); y = RIB0 + (y1 - RIB0) * u; psi = psi0 + 45; }
  }
  const plungerY = y + 0.25 + (push > 0 ? 0 : 0);
  return { t, y, psi, ph, n, push, plungerY, tip: y - CART, out: clamp((YR - y) / (YR - YE)) };
}
let S = {};
const pill = (c, s) => `<span style="display:inline-block;padding:4px 26px;margin-bottom:10px;border-radius:40px;background:${c};color:#fff;text-shadow:none">${s}</span>`;

export default {
  id: '43',
  dur: DURATION,
  tl: { hook: [0.2, 4.3], lab: 4.7, labEnd: 10.9, arr: [11.1, 14.9], slow: [-1, -1], fact: [33.3, 38.2], cnt0: 33.3, uses: [38.4, 46.3], cta: [42.6, 46.3] },
  caps: [{ k: 'c1', t: [4.6, 10.9] }, { k: 'c2', t: [11.1, 14.9] }, { k: 's1', t: [15.05, 19.45] }, { k: 's2', t: [19.55, 23.95] }, { k: 's3', t: [24.05, 28.45] }, { k: 's4', t: [28.55, 33.0] }],
  view: { az: 0, el: 10, dist: 16, target: [0, 0, 0] },
  cam: [
    [0, 30, 16, 17, 0, 0.4, 0], [4.3, 20, 14, 16, 0, -0.2, 0], [10.9, 14, 12, 15, 0, -0.2, 0],
    [14.6, 24, 22, 8.5, 0, 0.6, 0], [19.4, 40, 26, 7.5, 0, 0.4, 0], [23.9, 56, 24, 8.0, 0, 0.5, 0],
    [28.4, 30, 14, 14, 0, -0.6, 0], [32.9, 20, 12, 16, 0, -0.2, 0],
    [35.2, 20, 12, 17, 0, 0.0, 0], [38.2, 26, 14, 17, 0, 0.0, 0], [39.6, 30, 16, 19, 0, -2.4, 0], [46.3, 50, 20, 19, 0, -2.4, 0],
  ],
  floorY: -4.4,
  text: {
    tr: { hook: 'Tükenmez kalem<br>nasıl kilitlenir?', hookSub: 'Tıklamalı kalemin sırrı', labels: ['Basma düğmesi', 'Dönen halka', 'Gövde kanalları', 'Yay', 'Mürekkep tüpü', 'Yazı ucu'],
      c1: 'Düğme, dönen halka<br>ve kanallar', c2: 'Her tıkta halka<br><b>45°</b> döner',
      s1: pill('#2f7fe0', '1 · Düğmeye bas') + '<br>Halka kanallardan aşağı çıkar', s2: pill('#e8a33a', '2 · Testere dişler çevirir') + '<br>Eğimli yüzeyler halkayı döndürür',
      s3: pill('#3fbf80', '3 · Kısa yuva: uç dışarıda') + '<br>Halka kısa yuvaya oturur', s4: pill('#7b5fd6', '4 · Tekrar bas: uç içeri') + '<br>Bu kez uzun kanala kayar',
      fbig: '45°', fsub: 'Her tıkta dönen halka 45° döner:<br>bir kısa yuva, bir uzun kanal', uses: ['Tükenmez kalemler', 'Versatil kalemler', 'Basmalı şarj kablosu girişleri', 'Mobilya bas-aç kapakları'] },
    en: { hook: 'How does a click pen<br>lock?', hookSub: 'The secret of the click pen', labels: ['Push button', 'Rotator', 'Barrel channels', 'Spring', 'Ink cartridge', 'Writing tip'],
      c1: 'A button, a rotator<br>and channels', c2: 'Every click turns<br>the rotator <b>45°</b>',
      s1: pill('#2f7fe0', '1 · Press the button') + '<br>The rotator leaves the channels', s2: pill('#e8a33a', '2 · Sawteeth turn it') + '<br>Slopes rotate the ring',
      s3: pill('#3fbf80', '3 · Short notch: tip out') + '<br>The ring rests in a short notch', s4: pill('#7b5fd6', '4 · Click again: tip in') + '<br>Now it slides up a long channel',
      fbig: '45°', fsub: 'Each click turns the rotator 45°:<br>short notch, long channel, repeat', uses: ['Ballpoint pens', 'Mechanical pencils', 'Push-push card slots', 'Push-to-open cabinets'] },
  },
  kin: t => kinAt(t),
  labels: [
    { c: '#ff6b6b', mat: 'red', at: [880, 330], p: k => [0.3, k.plungerY + 2.0, 0.3] },
    { c: '#ffcf5c', mat: 'gold', at: [200, 560], p: k => [-0.4, k.y, 0.35] },
    { c: '#9cc7ff', mat: 'blue', at: [880, 620], p: [0.55, 1.4, 0.3] },
    { c: '#6fe0a4', mat: 'green', at: [200, 1000], p: k => [-0.3, (k.y - 0.3 - 2.5) / 2, 0.15] },
    { c: '#7fb0ff', mat: null, at: [880, 1050], p: k => [0.12, k.y - 2.2, 0.1] },
    { c: '#e8b23a', mat: 'bronze', at: [880, 1290], p: k => [0.05, k.tip + 0.15, 0.1] },
  ],
  counters: [
    { label: { tr: 'Kanal sayısı', en: 'Channels' }, c: '#9cc7ff', fn: (t, L) => L === 'tr' ? '4 uzun + 4 kısa' : '4 long + 4 short' },
    { label: { tr: 'Tıklama başına', en: 'Per click' }, c: '#ffcf5c', fn: () => '45°' },
  ],
  overlay(t, k, ctx) {
    const o = fade(t, 15.0, 33.0, 0.5); if (o < 0.01) return '';
    // unrolled track: angle 0..180 deg -> x, height -> y
    const X0 = 520, W = 480, Yb = 600, H = 300, ax = a => X0 + mod(a, 180) / 180 * W, hy = y => Yb - (y + 0.15) / 2.0 * H;
    let s = `<g opacity="${o}"><rect x="${X0 - 20}" y="${Yb - H - 50}" width="${W + 40}" height="${H + 80}" rx="22" fill="rgba(10,18,34,.86)" stroke="#9cc7ff" stroke-width="2"/>`;
    s += `<text x="${X0 + W / 2}" y="${Yb - H - 18}" fill="#9cc7ff" font-size="28" font-weight="800" text-anchor="middle">${ctx.L === 'tr' ? 'Açılmış kanal haritası' : 'Unrolled channel map'}</text>`;
    for (let i = 0; i < 4; i++) { const a = 22.5 + i * 45; s += `<rect x="${ax(a) - 10}" y="${hy(1.9)}" width="20" height="${hy(RIB0) - hy(1.9)}" fill="#5b8def"/><polygon points="${ax(a) - 10},${hy(RIB0)} ${ax(a) + 10},${hy(RIB0)} ${ax(a) + 10},${hy(RIB0) - 14}" fill="#5b8def"/>`; }
    for (const a of [45, 135]) s += `<rect x="${ax(a) - 32}" y="${hy(1.9)}" width="64" height="${hy(YE + LUGH) - hy(1.9)}" fill="#3a5fb0"/>`;
    s += `<line x1="${X0}" y1="${hy(RIB0)}" x2="${X0 + W}" y2="${hy(RIB0)}" stroke="#9cc7ff" stroke-dasharray="6 6" stroke-width="2"/>`;
    for (const a of [k.psi, k.psi + 90]) { const x = ax(a); s += `<rect x="${x - 18}" y="${hy(k.y + LUGH / 2)}" width="36" height="${hy(k.y - LUGH / 2) - hy(k.y + LUGH / 2)}" rx="5" fill="#ffcf5c"/>`; }
    return s + '</g>';
  },
  sfxEvents() {
    const ev = []; let prev = kinAt(0);
    for (let t = 0.02; t < DURATION; t += 1 / 120) { const k = kinAt(t); if (k.ph >= 0.3 && (prev.ph < 0.3 || prev.ph < 0)) ev.push({ t, type: 'tick', a: 0.55 }); if (prev.ph >= 0 && prev.ph < 0.98 && (k.ph >= 0.98 || k.ph < 0)) ev.push({ t, type: 'clunk', a: 0.3 }); prev = k; }
    return ev;
  },
  build(ctx) {
    const { scene, mats } = ctx, M = (g, mt) => { const x = new THREE.Mesh(g, mt); x.castShadow = true; x.receiveShadow = true; return x; };
    const glassM = new THREE.MeshStandardMaterial({ color: 0xbfe0ff, transparent: true, opacity: 0.16, depthWrite: false, roughness: 0.05, side: THREE.DoubleSide });
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, TOP + 2.8, 48, 1, true), glassM); barrel.position.y = (TOP - 2.8) / 2; scene.add(barrel);
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.2, 0.75, 48, 1, true), glassM); cone.position.y = -2.8 - 0.375; scene.add(cone);
    const lip = M(new THREE.TorusGeometry(0.75, 0.04, 8, 48).rotateX(Math.PI / 2), mats.steel); lip.position.y = TOP; scene.add(lip);
    const clip = M(new THREE.BoxGeometry(0.14, 2.2, 0.06), mats.steel); clip.position.set(0, TOP - 1.0, 0.8); scene.add(clip);
    const shoulder = M(new THREE.TorusGeometry(0.4, 0.07, 8, 32).rotateX(Math.PI / 2), mats.steel); shoulder.position.y = -2.55; scene.add(shoulder);
    // ribs + stops (barrel inside)
    for (let i = 0; i < 8; i++) { const a = (22.5 + i * 45) * D2R, r = M(new THREE.BoxGeometry(0.13, 1.7, 0.12), mats.blue); r.position.set(0.64 * Math.sin(a), RIB0 + 0.85, 0.64 * Math.cos(a)); r.rotation.y = a; scene.add(r); }
    for (let i = 0; i < 4; i++) { const a = (45 + i * 90) * D2R, h = 1.9 - (YE + LUGH / 2); const st = M(new THREE.BoxGeometry(0.36, h, 0.12), new THREE.MeshStandardMaterial({ color: 0x3a5fb0, metalness: 0.3, roughness: 0.4 })); st.position.set(0.64 * Math.sin(a), 1.9 - h / 2, 0.64 * Math.cos(a)); st.rotation.y = a; scene.add(st); }
    // rotator with 4 lugs
    S.rot = new THREE.Group(); scene.add(S.rot);
    S.rot.add(M(cylY(0.42, 0.5, 32), mats.gold));
    for (let i = 0; i < 4; i++) { const a = i * 90 * D2R, l = M(new THREE.BoxGeometry(0.22, LUGH, 0.2), mats.gold); l.position.set(0.55 * Math.sin(a), 0, 0.55 * Math.cos(a)); l.rotation.y = a; S.rot.add(l); }
    for (let i = 0; i < 8; i++) { const a = (i * 45 + 22.5) * D2R, w = M(new THREE.ConeGeometry(0.1, 0.18, 4), mats.gold); w.position.set(0.3 * Math.sin(a), 0.31, 0.3 * Math.cos(a)); S.rot.add(w); }
    // plunger with sawtooth crown + button
    S.pl = new THREE.Group(); scene.add(S.pl);
    S.plM = new THREE.MeshStandardMaterial({ color: 0xe5604f, metalness: 0.35, roughness: 0.38, transparent: true }); const shaft = M(cylY(0.3, 2.6, 32), S.plM); shaft.position.y = 1.55; S.pl.add(shaft);
    for (let i = 0; i < 8; i++) { const a = i * 45 * D2R, w = M(new THREE.ConeGeometry(0.1, 0.2, 4), mats.red); w.rotation.x = Math.PI; w.position.set(0.3 * Math.sin(a), 0.16, 0.3 * Math.cos(a)); S.pl.add(w); }
    const btn = M(new THREE.SphereGeometry(0.3, 24, 12, 0, TAU, 0, Math.PI / 2), S.plM); btn.position.y = 2.85; S.pl.add(btn);
    // cartridge + tip + spring
    S.cart = new THREE.Group(); scene.add(S.cart);
    const tube = M(cylY(0.13, CART - 0.6, 20), new THREE.MeshStandardMaterial({ color: 0xdfe8f2, transparent: true, opacity: 0.6 })); tube.position.y = -0.3 - (CART - 0.6) / 2; S.cart.add(tube);
    const ink = new THREE.Mesh(cylY(0.09, 1.9, 16), new THREE.MeshStandardMaterial({ color: 0x2a5bd8, roughness: 0.3 })); ink.position.y = -0.3 - 0.95; S.cart.add(ink);
    const tipC = M(new THREE.CylinderGeometry(0.13, 0.04, 0.45, 20), mats.bronze); tipC.position.y = -CART + 0.32; S.cart.add(tipC);
    const ball = M(new THREE.SphereGeometry(0.045, 12, 8), mats.steel); ball.position.y = -CART + 0.08; S.cart.add(ball);
    S.spring = M(helixGeo(0.3, 9, 0.028, 1), mats.green); scene.add(S.spring);
    // paper
  },
  update(k, t) {
    S.plM.opacity = 1 - 0.6 * fade(t, 14.8, 33.0, 0.6); S.plM.depthWrite = S.plM.opacity > 0.95;
    S.rot.position.y = k.y; S.rot.rotation.y = k.psi * D2R;
    S.pl.position.y = k.plungerY - 0.0; S.pl.rotation.y = 0;
    S.cart.position.y = k.y;
    const sb = -2.5, st = k.y - 0.3; S.spring.position.y = (sb + st) / 2; S.spring.scale.y = st - sb;
  },
};
