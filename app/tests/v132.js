const { chromium, devices } = require('playwright');
const fs = require('fs'), path = require('path');
const HELPER = eval('(' + fs.readFileSync(path.join(__dirname,'helper.txt'),'utf8').replace(/^const HELPER = /,'').replace(/;\s*$/,'') + ')');
(async () => {
  const br = await chromium.launch(); const ctx = await br.newContext({ ...devices['Pixel 7'], locale:'az-AZ' });
  const p = await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept());
  await p.goto('http://127.0.0.1:8799/app/index.html'); await p.evaluate(()=>{localStorage.clear();localStorage.setItem("almond-theme","light");}); await p.reload(); await p.waitForTimeout(2700);
  await p.evaluate(HELPER);
  await p.evaluate(()=>{ V.reset();
    S.cakes = [{ id:1001, status:"new", site:{ no:1001, date:plusDays(2), time:"15:00", delivery:true, address:"Nizami 1", name:"Nigar", phone:"050 123 45 67", note:"", what:["Çəki: 2 kq"], link:"", photo:"", total:90, sure:true, kg:2, shape:"Dairəvi", tiers:1, laser:"Nigar", laserMat:"Qızılı", tops:["Çiyələk"], text:"", number:"", deposit:25 } }];
    role="Xüsusi tort"; tab="cake"; ckF="new"; render(); });
  const T = () => p.evaluate(()=>document.querySelector('#main').innerText);
  const a = await T(), wa = await p.getAttribute('#main a[href*="wa.me"]','href');
  if (process.env.SHOT) await p.screenshot({ path:process.env.SHOT+'1.png' });
  // müştəri ad, nömrə və ünvanı səhv yazıb
  await p.click('[data-cked="1001"]'); await p.fill('#cke-name-1001','Nigar Əliyeva'); await p.fill('#cke-phone-1001','0559998877'); await p.fill('#cke-address-1001','Nizami 10'); await p.fill('#cke-text-1001','Ad günün mübarək');
  await p.click('[data-ckedsave="1001"]'); await p.waitForTimeout(150);
  const e = await T(), wa2 = await p.getAttribute('#main a[href*="wa.me"]','href');
  await p.click('[data-ckst="1001|ok"]'); await p.waitForTimeout(150);
  const gone = !(await T()).includes("#1001");
  await p.click('[data-ckf="ok"]'); await p.waitForTimeout(150); const ok = await T();
  if (process.env.SHOT) await p.screenshot({ path:process.env.SHOT+'2.png' });
  // saytdan eyni sifariş təkrar gəlsə, təsdiq və düzəlişlər qalır
  const keep = await p.evaluate(()=>({ st:S.cakes[0].status, name:ckE(S.cakes[0]).name, site:S.cakes[0].site.name }));
  const checks = { yeni:a.includes("zəng gözləyir")&&a.includes("#1001"), wa:wa==="https://wa.me/994501234567", beh:a.replace(/\s+/g," ").includes("Müştərinin borcu 90 ₼")&&a.includes("25 ₼ beh verəcəyini"), edit:e.includes("Nigar Əliyeva")&&e.includes("Nizami 10")&&e.includes("Ad günün mübarək"), wa2:wa2==="https://wa.me/994559998877", gone, ok:ok.includes("#1001")&&ok.includes("Təsdiq olundu"), keep:keep.st==="ok"&&keep.name==="Nigar Əliyeva"&&keep.site==="Nigar" };
  console.log(JSON.stringify(checks)); if (Object.values(checks).includes(false)) errs.push("v132 failed");
  console.log('JS', errs); await br.close();
})();
