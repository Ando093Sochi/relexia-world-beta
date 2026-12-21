const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const legacy=require('./legacy-635.json');
const url=process.env.MOBILE_URL;
const key='rw50-portfolio-v1';

async function test(browser,route,width){
 const context=await browser.newContext({viewport:{width,height:800},isMobile:true,hasTouch:true,serviceWorkers:'allow'});
 const errors=[],failed=[];
 try{
  const page=await context.newPage();page.setDefaultTimeout(12000);
  page.on('pageerror',err=>errors.push(err.message));
  page.on('response',r=>{if(r.status()>=400)failed.push(r.url())});
  if(route==='helped')await page.addInitScript(({key,legacy})=>{
   if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(legacy));
  },{key,legacy});
  await page.goto(new URL('mobile-release.json',url).href);
  await page.evaluate(async url=>{
   await caches.open('rw-graphics-mobile57-'+url+'-63.5-campaign');
   await caches.open('unrelated-preview');
  },url);
  await page.goto(url);
  const tap=selector=>page.locator(selector).first().tap();
  const phone=page.locator('#rw389dialog[open]');
  const panel=page.locator('#isle .scrim');
  const row=name=>panel.getByRole('button',{name,exact:true}).tap();
  const state=()=>page.evaluate(()=>RELEXIA50.snapshot());
  const open=async()=>{await tap('#rwResort [data-a="phone"]');await tap('[data-phone="app-messages"]')};
  const day=async()=>{
   await tap('#rwResort [data-a="business"]');
   await row('Завершить игровые сутки');await row('Завершить сутки');
  };
  if(route!=='helped')await tap('#rw330dialog[open] [data-choice=guest]');
  else{
   assert.equal((await state()).daily634.contacts.adler.trust,2);
   assert.equal((await state()).personal632.arrival.choice,'help');
   assert.equal((await state()).cash,20000);
  }
  await page.waitForFunction(()=>navigator.serviceWorker.controller);
  const cached=await page.evaluate(async variant=>{
   const names=await caches.keys();
   if(names.some(k=>k.endsWith('63.5-campaign'))||!names.includes('unrelated-preview'))throw Error('Incorrect cache migration');
   const cache=await caches.open(names.find(k=>k.endsWith('-'+variant)));
   return (await cache.keys()).map(q=>new URL(q.url).pathname.split('/').at(-1));
  },require('../play/mobile-release.json').variant);
  for(const name of ['','index.html','mobile-release.json','manifest.webmanifest','next.js','icon-192.png','icon-512.png','global.webp'])assert(cached.includes(name),name);
  await open();
  assert.doesNotMatch(await phone.textContent(),/Артём|Денис|причал|Анна|Кристина|Максим|Давид|Сергей/);
  if(route!=='helped')assert.doesNotMatch(await phone.textContent(),/Марин[аеуы]/);
  await tap('[data-phone=close]');
  await require('./introductions681.cjs')(page);
  await open();
  if(route==='helped')await tap('[data-phone="reply-marina_followup-warm"]');
  else{
   assert.equal(await phone.locator('[data-phone^="choice-pier."]').count(),0);
   assert.equal(await phone.locator('[data-phone="reply-artem_invite-accept"]').count(),1);
   await tap('[data-phone=close]');
   assert(await page.evaluate(()=>RELEXIA50.dispatch({t:'story449',kind:'personal632',id:'arrival',choice:'leave',day:1})));
   await open();
   if(route==="neutral")await tap('[data-phone="reply-marina_followup-warm"]');
  }
  await tap('[data-phone="choice-pier.invite-'+(route==='broken'?'promise':'come')+'"]');
  if(route==='broken'){
   assert.match(await phone.textContent(),/Напоминание/);
   await tap('[data-phone=close]');await day();await open();
   assert.match(await phone.textContent(),/ждали у другого входа/);
  }
  await tap('[data-phone="pier"]');
  await panel.locator('[data-foundation="pier.meet"][data-variant="'+route+'"]').waitFor();
  assert.equal(await panel.locator('[data-answer=portrait]').count(),route==='helped'?1:0);
  await panel.locator('[data-answer]').first().tap();
  await panel.locator('[data-foundation="pier.shot"]').waitFor();
  await panel.locator('[data-answer]').first().tap();
  await row('К сюжету');await tap('#cancel43');
  const before=await state();
  await day();
  const finished=await state();
  assert.equal(finished.day,before.day+1);
  assert.equal(finished.cash,before.cash);
  const reply={helped:'print',neutral:'timer',broken:'repair'}[route];
  await open();
  await tap('[data-phone^="note-m"]');
  await tap('[data-phone="choice-pier.reply.'+reply+'-yes"]');
  const previous=await state();
  await context.setOffline(true);
  const response=await page.reload();
  assert(response.fromServiceWorker());
  const after=await state();
  assert.deepEqual(after.foundation,previous.foundation);
  assert.equal(after.day,finished.day);assert.equal(after.cash,finished.cash);
  assert.equal(after.foundation.messages.at(-2).read,true);
  await open();
  assert.equal(await phone.locator('[data-phone^="choice-pier."]').count(),0);
  assert.match(await phone.textContent(),/Договорились!/);
  if(route==='helped')assert.match(await phone.textContent(),/Буду рад увидеться/);
  await phone.getByText('Друзья и знакомые',{exact:true}).tap();
  await phone.locator('summary').filter({hasText:'Марина'}).tap();
  assert.match(await phone.textContent(),/Эмоциональная близость|Близость/);
  assert(await phone.evaluate(d=>d.scrollWidth<=d.clientWidth+1));
  assert.deepEqual(errors,[]);assert.deepEqual(failed,[]);
  console.log(route,width+'px','touch, cash, save, offline restart, replies and PWA OK',cached.length);
 }finally{await context.close()}
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,args:['--no-sandbox']});
 try{for(const [route,w] of [['neutral',360],['helped',390],['broken',320]])await test(browser,route,w)}
 finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
