const { chromium, devices } = require('playwright');
const fs = require('fs'), path = require('path');
const HELPER = eval('(' + fs.readFileSync(path.join(__dirname,'helper.txt'),'utf8').replace(/^const HELPER = /,'').replace(/;\s*$/,'') + ')');
(async () => {
  const br = await chromium.launch(); const ctx = await br.newContext({ ...devices['Pixel 7'], locale:'az-AZ' });
  const p = await ctx.newPage(); p.setDefaultTimeout(8000); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept());
  await p.goto('http://127.0.0.1:8799/app/index.html'); await p.evaluate(()=>{localStorage.clear();localStorage.setItem("almond-theme","light");}); await p.reload(); await p.waitForTimeout(2700);
  await p.evaluate(HELPER);
  await p.evaluate(()=>{ V.reset();
    const mk = (no, x) => ({ id:no, status:"new", site:Object.assign({ no, date:plusDays(2), time:"15:00", delivery:true, address:"Nizami 1", name:"Nigar", phone:"0501234567", note:"", what:["Çəki: 2 kq"], link:"", photo:"", total:70, sure:false, kg:2, shape:"Dairəvi", tiers:1, laser:"", laserMat:"", tops:[], text:"", number:"", deposit:20 }, x) });
    S.cakes = [mk(1001), mk(1002,{ delivery:false, address:"", deposit:null, sure:true })];
    role="Xüsusi tort"; tab="cake"; ckF="new"; render(); });
  const sum = id => p.evaluate(i=>document.querySelector('#cksum-'+i).innerText.replace(/\s+/g,' ').trim(), id), C = i => p.evaluate(n=>JSON.parse(JSON.stringify(S.cakes[n])), i), R = {};
  R.noPrice = (await sum(1001)).includes("qiymət yazılmayıb") && !(await sum(1001)).includes("borcu");
  await p.fill('#ckp-1001','70'); await p.fill('#cks-1001','10');
  R.promise = (await sum(1001)) === "Tort 70 ₼ 🚚 Çatdırılma 10 ₼ Ümumi 80 ₼ Beh alınıb 0 ₼ Müştərinin borcu 80 ₼";   // söz verilən beh hələ çıxılmır
  await p.click('[data-ckgot="1001"]'); await p.waitForTimeout(150);
  R.owner = (await sum(1001)) === "Tort 70 ₼ 🚚 Çatdırılma 10 ₼ Ümumi 80 ₼ Beh alınıb − 20 ₼ Müştərinin borcu 60 ₼";
  if (process.env.SHOT){ await p.waitForTimeout(900); await p.locator('.ck').first().screenshot({ path:process.env.SHOT+'3.png' }); }
  await p.fill('#ckb-1001','80'); R.paid = (await sum(1001)).includes("Tam ödənilib"); await p.fill('#ckb-1001','20,5'); R.live = (await sum(1001)).includes("borcu 59,5 ₼");
  await p.click('[data-ckst="1001|ok"]'); await p.waitForTimeout(150); const c = await C(0); R.ok = c.status==="ok" && c.price===70 && c.ship===10 && c.beh===20.5;
  R.pickup = !(await sum(1002)).includes("Çatdırılma") && (await sum(1002)).includes("borcu 70 ₼") && !(await p.$('#cks-1002'));
  await p.click('[data-cked="1002"]'); await p.selectOption('#cke-delivery-1002','true'); await p.fill('#cke-address-1002','Nizami 5'); await p.click('[data-ckedsave="1002"]'); await p.waitForTimeout(150);
  await p.fill('#cks-1002','5'); const t = await p.evaluate(()=>document.querySelector('#main').innerText);
  R.toDelivery = (await sum(1002)).includes("borcu 75 ₼") && t.includes("Nizami 5") && t.includes("(saytda: Özü götürəcək)") && (await C(1)).ed.delivery===true;
  await p.click('[data-cked="1002"]'); await p.selectOption('#cke-delivery-1002','false'); await p.click('[data-ckedsave="1002"]'); await p.waitForTimeout(150);
  R.back = (await sum(1002)).includes("borcu 70 ₼") && !("delivery" in ((await C(1)).ed||{}));
  console.log(JSON.stringify(R)); if (Object.values(R).includes(false)) errs.push("v133 failed " + await sum(1001));
  console.log('JS', errs); await br.close();
})();
