const { chromium, devices } = require('playwright');
const fs = require('fs'), path = require('path');
const HELPER = eval('(' + fs.readFileSync(path.join(__dirname,'helper.txt'),'utf8').replace(/^const HELPER = /,'').replace(/;\s*$/,'') + ')');
(async () => {
  const br = await chromium.launch(); const ctx = await br.newContext({ ...devices['Pixel 7'], locale:'az-AZ' });
  const p = await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept());
  await p.goto('http://127.0.0.1:8799/app/index.html'); await p.evaluate(()=>{localStorage.clear();localStorage.setItem("almond-theme","light");}); await p.reload(); await p.waitForTimeout(2700);
  await p.evaluate(HELPER);
  // 1) forma: “Nə vaxta lazımdır” var, Satınalma cavab vaxtı yoxdur; boş göndərmək olmur
  const f = await p.evaluate(()=>{ V.reset(); role="Anbar"; tab="new"; draft=newDraft(); render();
    return { need: !!document.getElementById('nNeedD'), ans: !!document.getElementById('nAns') }; });
  await p.evaluate(()=>{ draft.items=[{ pid:String(V.pid("Pendir ağ")), qty:"5 kq" }]; render(); });
  // v123: lazım olan gün İSTƏYƏ GÖRƏdir — boş da göndərilir, Satınalma tarix yazmır
  await p.evaluate(()=>sendOrder()); const err = await p.evaluate(()=>document.getElementById('nErr') ? document.getElementById('nErr').textContent : "");
  const und = await p.evaluate(()=>{ const o=S.orders[0]; role="Satınalma"; tab="orders"; oq="#"+o.id; fullSet.add(o.id); render();
    o.items.forEach((i,k)=>{ const s=document.querySelector('[data-dest="'+o.id+'-'+k+'"]'); if (s){ s.value=[...s.options].map(x=>x.value).find(v=>v)||""; s.dispatchEvent(new Event('change',{bubbles:true})); } });
    acceptOrder(o); return { st:o.status, eta:o.eta||"", need:o.needAt||"", dateIn: false }; });
  await p.evaluate(()=>{ role="Anbar"; tab="new"; draft=newDraft(); draft.items=[{ pid:String(V.pid("Pendir ağ")), qty:"5 kq" }]; render(); });
  const d = await p.evaluate(()=>plusDays(3));
  await p.evaluate(d=>{ draft.need=d; sendOrder(); }, d);
  const o = await p.evaluate(()=>{ const o=S.orders[0]; return { id:o.id, needAt:o.needAt, ansBy:o.ansBy, status:o.status }; });
  // 2) Satınalma: tarix sahəsi yoxdur; OK → gəliş günü = lazım olan gün
  const a = await p.evaluate(id=>{ const o=S.orders.find(x=>x.id===id); o.items.forEach(i=>i.dest="Bal"); role="Satınalma"; tab="orders"; oq="#"+id; fullSet.add(id); render();
    return { dateIn: !!document.querySelector('[data-eta^="'+id+'|"]'), need: document.querySelector('#main').innerText.includes("lazımdır") }; }, o.id);
  await p.evaluate(id=>{ const o=S.orders.find(x=>x.id===id); o.items.forEach((i,k)=>{ const s=document.querySelector('[data-dest="'+id+'-'+k+'"]'); if (s){ s.value=[...s.options].map(x=>x.value).find(v=>v && v!=="")||""; s.dispatchEvent(new Event('change',{bubbles:true})); } }); }, o.id);
  await p.evaluate(id=>acceptOrder(S.orders.find(x=>x.id===id)), o.id);
  const acc = await p.evaluate(id=>{ const o=S.orders.find(x=>x.id===id); return { status:o.status, eta:o.eta }; }, o.id);
  // 3) vaxt həddi yoxdur: köhnə açıq sifariş “ilişib” sayılmır; anbar birbaşa qəbul edə bilir
  const w = await p.evaluate(()=>{ const x = V.order({ status:"acik", items:[["Kakao","2 kq"]] }); x.created=new Date(Date.now()-50*3600e3).toISOString(); x.wh="Anbar"; const wo=waitOn(x);
    role="Anbar"; tab="orders"; oq="#"+x.id; fullSet.add(x.id); render(); return { stuck: !!(wo&&wo.stuck), btn: !!document.querySelector('[data-act="spskip"][data-id="'+x.id+'"]') }; });
  console.log(JSON.stringify({f,err,und,o,a,acc,w,d}));
  if (!f.need || f.ans || err || und.st!=="yolda" || und.eta || und.need || o.needAt!==d || o.ansBy || a.dateIn || !a.need || acc.status!=="yolda" || acc.eta!==d || w.stuck || !w.btn) errs.push("v122 failed");
  console.log('JS', errs); await br.close();
})();
