const { chromium, devices } = require('playwright');
const fs = require('fs'), path = require('path');
const HELPER = eval('(' + fs.readFileSync(path.join(__dirname,'helper.txt'),'utf8').replace(/^const HELPER = /,'').replace(/;\s*$/,'') + ')');
(async () => {
  const br = await chromium.launch(); const ctx = await br.newContext({ ...devices['Pixel 7'], locale:'az-AZ' });
  const p = await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept());
  await p.goto('http://127.0.0.1:8799/app/index.html'); await p.evaluate(()=>{localStorage.clear();localStorage.setItem("almond-theme","light");}); await p.reload(); await p.waitForTimeout(2700);
  await p.evaluate(HELPER);
  const cases = await p.evaluate(()=>{ V.reset();
    const t = s => parseOrderAoa(parseTSV(s).map(r=>r.map(c=>String(c).replace(/\s+/g," ").trim())));
    return {
      a: t("Yeni Firma MMC\nUn\t10 kq\nŞəkər\t5 kq"),                                   // firma + siyahı
      b: t("Yeni Firma MMC\n\t\nMəhsul\tMiqdar\nUn\t10\nKakao\t2"),                  // firma + başlıqlı cədvəl
      c: t("Birinci Firma\nUn\t10 kq\n\t\nİkinci Firma\nSüd\t20 l"),                 // iki firma
      d: t("Yeni Firma MMC\nMal\tSay\tVahid\nUn\t10\tkq"),                            // parseHeader
    }; });
  const ok1 = cases.a.length===2 && cases.a.every(r=>r.firm==="Yeni Firma MMC") && cases.b.length===2 && cases.b.every(r=>r.firm==="Yeni Firma MMC")
    && cases.c.length===2 && cases.c[0].firm==="Birinci Firma" && cases.c[1].firm==="İkinci Firma" && cases.c[0].blk!==cases.c[1].blk
    && cases.d.length===1 && cases.d[0].firm==="Yeni Firma MMC";
  // Anbar yapışdırır → göndərir
  await p.evaluate(()=>{ role="Anbar"; draft=newDraft(); tab="new"; render(); pasteOrder("Yeni Firma MMC\nUn\t10 kq\nŞəkər\t5 kq"); });
  const head = await p.evaluate(()=>[...document.querySelectorAll('.blkh')].map(x=>x.textContent));
  const n0 = await p.evaluate(()=>S.orders.length);
  await p.evaluate(()=>{ draft.items.forEach(i=>i.dep=i.dep||SOBELER[0]); sendOrder(); });
  const o = await p.evaluate(()=>{ const o = S.orders[0]; return { n:S.orders.length, firms:o.items.map(i=>dest(i)), inList:S.firms.includes("Yeni Firma MMC") }; });
  await p.evaluate(()=>{ role="Satınalma"; tab="buy"; render(); });
  const sat = await p.evaluate(()=>{ const t = document.querySelector('#main').innerText; return { warn:t.includes("Firması yoxdur"), firm:!t.includes("Yeni Firma MMC") && t.includes("OK — gördüm"), dis:!!document.querySelector('[data-act="accept"][disabled]') }; });
  console.log(JSON.stringify({ok1, cases:cases.b, head, o, n0, sat}));
  if (!ok1 || !head.some(h=>h.includes("Yeni Firma MMC")) || o.n!==n0+1 || !o.firms.every(f=>f==="Yeni Firma MMC") || !o.inList || sat.warn || !sat.firm || sat.dis) errs.push("v134 failed");
  console.log('JS', errs); await br.close();
})();
