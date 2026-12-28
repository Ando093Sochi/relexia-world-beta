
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
await b('Идти в офис').click();await b('Глобал').click();await b('Прибыть в ресторан').click();await b('Познакомиться с правилами').click();await b('Согласен').click();await b('Получить форму').click();await b('Готов к завтраку').click();await b('Начать подготовку к завтраку').click();
let before=await page.evaluate(()=>RELEXIA50.snapshot().cash);

for(let i=0;i<7;i++){
 const task=await page.evaluate(()=>RW39.restaurant7126View(RELEXIA50.snapshot()).task);
 await b(task.opts.find(o=>o.correct).label).click();
 for(const step of task.steps)await b(step.label).click();
 await root.getByRole('button',{name:i<6?'Продолжить обслуживание':/Сдать смену/}).click();
}
await page.waitForFunction(()=>RELEXIA50.snapshot().restaurant7126?.buffetReceipt7128);
let after=await page.evaluate(()=>RELEXIA50.snapshot());assert.equal(after.cash-before,after.restaurant7126.buffetReceipt7128.pay);assert.equal(after.restaurant7126.completed.length,0);
await page.reload({waitUntil:'load'});await page.waitForFunction(()=>RELEXIA50.snapshot().restaurant7126?.buffetReceipt7128);assert.equal(await page.evaluate(()=>RELEXIA50.snapshot().cash),after.cash);
assert.deepEqual(errors,[]);await ctx.close();console.log('PASS browser: career entry, first shift, real pay and saved reload');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
