const { chromium, devices } = require('playwright');
const fs = require('fs'), path = require('path');
const HELPER = eval('(' + fs.readFileSync(path.join(__dirname,'helper.txt'),'utf8').replace(/^const HELPER = /,'').replace(/;\s*$/,'') + ')');
(async () => {
  const br = await chromium.launch(); const ctx = await br.newContext({ ...devices['Pixel 7'], locale:'az-AZ' });
  const p = await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://127.0.0.1:8799/app/index.html'); await p.evaluate(()=>{localStorage.clear();localStorage.setItem("almond-theme","light");}); await p.reload(); await p.waitForTimeout(2700);
  await p.evaluate(HELPER);
  const r = await p.evaluate(()=>{ V.reset(); const H=3600e3;
    const a = V.order({ status:"bagli", eta:today(), supplier:"Bal", items:[["Pendir ağ","10 kq",{got:10}]] }); a.created=new Date(Date.now()-48*H).toISOString(); a.recvDone=true; a.recvAt=new Date().toISOString();
    const b = V.order({ status:"bagli", eta:today(), supplier:"Bal", items:[["Pendir ağ","10 kq",{got:0}]] }); b.created=new Date(Date.now()-24*H).toISOString(); b.recvDone=true; b.recvAt=new Date().toISOString();
    window.A=a; window.B=b; role="Anbar"; tab="orders"; osec="gelmeyen"; oq=""; owk=null; render();
    return { cand: coverCands(b,b.items[0]).map(x=>x.id), A:a.id, btn: !!document.querySelector('[data-cover="'+b.id+'-0|'+a.id+'"]') }; });
  if (r.btn){ const s='[data-cover="'+(await p.evaluate(()=>B.id))+'-0|'+r.A+'"]'; await p.click(s); await p.waitForTimeout(200); if (await p.$(s)) await p.click(s); await p.waitForTimeout(300); }
  const gone = await p.evaluate(()=>!resultRows().some(x=>x.o===B && x.cat==="miss"));
  console.log(JSON.stringify(r), gone);
  if (!r.cand.includes(r.A) || !r.btn || !gone) errs.push("v120 failed");
  console.log('JS', errs); await br.close();
})();
