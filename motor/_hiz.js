const { chromium } = require('playwright'); const [k,q,out]=process.argv.slice(2);
(async()=>{ const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await b.newPage({viewport:{width:1080,height:1920}}); await p.goto(`http://127.0.0.1:8765/asmr/klip.html?c=${k}&mode=3d&${q}`); await p.waitForFunction('window.READY===true',null,{timeout:60000});
 await p.evaluate(()=>renderFrame(1)); await p.screenshot({type:'jpeg'}); const t0=Date.now(); for(const t of [12,12.05]){await p.evaluate(t=>renderFrame(t),t); await p.screenshot({type:'jpeg',quality:95,path:out});} console.log(k,q,(Date.now()-t0)/2); await b.close(); })();
