const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--no-sandbox','--enable-unsafe-swiftshader']});try{
const ctx=await browser.newContext({viewport:{width:393,height:800},isMobile:true,hasTouch:true,deviceScaleFactor:1});
const page=await ctx.newPage();page.setDefaultTimeout(25000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
const events=[{t:'start330'},{t:'journey330',kind:'choose',day:1,path:'team'},...['select:lazur:waiter_alacarte','terms:yes','uniform:get','start:shift'].map(str=>{const i=str.indexOf(':');return {t:'restaurant7126',kind:str.slice(0,i),choice:str.slice(i+1),day:1}})];
await page.addInitScript(events=>{if(!localStorage.getItem('rw50-portfolio-v1'))localStorage.setItem('rw50-portfolio-v1',JSON.stringify({version:1,events}))},events);
await page.goto(process.env.MOBILE_URL,{waitUntil:'load',timeout:60000});
await page.waitForFunction(()=>window.RELEXIA50?.snapshot().restaurant7126?.active?.id==='waiter_alacarte-D1');
await page.waitForFunction(()=>{const e=document.getElementById('rwResort');return e&&!e.hidden&&typeof e.openPlan7089==='function'});
if(await page.locator('#rw330dialog[open]').count())await page.keyboard.press('Escape');
const root=page.locator('.rw7126restaurant'),b=t=>root.getByRole('button',{name:t,exact:true});
if(!await root.isVisible()){await page.evaluate(()=>window.dispatchEvent(new Event('rw-jobs')));const button=page.getByRole('button',{name:/Ресторан · стажировка|Продолжить ресторанную стажировку/}).first();if(!await root.isVisible())await button.click();}
await root.waitFor();
const initial=await page.evaluate(()=>RW39.restaurant7126View(RELEXIA50.snapshot()).scene7137);
await b(initial.options.find(o=>!o.correct).label).click();await root.locator('.rw7134coach[data-correct=false]').waitFor();assert.match(await root.innerText(),/Это неправильно\. Подумай ещё/);assert.match(await root.innerText(),/Репутация: -2 · 68\/100/);
await b('Попробовать ещё раз').click();assert.match(await root.innerText(),/Репутация официанта: 68\/100/);await b(initial.options.find(o=>o.correct).label).click();await root.locator('.rw7134coach[data-correct=true]').waitFor();assert.match(await root.innerText(),/Правильно!/);assert.match(await root.innerText(),/Репутация: \+1 · 69\/100/);await b('Продолжить').click();assert.equal(await page.evaluate(()=>RELEXIA50.snapshot().restaurant7126.active.steps),1);assert.deepEqual(errors,[]);await ctx.close();console.log('PASS alacarte mobile feedback and immediate reputation');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
