const { chromium, devices } = require('playwright');
const fs = require('fs'), path = require('path');
const HELPER = eval('(' + fs.readFileSync(path.join(__dirname,'helper.txt'),'utf8').replace(/^const HELPER = /,'').replace(/;\s*$/,'') + ')');
(async () => {
  const br = await chromium.launch(); const ctx = await br.newContext({ ...devices['Pixel 7'], locale:'az-AZ' });
  const p = await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('dialog', d=>d.accept());
  await p.goto('http://127.0.0.1:8799/app/index.html'); await p.evaluate(()=>{localStorage.clear();localStorage.setItem("almond-theme","light");}); await p.reload(); await p.waitForTimeout(2700);
  await p.evaluate(HELPER);
  const r = {};
  await p.evaluate(()=>{ V.reset(); const cut = wkCut(), old = addD(cut,-3)+"T10:00:00.000Z";
    window.A = V.order({ status:"yolda", eta:addD(cut,-2), supplier:"A Agro", items:[["Kakao","5 kq"],["Ovaleks","2 kq"],["Lahmacun kağızı","3 kq"]] }); A.wh="Anbar (İnqilab)"; A.created = old; A.items[0].got = 5;
    window.B = V.order({ status:"yolda", eta:today(), supplier:"A Agro", items:[["Kakao","5 kq"]] }); B.wh="Anbar (İnqilab)"; B.created = addD(cut,1)+"T09:00:00.000Z";
    window.C = V.order({ status:"bagli", eta:addD(cut,-4), supplier:"Bal", items:[["Kakao","10 kq"]] }); C.wh="Anbar (İnqilab)"; C.created = addD(cut,-5)+"T09:00:00.000Z"; C.recvDone = true; C.recvAt = C.created; C.items[0].got = 4;
    role="Anbar (İnqilab)"; tab="home"; render(); });
  r.list = await p.evaluate(()=>wkItems(role).map(x=>x.o.id+":"+pname(x.i.pid)));
  r.block = await p.evaluate(()=>!!document.querySelector('.wkb'));
  const a = await p.evaluate(()=>A.id), c = await p.evaluate(()=>C.id);
  await p.click('[data-wk="'+a+'-1|close"]'); await p.waitForTimeout(80);
  r.mid = await p.evaluate(()=>A.status+" "+A.items.map(i=>i.got).join(",")+" "+A.history.map(h=>h.act).join("/"));
  await p.click('[data-wk="'+a+'-2|carry"]'); await p.waitForTimeout(80);
  r.mid2 = await p.evaluate(()=>A.status+" "+A.items.map(i=>i.got).join(",")+" "+A.history.map(h=>h.act).join("/"));
  await p.click('[data-wk="'+c+'-0|close"]'); await p.waitForTimeout(80);
  r.after = await p.evaluate(()=>({ left:wkItems(role).length, block:!!document.querySelector('.wkb'), A:A.status, Aitems:A.items.map(i=>i.got+(i.wkClose?"x":"")+(i.wkCarry?"c":"")),
    missC: resultRows().filter(x=>x.o.id===C.id && x.cat==="miss").length, firmC: firmLines("Bal", "Anbar (İnqilab)").length,
    alert: S.alerts[0].to.join(",")+": "+S.alerts[0].title }));
  r.prob = await p.evaluate(()=>{ role="Rəhbərlik"; tab="prob"; render(); return document.querySelector('#main').innerText.includes("Həftə ərzində təmin olunmadı"); });
  r.stat = await p.evaluate(()=>{ role="Admin"; tab="arch"; arM="week"; arW=monday(today()); render(); const t1 = document.querySelector('#main').innerText.includes("anbardar bağladı");
    arW = addD(arW,-7); render(); return t1 || document.querySelector('#main').innerText.includes("anbardar bağladı"); });
  console.log(JSON.stringify(r,null,1));
  const ok = r.list.length===3 && !r.list.some(x=>x.startsWith("106:")) && /^(null|undefined)c$/.test(r.after.Aitems[2]) && r.block && r.after.left===0 && !r.after.block && r.after.A==="yolda" && r.after.missC===0 && r.after.firmC===0 && /Satınalma/.test(r.after.alert) && r.prob && r.stat;
  if (!ok) errs.push("week close failed");
  console.log('JS', errs); await br.close();
})();
