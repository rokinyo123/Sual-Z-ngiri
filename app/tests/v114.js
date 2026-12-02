const { chromium, devices } = require('playwright');
const fs = require('fs'), path = require('path');
const HELPER = eval('(' + fs.readFileSync(path.join(__dirname,'helper.txt'),'utf8').replace(/^const HELPER = /,'').replace(/;\s*$/,'') + ')');
(async () => {
  const br = await chromium.launch(); const ctx = await br.newContext({ ...devices['Pixel 7'], locale:'az-AZ' });
  const p = await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://127.0.0.1:8799/app/index.html'); await p.evaluate(()=>{localStorage.clear();localStorage.setItem("almond-theme","light");}); await p.reload(); await p.waitForTimeout(2700);
  await p.evaluate(HELPER);
  const r = await p.evaluate(()=>{ V.reset(); S.rets=[];
    const o = V.order({ status:"yolda", eta:today(), supplier:"A Agro", items:[["Jelatin toz","5 kq"],["Kakao","2 kq"]] });
    o.items[0].got=0; o.items[1].got=2; o.recvDone=true; o.recvAt=new Date().toISOString(); window.O=o;
    role="Anbar"; tab="orders"; osec="gelmeyen"; owk=null; render();
    const before = document.querySelector('#main').innerText.includes("Jelatin");
    // qaytarma bölməsində ad əl ilə yazılıb (sifariş seçilməyib)
    rtNew({ wh:"Anbar", product:"Jelatin toz", firm:"A Agro", qty:"5 kq", why:"", repl:false });
    render(); const after = document.querySelector('#main').innerText.includes("Jelatin");
    osec="qayt"; render(); const inRet = document.querySelector('#main').innerText.includes("Jelatin");
    return { before, after, inRet, linked: !!o.items[0].ret, prob: problem(o,o.items[0]) }; });
  console.log(JSON.stringify(r));
  if (!r.before || r.after || !r.inRet || !r.linked || r.prob) errs.push("link failed");
  console.log('JS', errs); await br.close();
})();
