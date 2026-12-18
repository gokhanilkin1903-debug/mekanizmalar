// External gear pump: two meshing gears carry oil around the outside of the housing, from inlet (bottom) to outlet (top)
import { THREE, TAU, ss, clamp, fade, mod, extrude, gearGeo, cylY, cylZ } from '../engine.js';

const DURATION = 46;
const N = 12, MOD = 0.3, R = N * MOD / 2, C = R, RT = R + MOD, RR = R - 1.25 * MOD, RB = RT + 0.06, TH = 1.0, PORT = 0.8, HY = 3.4;
const P = TAU / N;
const W = t => 5.5 + (0.7 - 5.5) * ss((t - 11.0) / 3.6) + (5.5 - 0.7) * ss((t - 33.0) / 2.0);
const DT = 1 / 600, NT = Math.ceil((DURATION + 1) / DT), TH_ = [0];
for (let i = 1; i <= NT; i++) TH_.push(TH_[i - 1] + W((i - 0.5) * DT) * DT);
const theta = t => { t = Math.max(0, t); const i = Math.min(NT - 1, Math.floor(t / DT)); return TH_[i] + (TH_[i + 1] - TH_[i]) * (t / DT - i); };
// left gear turns clockwise (angle -th), right gear counter-clockwise, offset half a pitch so teeth interleave
const angL = th => -th, angR = th => th + P / 2;
const HERO_T = 19.4;
const HERO = (() => { const a = angL(theta(HERO_T)); let best = 0, bd = 9; for (let i = 0; i < N; i++) { const d = Math.abs(mod(a + (i + 0.5) * P - 1.5 * Math.PI + Math.PI, TAU) - Math.PI); if (d < bd) { bd = d; best = i; } } return best; })();
const kin = t => ({ t, th: theta(t), w: W(t) });
const rnd = (() => { let s = 35; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
const POCK = [...Array(6)].map((_, j) => ({ r: RR + 0.14 + (RT - RR - 0.28) * (j % 2), f: [-0.2, 0, 0.2][j >> 1] }));
const STREAM = [...Array(60)].map(() => ({ u: rnd(), x: (rnd() - 0.5) * 2 * (PORT - 0.15), z: (rnd() - 0.5) * 0.7 }));
let S = {};
const pill = (c, s) => `<span style="display:inline-block;padding:4px 26px;margin-bottom:10px;border-radius:40px;background:${c};color:#fff;text-shadow:none">${s}</span>`;

function wallShape(sg) {   // one C-shaped half of the housing wall (sg = -1 left, +1 right)
  const s = new THREE.Shape(), a = Math.acos((C - PORT) / RB), yb = RB * Math.sin(a);
  if (sg < 0) {
    s.moveTo(-PORT, HY); s.lineTo(-4.3, HY); s.lineTo(-4.3, -HY); s.lineTo(-PORT, -HY); s.lineTo(-PORT, -yb);
    s.absarc(-C, 0, RB, TAU - a, a, true); s.lineTo(-PORT, HY);
  } else {
    s.moveTo(PORT, -HY); s.lineTo(4.3, -HY); s.lineTo(4.3, HY); s.lineTo(PORT, HY); s.lineTo(PORT, yb);
    s.absarc(C, 0, RB, Math.PI - a, Math.PI + a, true); s.lineTo(PORT, -HY);
  }
  return s;
}

export default {
  id: '35',
  dur: DURATION,
  tl: { hook: [0.2, 4.3], lab: 4.7, labEnd: 10.9, arr: [11.1, 14.9], slow: [-1, -1], fact: [33.3, 38.2], cnt0: 33.3, uses: [38.4, 46.3], cta: [42.6, 46.3] },
  caps: [{ k: 'c1', t: [4.6, 10.9] }, { k: 'c2', t: [11.1, 14.9] }, { k: 's1', t: [15.05, 19.45] }, { k: 's2', t: [19.55, 23.95] }, { k: 's3', t: [24.05, 28.45] }, { k: 's4', t: [28.55, 33.0] }],
  view: { az: 0, el: 10, dist: 24, target: [0, 0, 0] },
  cam: [
    [0, 34, 24, 39.9, 0, 0.3, 0], [4.3, 16, 14, 39.9, 0, 0.3, 0], [10.9, 8, 10, 38.0, 0, 0.3, 0],
    [14.6, 4, 6, 24.7, 0, -2.2, 0], [19.4, 6, 8, 24.7, -1.4, -0.6, 0], [23.9, 4, 10, 24.7, -0.4, 2.0, 0],
    [28.4, 10, 12, 19.0, 0, 0.2, 0], [32.9, 18, 14, 30.4, 0, 0.3, 0],
    [35.2, 20, 14, 41.8, 0, 0.6, 0], [38.2, 26, 16, 41.8, 0, 0.6, 0], [39.6, 30, 18, 45.6, 0, -2.6, 0], [46.3, 50, 22, 45.6, 0, -2.6, 0],
  ],
  floorY: -6.4,
  text: {
    tr: { hook: 'Yağ nasıl<br>pompalanır?', hookSub: 'Dış dişli pompa', labels: ['Tahrik dişlisi', 'Tahrikli dişli', 'Pompa gövdesi', 'Emme ağzı', 'Basma ağzı', 'Diş boşluğu'],
      c1: 'İki dişli, bir gövde,<br>giriş ve çıkış', c2: 'Yağ dişlerin<br><b>etrafından</b> taşınır',
      s1: pill('#2f7fe0', '1 · Emme') + '<br>Dişler ayrılır, boşluk yağı emer', s2: pill('#e8a33a', '2 · Taşıma') + '<br>Yağ, diş boşluklarında taşınır',
      s3: pill('#e8661f', '3 · Basma') + '<br>Dişler kavraşır, yağı dışarı iter', s4: pill('#d6453d', '4 · Geri dönüş yok') + '<br>Ortada dişler sıkı kavraşır',
      fbig: '20 mL', fsub: 'Her turda aynı hacim:<br>devir artarsa debi de artar', uses: ['Motor yağ pompaları', 'İş makinesi hidroliği', 'Yakıt transferi', 'Bal ve çikolata pompaları'] },
    en: { hook: 'How is oil<br>pumped?', hookSub: 'The external gear pump', labels: ['Drive gear', 'Driven gear', 'Pump housing', 'Inlet', 'Outlet', 'Tooth gap'],
      c1: 'Two gears, a housing,<br>an inlet and an outlet', c2: 'Oil travels<br><b>around</b> the gears',
      s1: pill('#2f7fe0', '1 · Suction') + '<br>Teeth separate and draw oil in', s2: pill('#e8a33a', '2 · Carry') + '<br>Oil rides in the tooth gaps',
      s3: pill('#e8661f', '3 · Discharge') + '<br>Teeth mesh and push oil out', s4: pill('#d6453d', '4 · No way back') + '<br>The teeth seal the middle',
      fbig: '20 mL', fsub: 'The same volume every turn:<br>more speed means more flow', uses: ['Engine oil pumps', 'Construction hydraulics', 'Fuel transfer', 'Honey and chocolate pumps'] },
  },
  kin,
  labels: [
    { c: '#ffcf5c', mat: 'gold', at: [200, 330], p: [-C - 0.6, 0.9, TH / 2] },
    { c: '#7fb0ff', mat: 'blue', at: [880, 330], p: [C + 0.6, 0.9, TH / 2] },
    { c: '#c9d1dc', mat: null, at: [880, 1290], p: [3.8, -2.6, TH / 2] },
    { c: '#6fd0ff', mat: null, at: [200, 1290], p: [0, -HY - 0.6, 0.5] },
    { c: '#ff9d5a', mat: null, at: [540, 230], p: [0, HY + 0.6, 0.5] },
    { c: '#ffe08a', mat: null, at: [200, 1110], p: k => { const a = angL(k.th) + (HERO + 0.5) * P; return [-C + (RR + 0.3) * Math.cos(a), (RR + 0.3) * Math.sin(a), TH / 2]; } },
  ],
  counters: [
    { label: { tr: 'Devir', en: 'Speed' }, c: '#ffcf5c', fn: (t, L) => (L === 'tr' ? '1.500' : '1,500') + ' rpm' },
    { label: { tr: 'Debi', en: 'Flow' }, c: '#6fd0ff', fn: (t, L) => (L === 'tr' ? '30 L/dk' : '30 L/min') },
  ],
  overlay(t, k, ctx) {
    let s = '';
    const o = fade(t, 28.6, 33.0, 0.5);
    if (o > 0.01) {
      const [x0, y0] = ctx.project([0, 1.6, TH / 2]), [x1, y1] = ctx.project([0, -1.6, TH / 2]), [xm, ym] = ctx.project([0, 0, TH / 2]);
      s += `<g opacity="${o}"><line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" stroke="#ff4d5e" stroke-width="10" stroke-dasharray="22 14"/>`
        + `<polygon points="${x1 - 26},${y1 - 30} ${x1 + 26},${y1 - 30} ${x1},${y1 + 10}" fill="#ff4d5e"/>`
        + `<circle cx="${xm}" cy="${ym}" r="46" fill="#ff4d5e"/><text x="${xm}" y="${ym + 20}" font-size="60" font-weight="900" fill="#fff" text-anchor="middle">✕</text></g>`;
    }
    const oa = fade(t, 15.0, 28.5, 0.5);
    if (oa > 0.01) {
      const [xi, yi] = ctx.project([0, -HY - 1.2, 0.6]), [xo, yo] = ctx.project([0, HY + 1.2, 0.6]);
      const tag = (x, y, c, txt) => `<rect x="${x - 120}" y="${y - 36}" width="240" height="64" rx="32" fill="rgba(10,18,34,.85)" stroke="${c}" stroke-width="3"/><text x="${x}" y="${y + 8}" fill="#fff" font-size="30" font-weight="800" text-anchor="middle">${txt}</text>`;
      const o1 = fade(t, 15.0, 19.5, 0.4), o3 = fade(t, 24.0, 28.5, 0.4);
      s += `<g opacity="${o1}">${tag(xi + 190, yi, '#2f7fe0', ctx.L === 'tr' ? '↑ yağ girer' : '↑ oil in')}</g><g opacity="${o3}">${tag(xo + 190, yo, '#e8661f', ctx.L === 'tr' ? '↑ yağ çıkar' : '↑ oil out')}</g>`;
    }
    return s;
  },
  sfxEvents() {
    const ev = [{ t: 0.3, type: 'hum', a: 0.25, len: 10.6, f: 60 }, { t: 33.4, type: 'hum', a: 0.25, len: 12.4, f: 60 }];
    let prev = Math.floor(theta(11) / P);
    for (let t = 11; t < 33; t += 1 / 60) { const n = Math.floor(theta(t) / P); if (n !== prev) ev.push({ t, type: 'tick', a: 0.35 }); prev = n; }
    ev.push({ t: 33.1, type: 'whoosh', a: 0.4, len: 2.0 });
    return ev;
  },
  build(ctx) {
    const { scene, mats } = ctx, M = (g, mt) => { const x = new THREE.Mesh(g, mt); x.castShadow = true; x.receiveShadow = true; return x; };
    const gg = gearGeo(N, MOD, TH, 0.32);
    S.gL = M(gg, mats.gold); S.gL.position.x = -C; scene.add(S.gL);
    S.gR = M(gg, mats.blue); S.gR.position.x = C; scene.add(S.gR);
    const shaft = M(cylZ(0.3, 3.4), mats.steel); shaft.position.set(-C, 0, 0.6); scene.add(shaft);
    const key = M(new THREE.BoxGeometry(0.14, 0.14, 1.4), mats.steel); key.position.set(0, 0.3, 0.9); S.key = new THREE.Group(); S.key.position.set(-C, 0, 0); S.key.add(key); scene.add(S.key);
    const shaftR = M(cylZ(0.3, 1.8), mats.steel); shaftR.position.set(C, 0, -0.2); scene.add(shaftR);
    const houseM = new THREE.MeshStandardMaterial({ color: 0x55606f, metalness: 0.75, roughness: 0.35 });
    for (const sg of [-1, 1]) scene.add(M(extrude(wallShape(sg), TH, 0.02, 64), houseM));
    const back = M(new THREE.BoxGeometry(8.6, 2 * HY, 0.3), houseM); back.position.z = -TH / 2 - 0.15; scene.add(back);
        for (const [x, y] of [[-3.8, -2.9], [-3.8, 2.9], [3.8, -2.9], [3.8, 2.9], [0, -2.9 + 0], [0, 2.9]]) { if (x === 0) continue; const b = M(cylZ(0.18, 0.2, 16), mats.steel); b.position.set(x, y, TH / 2 + 0.2); scene.add(b); }
    const pipeM = new THREE.MeshStandardMaterial({ color: 0x9cc7ff, transparent: true, opacity: 0.22, depthWrite: false, roughness: 0.1, side: THREE.DoubleSide });
    for (const sg of [-1, 1]) {
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(PORT, PORT, 2.4, 32, 1, true), pipeM); pipe.position.y = sg * (HY + 1.2); scene.add(pipe);
      const fl = M(new THREE.TorusGeometry(PORT + 0.05, 0.12, 10, 40).rotateX(Math.PI / 2), mats.steel); fl.position.y = sg * (HY + 0.05); scene.add(fl);
    }
    const oilC = 0xf2b632;
    S.pk = new THREE.InstancedMesh(new THREE.SphereGeometry(0.15, 8, 6), new THREE.MeshStandardMaterial({ color: oilC, emissive: 0x6a4000, emissiveIntensity: 0.5, roughness: 0.3 }), 2 * N * POCK.length); scene.add(S.pk);
    S.hero = new THREE.InstancedMesh(new THREE.SphereGeometry(0.2, 10, 8), new THREE.MeshBasicMaterial({ color: 0xff4a1a }), POCK.length); scene.add(S.hero);
    S.st = new THREE.InstancedMesh(new THREE.SphereGeometry(0.1, 8, 6), new THREE.MeshStandardMaterial({ color: oilC, emissive: 0x6a4000, emissiveIntensity: 0.5 }), 2 * STREAM.length); scene.add(S.st);
    S.m4 = new THREE.Matrix4(); S.zero = new THREE.Matrix4().makeScale(0, 0, 0);
    ctx.arrow(0xffcf5c, 0.75, [-C, 0, 2.35], [0, 0, 1], -1, scene, 1);
  },
  update(k, t) {
    const aL = angL(k.th), aR = angR(k.th);
    S.gL.rotation.z = aL; S.gR.rotation.z = aR; S.key.rotation.z = aL;
    let n = 0;
    for (const [cx, a0, sg] of [[-C, aL, -1], [C, aR, 1]]) for (let i = 0; i < N; i++) {
      const a = a0 + (i + 0.5) * P, outward = sg * Math.cos(a);           // > 0 when the gap faces the housing wall
      const vis = clamp((outward + 0.15) / 0.35);
      for (const q of POCK) {
        if (vis < 0.05) { S.pk.setMatrixAt(n++, S.zero); continue; }
        const b = a + q.f * P; S.m4.makeScale(vis, vis, vis).setPosition(cx + q.r * Math.cos(b), q.r * Math.sin(b), (q.f > 0 ? 0.2 : q.f < 0 ? -0.2 : 0));
        S.pk.setMatrixAt(n++, S.m4);
      }
    }
    S.pk.instanceMatrix.needsUpdate = true;
    const ho = fade(t, HERO_T, 24.6, 0.4);
    POCK.forEach((q, j) => { if (ho < 0.02) { S.hero.setMatrixAt(j, S.zero); return; } const b = aL + (HERO + 0.5 + q.f) * P; S.m4.makeScale(ho, ho, ho).setPosition(-C + q.r * Math.cos(b), q.r * Math.sin(b), 0.42); S.hero.setMatrixAt(j, S.m4); });
    S.hero.instanceMatrix.needsUpdate = true;
    let m = 0; const flow = k.th * 0.18;
    for (const sg of [-1, 1]) STREAM.forEach(q => {
      const u = mod(q.u + flow, 1), y = sg < 0 ? -HY - 2.4 + u * 2.6 : HY - 0.4 + u * 2.6;
      const sc = sg < 0 ? clamp((1 - u) / 0.15) : clamp(u / 0.15) * clamp((1 - u) / 0.1);
      S.m4.makeScale(sc, sc, sc).setPosition(q.x, y, q.z); S.st.setMatrixAt(m++, S.m4);
    });
    S.st.instanceMatrix.needsUpdate = true;
  },
};
