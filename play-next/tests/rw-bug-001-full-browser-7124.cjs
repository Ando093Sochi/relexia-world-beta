const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),fs=require('node:fs');
const journal=require('../../campaign/legacy-639.json').events,n=journal.findIndex(e=>e.id==='love.trust'),events=journal.slice(0,n);
// Old regression journal had zero satiety; prepare via an actual paid meal event, not a forged save or bypassed modal.
const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8'),start=html.indexOf('const RW39=(()=>'),end=html.indexOf('</script>',start),M=require('node:vm').runInNewContext(html.slice(start,end)+';RW39',{structuredClone,window:{},console});
const loaded=M.replay(events);if(M.health7092View(loaded).needsCollapse){const meal={t:'personal399',kind:'care7074',day:loaded.day,id:'hotMeal'};assert.equal(M.health7092View(M.step(loaded,meal)).needsCollapse,false);events.push(meal)}
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--no-sandbox','--enable-unsafe-swiftshader']});try{
for(const width of [360,393,430]){
const ctx=await browser.newContext({viewport:{width,height:800},isMobile:true,hasTouch:true,deviceScaleFactor:1});
try{const page=await ctx.newPage();page.setDefaultTimeout(20000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.addInitScript(events=>{if(!localStorage.getItem('rw50-portfolio-v1'))localStorage.setItem('rw50-portfolio-v1',JSON.stringify({version:1,events}))},events);
await page.goto(process.env.MOBILE_URL,{waitUntil:'load',timeout:60000});
await page.waitForFunction(()=>window.RELEXIA50?.snapshot().foundation?.done['love.status']);
if(await page.locator('#rw330dialog[open]').count()){await page.keyboard.press('Escape');await page.locator('#rw330dialog[open]').waitFor({state:'hidden',timeout:5000});}
const before=await page.evaluate(()=>RELEXIA50.snapshot());
const open=page.locator('#rwResort [data-a="lifeStory"]:visible').first();await open.tap();
const body=page.locator('#isle [data-foundation="love.shift"]:visible').first();await body.waitFor();
assert.equal(await body.locator('.rw7092tools,.rw7092toolList,.rw7120Group').count(),0);
assert(!/Редактор ищет|Другие дела|Другие истории|Дела и встречи/.test(await body.innerText()));
const choices=body.locator('.q69-choices>button');assert(await choices.count()>=2);
const stage=page.locator('#isle .rw7123Uncropped:visible').first();await stage.waitFor();const img=stage.locator('img.rw7063sceneArt');await img.waitFor();
await img.evaluate(img=>img.decode());
const geom=await img.evaluate(img=>{const r=img.getBoundingClientRect(),s=getComputedStyle(img),p=img.parentElement.getBoundingClientRect();return {fit:s.objectFit,position:s.position,top:r.top,bottom:r.bottom,parentTop:p.top,parentBottom:p.bottom,naturalWidth:img.naturalWidth,naturalHeight:img.naturalHeight,width:r.width,height:r.height}});assert.equal(geom.fit,'contain');assert(geom.naturalWidth>0&&geom.naturalHeight>0&&geom.height>0&&geom.top>=geom.parentTop-1&&geom.bottom<=geom.parentBottom+1,JSON.stringify(geom));
const boxes=await choices.evaluateAll(bs=>bs.map(b=>{const r=b.getBoundingClientRect(),label=b.querySelector('.rw7123AnswerText'),l=label?.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,l:l&&{x:l.x,y:l.y,right:l.right,bottom:l.bottom},right:r.right,bottom:r.bottom}}));assert(boxes.every(b=>b.w>=44&&b.h>=44&&b.l&&b.l.x>=b.x-1&&b.l.right<=b.right+1&&b.l.bottom<=b.bottom+1),JSON.stringify(boxes));assert(Math.abs(boxes[0].y-boxes[1].y)<1&&boxes[1].x>boxes[0].x);
const after=await page.evaluate(()=>RELEXIA50.snapshot());assert.equal(after.cash,before.cash);assert.equal(after.foundation.done['love.trust'].variant,'retired7124');
if(width===393&&process.env.RW_SCREENSHOT)await page.screenshot({path:process.env.RW_SCREENSHOT});
await body.locator('[data-answer="rest"]').tap();await page.waitForFunction(()=>RELEXIA50.snapshot().foundation.done['love.shift']?.choice==='rest');
assert.equal((await page.evaluate(()=>RELEXIA50.snapshot())).cash,before.cash);
assert.deepEqual(errors,[]);
console.log('PASS full game '+width+'px: task auto-retired, real next scene, no unrelated drawer, complete art, responsive choices and actual answer');
}finally{await ctx.close()}}
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});