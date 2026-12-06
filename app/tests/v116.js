const { chromium, devices } = require('playwright');
const fs = require('fs'), path = require('path');
const HELPER = eval('(' + fs.readFileSync(path.join(__dirname,'helper.txt'),'utf8').replace(/^const HELPER = /,'').replace(/;\s*$/,'') + ')');
(async () => {
  const br = await chromium.launch(); const ctx = await br.newContext({ ...devices['Pixel 7'], locale:'az-AZ', acceptDownloads:true });
  const p = await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://127.0.0.1:8799/app/index.html'); await p.evaluate(()=>{localStorage.clear();localStorage.setItem("almond-theme","light");}); await p.reload(); await p.waitForTimeout(3000);
  await p.evaluate(HELPER);
  if (!(await p.evaluate(()=>!!window.XLSX))) { const j = process.env.XLSX_JS || (()=>{ try { return require.resolve('xlsx/dist/xlsx.full.min.js'); } catch(e){ return null; } })();
    if (!j){ console.log('skip: XLSX (CDN) yoxdur — XLSX_JS ilə işə salın'); console.log('JS', errs); await br.close(); return; } await p.addScriptTag({ path: j }); }
  await p.evaluate(()=>{ V.reset();
    const o = V.order({ status:"bagli", eta:today(), supplier:"A Agro", items:[["Kakao","10 kq",{got:10}],["Fındıq","15 kq",{got:9}],["Darçın","3 kq",{got:0}]] }); o.recvDone=true; o.recvAt=new Date().toISOString();
    const q = V.order({ status:"bagli", eta:today(), supplier:"Bal", items:[["Ovaleks","5 kq",{got:0}]] }); q.wh="Anbar (İnqilab)"; q.recvDone=true; q.recvAt=new Date().toISOString();
    role="Admin"; tab="wk"; wyA=null; wyW="Anbar"; render(); });
  const [dl] = await Promise.all([p.waitForEvent('download',{timeout:8000}), p.click('[data-wyxls]')]);
  const f = await dl.path(); const XLSX = await p.evaluate(()=>!!window.XLSX);
  const rows = await p.evaluate(async b64 => { const wb = XLSX.read(b64,{type:"base64"}); return XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]); }, fs.readFileSync(f).toString('base64'));
  console.log(JSON.stringify(rows.map(r=>[r["Anbar"],r["Vəziyyət"],r["Mal"],r["Əskik"]])));
  const has = (w,m)=>rows.some(r=>r["Anbar"]===w && r["Mal"].startsWith(m));
  if (!XLSX || !has("Anbar","Darçın") || !has("Anbar","Fındıq") || !has("Anbar (İnqilab)","Ovaleks") || has("Anbar","Kakao")) errs.push("excel failed");
  // v117: gözlənilənlər
  await p.evaluate(()=>{ const y = V.order({ status:"yolda", eta:today(), supplier:"Bal", items:[["Un şəkərbura","120 kq"],["Vanil","1 l",{got:1}]] }); const z = V.order({ status:"acik", items:[["Şokolad tünd","40 kq"]] }); z.wh="Anbar (İnqilab)"; render(); });
  const [dl2] = await Promise.all([p.waitForEvent('download',{timeout:8000}), p.click('[data-awxls]')]);
  const rows2 = await p.evaluate(async b64 => { const wb = XLSX.read(b64,{type:"base64"}); return XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]); }, fs.readFileSync(await dl2.path()).toString('base64'));
  console.log(JSON.stringify(rows2.map(r=>[r["Anbar"],r["Vəziyyət"],r["Mal"]])));
  const h2 = (w,m)=>rows2.some(r=>r["Anbar"]===w && r["Mal"].startsWith(m));
  if (!h2("Anbar","Un şəkərbura") || h2("Anbar","Vanil") || !h2("Anbar (İnqilab)","Şokolad")) errs.push("await excel failed");
  console.log('JS', errs); await br.close();
})();
