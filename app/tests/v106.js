const { chromium, devices } = require('playwright'); const fs=require('fs'), path=require('path');
const HELPER = eval('(' + fs.readFileSync(path.join(__dirname,'helper.txt'),'utf8').replace(/^const HELPER = /,'').replace(/;\s*$/,'') + ')');
(async()=>{ const br=await chromium.launch(); const p=await (await br.newContext({...devices['Pixel 7']})).newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://127.0.0.1:8799/app/index.html'); await p.evaluate(()=>localStorage.clear()); await p.reload(); await p.waitForTimeout(2700); await p.evaluate(HELPER);
 const id = await p.evaluate(()=>{ V.reset(); const o = V.order({ status:"yolda", eta:plusDays(3), supplier:"NH, Təchizatçı, Altınoğlu", items:[["dolğu qaragilə","18 kq",{sup:"NH",eta:plusDays(3)}],["yumru düyü","15 kq",{sup:"Təchizatçı",eta:plusDays(4)}],["Marcipan ağ","72 kq",{sup:"Altınoğlu",eta:plusDays(3)}],["rezak bıçaq","10 əd",{sup:"Təchizatçı",eta:plusDays(4)}]] });
   o.created = plusDays(-1)+"T13:51:00.000Z"; window.O=o; role="Anbar"; tab="orders"; oq="#"+o.id; fullSet.add(o.id); render(); return o.id; });
 for (const [k,v] of [[0,"0"],[1,"0"],[2,"72"],[3,"0"]]) { await p.fill('#got-'+id+'-'+k, v); await p.dispatchEvent('#got-'+id+'-'+k,'change'); }
 await p.click('[data-act="receive"][data-id="'+id+'"]'); await p.waitForTimeout(200);
 const r = await p.evaluate(()=>{ const out = { status:O.status, recv:!!O.recvDone, items:O.items.map(i=>pname(i.pid)+":"+i.got+":"+(problem(O,i)||"ok")) };
   for (const s of ["tam","gelmeyen","az","hamisi","aktiv"]) { osec=s; oq=""; owk=null; render(); out[s] = document.querySelector('#main').innerText.includes("Marcipan") || document.querySelector('#main').innerText.includes("qaragilə"); }
   out.alerts = S.alerts.slice(0,3).map(a=>a.to.join(",")+": "+a.title); return out; });
 console.log(JSON.stringify(r,null,1)); if (!r.recv || !r.tam || !r.gelmeyen) errs.push('v106 failed'); console.log('JS', errs); await br.close(); })();
