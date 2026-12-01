const { chromium, devices } = require('playwright');
const fs = require('fs'), path = require('path');
const HELPER = eval('(' + fs.readFileSync(path.join(__dirname,'helper.txt'),'utf8').replace(/^const HELPER = /,'').replace(/;\s*$/,'') + ')');
(async () => {
  const br = await chromium.launch(); const ctx = await br.newContext({ ...devices['Pixel 7'], locale:'az-AZ' });
  const p = await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); let dlg = ""; p.on('dialog', d=>{ dlg = d.message(); d.dismiss(); });
  await p.goto('http://127.0.0.1:8799/app/index.html'); await p.evaluate(()=>{localStorage.clear();localStorage.setItem("almond-theme","light");}); await p.reload(); await p.waitForTimeout(2700);
  await p.evaluate(HELPER);
  const r = await p.evaluate(()=>{ V.reset(); const m = monday(today());
    // keçən həftə yazılıb: biri keçən həftə gəlməli idi (gəlmədi), biri bu həftə, biri gələn həftə
    window.A = V.order({ status:"yolda", eta:addD(m,-2), supplier:"NH", items:[["Pralin","25 kq",{eta:addD(m,-2)}],["Kakao","10 kq",{eta:addD(m,2)}],["Marcipan ağ","72 kq",{eta:addD(m,9)}]] });
    A.created = addD(m,-3)+"T09:00:00.000Z";
    role="Anbar"; tab="home"; render();   // autoWeekClose işləyir
    const st = A.items.map(i=>pname(i.pid)+":"+i.got+(i.ans&&i.ans.closed?"x":""));
    const remind = A.items.filter(i=>canAnswer(A,i)).length;
    // Həftə yekunu: bu həftə — Kakao gözlənilir, Marcipan növbəti həftəyə; keçən həftə — Pralin gəlmədi
    tab="wk"; wyA=null; render(); const now = document.querySelector('#main').innerText;
    wyA = addD(m,-7); render(); const prev = document.querySelector('#main').innerText; wyA=null;
    return { status:A.status, st, remind, nowKakao: /hələ gəlməyib[\s\S]*Kakao/.test(now), nowNext: /Növbəti həftəyə keçir[\s\S]*Marcipan/.test(now), nowPralin: now.includes("Pralin"), prevPralin: /Gəlmədi[\s\S]*Pralin/.test(prev) }; });
  // təkrar sifariş xəbərdarlığı
  await p.evaluate(()=>{ role="Anbar"; tab="new"; draft=newDraft(); draft.items=[{pid:String(V.pid("Marcipan ağ")),qty:"10 kq"}]; render(); });
  await p.click('#send'); await p.waitForTimeout(150);
  r.dup = dlg; r.noNew = await p.evaluate(()=>S.orders.length===1);
  console.log(JSON.stringify(r,null,1));
  if (r.status!=="yolda" || r.st[0]!=="Pralin:0x" || !/^Kakao:(null|undefined)$/.test(r.st[1]) || !/^Marcipan ağ:(null|undefined)$/.test(r.st[2]) || r.remind!==0 || !r.nowKakao || !r.nowNext || r.nowPralin || !r.prevPralin || !/artıq sifariş olunub/.test(r.dup) || !r.noNew) errs.push("v110 failed");
  console.log('JS', errs); await br.close();
})();
