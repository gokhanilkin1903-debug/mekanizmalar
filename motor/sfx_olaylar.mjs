// Bir bölümün ses efekti olaylarını (zaman + tür) JSON olarak yazar.
// Kullanım: node sfx_olaylar.mjs 33 > olaylar.json   (bölüm modülü sfxEvents() tanımlamalıdır)
const ep = process.argv[2];
const mod = await import(`./eps/ep${ep}.js`);
const EP = mod.default;
if (!EP.sfxEvents) { console.log('[]'); process.exit(0); }
let ev = EP.sfxEvents(), dur = EP.dur || 31;
if (EP.warp) {  // kısa sürüm: olayları çıkış zamanına taşı, sıkıştırılan yerlerde çok sık olanları seyrelt
  dur = EP.warp.out; let last = -1;
  ev = ev.map(e => ({ ...e, t: EP.warp.inv(e.t) })).filter(e => e.t >= 0 && e.t < dur).sort((a, b) => a.t - b.t);
}
console.log(JSON.stringify({ dur, events: ev }));
