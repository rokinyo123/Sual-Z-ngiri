const { chromium, devices } = require('playwright');
const fs = require('fs'), path = require('path');
const HELPER = eval('(' + fs.readFileSync(path.join(__dirname,'helper.txt'),'utf8').replace(/^const HELPER = /,'').replace(/;\s*$/,'') + ')');
(async () => {
  const br = await chromium.launch(); const ctx = await br.newContext({ ...devices['Pixel 7'], locale:'az-AZ' });
  const p = await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept());
  await p.goto('http://127.0.0.1:8799/app/index.html'); await p.evaluate(()=>{localStorage.clear();localStorage.setItem("almond-theme","light");}); await p.reload(); await p.waitForTimeout(2700);
  await p.evaluate(HELPER);
  const vis = await p.evaluate(()=>{ V.reset(); S.cnts=[]; S.bcs=[]; role="Anbar"; const a = tabsFor("Anbar").some(t=>t[0]==="stock"); const b = tabsFor("Admin").some(t=>t[0]==="stock"); role="Admin"; tab="stock"; render(); return {a,b}; });
  const sure2 = async s => { await p.click(s); await p.waitForTimeout(150); if (await p.$(s)) { await p.click(s); } await p.waitForTimeout(250); };
  await p.click('[data-sknew]');
  // 1) yeni barkod → kataloqda yoxdur → adla əlavə et → say yaz
  await p.click('[data-skscan]'); await p.fill('#scanIn','8690000000011'); await p.click('#scanOk'); await p.waitForTimeout(200);
  await p.fill('#scanQ','Bercalad qara qəpik'); await p.waitForTimeout(100); await p.click('[data-bcnew]'); await p.waitForTimeout(300);
  await p.fill('#skQ','12'); await p.click('[data-skadd]'); await p.waitForTimeout(200);
  // 2) eyni barkod ikinci dəfə → özü tanıyır, üstünə gəlir
  await p.click('[data-skscan]'); await p.fill('#scanIn','8690000000011'); await p.press('#scanIn','Enter'); await p.waitForTimeout(300);
  await p.fill('#skQ','3'); await p.press('#skQ','Enter'); await p.waitForTimeout(200);
  // 3) barkodsuz mal adla
  await p.fill('#skName','Kakao'); await p.fill('#skQ','7,5'); await p.click('[data-skadd]'); await p.waitForTimeout(200);
  await sure2('[data-skend]');
  const r1 = await p.evaluate(()=>{ const c = cntDone()[0]; const m = cntSum(c); return { n:m.size, berc: m.get(V.pid("Bercalad qara qəpik")), kak: m.get(V.pid("Kakao")), txt: document.querySelector('#main').innerText.includes("Cari stok") }; });
  // 4) ikinci sayım → fərq
  await p.click('[data-sknew]'); await p.fill('#skName','Kakao'); await p.fill('#skQ','5'); await p.click('[data-skadd]'); await p.waitForTimeout(150); await sure2('[data-skend]');
  const r2 = await p.evaluate(()=>document.querySelector('#main').innerText.includes("-2,5") || document.querySelector('#main').innerText.includes("-2.5"));
  // 5) Exceldən yapışdır (1C qalığı): başlıq + tab ilə ayrılmış sətirlər, bir yeni mal, bir barkodla
  await p.click('details.dcard summary');
  await p.fill('#skPaste', "Mal\tQalıq\tVahid\nKakao\t20\tkq\nŞokolad tozu\t4,5\tkq\n8690000000011\t9\n\n");
  await p.click('[data-skpaste]'); await p.waitForTimeout(200);
  const prevTxt = await p.evaluate(()=>document.querySelector("#main").textContent.includes("Exceldən gələn · 3 mal"));
  await p.click('[data-skimp]'); await p.waitForTimeout(250);
  const r3 = await p.evaluate(()=>{ const c = cntDone()[0], m = cntSum(c); return { src:c.src, n:m.size, kak:m.get(V.pid("Kakao")), sok:m.get(V.pid("Şokolad tozu")), berc:m.get(V.pid("Bercalad qara qəpik")), unit:(prod(V.pid("Şokolad tozu"))||{}).unit }; });
  console.log(JSON.stringify({vis,r1,r2,prevTxt,r3}));
  if (!prevTxt || r3.src!=="excel" || r3.n!==3 || r3.kak!==20 || r3.sok!==4.5 || r3.berc!==9 || r3.unit!=="kq") errs.push("v127 excel failed");
  if (vis.a || !vis.b || r1.n!==2 || r1.berc!==15 || r1.kak!==7.5 || !r1.txt || !r2) errs.push("v127 failed");
  console.log('JS', errs); await br.close();
})();
