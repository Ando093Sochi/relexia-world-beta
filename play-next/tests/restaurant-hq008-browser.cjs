const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
const {prepare}=require('./restaurant-hq008.cjs');
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--no-sandbox','--enable-unsafe-swiftshader']});try{
 for(const [hotel,width] of [['global',393],['lazur',393],['global',320],['lazur',360],['lazur',430]]){
  const events=prepare(hotel).log,ctx=await browser.newContext({viewport:{width,height:800},isMobile:true,hasTouch:true,deviceScaleFactor:1});
  const page=await ctx.newPage();page.setDefaultTimeout(25000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(events=>{if(!localStorage.getItem('rw50-portfolio-v1'))localStorage.setItem('rw50-portfolio-v1',JSON.stringify({version:1,events}))},events);
  const root=page.locator('.rw7126restaurant'),b=t=>root.getByRole('button',{name:t,exact:true});
  async function open(){
   await page.waitForFunction(()=>window.RELEXIA50?.snapshot().restaurant7126?.active?.id==='waiter_alacarte-D6');
   await page.waitForFunction(()=>{const e=document.getElementById('rwResort');return e&&!e.hidden&&typeof e.openPlan7089==='function'});
   if(await page.locator('#rw330dialog[open]').count())await page.keyboard.press('Escape');
   // Startup may restore the map after the job panel initially opens. Use the same
   // visible bottom-bar navigation as a player, and re-check the live UI.
   for(let i=0;i<3&&!await root.isVisible();i++){
    const resume=page.getByRole('button',{name:/Ресторан · стажировка|Продолжить ресторанную стажировку/}).filter({visible:true}).first();
    const work=page.getByText('Работа',{exact:true}).filter({visible:true}).first();
    try{
     if(await resume.isVisible())await resume.click({timeout:3000});
     else if(await work.isVisible())await work.click({timeout:3000});
     else await page.evaluate(()=>window.dispatchEvent(new Event('rw-jobs')));
     await root.waitFor({state:'visible',timeout:3000}).catch(()=>{});
    }catch(e){if(i===2){console.error('Resume UI diagnostics',await page.locator('body').innerText().then(x=>x.slice(-3000)));throw e;}}
   }
   await root.waitFor();
  }
  await page.goto(process.env.MOBILE_URL,{waitUntil:'load',timeout:60000});await open();
  const scene=await page.evaluate(()=>RW39.restaurant7126View(RELEXIA50.snapshot()).scene7137),label='Уточнить состав блюда и риск попадания аллергена',read=()=>page.evaluate(()=>{let s=RELEXIA50.snapshot();return {rep:s.restaurant7138Career?.waiter?.rep??70,steps:s.restaurant7126.active?.steps,cash:s.cash,completed:s.restaurant7126.completed.length}});
  assert.equal(scene.options.find(o=>o.correct).label,label);let before=await read();
  const dimensions=await root.locator('.rw7132Answers button').evaluateAll(bs=>bs.map(e=>{let r=e.getBoundingClientRect();return [r.width,r.height,e.scrollWidth,e.clientWidth]}));assert.equal(dimensions.length,3);assert.ok(dimensions.every(d=>Math.abs(d[0]-dimensions[0][0])<2&&Math.abs(d[1]-dimensions[0][1])<2&&d[2]<=d[3]+1));
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
  await b(scene.options.find(o=>!o.correct).label).click();await root.locator('.rw7134coach[data-correct=false]').waitFor();assert.match(await root.innerText(),/общую посуду|общей посуд[уы]/);assert.match(await root.innerText(),/Это неправильно\. Подумай ещё/);
  let bad=await read();assert.equal(bad.rep,before.rep-2);assert.equal(bad.steps,before.steps);assert.equal(bad.cash,before.cash);
  await page.reload({waitUntil:'load'});await open();await root.locator('.rw7134coach[data-correct=false]').waitFor();assert.deepEqual(await read(),bad);
  await b('Попробовать ещё раз').click();await b(label).click();await root.locator('.rw7134coach[data-correct=true]').waitFor();assert.match(await root.innerText(),/общую посуду|общей посуд[уы]/);assert.equal((await read()).rep,bad.rep+1);await b('Продолжить').click();
  assert.equal((await read()).steps,before.steps+1);assert.equal((await read()).cash,before.cash);
  const last=await page.evaluate(()=>RW39.restaurant7126View(RELEXIA50.snapshot()).scene7137);await b(last.options.find(o=>o.correct).label).click();await b('Продолжить').click();
  assert.equal((await read()).cash,before.cash);
  // Native model test separately verifies one complete wage and duplicate rejection.
  assert.deepEqual(errors,[]);await ctx.close();console.log('PASS HQ-008 mobile '+hotel+' '+width+'px; wrong, reload, correct, actions, no advance wage');
 }
 }finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
