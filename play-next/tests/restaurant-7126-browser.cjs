
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--no-sandbox','--enable-unsafe-swiftshader']});try{
const ctx=await browser.newContext({viewport:{width:393,height:800},isMobile:true,hasTouch:true,deviceScaleFactor:1});
const page=await ctx.newPage();page.setDefaultTimeout(25000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
const events=[{t:'start330'},{t:'journey330',kind:'choose',day:1,path:'team'}];
await page.addInitScript(events=>{if(!localStorage.getItem('rw50-portfolio-v1'))localStorage.setItem('rw50-portfolio-v1',JSON.stringify({version:1,events}))},events);
await page.goto(process.env.MOBILE_URL,{waitUntil:'load',timeout:60000});
await page.waitForFunction(()=>window.RELEXIA50?.snapshot().journey330?.path==='team');
if(await page.locator('#rw330dialog[open]').count())await page.keyboard.press('Escape');
const open=async()=>{await page.evaluate(()=>window.dispatchEvent(new Event('rw-jobs')));await page.getByRole('button',{name:/Ресторан · стажировка|Продолжить ресторанную стажировку/}).first().click();await page.locator('.rw7126restaurant').waitFor()};
await open();const root=page.locator('.rw7126restaurant'),b=t=>root.getByRole('button',{name:t,exact:true});
await b('Глобал · Официант · à la carte').click();await b('Согласен').click();await b('Получить форму').click();await b('Начать рабочую смену').click();
let before=await page.evaluate(()=>RELEXIA50.snapshot().cash);
await b('Заменить бокал и проверить приборы').click();await b('Убрать грязный бокал').click();await b('Принести чистый бокал').click();await b('Проверить сервировку').click();
await root.getByRole('button',{name:/Сдать смену/}).click();await page.waitForFunction(()=>RELEXIA50.snapshot().restaurant7126?.completed.length===1);
let after=await page.evaluate(()=>RELEXIA50.snapshot());assert.equal(after.cash-before,after.restaurant7126.completed[0].pay);
await page.reload({waitUntil:'load'});await page.waitForFunction(()=>RELEXIA50.snapshot().restaurant7126?.completed.length===1);assert.equal(await page.evaluate(()=>RELEXIA50.snapshot().cash),after.cash);
assert.deepEqual(errors,[]);await ctx.close();console.log('PASS browser: career entry, first shift, real pay and saved reload');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
