
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--no-sandbox','--enable-unsafe-swiftshader']});try{
const ctx=await browser.newContext({viewport:{width:393,height:800},isMobile:true,hasTouch:true,deviceScaleFactor:1});
const page=await ctx.newPage();page.setDefaultTimeout(25000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
const events=[{t:'start330'},{t:'journey330',kind:'choose',day:1,path:'team'}];
await page.addInitScript(events=>{if(!localStorage.getItem('rw50-portfolio-v1'))localStorage.setItem('rw50-portfolio-v1',JSON.stringify({version:1,events}))},events);
await page.goto(process.env.MOBILE_URL,{waitUntil:'load',timeout:60000});
await page.waitForFunction(()=>window.RELEXIA50?.snapshot().journey330?.path==='team');
await page.waitForFunction(()=>{const e=document.getElementById('rwResort');return e&&!e.hidden&&typeof e.openPlan7089==='function'});
if(await page.locator('#rw330dialog[open]').count())await page.keyboard.press('Escape');
const open=async()=>{const button=page.getByRole('button',{name:/Ресторан · стажировка|Продолжить ресторанную стажировку/}).first();for(let attempt=0;attempt<3;attempt++){await page.evaluate(()=>window.dispatchEvent(new Event('rw-jobs')));try{await button.waitFor({state:'visible',timeout:6000});await button.click();await page.locator('.rw7126restaurant').waitFor();return}catch(e){if(attempt===2){console.error('Career entry diagnostic',await page.evaluate(()=>{const s=RELEXIA50.snapshot();return {day:s.day,route:RW39.route701(s),available:RW39.restaurant7126View(s).available,body:document.getElementById('isle')?.innerText?.slice(0,2000)}}));throw e}}}};
await open();const root=page.locator('.rw7126restaurant'),b=t=>root.getByRole('button',{name:t,exact:true});
await b('Идти в офис').click();await b(process.env.RESTAURANT_HOTEL==='lazur'?'Лазурь':'Глобал').click();await b('Прибыть в ресторан').click();await b('Познакомиться с правилами').click();await b('Согласен').click();await b('Получить форму').click();await b('Готов к завтраку').click();await b('Начать подготовку к завтраку').click();
let before=await page.evaluate(()=>RELEXIA50.snapshot().cash);

const lazur=process.env.RESTAURANT_HOTEL==='lazur';
const checkImage=async i=>{const im=root.locator('.rw7135scene img');await im.waitFor();await im.evaluate(e=>e.decode());assert.ok((await im.getAttribute('src')).endsWith('restaurant7136-lazur-buffet-d'+i+'.webp'));assert.equal(await im.evaluate(e=>e.naturalWidth),760);};
for(let i=0;i<7;i++){
 if(lazur)await checkImage(i+1);
 const task=await page.evaluate(()=>RW39.restaurant7126View(RELEXIA50.snapshot()).task);
 const initial=await page.evaluate(()=>RW39.restaurant7126View(RELEXIA50.snapshot()).scene7137);assert.equal(initial.kind,'decision7137');
 await b(initial.options.find(o=>!o.correct).label).click();await root.locator('.rw7134coach[data-correct=false]').waitFor();assert.match(await root.locator('.rw7134coach').innerText(),/Правильно:/);await b('Понял, исправлюсь').click();
 await b(initial.options.find(o=>o.correct).label).click();await b('Продолжить').click();
 if(lazur&&i===3){await checkImage(4);const saved=await page.evaluate(()=>{const s=RELEXIA50.snapshot();return {cash:s.cash,day:s.day,active:s.restaurant7126.active}});await page.reload({waitUntil:'load'});await page.waitForFunction(()=>window.RELEXIA50?.snapshot().restaurant7126?.active?.buffetIndex===3);await page.waitForFunction(()=>{const e=document.getElementById('rwResort');return e&&!e.hidden&&typeof e.openPlan7089==='function'});if(await page.locator('#rw330dialog[open]').count())await page.keyboard.press('Escape');await open();await checkImage(4);assert.deepEqual(await page.evaluate(()=>{const s=RELEXIA50.snapshot();return {cash:s.cash,day:s.day,active:s.restaurant7126.active}}),saved); }
 for(let j=1;j<=2;j++){const scene=await page.evaluate(()=>RW39.restaurant7126View(RELEXIA50.snapshot()).scene7137);assert.equal(scene.kind,'action7137');assert.equal(scene.options.length,3);assert.notEqual(scene.prompt,initial.prompt);assert.equal(await root.locator('.rwTaskPrompt').innerText(),scene.prompt);if(i===3){await b(scene.options.find(o=>!o.correct).label).click();await root.locator('.rw7134coach[data-correct=false]').waitFor();await b('Понял, исправлюсь').click();}await b(scene.options.find(o=>o.correct).label).click();await b('Продолжить').click()}
 await root.getByRole('button',{name:i<6?'Продолжить обслуживание':/Сдать смену/}).click();
}
await page.waitForFunction(()=>RELEXIA50.snapshot().restaurant7126?.buffetReceipt7128);
if(lazur)await checkImage(8);
let after=await page.evaluate(()=>RELEXIA50.snapshot());assert.equal(after.cash-before,after.restaurant7126.buffetReceipt7128.pay);assert.equal(after.restaurant7126.completed.length,0);
const result=after.restaurant7126.assessment7138;assert.equal(result.errors,9);assert.equal(result.grade,'Неудовлетворительно');assert.equal(result.delta,-5);assert.match(await root.locator('.rw7138result').innerText(),/Ошибок\s*9/);
await b('Принять оценку').click();await root.getByRole('heading',{name:'Дополнительная стажировка'}).waitFor();
const review=await page.evaluate(()=>RELEXIA50.snapshot().restaurant7126.assessment7138.review);await b(review.options.find(o=>!o.correct).label).click();await b('Понял, исправлюсь').click();await b(review.options.find(o=>o.correct).label).click();await b('Завершить обучение').click();
assert.equal(await page.evaluate(()=>RELEXIA50.snapshot().restaurant7126.professionalRep7138),65);assert.equal(await page.evaluate(()=>RELEXIA50.snapshot().cash),after.cash);assert.equal(await page.evaluate(()=>RELEXIA50.snapshot().restaurant7126.assessment7138.trainingDone),true);
await page.reload({waitUntil:'load'});await page.waitForFunction(()=>RELEXIA50.snapshot().restaurant7126?.buffetReceipt7128);assert.equal(await page.evaluate(()=>RELEXIA50.snapshot().cash),after.cash);
assert.deepEqual(errors,[]);await ctx.close();console.log('PASS browser: career entry, first shift, real pay and saved reload');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
