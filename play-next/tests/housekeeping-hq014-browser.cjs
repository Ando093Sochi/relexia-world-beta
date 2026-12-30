const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),fs=require('node:fs');
const {prepareHousekeeping}=require('./housekeeping-hq014.cjs');
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--no-sandbox','--enable-unsafe-swiftshader']});try{
 for(const [width,shift] of [320,360,393,430].flatMap(w=>[0,1,2].map(shift=>[w,shift]))){
  const events=prepareHousekeeping(shift).log,ctx=await browser.newContext({viewport:{width,height:800},isMobile:true,hasTouch:true,deviceScaleFactor:1});
  const page=await ctx.newPage();page.setDefaultTimeout(25000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(events=>{if(!localStorage.getItem('rw50-portfolio-v1'))localStorage.setItem('rw50-portfolio-v1',JSON.stringify({version:1,events}))},events);
  const root=page.locator('.rw7142housekeeping'),b=t=>root.getByRole('button',{name:t,exact:true});
  async function open(){
   await page.waitForFunction(()=>window.RELEXIA50?.snapshot().housekeeping7142?.phase==='ready');
   await page.waitForFunction(()=>{const e=document.getElementById('rwResort');return e&&!e.hidden&&typeof e.openPlan7089==='function'});
   if(await page.locator('#rw330dialog[open]').count())await page.keyboard.press('Escape');
   for(let i=0;i<3&&!await root.isVisible();i++){
    await page.evaluate(()=>window.dispatchEvent(new Event('rw-life')));
    await root.waitFor({state:'visible',timeout:3000}).catch(()=>{});
   }
   await root.waitFor();
  }
  await page.goto(process.env.MOBILE_URL,{waitUntil:'load',timeout:60000});await open();await b('Начать смену').click();
  const read=()=>page.evaluate(()=>{let s=RELEXIA50.snapshot();return {cash:s.cash,active:s.housekeeping7142.active,completed:s.housekeeping7142.completed.length}}),q=()=>page.evaluate(()=>RW39.housekeeping7142View(RELEXIA50.snapshot()).case);
  let before=await read(),scene=await q();
  const dimensions=await root.locator('.rw7132Answers button').evaluateAll(bs=>bs.map(e=>{let r=e.getBoundingClientRect();return [r.width,r.height,e.scrollWidth,e.clientWidth]}));
  assert.equal(dimensions.length,3);assert.ok(dimensions.every(d=>Math.abs(d[0]-dimensions[0][0])<2&&Math.abs(d[1]-dimensions[0][1])<2&&d[2]<=d[3]+1));
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
  await page.waitForFunction(()=>{const img=document.querySelector('.rw7142housekeeping figure img');return img?.complete&&img.naturalWidth>0});assert.equal(await root.locator('figure img').getAttribute('src'),'art/'+scene.art+'.webp');
  if(process.env.SCREENSHOT_DIR){fs.mkdirSync(process.env.SCREENSHOT_DIR,{recursive:true});await page.screenshot({path:process.env.SCREENSHOT_DIR+'/maid-question-'+shift+'-'+width+'.png',fullPage:true})}
  await b(scene.options.find(o=>!o.correct).label).click();await b('Попробовать ещё раз').waitFor();let bad=await read();assert.equal(bad.active.errors,1);assert.equal(bad.active.index,0);assert.equal(bad.cash,before.cash);
  await page.reload({waitUntil:'load'});await open();await b('Попробовать ещё раз').waitFor();assert.deepEqual(await read(),bad);
  if(process.env.SCREENSHOT_DIR)await page.screenshot({path:process.env.SCREENSHOT_DIR+'/maid-feedback-'+shift+'-'+width+'.png',fullPage:true});
  await b('Попробовать ещё раз').click();
  for(let i=0;i<4;i++){const c=await q();await page.waitForFunction(()=>{const img=document.querySelector('.rw7142housekeeping figure img');return img?.complete&&img.naturalWidth>0});assert.equal(await root.locator('figure img').getAttribute('src'),'art/'+c.art+'.webp');if(process.env.SCREENSHOT_DIR)await page.screenshot({path:process.env.SCREENSHOT_DIR+'/maid-'+c.id+'-'+width+'.png',fullPage:true});await b(c.options.find(o=>o.correct).label).click();await b('Продолжить').click();}
  assert.equal((await read()).cash,before.cash);await root.getByRole('button',{name:/Сдать смену ·/}).click();assert.equal((await read()).completed,shift+1);assert.equal((await read()).cash,before.cash+before.active.wage);
  if(process.env.SCREENSHOT_DIR)await page.screenshot({path:process.env.SCREENSHOT_DIR+'/maid-result-'+shift+'-'+width+'.png',fullPage:true});
  assert.deepEqual(errors,[]);await ctx.close();console.log('PASS HQ-014 mobile '+width+'px shift '+(shift+1)+'; wrong, reload, complete shift, single wage, matching image, equal cards');
 }
 }finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
