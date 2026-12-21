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
  await page.locator('#rwResort [data-a="profile"]').tap();
  await page.locator('#isle .premium67profilePortrait').waitFor();
  await page.locator('#isle').getByRole('button',{name:'Внешность',exact:true}).tap();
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
  await page.locator('#isle #cancel43').tap();
  await page.locator('#rwResort [data-a="menu"]').tap();
  const menu=page.locator('#isle .premium67menu');
  await menu.waitFor();
  const quick=menu.locator('.premium67quick button');
  assert.equal(await quick.count(),6);
  assert.deepEqual(await quick.allTextContents(),['Купить землю','Сюжетная кампания','Персонаж','Смартфон','Перенос сохранения','Завершить день']);
  assert.equal(await quick.locator('svg[aria-hidden="true"] path').count(),6);
  assert.equal(new Set(await quick.locator('svg path').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('d')))).size,6);
  assert(await quick.evaluateAll(buttons=>buttons.every(b=>b.getBoundingClientRect().height>=44)));
  const groups=menu.locator('details');
  assert.equal(await groups.count(),3);
  assert(await groups.evaluateAll(nodes=>nodes.every(d=>!d.open)));
  await menu.getByText('Бизнес и недвижимость',{exact:true}).tap();
  assert.equal(await groups.first().evaluate(d=>d.open),true);
  assert(await menu.getByRole('button',{name:'Штаб и сеть отелей',exact:true}).isVisible());
  assert(await menu.evaluate(e=>e.scrollWidth<=e.clientWidth+2),'menu has horizontal overflow');
  await menu.getByText('Бизнес и недвижимость',{exact:true}).tap();
  await menu.getByRole('button',{name:'Завершить день',exact:true}).tap();
  await page.locator('#isle').getByRole('button',{name:'Завершить сутки',exact:true}).waitFor();
  assert.deepEqual(await page.evaluate(()=>({day:RELEXIA50.snapshot().day,cash:RELEXIA50.snapshot().cash})),before);
  assert.deepEqual(errors,[]);
  await context.close();
  console.log(width+'px: four portraits, compact menu icons and groups, day confirmation, no balance/day changes');
 }
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1;});
