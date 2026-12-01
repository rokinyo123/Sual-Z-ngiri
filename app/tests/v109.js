const { chromium, devices } = require('playwright');
const fs = require('fs'), path = require('path');
const HELPER = eval('(' + fs.readFileSync(path.join(__dirname,'helper.txt'),'utf8').replace(/^const HELPER = /,'').replace(/;\s*$/,'') + ')');
(async () => {
  const br = await chromium.launch(); const ctx = await br.newContext({ ...devices['Pixel 7'], locale:'az-AZ' });
  const p = await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://127.0.0.1:8799/app/index.html'); await p.evaluate(()=>{localStorage.clear();localStorage.setItem("almond-theme","light");}); await p.reload(); await p.waitForTimeout(2700);
  await p.evaluate(HELPER);
  const r = {};
  await p.evaluate(()=>{ V.reset(); const m = monday(today());
    window.A = V.order({ status:"yolda", eta:addD(m,8), supplier:"Sun Food", items:[["Pralin","25 kq"],["Kakao","10 kq"]] }); A.created = addD(m,-4)+"T09:00:00.000Z";
    window.B = V.order({ status:"yolda", eta:today(), supplier:"Bal", items:[["Ovaleks","5 kq"]] }); B.created = today()+"T08:00:00.000Z";
    role="Anbar"; tab="home"; render(); });
  r.noWkBlock = await p.evaluate(()=>!document.querySelector('.wkb'));
  r.anbarNoBtn = await p.evaluate(()=>{ tab="orders"; osec="aktiv"; oq=""; render(); return !document.querySelector('[data-admold]'); });
  await p.evaluate(()=>{ role="Admin"; tab="orders"; osec="aktiv"; oq=""; render(); });
  await p.click('[data-admold]'); await p.click('[data-admold]'); await p.waitForTimeout(150);
  r.after = await p.evaluate(()=>({ A:A.status, B:B.status, Aitems:A.items.map(i=>i.got+":"+(problem(A,i)||"ok")), remind: S.orders.flatMap(o=>o.items.filter(i=>canAnswer(o,i))).length,
    alert: S.alerts[0].to.join(",")+": "+S.alerts[0].title }));
  r.weeks = await p.evaluate(()=>{ role="Anbar"; tab="orders"; osec="gelmeyen"; oq=""; owk=null; render(); const now = document.querySelector('#main').innerText.includes("Pralin");
    owk = addD(monday(today()),7); render(); const prev = document.querySelector('#main').innerText.includes("Pralin"); owk=""; render(); const all = document.querySelector('#main').innerText.includes("Pralin"); owk=null; return { now, prev, all }; });
  console.log(JSON.stringify(r,null,1));
  if (!r.noWkBlock || !r.anbarNoBtn || r.after.A!=="bagli" || r.after.B!=="yolda" || r.after.remind!==0 || !/Satınalma/.test(r.after.alert) || !r.weeks.all) errs.push("admin close failed");
  console.log('JS', errs); await br.close();
})();
