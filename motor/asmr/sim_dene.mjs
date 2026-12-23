// kullanım: node asmr/sim_dene.mjs <klip>  → simülasyonu render etmeden çalıştırır, olayları yazar
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s,c,n){ return n(s==='rapier'?'@dimforge/rapier3d-compat':s,{...c,parentURL: s==='rapier'?'file://${process.cwd()}/x.mjs':c.parentURL}); }`));
const m = (await import(`./klipler/${process.argv[2]}.js`)).default; const { dunya } = await import('./fizik.js'); const t0 = Date.now();
const D = await dunya(m.fizik); console.log('sim', Date.now() - t0, 'ms, olay', D.ev.length, JSON.stringify(D.olay));
const h = Array(Math.ceil(D.dur)).fill(0); D.ev.forEach(e => h[Math.floor(e.t)]++); console.log('sn başına ses', h.join(' ')); if (m.rapor) m.rapor(D);
