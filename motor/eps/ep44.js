// Toilet cistern: lever lifts the flapper, water drains, the float drops and opens the fill valve, rising water closes it
import { THREE, TAU, ss, clamp, fade, mod, cylY, cylZ, setRod } from '../engine.js';

const DURATION = 46, D2R = Math.PI / 180;
const XL = -2.5, XR = 2.5, YB = -2.0, YT = 2.5, ZD = 1.0, LFULL = 1.4, LMIN = -1.75;
const OX = 0.8, HX = 0.35, HY = -1.85, FR = 0.42, PV = [-1.6, 1.6], FA = 1.6, BR = 0.36, LP = [-2.3, 2.15], LA = 3.3;
const kf = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const [a, va] = K[i - 1], [b, vb] = K[i]; return va + (vb - va) * ss((t - a) / (b - a)); } return K[K.length - 1][1]; };
const LK = [[0, LFULL], [0.6, LFULL], [3.6, LMIN], [4.3, LMIN], [10.6, LFULL], [15.6, LFULL], [19.4, -0.5], [22.0, LMIN], [24.4, LMIN], [28.4, 0.1], [32.6, LFULL], [33.4, LFULL], [36.0, LMIN], [36.6, LMIN], [43.5, LFULL], [46, LFULL]];
const PRESS = [[0, 0], [0.3, 0], [0.6, 1], [1.4, 1], [1.8, 0], [15.2, 0], [15.6, 1], [16.6, 1], [17.0, 0], [33.0, 0], [33.4, 1], [34.0, 1], [34.4, 0], [46, 0]];
const FLAP = [[0, 0], [0.4, 0], [0.7, 1], [3.3, 1], [3.7, 0], [15.3, 0], [15.7, 1], [21.6, 1], [22.1, 0], [33.1, 0], [33.5, 1], [35.6, 1], [36.0, 0], [46, 0]];
function kinAt(t) {
  const L = kf(t, LK), press = kf(t, PRESS), flap = kf(t, FLAP);
  const sinTh = clamp((PV[1] - L) / FA, Math.sin(4 * D2R), Math.sin(62 * D2R)), th = Math.asin(sinTh);
  const open = clamp((th - 7.5 * D2R) / (9 * D2R));
  const ball = [PV[0] + FA * Math.cos(th), PV[1] - FA * sinTh];
  const lam = 11 * D2R * Math.max(press, flap * 0.85), armEnd = [LP[0] + LA * Math.cos(lam), LP[1] + LA * Math.sin(lam)];
  return { t, L, press, flap, th, open, ball, lam, armEnd, phi: flap * 68 * D2R };
}
const rnd = (() => { let s = 44; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
const FIN = [...Array(40)].map(() => ({ u: rnd(), x: (rnd() - 0.5) * 0.25, z: (rnd() - 0.5) * 0.25 }));
const FOUT = [...Array(50)].map(() => ({ u: rnd(), x: (rnd() - 0.5) * 0.4, z: (rnd() - 0.5) * 0.4 }));
let S = {};
const pill = (c, s) => `<span style="display:inline-block;padding:4px 26px;margin-bottom:10px;border-radius:40px;background:${c};color:#fff;text-shadow:none">${s}</span>`;

export default {
  id: '44',
  dur: DURATION,
  tl: { hook: [0.2, 4.3], lab: 4.7, labEnd: 10.9, arr: [11.1, 14.9], slow: [-1, -1], fact: [33.3, 38.2], cnt0: 33.3, uses: [38.4, 46.3], cta: [42.6, 46.3] },
  caps: [{ k: 'c1', t: [4.6, 10.9] }, { k: 'c2', t: [11.1, 14.9] }, { k: 's1', t: [15.05, 19.45] }, { k: 's2', t: [19.55, 23.95] }, { k: 's3', t: [24.05, 28.45] }, { k: 's4', t: [28.55, 33.0] }],
  view: { az: 0, el: 10, dist: 24, target: [0, 0, 0] },
  cam: [
    [0, 28, 16, 25, 0, 0.3, 0], [4.3, 16, 12, 24, 0, 0.2, 0], [10.9, 10, 10, 23, 0, 0.2, 0],
    [14.6, 18, 14, 17, 0.2, 0.0, 0], [19.4, 10, 10, 16, 0.6, -1.2, 0], [23.9, 6, 10, 15, -1.0, 0.6, 0],
    [28.4, 14, 12, 17, -0.8, 0.8, 0], [32.9, 18, 12, 23, 0, 0.2, 0],
    [35.2, 20, 12, 25, 0, 0.5, 0], [38.2, 26, 14, 25, 0, 0.5, 0], [39.6, 30, 16, 28, 0, -2.4, 0], [46.3, 50, 20, 28, 0, -2.4, 0],
  ],
  floorY: -4.2,
  text: {
    tr: { hook: 'Rezervuar kendini<br>nasıl doldurur?', hookSub: 'Sifon ve şamandıra', labels: ['Sifon kolu', 'Klape', 'Şamandıra', 'Dolum vanası', 'Taşma borusu', 'Su seviyesi'],
      c1: 'Kol, klape, şamandıra<br>ve dolum vanası', c2: 'Şamandıra musluğu<br><b>kendisi</b> kapatır',
      s1: pill('#2f7fe0', '1 · Kola bas') + '<br>Zincir klapeyi kaldırır', s2: pill('#7b5fd6', '2 · Su boşalır') + '<br>Depo boşalınca klape kapanır',
      s3: pill('#e8661f', '3 · Şamandıra düşer') + '<br>Kol iner, dolum vanası açılır', s4: pill('#3fbf80', '4 · Şamandıra yükselir') + '<br>Su dolunca vana kapanır',
      fbig: '6 L', fsub: 'Modern rezervuarlar tam sifonda<br>yaklaşık 6, yarımda 3 litre kullanır', uses: ['Tuvalet rezervuarları', 'Hayvan sulukları', 'Çatı su depoları', 'Karbüratör şamandıra haznesi'] },
    en: { hook: 'How does a cistern<br>refill itself?', hookSub: 'The flush valve and the float', labels: ['Flush lever', 'Flapper', 'Float', 'Fill valve', 'Overflow tube', 'Water level'],
      c1: 'A lever, a flapper,<br>a float and a fill valve', c2: 'The float shuts<br>the tap <b>by itself</b>',
      s1: pill('#2f7fe0', '1 · Press the lever') + '<br>The chain lifts the flapper', s2: pill('#7b5fd6', '2 · The tank drains') + '<br>Then the flapper drops shut',
      s3: pill('#e8661f', '3 · The float drops') + '<br>The arm opens the fill valve', s4: pill('#3fbf80', '4 · The float rises') + '<br>A full tank shuts the valve',
      fbig: '6 L', fsub: 'Modern cisterns use about 6 litres<br>for a full flush, 3 for a half', uses: ['Toilet cisterns', 'Livestock troughs', 'Rooftop water tanks', 'Carburettor float bowls'] },
  },
  kin: t => kinAt(t),
  labels: [
    { c: '#c9d1dc', mat: 'steel', at: [200, 330], p: [XL - 0.25, LP[1], ZD + 0.3] },
    { c: '#ff6b6b', mat: 'red', at: [880, 1290], p: k => [OX, HY + 0.1 + 0.4 * Math.sin(k.phi), 0.2] },
    { c: '#ffcf5c', mat: 'gold', at: [200, 640], p: k => [k.ball[0], k.ball[1] + 0.2, 0.3] },
    { c: '#6fe0a4', mat: 'green', at: [200, 1290], p: [PV[0], -0.8, 0.15] },
    { c: '#9cc7ff', mat: 'blue', at: [880, 330], p: [1.75, 1.2, 0.15] },
    { c: '#6fd0ff', mat: null, at: [880, 760], p: k => [2.0, k.L, ZD] },
  ],
  counters: [
    { label: { tr: 'Tam sifon', en: 'Full flush' }, c: '#6fd0ff', fn: () => '6 L' },
    { label: { tr: 'Yarım sifon', en: 'Half flush' }, c: '#6fe0a4', fn: () => '3 L' },
  ],
  overlay(t, k, ctx) {
    const o = fade(t, 24.0, 33.0, 0.5); if (o < 0.01) return '';
    const op = Math.round(k.open * 100), c = op > 5 ? '#3ddc84' : '#ff4d5e';
    const [x, y] = ctx.project([PV[0], PV[1] + 0.6, 0.3]);
    return `<g opacity="${o}"><rect x="${x - 120}" y="${y - 40}" width="240" height="72" rx="36" fill="rgba(10,18,34,.86)" stroke="${c}" stroke-width="3"/><text x="${x}" y="${y + 9}" fill="#fff" font-size="30" font-weight="800" text-anchor="middle">${ctx.L === 'tr' ? 'Vana %' + op : 'Valve ' + op + '%'}</text></g>`;
  },
  sfxEvents() {
    return [{ t: 0.6, type: 'whoosh', a: 0.6, len: 3.0 }, { t: 4.4, type: 'whoosh', a: 0.25, len: 6.0 }, { t: 15.6, type: 'clunk', a: 0.4 }, { t: 15.7, type: 'whoosh', a: 0.6, len: 6.3 },
      { t: 22.1, type: 'thump', a: 0.4 }, { t: 24.4, type: 'whoosh', a: 0.25, len: 8.0 }, { t: 33.4, type: 'whoosh', a: 0.55, len: 2.8 }, { t: 36.6, type: 'whoosh', a: 0.22, len: 6.5 }];
  },
  build(ctx) {
    const { scene, mats } = ctx, M = (g, mt) => { const x = new THREE.Mesh(g, mt); x.castShadow = true; x.receiveShadow = true; return x; };
    const ceramic = new THREE.MeshStandardMaterial({ color: 0xeef2f6, roughness: 0.25, metalness: 0.05, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide });
    const tank = new THREE.Mesh(new THREE.BoxGeometry(XR - XL, YT - YB, 2 * ZD), ceramic); tank.position.set(0, (YT + YB) / 2, 0); scene.add(tank);
    const lid = M(new THREE.BoxGeometry(XR - XL + 0.3, 0.22, 2 * ZD + 0.3), new THREE.MeshStandardMaterial({ color: 0xe9edf2, roughness: 0.3 })); lid.position.set(0, YT + 0.11, 0); scene.add(lid);
    const bottom = M(new THREE.BoxGeometry(XR - XL, 0.16, 2 * ZD), new THREE.MeshStandardMaterial({ color: 0xd9dee5, roughness: 0.35 })); bottom.position.set(0, YB - 0.08, 0); scene.add(bottom);
    // water
    S.water = new THREE.Mesh(new THREE.BoxGeometry(XR - XL - 0.06, 1, 2 * ZD - 0.06), new THREE.MeshStandardMaterial({ color: 0x3a9ae8, transparent: true, opacity: 0.4, depthWrite: false, roughness: 0.1 })); scene.add(S.water);
    S.surf = new THREE.Mesh(new THREE.PlaneGeometry(XR - XL - 0.06, 2 * ZD - 0.06).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x8fd0ff, transparent: true, opacity: 0.55, depthWrite: false, roughness: 0.05 })); scene.add(S.surf);
    // outlet seat + pipe below + flapper
    const seat = M(new THREE.TorusGeometry(FR - 0.05, 0.06, 10, 32).rotateX(Math.PI / 2), mats.steel); seat.position.set(OX, YB + 0.03, 0); scene.add(seat);
    const pipe = new THREE.Mesh(cylY(0.36, 1.8, 24), new THREE.MeshStandardMaterial({ color: 0xeef2f6, transparent: true, opacity: 0.2, depthWrite: false })); pipe.position.set(OX, YB - 1.0, 0); scene.add(pipe);
    S.flap = new THREE.Group(); S.flap.position.set(HX, HY, 0); scene.add(S.flap);
    const fl = M(cylY(FR, 0.1, 32), mats.red); fl.position.x = OX - HX; S.flap.add(fl);
    const fh = M(new THREE.BoxGeometry(OX - HX, 0.06, 0.16), mats.red); fh.position.x = (OX - HX) / 2; S.flap.add(fh);
    // overflow tube
    const ov = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 3.8, 20, 1, true), new THREE.MeshStandardMaterial({ color: 0x5b8def, transparent: true, opacity: 0.6, side: THREE.DoubleSide })); ov.position.set(1.75, YB + 1.9, -0.4); scene.add(ov); mats.blue = ov.material;
    const brace = M(new THREE.BoxGeometry(1.5, 0.1, 0.1), mats.steel); brace.position.set(1.05, HY + 0.05, -0.2); scene.add(brace);
    // fill valve + float arm + float
    const fv = M(cylY(0.14, PV[1] - YB, 16), mats.green); fv.position.set(PV[0], (PV[1] + YB) / 2, 0); scene.add(fv);
    const head = M(new THREE.BoxGeometry(0.5, 0.35, 0.4), mats.green); head.position.set(PV[0], PV[1] + 0.05, 0); scene.add(head);
    S.arm = M(new THREE.BoxGeometry(1, 0.06, 0.06), mats.steel); scene.add(S.arm);
    S.ball = M(new THREE.SphereGeometry(BR, 24, 16), mats.gold); scene.add(S.ball);
    S.plug = M(cylY(0.09, 0.2, 12), mats.red); scene.add(S.plug);
    // lever: outside handle + inside arm + chain
    S.lev = new THREE.Group(); S.lev.position.set(LP[0], LP[1], 0.3); scene.add(S.lev);
    const la = M(new THREE.BoxGeometry(LA, 0.08, 0.08), mats.steel); la.position.x = LA / 2; S.lev.add(la);
    const sp = M(cylZ(0.06, 0.9, 10), mats.steel); sp.position.z = 0.4; S.lev.add(sp);
    const hd = M(new THREE.BoxGeometry(0.8, 0.16, 0.12), mats.steel); hd.position.set(-0.4, 0, ZD - 0.1); S.lev.add(hd);
    S.chain = M(cylY(0.025, 1, 6), mats.dark); scene.add(S.chain);
    // particles
    S.fin = new THREE.InstancedMesh(new THREE.SphereGeometry(0.06, 6, 4), new THREE.MeshBasicMaterial({ color: 0xbfe6ff }), FIN.length); scene.add(S.fin);
    S.fout = new THREE.InstancedMesh(new THREE.SphereGeometry(0.08, 6, 4), new THREE.MeshBasicMaterial({ color: 0x8fd0ff }), FOUT.length); scene.add(S.fout);
    S.m4 = new THREE.Matrix4();
  },
  update(k, t) {
    const h = k.L - YB; S.water.position.set(0, YB + h / 2, 0); S.water.scale.y = Math.max(0.01, h); S.surf.position.y = k.L;
    S.flap.rotation.z = k.phi;
    const th = k.th; S.arm.position.set((PV[0] + k.ball[0]) / 2, (PV[1] + k.ball[1]) / 2, 0); S.arm.rotation.z = -th; S.arm.scale.x = FA;
    S.ball.position.set(k.ball[0], k.ball[1], 0);
    S.plug.position.set(PV[0], PV[1] + 0.32 + 0.12 * k.open, 0);
    S.lev.rotation.z = k.lam;
    const fe = [HX + (OX - HX + FR * 0.6) * Math.cos(k.phi), HY + (OX - HX + FR * 0.6) * Math.sin(k.phi)];
    setRod(S.chain, [k.armEnd[0], k.armEnd[1], 0.3], [fe[0], fe[1], 0.0]);
    FIN.forEach((q, i) => { const u = mod(q.u + t * 1.3, 1), y = PV[1] - 0.2 - u * (PV[1] - 0.2 - k.L), s = k.open > 0.05 ? 1 : 0; S.m4.makeScale(s, s, s).setPosition(PV[0] + 0.35 + q.x + u * 0.25, y, q.z); S.fin.setMatrixAt(i, S.m4); });
    FOUT.forEach((q, i) => { const u = mod(q.u + t * 1.6, 1), y = YB + 0.3 - u * 2.1, s = k.flap > 0.2 && k.L > LMIN + 0.05 ? 1 : 0; S.m4.makeScale(s, s, s).setPosition(OX + q.x * (1 - u * 0.3), y, q.z); S.fout.setMatrixAt(i, S.m4); });
    S.fin.instanceMatrix.needsUpdate = true; S.fout.instanceMatrix.needsUpdate = true;
  },
};
