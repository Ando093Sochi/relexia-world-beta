
const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),j=require('../../campaign/legacy-639.json').events;
const n=j.findIndex(e=>e.id==='love.house'),log=[...j.slice(0,n),{...j[n],choice:'later'}];
// Historical fixture had zero satiety; use the game's real food action before opening its next task.
const html=require('node:fs').readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8'),start=html.indexOf('const RW39=(()=>'),end=html.indexOf('</script>',start),M=require('node:vm').runInNewContext(html.slice(start,end)+';RW39',{structuredClone,window:{},console});
const loaded=M.replay(log);if(M.health7092View(loaded).needsCollapse){const meal={t:'personal399',kind:'care7074',day:loaded.day,id:'hotMeal'};assert.equal(M.health7092View(M.step(loaded,meal)).needsCollapse,false);log.push(meal)}

(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--no-sandbox','--enable-unsafe-swiftshader']});try{
 const ctx=await browser.newContext({viewport:{width:393,height:800},isMobile:true,hasTouch:true,deviceScaleFactor:1});
 const page=await ctx.newPage();page.setDefaultTimeout(25000);
 await page.addInitScript(events=>{if(!localStorage.getItem('rw50-portfolio-v1'))localStorage.setItem('rw50-portfolio-v1',JSON.stringify({version:1,events}))},log);
 await page.goto(process.env.MOBILE_URL,{waitUntil:'load',timeout:60000});
 await page.waitForFunction(()=>window.RELEXIA50?.snapshot().foundation?.done['love.house']?.choice==='later');
 if(await page.locator('#rw330dialog[open]').count())await page.keyboard.press('Escape');
 await page.evaluate(()=>window.dispatchEvent(new Event('rw-life')));
 const offer=page.locator('[data-restaurant7127="offer"]');await offer.waitFor();
 assert.match(await offer.innerText(),/Ресторанная стажировка/);
 const cash=await page.evaluate(()=>RELEXIA50.snapshot().cash);
 await offer.getByRole('button',{name:'Перейти к стажировке'}).click();
 const root=page.locator('.rw7126restaurant');await root.getByRole('button',{name:'Глобал · Официант · à la carte'}).click();
 await page.reload({waitUntil:'load'});await page.waitForFunction(()=>window.RELEXIA50?.snapshot().restaurant7126?.stage==='terms');
 if(await page.locator('#rw330dialog[open]').count())await page.keyboard.press('Escape');
 await page.evaluate(()=>window.dispatchEvent(new Event('rw-life')));
 await root.getByRole('button',{name:'Согласен'}).waitFor();
 assert.equal(await page.evaluate(()=>RELEXIA50.snapshot().cash),cash);
 assert.equal(await page.evaluate(()=>RELEXIA50.snapshot().foundation.done['love.budget']),undefined);
 await ctx.close();console.log('PASS browser: postponement -> restaurant -> reload, budget remains pending');
 }finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
