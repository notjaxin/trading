const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:1000}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').resolve(process.argv[2]||'journal.html'));await p.waitForTimeout(1500);
await p.evaluate(()=>switchTab('funded'));await p.waitForTimeout(500);
for(const i of [0,1,2]){await p.evaluate(i=>fdSelectAccount(i),i);await p.waitForTimeout(200);
 console.log(await p.evaluate(()=>['fdAccountSel','fdBanner','fdProfit','fdToGo','fdTargetPct','fdCushion','fdFloor','fdEquity','fdCons','fdConsSub'].map(id=>id+': '+(document.getElementById(id).id==='fdAccountSel'?document.getElementById(id).selectedOptions[0].text:document.getElementById(id).innerText)).join('\n')));console.log('---');}
await p.evaluate(()=>fdSelectAccount(0));await p.waitForTimeout(200);
await p.screenshot({path:'./shot.png',fullPage:false});
console.log('errors',errs);await b.close();})();
