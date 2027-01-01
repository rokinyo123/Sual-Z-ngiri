const { chromium, devices } = require('playwright');
const fs = require('fs'), path = require('path');
const HELPER = eval('(' + fs.readFileSync(path.join(__dirname,'helper.txt'),'utf8').replace(/^const HELPER = /,'').replace(/;\s*$/,'') + ')');
(async () => {
  const br = await chromium.launch(); const ctx = await br.newContext({ ...devices['Pixel 7'], locale:'az-AZ' });
  const p = await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept());
  await p.goto('http://127.0.0.1:8799/app/index.html'); await p.evaluate(()=>{localStorage.clear();localStorage.setItem("almond-theme","light");}); await p.reload(); await p.waitForTimeout(2700);
  await p.evaluate(HELPER);
  await p.evaluate(()=>{ V.reset();
    const mk = (no, date, extra) => ({ id:no, status:"new", site:Object.assign({ no, at:new Date().toISOString(), date, time:"15:00", delivery:false, address:"", name:"Nigar", phone:"+994 50 123 45 67", note:"Allergiya: qoz yox",
      what:["Forma: Dairəvi, 1 mərtəbə","Çəki: 2 kq","Üst bəzək: Çiyələk, Badam","Lazer kəsim ad: “Nigar” (Qızılı)"], link:"https://example.com/az/design?s=round", photo:"", total:90, sure:true, kg:2, shape:"Dairəvi", tiers:1,
      laser:"Nigar", laserMat:"Qızılı", tops:["Çiyələk","Badam"], text:"", number:"5" }, extra||{}) });
    S.cakes = [ mk(1001, plusDays(1)), mk(1002, plusDays(3), { laser:"", laserMat:"", tops:[], number:"" }) ];
    role="Xüsusi tort"; tab="cake"; render(); });
  const t1 = await p.evaluate(()=>({ tabs:tabsFor("Xüsusi tort").map(t=>t[0]), txt:document.querySelector('#main').innerText, cards:document.querySelectorAll('.ck').length,
     buyTabs:tabsFor("Satınalma").some(t=>t[0]==="cakebuy"), anbar:tabsFor("Anbar").some(t=>t[0]==="cakebuy"), login:DEPTS.includes("Xüsusi tort") }));
  // beh + qiymət
  await p.fill('#ckp-1001','100'); await p.fill('#ckb-1001','30'); await p.click('[data-cksave="1001"]'); await p.waitForTimeout(200);
  const qal = await p.evaluate(()=>document.querySelector('#main').innerText.replace(/\s+/g," ").includes("Müştərinin borcu 70 ₼"));
  await p.click('[data-ckst="1001|ok"]'); await p.waitForTimeout(150);
  const st = await p.evaluate(()=>S.cakes[0].status);
  // Satınalma görünüşü: müştəri məlumatı yox, lazım olanlar var
  await p.evaluate(()=>{ role="Satınalma"; tab="cakebuy"; render(); });
  const b = await p.evaluate(()=>{ const t = document.querySelector('#main').innerText; return { laser:t.includes("Lazer kəsim: “Nigar” (Qızılı)"), top:t.includes("Üst bəzək: Çiyələk"), num:t.includes("Rəqəm: 5"), phone:t.includes("123 45 67"), name:t.includes("Nigar") && t.includes("👤"), other:t.includes("#1002") }; });
  await p.click('[data-ckbuy="1001|laser"]'); await p.waitForTimeout(150);
  const bought = await p.evaluate(()=>!!(S.cakes[0].buy && S.cakes[0].buy.laser));
  // Anbar görür, amma işarələyə bilmir
  await p.evaluate(()=>{ role="Anbar"; tab="cakebuy"; render(); });
  const an = await p.evaluate(()=>({ see:document.querySelector('#main').innerText.includes("Lazer kəsim"), btn:document.querySelectorAll('[data-ckbuy]').length }));
  // Satınalma-da kart müştəri qutusu göstərmir
  await p.evaluate(()=>{ role="Satınalma"; tab="cake"; render(); });
  const noCake = await p.evaluate(()=>tab);
  console.log(JSON.stringify({t1:{...t1, txt:undefined}, qal, st, b, bought, an, noCake}));
  if (t1.cards!==2 || !t1.txt.includes("Nigar") || !t1.buyTabs || !t1.anbar || !t1.login || !qal || st!=="ok" || !b.laser || !b.top || !b.num || b.phone || b.other || !bought || !an.see || an.btn!==0 || noCake==="cake") errs.push("v130 failed");
  console.log('JS', errs); await br.close();
})();
