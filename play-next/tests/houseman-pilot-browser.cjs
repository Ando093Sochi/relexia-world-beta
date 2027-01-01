const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),fs=require('node:fs');
const {prepareHousekeeping}=require('./housekeeping-hq014.cjs');
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']});try{
 const p=prepareHousekeeping(3),events=[...p.log,{t:'housekeeping7142',kind:'finish',choice:'confirm',day:p.s.day}];
 for(const width of (process.env.WIDTHS||'320,360,393,430').split(',').map(Number)){
  const ctx=await browser.newContext({viewport:{width,height:800},isMobile:true,hasTouch:true,deviceScaleFactor:1});
  const page=await ctx.newPage();page.setDefaultTimeout(20000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(events=>{if(!localStorage.getItem('rw50-portfolio-v1'))localStorage.setItem('rw50-portfolio-v1',JSON.stringify({version:1,events}))},events);
  const area=page.locator('.rw7142housekeeping'),b=t=>area.getByRole('button',{name:t,exact:true});
  async function open(required){
   await page.waitForFunction(()=>window.RELEXIA50?.snapshot().housekeeping7142?.phase==='finished');
   await page.waitForFunction(()=>{const e=document.getElementById('rwResort');return e&&!e.hidden});
   if(await page.locator('#rw330dialog[open]').count())await page.keyboard.press('Escape');
   for(let i=0;i<5;i++){
    if(await b(required).isVisible()){await page.waitForTimeout(300);if(await b(required).isVisible())return;}
    const resume=page.getByRole('button',{name:/Хаусмен и прачечная · (стажировка|карьера)/}).filter({visible:true}).first();
    const tasks=page.getByRole('button',{name:'Задания',exact:true}).filter({visible:true}).first();
    if(await resume.isVisible())await resume.click();else if(await tasks.isVisible())await tasks.click();else await page.waitForTimeout(300);
   }await b(required).waitFor();
  }
  const read=()=>page.evaluate(()=>{const s=RELEXIA50.snapshot();return {day:s.day,cash:s.cash,food:RW39.personal399State(s).food,energy:RW39.personal399State(s).energy,mood:RW39.personal399State(s).mood,active:s.houseman7144.active,pilot:s.houseman7144.pilot,completed:s.houseman7144.completed}}),q=()=>page.evaluate(()=>RW39.houseman7144View(RELEXIA50.snapshot()).case);
  const checkLayout=async()=>{assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);const dims=await area.locator('.rw7132Answers').evaluateAll(gs=>gs.map(g=>[...g.querySelectorAll('button')].map(e=>{const r=e.getBoundingClientRect();return [r.width,r.height,e.scrollWidth,e.clientWidth]})));assert(dims.every(ds=>ds.every(d=>Math.abs(d[0]-ds[0][0])<2&&Math.abs(d[1]-ds[0][1])<2&&d[2]<=d[3]+1)))};
  async function snap(name){if(process.env.SCREENSHOT_DIR){fs.mkdirSync(process.env.SCREENSHOT_DIR,{recursive:true});await page.screenshot({path:process.env.SCREENSHOT_DIR+'/'+name+'-'+width+'.png'})}}
  await page.goto(process.env.MOBILE_URL,{waitUntil:'load',timeout:60000});
  await open('Да, давай попробуем!');await checkLayout();await snap('offer');
  assert.equal(await b('Начать ежедневную карьеру').count(),0);assert.equal(await b('Начать стажировку').count(),0);
  assert(!/пилот|соперники|кадров утверждены|тест механики/i.test(await area.innerText()));
  assert.equal(await b('Своя квартира').count(),0);
  const old=await page.evaluate(()=>JSON.stringify(RELEXIA50.snapshot()));
  await b('Какая зарплата?').click();assert.match(await area.innerText(),/получишь.*RC/);assert.equal(await page.evaluate(()=>JSON.stringify(RELEXIA50.snapshot())),old);
  await b('Да, давай попробуем!').click();await b('Поехать в Рицу').click();await b('Получить форму и план').click();
  assert.equal(await b('Своя квартира').count(),0);await checkLayout();await snap('career');
  const quote=await page.evaluate(()=>RW39.houseman7144View(RELEXIA50.snapshot()).quote);await b('Начать смену').click();const before=await read();assert.equal(before.active.training,true);assert.equal(before.active.wage,quote,'displayed shift quote must match locked wage, including earlier saves without vitals');
  for(let i=0;i<4;i++){const scene=await q();assert(scene);await checkLayout();assert.equal(await area.locator('[data-art-pending]').count(),0);assert.equal(await area.locator('.rw7144approved img').count(),1);await area.locator('.rw7144approved img').evaluate(e=>e.decode());
   if(i===0){for(const wrong of scene.options.filter(o=>!o.correct)){await b(wrong.label).click();await b('Попробовать ещё раз').click()}assert.equal((await read()).active.errors,2);await snap('question')}
   await b(scene.options.find(o=>o.correct).label).click();await b('Продолжить').click();
   if(i===0){const after=await read();assert.equal(after.energy,before.energy-4);const next=await q();await page.reload({waitUntil:'load'});await open(next.options[0].label);assert.deepEqual(await read(),after)}
  }
  const active=await read();assert.equal(active.cash,before.cash);assert.equal(await q(),null);
  await area.getByRole('button',{name:/^Сдать смену ·/}).click();const done=await read();assert.equal(done.cash-before.cash,done.completed[0].pay);assert.equal(done.completed.length,1);assert.equal(done.energy,active.energy);await b('Поблагодарить наставника').click();await area.getByText('Моё развитие и цели',{exact:true}).click();await b('Своя квартира').click();assert.equal((await read()).pilot.goal,'home');const event=await read();assert.equal(event.completed[0].dailyChoice,'thanks');assert.equal(event.mood,Math.min(100,done.mood+4));assert.equal(await b('Поблагодарить наставника').count(),0);
  await checkLayout();await snap('result');
  await page.reload({waitUntil:'load'});await open('Завершить день');assert.deepEqual(await read(),event);assert.equal(await area.getByRole('button',{name:/^Сдать смену ·/}).count(),0);
  await b('Завершить день').click();await page.locator('[data-night-action=finish]').click();
  await page.waitForFunction(day=>RELEXIA50.snapshot().day===day+1,event.day);
  await page.getByRole('button',{name:'Начать день '+(event.day+1),exact:true}).click();
  await open('Начать смену');await b('Начать смену').click();const nextWork=await read();assert.equal(nextWork.active.training,false);assert(nextWork.active.wage>done.completed[0].pay);assert.equal((await q()).id,'collect');
  await checkLayout();assert.deepEqual(errors,[]);await ctx.close();console.log('PASS '+width+'px pilot: goal, full shift, both wrong answers, reload, one pay/event, real next-day transition, full wage and new case, layout');
 }
 }finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
