const { chromium, devices } = require('playwright');
const fs = require('fs'), path = require('path');
const HELPER = eval('(' + fs.readFileSync(path.join(__dirname,'helper.txt'),'utf8').replace(/^const HELPER = /,'').replace(/;\s*$/,'') + ')');
(async () => {
  const br = await chromium.launch(); const ctx = await br.newContext({ ...devices['Pixel 7'], locale:'az-AZ' });
  const p = await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept());
  await p.goto('http://127.0.0.1:8799/app/index.html'); await p.evaluate(()=>{localStorage.clear();localStorage.setItem("almond-theme","light");}); await p.reload(); await p.waitForTimeout(2700);
  await p.evaluate(HELPER);
  const r = await p.evaluate(()=>{ V.reset();
    const o = V.order({ status:"bagli", eta:today(), supplier:"A Agro", items:[["Kraxmal","25 kq",{got:0}],["Yan decor 7","500 m",{got:0}],["Darçın","3 kq",{got:0}]] }); o.recvDone=true; o.recvAt=new Date().toISOString();
    const f = V.order({ status:"bagli", eta:today(), supplier:"A Agro", items:[["Kraxmal","25 kq",{got:25}],["Yan decor 7","500 m",{got:0}]] }); f.recvDone=true; f.recvAt=new Date().toISOString(); f.parent=o.id;
    o.items[0].ans={date:today(),by:"Satınalma",at:new Date().toISOString(),follow:f.id}; o.items[1].ans={date:today(),by:"Satınalma",at:new Date().toISOString(),follow:f.id};
    const g = V.order({ status:"bagli", eta:today(), supplier:"Bal", items:[["Ovaleks","5 kq",{got:0}]] }); g.recvDone=true; g.recvAt=new Date().toISOString();
    g.items[0].ans={date:today(),by:"Satınalma",at:new Date().toISOString(),follow:999999};
    window.G=g;
    const miss = resultRows().filter(x=>x.cat==="miss").map(x=>"#"+(x.o===o?"o":x.o===f?"f":"g")+":"+pname(x.i.pid));
    role="Admin"; tab="orders"; osec="gelmeyen"; oq=""; owk=null; render();
    const bar = !!document.querySelector('[data-aclose="'+g.id+'-0"]');
    return { miss, bar }; });
  if (r.bar){ const s='[data-aclose="'+(await p.evaluate(()=>G.id))+'-0"]'; await p.click(s); await p.waitForTimeout(200); if (await p.$(s)) await p.click(s); }
  await p.waitForTimeout(300);
  const after = await p.evaluate(()=>resultRows().some(x=>x.o===G && x.cat==="miss"));
  console.log(JSON.stringify(r), after);
  const m = r.miss.join(",");
  if (m.includes("#o:Kraxmal") || m.includes("#o:Yan") || !m.includes("#f:Yan") || !m.includes("#o:Darçın") || !r.bar || after) errs.push("v118 failed");
  console.log('JS', errs); await br.close();
})();
