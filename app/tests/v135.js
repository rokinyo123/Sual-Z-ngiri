const { chromium, devices } = require('playwright');
const fs = require('fs'), path = require('path');
const HELPER = eval('(' + fs.readFileSync(path.join(__dirname,'helper.txt'),'utf8').replace(/^const HELPER = /,'').replace(/;\s*$/,'') + ')');
(async () => {
  const br = await chromium.launch(); const ctx = await br.newContext({ ...devices['Pixel 7'], locale:'az-AZ' });
  const p = await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept());
  await p.goto('http://127.0.0.1:8799/app/index.html'); await p.evaluate(()=>{localStorage.clear();localStorage.setItem("almond-theme","light");}); await p.reload(); await p.waitForTimeout(2700);
  await p.evaluate(HELPER);
  await p.evaluate(()=>{ V.reset(); role="Anbar"; draft=newDraft(); tab="new"; render();
    pasteOrder("Yeni Firma MMC\nUn\t10 kq\nŞəkər\t5 kq\n\t\nTamamilə Yeni Mal Xyz\t3 əd"); draft.items.forEach(i=>i.dep=i.dep||SOBELER[0]); sendOrder();
    role="Satınalma"; tab="buy"; render(); });
  const v = await p.evaluate(()=>{ const t = document.querySelector('#main').innerText; return { sel:document.querySelectorAll('[data-dest]').length, rem:document.querySelectorAll('[data-remember]').length,
    dis:document.querySelectorAll('[data-act="accept"][disabled]').length, btn:document.querySelectorAll('[data-act="accept"]').length, firm:t.includes("OK — gördüm") && !t.includes("Yeni Firma MMC") && !t.includes("Firma yazılmayıb") && !tabsFor("Satınalma").some(x=>x[0]==="catalog"), warn:t.includes("Firması yoxdur") }; });
  for (let k=0;k<3;k++){ await p.evaluate(()=>{ const b=document.querySelector('[data-act="accept"]'); if (b) b.click(); }); await p.waitForTimeout(250); }
  const st = await p.evaluate(()=>S.orders.map(o=>o.status+":"+(o.supplier||"")));
  console.log(JSON.stringify({v, st}));
  if (v.sel || v.rem || v.dis || !v.btn || !v.firm || v.warn || !st.every(x=>x.startsWith("yolda")) || !st.some(x=>x.includes("Yeni Firma MMC"))) errs.push("v135/v136 failed");
  console.log('JS', errs); await br.close();
})();
