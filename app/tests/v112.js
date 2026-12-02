const { chromium, devices } = require('playwright');
const fs = require('fs'), path = require('path');
const HELPER = eval('(' + fs.readFileSync(path.join(__dirname,'helper.txt'),'utf8').replace(/^const HELPER = /,'').replace(/;\s*$/,'') + ')');
(async () => {
  const br = await chromium.launch(); const ctx = await br.newContext({ ...devices['Pixel 7'], locale:'az-AZ' });
  const p = await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://127.0.0.1:8799/app/index.html'); await p.evaluate(()=>{localStorage.clear();localStorage.setItem("almond-theme","light");}); await p.reload(); await p.waitForTimeout(2700);
  await p.evaluate(HELPER);
  // 1) Qaytarıldı basılan kimi (sifariş açıq qalır) — Qaytarılan siyahısına düşür
  await p.evaluate(()=>{ V.reset(); S.rets=[]; window.O = V.order({ status:"yolda", eta:today(), supplier:"A Agro", items:[["Kakao","10 kq"],["Ovaleks","2 kq"]] }); role="Anbar"; tab="home"; homeOpen.add(O.id); render(); });
  const id = await p.evaluate(()=>O.id);
  await p.click('[data-retb="'+id+'-0"]'); await p.fill('#rq-'+id+'-0','4'); await p.fill('#rw-'+id+'-0','çürük'); await p.click('[data-retok="'+id+'-0"]');
  const a = await p.evaluate(()=>{ const n=(S.rets||[]).filter(x=>!x.deleted).length; tab="orders"; osec="qayt"; oq=""; owk=null; render();
    return { n, open: !O.recvDone, kakao: document.querySelector('#main').innerText.includes("Kakao") }; });
  // 2) geri al — yazı silinir
  const b = await p.evaluate(()=>{ const i=O.items[0]; const rt=i.ret.rt; tab="home"; homeOpen.add(O.id); render(); return rt; });
  await p.click('[data-retundo="'+id+'-0"]');
  const c = await p.evaluate(rt=>{ const x=S.rets.find(z=>z.id===rt); return !!(x&&x.deleted); }, b);
  // 3) köhnə (v111) qaydada yazısız qalmış qaytarma — avtomatik yaradılır, səs-küysüz
  const d = await p.evaluate(()=>{ S.rets=[]; const o=V.order({ status:"yolda", eta:today(), supplier:"B", items:[["Jelatin toz","5 kq"]] });
    const y=new Date(Date.now()-864e5).toISOString(); o.items[0].ret={qty:2,why:"",at:y,by:"Anbar"}; o.items[0].got=3;
    role="Anbar"; tab="orders"; osec="qayt"; owk=null; render(); const x=S.rets.filter(z=>!z.deleted);
    return { n:x.length, at:x[0]&&x[0].at===y, shown: document.querySelector('#main').innerText.includes("Jelatin") }; });
  // 4) v113: Keyfiyyət qaytarma təklifi, anbar “Qaytarıldı” basıb — Qaytarılan-da görünür
  const e = await p.evaluate(()=>{ const n=new Date().toISOString(); S.qas=[{ id:"q1", kind:"ret", product:"Limon suyu", desc:"", qty:"3", sev:"mid", wh:"Anbar", by:"Keyfiyyət", at:n, since:n, status:"returned", returned:{by:"Anbar",at:n}, ret:{date:today()} }];
    role="Anbar"; tab="orders"; osec="qayt"; owk=null; render(); return document.querySelector('#main').innerText.includes("Limon suyu"); });
  console.log(JSON.stringify({a,c,d,e}));
  if (!e) errs.push("qa ret not shown");
  if (a.n!==1 || !a.open || !a.kakao) errs.push("immediate failed");
  if (!c) errs.push("undo failed");
  if (d.n!==1 || !d.at || !d.shown) errs.push("heal failed");
  console.log('JS', errs); await br.close();
})();
