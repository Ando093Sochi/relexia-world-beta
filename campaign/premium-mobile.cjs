const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,args:['--no-sandbox']});
 try{
 for(const width of [320,360,390,430]){
  const context=await browser.newContext({viewport:{width,height:800},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  const page=await context.newPage();page.setDefaultTimeout(15000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(process.env.MOBILE_URL,{waitUntil:'load',timeout:45000});
  await page.locator('#rw330dialog[open] [data-choice=guest]').tap();
  const before=await page.evaluate(()=>({day:RELEXIA50.snapshot().day,cash:RELEXIA50.snapshot().cash}));
  await page.evaluate(()=>document.getElementById('face').click());
  const editor=page.locator('#isle .premium67');
  await editor.waitFor();
  assert.equal(await editor.locator('.premium67builds button').count(),4);
  await editor.getByRole('button',{name:'Очень крупный',exact:true}).tap();
  assert.equal(await editor.locator('.premium67portrait').getAttribute('data-build'),'3');
  assert.equal(await editor.getByRole('button',{name:'Очень крупный',exact:true}).getAttribute('aria-pressed'),'true');
  await editor.getByRole('button',{name:'Детали мира',exact:true}).tap();
  await editor.getByRole('button',{name:'Одежда 6',exact:true}).tap();
  assert.equal(await editor.getByRole('button',{name:'Одежда 6',exact:true}).getAttribute('aria-pressed'),'true');
  await editor.getByRole('button',{name:'Сохранить',exact:true}).tap();
  await page.reload({waitUntil:'load'});
  await page.evaluate(()=>document.getElementById('face').click());
  await editor.waitFor();
  assert.equal(await editor.locator('.premium67portrait').getAttribute('data-build'),'3');
  assert.equal(await page.evaluate(async()=>{const image=new Image();image.src=new URL('art/hero-portraits.webp',location.href);await image.decode();return image.naturalWidth}),320);
  assert(await editor.evaluate(e=>e.scrollWidth<=e.clientWidth+2),'editor has horizontal overflow');
  assert.deepEqual(await page.evaluate(()=>({day:RELEXIA50.snapshot().day,cash:RELEXIA50.snapshot().cash})),before);
  assert.deepEqual(errors,[]);
  await context.close();
  console.log(width+'px: four portraits, old appearance settings, persistence, no balance/day changes');
 }
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1;});
