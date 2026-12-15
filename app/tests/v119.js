const { chromium, devices } = require('playwright');
const fs = require('fs'), path = require('path');
const HELPER = eval('(' + fs.readFileSync(path.join(__dirname,'helper.txt'),'utf8').replace(/^const HELPER = /,'').replace(/;\s*$/,'') + ')');
(async () => {
  const br = await chromium.launch(); const ctx = await br.newContext({ ...devices['Pixel 7'], locale:'az-AZ' });
  const p = await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://127.0.0.1:8799/app/index.html'); await p.evaluate(()=>{localStorage.clear();localStorage.setItem("almond-theme","light");}); await p.reload(); await p.waitForTimeout(2700);
  await p.evaluate(HELPER);
  const id = await p.evaluate(()=>{ V.reset(); const o = V.order({ status:"yolda", eta:today(), supplier:"Bal", items:[["Pendir ağ","12 kq"],["Kakao","2 kq"]] });
    role="Admin"; deleteOrder(o.id); tab="orders"; oq="pendir"; render(); return o.id; });
  const r = await p.evaluate(id=>{ const t=document.querySelector('#main').innerText; return { found: t.includes("Silinənlər") && t.includes("Pendir ağ") && t.includes("12 kq"), kakaoHidden: !/Silinənlər[\s\S]*Kakao/.test(t), btn: !!document.querySelector('[data-restore="'+id+'"]') }; }, id);
  await p.click('[data-restore="'+id+'"]'); await p.waitForTimeout(200); if (await p.$('[data-restore="'+id+'"]')) await p.click('[data-restore="'+id+'"]'); await p.waitForTimeout(300);
  const back = await p.evaluate(id=>S.orders.some(o=>o.id===id && !o.deleted), id);
  console.log(JSON.stringify(r), back);
  if (!r.found || !r.btn || !back) errs.push("v119 failed");
  console.log('JS', errs); await br.close();
})();
