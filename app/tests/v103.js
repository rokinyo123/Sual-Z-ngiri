const { chromium, devices } = require('playwright');
const fs = require('fs'), path = require('path');
const HELPER = eval('(' + fs.readFileSync(path.join(__dirname,'helper.txt'),'utf8').replace(/^const HELPER = /,'').replace(/;\s*$/,'') + ')');
(async () => {
  const br = await chromium.launch(); const ctx = await br.newContext({ ...devices['Pixel 7'], locale:'az-AZ' });
  const p = await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://127.0.0.1:8799/app/index.html'); await p.evaluate(()=>{localStorage.clear();localStorage.setItem("almond-theme","light");}); await p.reload(); await p.waitForTimeout(2700);
  await p.evaluate(HELPER);
  const r = {};
  // 1. Texnoloq: 🆕 Yeni çeşid
  r.newProd = await p.evaluate(()=>{ V.reset(); role="Texnoloq"; tab="new"; draft=newDraft(); draft.newProd=true; render();
    const hasBox = !!document.querySelector('#nNew');
    draft.items=[{pid:String(S.products[0].id),qty:"5 kq"}]; const o = makeOrder(draft.items.map(i=>({pid:Number(i.pid),qty:i.qty,tech:true})), "", [], []);
    const a1 = S.alerts[0].title+" → "+S.alerts[0].to.join(",");
    o.status="yolda"; o.eta=today(); o.supplier="X"; o.items.forEach(i=>i.got=5); role="Anbar"; receiveDone(o,"");
    const a2 = S.alerts.find(a=>a.to.includes("Texnoloq")).title;
    role="Texnoloq"; window.O=o; return { hasBox, newProd:!!o.newProd, a1, a2, ready: techReady(o,o.items[0]) }; });
  await p.evaluate(()=>{ O.items[0].techDue = today(); tab="home"; render(); });
  const key = await p.evaluate(()=>O.id+"-0");
  await p.click('[data-techres="'+key+'"][data-v="ok"]').catch(async()=>{ await p.evaluate(k=>{ document.querySelector('[data-techres="'+k+'"]').click(); }, key); });
  await p.waitForTimeout(100);
  r.res = await p.evaluate(()=>({ res:O.items[0].techRes, alert:S.alerts[0].title+" → "+S.alerts[0].to.join(",") }));
  // 2. Satınalma deadline chosen by the warehouse
  r.dl = await p.evaluate(()=>{ const o = V.order({ status:"acik", items:[["Kakao","1 kq"]] }); o.created = new Date(Date.now()-5*HOUR).toISOString(); o.ansBy = new Date(Date.now()+2*HOUR).toISOString();
    const early = Date.now() < spSkipAt(o); o.ansBy = new Date(Date.now()-HOUR).toISOString(); return { early, late: Date.now() >= spSkipAt(o) }; });
  console.log(JSON.stringify(r,null,1));
  // v122: Satınalmanın cavab vaxtı (dl) ləğv olundu — yoxlanmır
  if (!r.newProd.hasBox || !r.newProd.newProd || !/Yeni çeşid/.test(r.newProd.a1) || !/Yeni çeşid/.test(r.newProd.a2) || r.res.res!=="ok" || !/UYĞUNDUR/.test(r.res.alert) || !/Satınalma/.test(r.res.alert) && true) errs.push("v103 failed");
  console.log('JS', errs); await br.close();
})();
