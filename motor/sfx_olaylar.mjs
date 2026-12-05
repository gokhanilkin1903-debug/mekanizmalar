// Bir bölümün ses efekti olaylarını (zaman + tür) JSON olarak yazar.
// Kullanım: node sfx_olaylar.mjs 33 > olaylar.json   (bölüm modülü sfxEvents() tanımlamalıdır)
const ep = process.argv[2];
const mod = await import(`./eps/ep${ep}.js`);
const EP = mod.default;
if (!EP.sfxEvents) { console.log('[]'); process.exit(0); }
console.log(JSON.stringify({ dur: EP.dur || 31, events: EP.sfxEvents() }));
