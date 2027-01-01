const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),fs=require('node:fs');
const {prepareHousekeeping}=require('./housekeeping-hq014.cjs');
const {M}=require('./restaurant-hq008.cjs');
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--no-sandbox','--enable-unsafe-swiftshader']});try{
 const p=prepareHousekeeping(3),events=[...p.log,{t:'housekeeping7142',kind:'finish',choice:'confirm',day:p.s.day},{t:'houseman7144',kind:'open',choice:'yes',day:p.s.day},{t:'houseman7144',kind:'office',choice:'ritsa',day:p.s.day},{t:'houseman7144',kind:'defer',choice:'later',day:p.s.day}];
 for(const width of [320,360,393,430]){
  const ctx=await browser.newContext({viewport:{width,height:800},isMobile:true,hasTouch:true,deviceScaleFactor:1});
  const page=await ctx.newPage();page.setDefaultTimeout(25000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(events=>{if(!localStorage.getItem('rw50-portfolio-v1'))localStorage.setItem('rw50-portfolio-v1',JSON.stringify({version:1,events}))},events);
  
  const area=page.locator('.rw7142housekeeping'),b=t=>area.getByRole('button',{name:t,exact:true});
  async function open(required){
   await page.waitForFunction(()=>window.RELEXIA50?.snapshot().housekeeping7142?.phase==='finished');
   await page.waitForFunction(()=>{const e=document.getElementById('rwResort');return e&&!e.hidden});
   if(await page.locator('#rw330dialog[open]').count())await page.keyboard.press('Escape');
   for(let i=0;i<5;i++){
    if(await b(required).isVisible()){await page.waitForTimeout(500);if(await b(required).isVisible())return;}
    const resume=page.getByRole('button',{name:/Хаусмен и прачечная · стажировка/}).filter({visible:true}).first();
    const tasks=page.getByRole('button',{name:'Задания',exact:true}).filter({visible:true}).first();
    if(await resume.isVisible())await resume.click();else if(await tasks.isVisible())await tasks.click();else await page.waitForTimeout(500);
   }
   await b(required).waitFor();
  }
  await page.goto(process.env.MOBILE_URL,{waitUntil:'load',timeout:60000});
  await open('Да, продолжим!');await b('Да, продолжим!').click();await b('Получить форму и план').click();await b('Начать смену').click();
  const read=()=>page.evaluate(()=>{const s=RELEXIA50.snapshot();return {cash:s.cash,food:s.personal399.food,energy:s.personal399.energy,mood:s.personal399.mood,active:s.houseman7144.active}}),q=()=>page.evaluate(()=>RW39.houseman7144View(RELEXIA50.snapshot()).case);
  const before=await read(),scene=await q(),dimensions=await area.locator('.rw7132Answers button').evaluateAll(bs=>bs.map(e=>{const r=e.getBoundingClientRect();return [r.width,r.height,e.scrollWidth,e.clientWidth]}));
  assert.equal(dimensions.length,3);assert.ok(dimensions.every(d=>Math.abs(d[0]-dimensions[0][0])<2&&Math.abs(d[1]-dimensions[0][1])<2&&d[2]<=d[3]+1));
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
  assert.equal(await area.locator('[data-art-pending]').count(),0);assert.equal(await area.locator('.rw7144approved img').count(),1);await area.locator('.rw7144approved img').evaluate(e=>e.decode());
  await b(scene.options.find(o=>!o.correct).label).click();await b('Попробовать ещё раз').waitFor();
  assert.equal((await read()).active.errors,1);await b('Попробовать ещё раз').click();
  await b(scene.options.find(o=>o.correct).label).click();await b('Продолжить').click();const after=await read();assert.equal(after.energy,before.energy-4);assert.equal(after.food,before.food-2);assert.equal(after.cash,before.cash);
  const next=await q();await page.reload({waitUntil:'load'});await open(next.options[0].label);assert.deepEqual(await read(),after);
  if(process.env.SCREENSHOT_DIR){fs.mkdirSync(process.env.SCREENSHOT_DIR,{recursive:true});await page.screenshot({path:process.env.SCREENSHOT_DIR+'/houseman-'+width+'.png'})}
  assert.deepEqual(errors,[]);await ctx.close();console.log('PASS mobile houseman '+width+'px; automatic route, wrong retry, progressive needs, reload, equal cards, approved loaded visual');
 }
 }finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
