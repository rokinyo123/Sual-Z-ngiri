const { chromium, devices } = require('playwright');
const fs = require('fs'), path = require('path');
const HELPER = eval('(' + fs.readFileSync(path.join(__dirname,'helper.txt'),'utf8').replace(/^const HELPER = /,'').replace(/;\s*$/,'') + ')');
(async () => {
  const br = await chromium.launch(); const ctx = await br.newContext({ ...devices['Pixel 7'], locale:'az-AZ' });
  const p = await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept());
  await p.goto('http://127.0.0.1:8799/app/index.html'); await p.evaluate(()=>{localStorage.clear();localStorage.setItem("almond-theme","light");}); await p.reload(); await p.waitForTimeout(2700);
  await p.evaluate(HELPER);
  await p.evaluate(()=>{ V.reset();
    S.cakes = [{ id:1001, status:"new", site:{ no:1001, date:plusDays(2), time:"15:00", delivery:false, name:"Nigar", phone:"+994501234567", note:"", what:["Çəki: 2 kq"], link:"", photo:"", total:90, sure:true, kg:2, shape:"Dairəvi", tiers:1, laser:"Nigar", laserMat:"Qızılı", tops:["Çiyələk","Badam"], text:"", number:"" } }];
    role="Satınalma"; tab="cakebuy"; render(); });
  const hidden = await p.evaluate(()=>!document.querySelector('#main').innerText.includes("#1001"));
  // tort şöbəsi: düzəliş — ad Leyla, Badam çıxır, Makaron əlavə, tarix +3
  await p.evaluate(()=>{ role="Xüsusi tort"; tab="cake"; render(); });
  await p.click('[data-cked="1001"]'); await p.waitForTimeout(100);
  await p.fill('#cke-laser-1001','Leyla'); await p.fill('#cke-tops-1001','Çiyələk, Makaron');
  const d3 = await p.evaluate(()=>plusDays(3)); await p.fill('#cke-date-1001', d3);
  await p.click('[data-ckedsave="1001"]'); await p.waitForTimeout(150);
  const e1 = await p.evaluate(()=>({ ed:S.cakes[0].ed, site:S.cakes[0].site.laser, txt:document.querySelector('#main').innerText.includes("Razılaşdırılmış dəyişikliklər") }));
  await p.click('[data-ckst="1001|ok"]'); await p.waitForTimeout(150);
  await p.evaluate(()=>{ role="Satınalma"; tab="cakebuy"; render(); });
  const b1 = await p.evaluate(()=>{ const t = document.querySelector('#main').innerText; return { shown:t.includes("#1001"), leyla:t.includes("“Leyla”"), nigar:t.includes("“Nigar”"), mak:t.includes("Makaron"), badam:t.includes("Badam"), day:t.includes(fmtD(plusDays(3))) }; });
  await p.click('[data-ckbuy="1001|laser"]'); await p.waitForTimeout(100);
  // razılaşmadan sonra yenə dəyişir: ad Aysel → laser yenidən ⏳ + "dəyişdi"
  await p.evaluate(()=>{ role="Xüsusi tort"; tab="cake"; ckF="ok"; render(); });
  await p.click('[data-cked="1001"]'); await p.fill('#cke-laser-1001','Aysel'); await p.click('[data-ckedsave="1001"]'); await p.waitForTimeout(150);
  await p.evaluate(()=>{ role="Satınalma"; tab="cakebuy"; render(); });
  const b2 = await p.evaluate(()=>({ bought:!!(S.cakes[0].buy||{}).laser, chg:document.querySelector('#main').innerText.includes("dəyişdi"), aysel:document.querySelector('#main').innerText.includes("Aysel"), top:!!(S.cakes[0].buy||{})["top-Çiyələk"] }));
  console.log(JSON.stringify({hidden,e1,b1,b2}));
  if (!hidden || e1.ed.laser!=="Leyla" || e1.site!=="Nigar" || !e1.txt || !b1.shown || !b1.leyla || b1.nigar || !b1.mak || b1.badam || !b1.day || b2.bought || !b2.chg || !b2.aysel) errs.push("v131 failed");
  console.log('JS', errs); await br.close();
})();
