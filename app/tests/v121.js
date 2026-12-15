const { chromium, devices } = require('playwright');
const fs = require('fs'), path = require('path');
const HELPER = eval('(' + fs.readFileSync(path.join(__dirname,'helper.txt'),'utf8').replace(/^const HELPER = /,'').replace(/;\s*$/,'') + ')');
(async () => {
  const br = await chromium.launch(); const ctx = await br.newContext({ ...devices['Pixel 7'], locale:'az-AZ' });
  const p = await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://127.0.0.1:8799/app/index.html'); await p.evaluate(()=>{localStorage.clear();localStorage.setItem("almond-theme","light");}); await p.reload(); await p.waitForTimeout(2700);
  await p.evaluate(HELPER);
  const ids = await p.evaluate(()=>{ V.reset(); role="Admin";
    const a = V.order({ status:"yolda", eta:today(), supplier:"Bal", items:[["Pendir ağ","12 kq"],["Kakao","2 kq"]] }); deleteOrder(a.id);
    const b = V.order({ status:"yolda", eta:today(), supplier:"Sun Food", items:[["Pendir ağ","8 kq"],["Fındıq","3 kq"]] }); adminDelItem(b,0);
    for (let k=0;k<40;k++){ const x = V.order({ status:"yolda", items:[["Kakao","1 kq"]] }); deleteOrder(x.id); }
    tab="orders"; osec="aktiv"; oq=""; render(); return [a.id,b.id]; });
  await p.fill('#trQ','pendir'); await p.waitForTimeout(700);
  const r = await p.evaluate(ids=>{ const t=document.querySelector('#main').innerText; return { a: t.includes("#"+ids[0]) && t.includes("12 kq"), b: !!document.querySelector('[data-itrest^="'+ids[1]+'|"]'), focus: document.activeElement && document.activeElement.id==="trQ" }; }, ids);
  const s='[data-itrest^="'+ids[1]+'|"]'; await p.click(s); await p.waitForTimeout(200); if (await p.$(s)) await p.click(s); await p.waitForTimeout(300);
  const back = await p.evaluate(id=>S.orders.find(o=>o.id===id).items.some(i=>pname(i.pid)==="Pendir ağ"), ids[1]);
  console.log(JSON.stringify(r), back);
  if (!r.a || !r.b || !back) errs.push("v121 failed");
  console.log('JS', errs); await br.close();
})();
