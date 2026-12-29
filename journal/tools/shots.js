const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:950}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').resolve(process.argv[2]||'journal.html'));await p.waitForTimeout(2000);
const tabs=process.argv.slice(2);
for(const t of tabs){await p.evaluate(t=>switchTab(t),t);await p.waitForTimeout(500);
 await p.screenshot({path:`./th-${t}.png`});}
await p.evaluate(()=>gjSetTheme('ivory'));await p.evaluate(()=>switchTab('dashboard'));await p.waitForTimeout(400);
await p.screenshot({path:'./th-ivory.png'});
console.log('errors',errs);await b.close();})();
