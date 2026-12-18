// Turbocharger: exhaust spins a turbine, a shared shaft spins the compressor, compressed air feeds the engine
import { THREE, TAU, ss, clamp, fade, mod, cylY } from '../engine.js';

const DURATION = 46;
const CY = 2.0, TY = -2.0, EX = -4.4;
const W = t => 6 + (1.1 - 6) * ss((t - 11.0) / 3.6) + (6 - 1.1) * ss((t - 33.0) / 2.0);
const F = t => 0.3 + (0.07 - 0.3) * ss((t - 11.0) / 3.6) + (0.3 - 0.07) * ss((t - 33.0) / 2.0);
const DT = 1 / 600, NT = Math.ceil((DURATION + 1) / DT), PH = [[0, 0]];
for (let i = 1; i <= NT; i++) { const t = (i - 0.5) * DT; PH.push([PH[i - 1][0] + W(t) * DT, PH[i - 1][1] + F(t) * DT]); }
const at = (t, j) => { t = Math.max(0, t); const i = Math.min(NT - 1, Math.floor(t / DT)); return PH[i][j] + (PH[i + 1][j] - PH[i][j]) * (t / DT - i); };
const kin = t => ({ t, phi: at(t, 0), u: at(t, 1) });
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const spiral = (Y, a0, a1, r0, r1, n = 24) => [...Array(n + 1)].map((_, i) => { const s = i / n, a = a0 + (a1 - a0) * s, r = r0 + (r1 - r0) * s; return V(r * Math.cos(a), Y, r * Math.sin(a)); });
const AIR = new THREE.CatmullRomCurve3([V(0, 7.2, 0), V(0, 4.6, 0), V(0, CY + 0.9, 0), ...spiral(CY, 0, 2.5 * Math.PI, 0.7, 2.0), V(-1.6, CY - 0.1, 1.9), V(-3.0, CY - 0.6, 1.0), V(EX + 0.9, 1.1, 0)]);
const EXH = new THREE.CatmullRomCurve3([V(EX + 0.9, -1.1, 0), V(-3.0, TY + 0.6, -1.0), V(-1.6, TY + 0.1, -1.9), ...spiral(TY, -0.5 * Math.PI, 2 * Math.PI, 2.0, 0.7), V(0, TY - 0.9, 0), V(0, -4.6, 0), V(0, -7.2, 0)]);
const rnd = (() => { let s = 36; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
const PA = [...Array(110)].map(() => ({ u: rnd(), o: [(rnd() - 0.5) * 0.3, (rnd() - 0.5) * 0.3, (rnd() - 0.5) * 0.3] }));
let S = {};
const pill = (c, s) => `<span style="display:inline-block;padding:4px 26px;margin-bottom:10px;border-radius:40px;background:${c};color:#fff;text-shadow:none">${s}</span>`;

function wheel(mat, up, nb) {
  const g = new THREE.Group();
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(up ? 0.28 : 0.75, up ? 0.75 : 0.28, 0.9, 32), mat); hub.castShadow = true; g.add(hub);
  for (let i = 0; i < nb; i++) {
    const p = new THREE.Group(); p.rotation.y = i * TAU / nb; g.add(p);
    const b = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.85, 0.06), mat); b.position.x = 1.0; b.rotation.x = up ? 0.45 : -0.45; b.castShadow = true; p.add(b);
  }
  return g;
}

export default {
  id: '36',
  dur: DURATION,
  tl: { hook: [0.2, 4.3], lab: 4.7, labEnd: 10.9, arr: [11.1, 14.9], slow: [-1, -1], fact: [33.3, 38.2], cnt0: 33.3, uses: [38.4, 46.3], cta: [42.6, 46.3] },
  caps: [{ k: 'c1', t: [4.6, 10.9] }, { k: 'c2', t: [11.1, 14.9] }, { k: 's1', t: [15.05, 19.45] }, { k: 's2', t: [19.55, 23.95] }, { k: 's3', t: [24.05, 28.45] }, { k: 's4', t: [28.55, 33.0] }],
  view: { az: 0, el: 10, dist: 34, target: [-1.2, 0, 0] },
  cam: [
    [0, 36, 20, 36, -1.2, 0.3, 0], [4.3, 24, 16, 34, -1.2, 0.3, 0], [10.9, 16, 12, 33, -1.2, 0.3, 0],
    [14.6, 22, 18, 17, 0, TY + 0.2, 0], [19.4, 40, 14, 22, 0, 0.0, 0], [23.9, 26, 20, 17, 0, CY - 0.2, 0],
    [28.4, 10, 12, 28, -2.0, 0.0, 0], [32.9, 18, 14, 32, -1.4, 0.3, 0],
    [35.2, 20, 14, 35, -1.2, 0.6, 0], [38.2, 26, 16, 35, -1.2, 0.6, 0], [39.6, 30, 18, 38, -1.2, -3.0, 0], [46.3, 50, 22, 38, -1.2, -3.0, 0],
  ],
  floorY: -7.6,
  text: {
    tr: { hook: 'Turbo nasıl<br>güç katar?', hookSub: 'Turbo şarj', labels: ['Türbin çarkı', 'Kompresör çarkı', 'Ortak mil', 'Egzoz gazı', 'Taze hava', 'Motor'],
      c1: 'İki çark, bir mil:<br>egzoz ve hava', c2: 'Çöpe giden egzoz<br><b>bedava enerji</b> olur',
      s1: pill('#e8661f', '1 · Egzoz türbini çevirir') + '<br>Sıcak gaz çark kanatlarına çarpar', s2: pill('#7b5fd6', '2 · Mil kompresörü döndürür') + '<br>İki çark aynı hızla döner',
      s3: pill('#2f7fe0', '3 · Hava sıkıştırılır') + '<br>Kompresör havayı motora basar', s4: pill('#3fbf80', '4 · Daha çok güç') + '<br>Daha çok hava = daha çok yakıt',
      fbig: '150.000', fsub: 'Turbo mili dakikada<br>150 bin devire kadar döner', uses: ['Otomobil motorları', 'Kamyon ve otobüsler', 'Gemi dizelleri', 'Jeneratörler'] },
    en: { hook: 'How does a turbo<br>add power?', hookSub: 'The turbocharger', labels: ['Turbine wheel', 'Compressor wheel', 'Shared shaft', 'Exhaust gas', 'Fresh air', 'Engine'],
      c1: 'Two wheels, one shaft:<br>exhaust and air', c2: 'Wasted exhaust becomes<br><b>free energy</b>',
      s1: pill('#e8661f', '1 · Exhaust spins the turbine') + '<br>Hot gas hits the blades', s2: pill('#7b5fd6', '2 · One shaft, two wheels') + '<br>Both turn together',
      s3: pill('#2f7fe0', '3 · Air is compressed') + '<br>The compressor forces air in', s4: pill('#3fbf80', '4 · More power') + '<br>More air burns more fuel',
      fbig: '150,000', fsub: 'A turbo shaft can spin at<br>150,000 revolutions per minute', uses: ['Car engines', 'Trucks and buses', 'Ship diesels', 'Generators'] },
  },
  kin,
  labels: [
    { c: '#ff9d5a', mat: null, at: [880, 1290], p: [1.0, TY - 0.2, 0.6] },
    { c: '#7fb0ff', mat: null, at: [880, 330], p: [1.0, CY + 0.2, 0.6] },
    { c: '#c9d1dc', mat: 'steel', at: [880, 800], p: [0.15, 0, 0.3] },
    { c: '#ff6b4a', mat: null, at: [200, 1290], p: () => EXH.getPoint(0.2).toArray() },
    { c: '#8fd0ff', mat: null, at: [200, 230], p: () => AIR.getPoint(0.05).toArray() },
    { c: '#6fe0a4', mat: null, at: [200, 760], p: [EX, 0.6, 1.0] },
  ],
  counters: [
    { label: { tr: 'Mil devri', en: 'Shaft speed' }, c: '#ffcf5c', fn: (t, L) => (L === 'tr' ? '150.000' : '150,000') + ' rpm' },
    { label: { tr: 'Güç artışı', en: 'Power gain' }, c: '#6fe0a4', fn: (t, L) => L === 'tr' ? '+%40' : '+40%' },
  ],
  overlay(t, k, ctx) {
    const o = fade(t, 24.0, 33.0, 0.5); if (o < 0.01) return '';
    const [x, y] = ctx.project([-2.4, CY + 1.4, 1.2]), v = (1 + 0.8 * ss((t - 24.5) / 3)).toFixed(1);
    return `<g opacity="${o}"><rect x="${x - 130}" y="${y - 40}" width="260" height="72" rx="36" fill="rgba(10,18,34,.85)" stroke="#2f7fe0" stroke-width="3"/><text x="${x}" y="${y + 9}" fill="#fff" font-size="32" font-weight="800" text-anchor="middle">${ctx.L === 'tr' ? 'Basınç ' + v.replace('.', ',') : 'Boost ' + v} bar</text></g>`;
  },
  sfxEvents() {
    return [{ t: 0.3, type: 'hum', a: 0.25, len: 10.6, f: 220 }, { t: 0.3, type: 'whoosh', a: 0.5, len: 3.5 },
      { t: 15.1, type: 'whoosh', a: 0.45, len: 3.5 }, { t: 24.1, type: 'whoosh', a: 0.4, len: 3.5 }, { t: 28.7, type: 'thump', a: 0.5 }, { t: 29.6, type: 'thump', a: 0.5 }, { t: 30.5, type: 'thump', a: 0.5 },
      { t: 33.3, type: 'hum', a: 0.25, len: 12.5, f: 220 }];
  },
  build(ctx) {
    const { scene, mats } = ctx, M = (g, mt) => { const x = new THREE.Mesh(g, mt); x.castShadow = true; x.receiveShadow = true; return x; };
    const hotM = new THREE.MeshStandardMaterial({ color: 0x4a3a34, metalness: 0.8, roughness: 0.35, emissive: 0xff4a10, emissiveIntensity: 0.35 });
    const aluM = new THREE.MeshStandardMaterial({ color: 0xd8dde6, metalness: 0.9, roughness: 0.22 });
    S.shaft = new THREE.Group(); scene.add(S.shaft);
    S.tw = wheel(hotM, false, 11); S.tw.position.y = TY; S.shaft.add(S.tw);
    S.cw = wheel(aluM, true, 12); S.cw.position.y = CY; S.shaft.add(S.cw);
    S.shaft.add(M(cylY(0.13, 4.6), mats.steel));
    const mark = M(new THREE.BoxGeometry(0.5, 0.1, 0.1), mats.gold); mark.position.set(0.32, 0, 0); S.shaft.add(mark);
    const body = new THREE.Mesh(cylY(0.62, 1.9, 40), new THREE.MeshStandardMaterial({ color: 0x3a4250, metalness: 0.6, roughness: 0.4, transparent: true, opacity: 0.35, depthWrite: false })); scene.add(body);
    const shroud = (c, y) => { const m = new THREE.MeshStandardMaterial({ color: c, transparent: true, opacity: 0.18, depthWrite: false, roughness: 0.15, side: THREE.DoubleSide }); const s = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 1.0, 48, 1, true), m); s.position.y = y; scene.add(s); return m; };
    shroud(0xff8a50, TY); shroud(0x9cc7ff, CY);
    const tube = (curve, a, b, r, c) => { const pts = []; for (let i = 0; i <= 80; i++) pts.push(curve.getPoint(a + (b - a) * i / 80)); scene.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, r, 14, false), new THREE.MeshStandardMaterial({ color: c, transparent: true, opacity: 0.16, depthWrite: false, roughness: 0.1, side: THREE.DoubleSide }))); };
    tube(AIR, 0, 0.17, 0.75, 0x9cc7ff); tube(AIR, 0.17, 1, 0.42, 0x9cc7ff); tube(EXH, 0, 0.83, 0.42, 0xff8a50); tube(EXH, 0.83, 1, 0.75, 0xff8a50);
    // engine block with 4 bobbing pistons
    const eng = M(new THREE.BoxGeometry(1.8, 3.2, 1.8), new THREE.MeshStandardMaterial({ color: 0x2f3a48, metalness: 0.5, roughness: 0.45 })); eng.position.set(EX, 0, 0); scene.add(eng);
    S.pist = [0, 1, 2, 3].map(i => { const p = M(cylY(0.26, 0.5, 20), mats.green); p.position.set(EX - 0.55 + (i % 2) * 1.1, 1.75, -0.45 + (i >> 1) * 0.9); scene.add(p); return p; });
    const PA2 = PA.length;
    S.air = new THREE.InstancedMesh(new THREE.SphereGeometry(0.1, 8, 6), new THREE.MeshBasicMaterial({ color: 0x8fd0ff }), PA2); scene.add(S.air);
    S.exh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.11, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff6a2a }), PA2); scene.add(S.exh);
    S.m4 = new THREE.Matrix4();
    S.glow = new THREE.PointLight(0xff6a1a, 18, 6); S.glow.position.set(0, TY, 0); scene.add(S.glow);
  },
  update(k, t) {
    S.shaft.rotation.y = -k.phi;
    S.pist.forEach((p, i) => { p.position.y = 1.75 + 0.18 * Math.sin(k.phi * 1.3 + [0, Math.PI, Math.PI, 0][i]); });
    const v = new THREE.Vector3();
    PA.forEach((q, i) => {
      for (const [im, cv, sh] of [[S.air, AIR, 0], [S.exh, EXH, 0.37]]) {
        const u = mod(q.u + sh + k.u, 1); cv.getPoint(u, v);
        const sc = clamp(u / 0.04) * clamp((1 - u) / 0.04), j = (u > 0.18 && u < 0.85) ? 0.6 : 1;   // tighter in the volutes
        S.m4.makeScale(sc, sc, sc).setPosition(v.x + q.o[0] * j, v.y + q.o[1] * j, v.z + q.o[2] * j); im.setMatrixAt(i, S.m4);
      }
    });
    S.air.instanceMatrix.needsUpdate = true; S.exh.instanceMatrix.needsUpdate = true;
  },
};
