const { chromium, devices } = require('playwright');
const fs = require('fs'), path = require('path');
const HELPER = eval('(' + fs.readFileSync(path.join(__dirname,'helper.txt'),'utf8').replace(/^const HELPER = /,'').replace(/;\s*$/,'') + ')');
(async () => {
  const br = await chromium.launch(); const ctx = await br.newContext({ ...devices['Pixel 7'], locale:'az-AZ' });
  const p = await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept());
  await p.goto('http://127.0.0.1:8799/app/index.html'); await p.evaluate(()=>{localStorage.clear();localStorage.setItem("almond-theme","light");}); await p.reload(); await p.waitForTimeout(2700);
  await p.evaluate(HELPER);
  await p.evaluate(()=>{ V.reset(); S.cnts=[]; S.bcs=[]; role="Admin"; tab="stock"; render(); });
  // Excel qalığı → stok
  await p.click('details.dcard summary');
  await p.fill('#skPaste', "Kakao\t20\tkq\nPendir ağ\t8\tkq\n");
  await p.click('[data-skpaste]'); await p.waitForTimeout(150); await p.click('[data-skimp]'); await p.waitForTimeout(250);
  const kak = await p.evaluate(()=>V.pid("Kakao")), pen = await p.evaluate(()=>V.pid("Pendir ağ"));
  const btns = await p.$$eval('[data-skbc]', b=>b.length);
  // Kakao qabağındakı 📷 → barkod oxut (əl ilə yazırıq)
  await p.click('[data-skbc="'+kak+'"]'); await p.fill('#scanIn','4760000000017'); await p.click('#scanOk'); await p.waitForTimeout(250);
  const r1 = await p.evaluate(k=>({ codes:codesOf(k), shown:document.querySelector('#main').textContent.includes('4760000000017'), box:!!(document.getElementById('scanBox')&&!document.getElementById('scanBox').hidden) }), kak);
  // eyni barkodu Pendirə bağla → Kakaodan götürülür
  await p.click('[data-skbc="'+pen+'"]'); await p.fill('#scanIn','4760000000017'); await p.press('#scanIn','Enter'); await p.waitForTimeout(250);
  const r2 = await p.evaluate(([k,pn])=>({ k:codesOf(k).length, p:codesOf(pn) }), [kak,pen]);
  console.log(JSON.stringify({btns,r1,r2}));
  if (btns!==2 || r1.codes[0]!=='4760000000017' || !r1.shown || r2.k!==0 || r2.p[0]!=='4760000000017') errs.push("v128 failed");
  console.log('JS', errs); await br.close();
})();
