// Can opener: squeezing the handles pushes a cutting disc through the lid; turning the key spins a toothed wheel that grips the rim and walks the can around
import { THREE, TAU, ss, clamp, fade, cylX, cylY, gearGeo } from '../engine.js';

const DURATION = 46, RC = 0.95, YT = 0.75, RW = 0.24, XC = 0.88, RK = 0.28;
const kf = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const [a, va] = K[i - 1], [b, vb] = K[i]; return va + (vb - va) * ss((t - a) / (b - a)); } return K[K.length - 1][1]; };
const lin = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const [a, va] = K[i - 1], [b, vb] = K[i]; return va + (vb - va) * (t - a) / (b - a); } return K[K.length - 1][1]; };
const PH = [[0, 0], [19.6, 0], [30.2, TAU + 0.2], [46, TAU + 0.2]];
const PR = [[0, 0], [15.3, 0], [16.8, 1], [30.4, 1], [31.2, 0], [46, 0]];          // handles squeezed / disc pressed in
const LID = [[0, 0], [30.6, 0], [32.6, 1], [46, 1]];                                   // lid lifts out
function kinAt(t) {
  const phi = lin(t, PH), press = kf(t, PR), lid = kf(t, LID);
  return { t, phi, press, lid, wheel: phi * (RC + 0.05) / RW, disc: phi * XC / RK, pct: Math.round(clamp(phi / TAU, 0, 1) * 100) };
}
let S = {};
const pill = (c, s) => `<span style="display:inline-block;padding:4px 26px;margin-bottom:10px;border-radius:40px;background:${c};color:#fff;text-shadow:none">${s}</span>`;
const tag = (x, y, c, s, w = 260) => `<rect x="${x - w / 2}" y="${y - 32}" width="${w}" height="62" rx="31" fill="rgba(14,20,34,.88)" stroke="${c}" stroke-width="3"/><text x="${x}" y="${y + 11}" font-size="32" font-weight="800" fill="#fff" text-anchor="middle">${s}</text>`;

export default {
  id: '51',
  dur: DURATION,
  tl: { hook: [0.2, 4.3], lab: 4.7, labEnd: 10.9, arr: [11.1, 14.9], slow: [-1, -1], fact: [33.3, 38.2], cnt0: 33.3, uses: [38.4, 46.3], cta: [42.6, 46.3] },
  caps: [{ k: 'c1', t: [4.6, 10.9] }, { k: 'c2', t: [11.1, 14.9] }, { k: 's1', t: [15.05, 19.45] }, { k: 's2', t: [19.55, 23.95] }, { k: 's3', t: [24.05, 28.45] }, { k: 's4', t: [28.55, 33.0] }],
  view: { az: 20, el: 25, dist: 11, target: [0.9, 0, 0] },
  cam: [
    [0, -10, 28, 11, 0.7, 0.6, 0], [4.3, 15, 28, 11.5, 0.7, 0.2, 0], [10.9, 25, 30, 11.5, 0.7, 0.2, 0],
    [14.6, 5, 12, 5.5, 1.3, 0.7, 0], [19.4, 55, 18, 5, 1.2, 0.6, 0], [23.9, 70, 22, 5, 1.2, 0.6, 0],
    [24.3, 10, 40, 3.6, 0.85, 0.75, 0], [28.4, -15, 45, 3.6, 0.85, 0.75, 0], [32.9, -10, 35, 8, 0.5, 0.7, 0],
    [35.2, 15, 28, 11.5, 0.7, 0.6, 0], [38.2, 20, 30, 11.5, 0.7, 0.6, 0], [39.6, 25, 32, 12, 0.7, -0.6, 0], [46.3, 55, 36, 12, 0.7, -0.6, 0],
  ],
  floorY: -0.82,
  text: {
    tr: { hook: 'Konserve açacağı<br>nasıl çalışır?', hookSub: 'Kelebekli açacak', labels: ['Kelebek anahtar', 'Tırtıllı tekerlek', 'Kesici disk', 'Kollar', 'Kutu kenarı', 'Kapak'],
      c1: 'İki tekerlek, bir anahtar<br>ve iki kol', c2: 'Biri <b>çeker</b>,<br>diğeri <b>keser</b>',
      s1: pill('#2f7fe0', '1 · Kolları sık') + '<br>Kesici disk kapağı deler', s2: pill('#e8a33a', '2 · Anahtarı çevir') + '<br>Tırtıllı tekerlek kenarı kavrar',
      s3: pill('#3fbf80', '3 · Kutu döner') + '<br>Disk yuvarlanarak keser', s4: pill('#7b5fd6', '4 · Tam tur') + '<br>Kapak serbest kalır',
      fbig: '48 yıl', fsub: 'Konserve kutusu 1810’da,<br>açacağı ise 1858’de icat edildi', uses: ['Mutfak açacakları', 'Elektrikli açacaklar', 'Yandan kesen açacaklar', 'Endüstriyel kutu açıcılar'] },
    en: { hook: 'How does a can<br>opener work?', hookSub: 'The butterfly opener', labels: ['Butterfly key', 'Toothed wheel', 'Cutting disc', 'Handles', 'Can rim', 'Lid'],
      c1: 'Two wheels, a key<br>and two handles', c2: 'One <b>pulls</b>,<br>the other <b>cuts</b>',
      s1: pill('#2f7fe0', '1 · Squeeze the handles') + '<br>The disc pierces the lid', s2: pill('#e8a33a', '2 · Turn the key') + '<br>The toothed wheel grips the rim',
      s3: pill('#3fbf80', '3 · The can turns') + '<br>The disc rolls and cuts', s4: pill('#7b5fd6', '4 · One full turn') + '<br>The lid comes free',
      fbig: '48 years', fsub: 'The tin can came in 1810,<br>the can opener only in 1858', uses: ['Kitchen openers', 'Electric openers', 'Side-cut safety openers', 'Industrial can openers'] },
  },
  kin: t => kinAt(t),
  labels: [
    { c: '#ff6b6b', mat: 'red', at: [880, 330], p: [1.85, 0.9, 0.2] },
    { c: '#7fb0ff', mat: 'blue', at: [880, 1150], p: [1.03, YT - 0.3, 0.1] },
    { c: '#ffcf5c', mat: 'gold', at: [200, 330], p: k => [XC, YT + 0.4 - 0.12 * k.press, 0.05] },
    { c: '#b79cff', mat: 'purple', at: [880, 760], p: [2.3, 0.35, 0] },
    { c: '#6fe0a4', mat: 'green', at: [200, 760], p: [-RC, YT, 0.2] },
    { c: '#e8a35a', mat: 'bronze', at: [200, 1150], p: k => [-0.3, YT - 0.04 + 0.9 * k.lid, 0.2] },
  ],
  counters: [
    { label: { tr: 'Konserve kutusu', en: 'Tin can' }, c: '#7fb0ff', fn: () => '1810' },
    { label: { tr: 'Açacak', en: 'Can opener' }, c: '#ffcf5c', fn: () => '1858' },
  ],
  overlay(t, k, ctx) {
    const o = fade(t, 19.6, 33.0, 0.4);
    return o > 0.01 ? `<g opacity="${o}">${tag(540, 330, '#3fbf80', (ctx.L === 'en' ? 'Cut ' : 'Kesim %') + k.pct + (ctx.L === 'en' ? '%' : ''))}</g>` : '';
  },
  sfxEvents() {
    const ev = [{ t: 16.6, type: 'clunk', a: 0.6 }, { t: 31.4, type: 'clunk', a: 0.4 }, { t: 31.0, type: 'whoosh', a: 0.35, len: 1.2 }];
    let prev = 0; for (let t = 19.6; t < 30.3; t += 1 / 120) { const n = Math.floor(kinAt(t).wheel / (TAU / 8)); if (n !== prev) ev.push({ t, type: 'tick', a: 0.14 }); prev = n; }
    return ev;
  },
  build(ctx) {
    const { scene, mats } = ctx, M = (g, mt) => { const x = new THREE.Mesh(g, mt); x.castShadow = true; x.receiveShadow = true; return x; };
    // can (rotating group)
    S.can = new THREE.Group(); scene.add(S.can);
    const wall = M(new THREE.CylinderGeometry(RC, RC, 1.5, 64, 1, true), mats.steel); S.can.add(wall);
    const bot = M(cylY(RC, 0.04, 64), mats.steel); bot.position.y = -0.75; S.can.add(bot);
    const lab = M(new THREE.CylinderGeometry(RC + 0.01, RC + 0.01, 0.9, 64, 1, true), new THREE.MeshStandardMaterial({ color: 0xd8573c, roughness: 0.5 })); lab.position.y = -0.08; S.can.add(lab);
    const stripe = M(new THREE.CylinderGeometry(RC + 0.015, RC + 0.015, 0.12, 64, 1, true), new THREE.MeshStandardMaterial({ color: 0xf3e3b5, roughness: 0.5 })); stripe.position.y = -0.08; S.can.add(stripe);
    for (const y of [-0.62, 0.55]) { const r = M(new THREE.TorusGeometry(RC, 0.02, 8, 64).rotateX(Math.PI / 2), mats.steel); r.position.y = y; S.can.add(r); }
    const rim = M(new THREE.TorusGeometry(RC + 0.04, 0.055, 12, 96).rotateX(Math.PI / 2), mats.green); rim.position.y = YT; S.can.add(rim);
    const brim = M(new THREE.TorusGeometry(RC, 0.05, 10, 64).rotateX(Math.PI / 2), mats.steel); brim.position.y = -0.74; S.can.add(brim);
    S.lid = new THREE.Group(); S.can.add(S.lid);
    const lidm = M(cylY(RC - 0.02, 0.03, 64), mats.bronze); S.lid.add(lidm);
    for (const r of [0.35, 0.6]) { const g = M(new THREE.TorusGeometry(r, 0.015, 6, 48).rotateX(Math.PI / 2), mats.bronze); g.position.y = 0.015; S.lid.add(g); }
    S.lid.position.y = YT - 0.05;
    S.cutMat = new THREE.MeshStandardMaterial({ color: 0x111622, roughness: 0.8, side: THREE.DoubleSide });
    S.cut = new THREE.Mesh(new THREE.BufferGeometry(), S.cutMat); S.cut.position.y = YT - 0.03; S.can.add(S.cut); S.lastPhi = -1;
    const food = M(cylY(RC - 0.03, 0.02, 48), new THREE.MeshStandardMaterial({ color: 0xc94a2f, roughness: 0.9 })); food.position.y = YT - 0.25; S.can.add(food);
    // opener (fixed)
    const head = M(new THREE.BoxGeometry(0.34, 0.62, 0.46), mats.dark); head.position.set(1.3, YT + 0.02, 0); scene.add(head);
    S.wheel = M(gearGeo(16, 0.03, 0.08, 0.03).rotateY(Math.PI / 2), mats.blue); S.wheel.geometry.center(); S.wheel.position.set(RC + 0.08, YT - 0.06 - RW - 0.03, 0); scene.add(S.wheel);
    const ws = M(cylX(0.035, 0.85, 12), mats.steel); ws.position.set(1.45, S.wheel.position.y, 0); scene.add(ws); S.ws = ws;
    S.disc = new THREE.Group(); scene.add(S.disc);
    const dm = M(cylX(RK, 0.035, 48), mats.gold); S.disc.add(dm);
    const de = M(new THREE.TorusGeometry(RK, 0.012, 6, 48).rotateY(Math.PI / 2), mats.steel); S.disc.add(de);
    const ds = M(cylX(0.03, 0.45, 10), mats.steel); ds.position.x = 0.22; S.disc.add(ds);
    S.key = new THREE.Group(); S.key.position.set(1.85, S.wheel.position.y, 0); scene.add(S.key);
    const hubk = M(cylX(0.07, 0.12, 16), mats.red); S.key.add(hubk);
    for (const s of [-1, 1]) { const w = M(new THREE.BoxGeometry(0.06, 0.22, 0.32), mats.red); w.position.set(0.02, 0, s * 0.2); w.scale.y = 1; S.key.add(w); }
    // handles pivot near the head
    S.hU = new THREE.Group(); S.hU.position.set(1.42, YT + 0.25, 0); scene.add(S.hU);
    const hu = M(new THREE.BoxGeometry(1.1, 0.1, 0.16), mats.purple); hu.position.x = 0.55; S.hU.add(hu);
    S.hL = new THREE.Group(); S.hL.position.set(1.42, YT - 0.3, 0); scene.add(S.hL);
    const hl = M(new THREE.BoxGeometry(1.1, 0.1, 0.16), mats.purple); hl.position.x = 0.55; S.hL.add(hl);
    const tbl = M(new THREE.BoxGeometry(5, 0.06, 3), mats.dark); tbl.position.set(0.6, -0.8, 0); scene.add(tbl);
  },
  update(k) {
    S.can.rotation.y = k.phi;
    if (Math.abs(k.phi - S.lastPhi) > 1e-4) {
      S.cut.geometry.dispose();
      S.cut.geometry = k.phi > 0.002 ? new THREE.RingGeometry(XC - 0.025, XC + 0.025, 96, 1, -Math.min(k.phi, TAU), Math.min(k.phi, TAU)).rotateX(-Math.PI / 2) : new THREE.BufferGeometry();
      S.lastPhi = k.phi;
    }
    S.lid.position.y = YT - 0.05 + 0.9 * k.lid; S.lid.rotation.z = 0.35 * k.lid; S.lid.position.x = -0.5 * k.lid;
    S.disc.position.set(XC, YT - 0.06 + RK + 0.14 * (1 - k.press), 0); S.disc.rotation.x = -k.disc;
    S.wheel.rotation.x = k.wheel; S.key.rotation.x = k.wheel;
    S.hU.rotation.z = 0.28 * (1 - k.press) - 0.12; S.hL.rotation.z = -0.28 * (1 - k.press) + 0.12;
  },
};
