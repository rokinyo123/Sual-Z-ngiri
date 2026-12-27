const { chromium, devices } = require('playwright');
const fs = require('fs'), path = require('path');
const HELPER = eval('(' + fs.readFileSync(path.join(__dirname,'helper.txt'),'utf8').replace(/^const HELPER = /,'').replace(/;\s*$/,'') + ')');
(async () => {
  const br = await chromium.launch(); const ctx = await br.newContext({ ...devices['Pixel 7'], locale:'az-AZ' });
  const p = await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept());
  await p.goto('http://127.0.0.1:8799/app/index.html'); await p.evaluate(()=>{localStorage.clear();localStorage.setItem("almond-theme","light");}); await p.reload(); await p.waitForTimeout(2700);
  await p.evaluate(HELPER);
  const id = await p.evaluate(()=>{ V.reset(); S.bcs=[]; const o = V.order({ status:"yolda", eta:today(), supplier:"Bal", items:[["Bercalad qara qəpik","10 kq"],["Kakao","5 kq"]] }); window.O=o;
    role="Anbar"; tab="home"; homeOpen.add(o.id); render(); return o.id; });
  // 1) tanınmayan barkod → mal seçilir → öyrədilir, sahə fokuslanır
  await p.click('[data-scanord="'+id+'"]'); await p.waitForTimeout(300);
  await p.fill('#scanIn','4760001234567'); await p.click('#scanOk'); await p.waitForTimeout(200);
  const ask = await p.evaluate(()=>!!document.querySelector('[data-bcpick]') && /tanınmır/.test(document.getElementById('scanMsg').textContent));
  const bp = await p.evaluate(()=>V.pid("Bercalad qara qəpik")); await p.click('[data-bcpick="'+bp+'"]'); await p.waitForTimeout(400);
  const t1 = await p.evaluate(id=>({ learned: pidByCode("4760001234567"), focus: document.activeElement && document.activeElement.id, closed: !document.getElementById('scanBox') }), id);
  // 2) növbəti dəfə — soruşmadan özü tanıyır
  await p.evaluate(()=>{ document.activeElement.blur(); }); await p.click('[data-scanord="'+id+'"]'); await p.waitForTimeout(300);
  await p.fill('#scanIn','4760001234567'); await p.press('#scanIn','Enter'); await p.waitForTimeout(400);
  const t2 = await p.evaluate(()=>({ focus: document.activeElement && document.activeElement.id, closed: !document.getElementById('scanBox') }));
  // 3) Admin silir
  const del = await p.evaluate(()=>{ S.bcs[0].deleted={by:"Admin",at:""}; return pidByCode("4760001234567"); });
  console.log(JSON.stringify({ask,t1,t2,del,bp}));
  if (!ask || t1.learned!==bp || t1.focus!=="got-"+id+"-0" || !t1.closed || t2.focus!=="got-"+id+"-0" || !t2.closed || del!==null) errs.push("v126 failed");
  console.log('JS', errs); await br.close();
})();
