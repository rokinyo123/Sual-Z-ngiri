const { chromium, devices } = require('playwright');
const fs = require('fs'), path = require('path');
const HELPER = eval('(' + fs.readFileSync(path.join(__dirname,'helper.txt'),'utf8').replace(/^const HELPER = /,'').replace(/;\s*$/,'') + ')');
(async () => {
  const br = await chromium.launch(); const ctx = await br.newContext({ ...devices['Pixel 7'], locale:'az-AZ' });
  const p = await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://127.0.0.1:8799/app/index.html'); await p.evaluate(()=>{localStorage.clear();localStorage.setItem("almond-theme","light");}); await p.reload(); await p.waitForTimeout(2700);
  await p.evaluate(HELPER);
  const r = await p.evaluate(()=>{ V.reset();
    const o = V.order({ status:"bagli", eta:today(), supplier:"A Agro", items:[["Kakao","10 kq",{got:10}],["Fındıq","15 kq",{got:9}],["Darçın","3 kq",{got:0}]] }); o.recvDone=true; o.recvAt=new Date().toISOString();
    role="Anbar"; const st = stage(o); const arch = archived(o);
    tab="orders"; osec="gelmeyen"; oq=""; owk=null; render(); const gm = document.querySelector('#main').innerText.includes("Darçın");
    osec="az"; render(); const az = document.querySelector('#main').innerText.includes("Fındıq");
    role="Satınalma"; tab="orders"; oq="#"+o.id; fullSet.add(o.id); render(); const t = document.querySelector('#main').innerText;
    return { st: st && st.t, arch, gm, az, opt: t.includes("məcburi deyil"), wait: t.includes("cavab gözlənilir") }; });
  console.log(JSON.stringify(r));
  if (/cavabı gözlənilir/.test(r.st||"") || !r.arch || !r.gm || !r.az || r.wait) errs.push("v115 failed");
  console.log('JS', errs); await br.close();
})();
