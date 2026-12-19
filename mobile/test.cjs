const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const url=process.env.MOBILE_URL||'http://127.0.0.1:8191/build/'
const earlier=process.env.PREVIOUS_URL
const out=process.env.SHOTS||'shots'
const failures=[]
const errors=[]
const ids=['nairi','ostrovsky','arli','cruise','lazur','ritsa','paraiso','global']
const zones=['reception','restaurant','pool','spa','room','hall']
const size=process.env.VIEW?JSON.parse(process.env.VIEW):[[390,844],[320,568],[360,800],[412,915]]
fs.mkdirSync(out,{recursive:true})
async function run(b,width,height){
 const c=await b.newContext({viewport:{width,height},isMobile:true,hasTouch:true,serviceWorkers:'block'})
 const p=await c.newPage(),requested=[]
 p.setDefaultTimeout(7500)
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)})
 p.on('response',r=>{if(r.status()>=400){console.error('HTTP',r.status(),r.url());failures.push(r.url())}})
 p.on('request',r=>requested.push(r.url()))
 const node=q=>p.locator('#rwResort '+q)
 const by=a=>node('[data-a="'+a+'"]').first()
 const tap=async a=>by(a).tap()
 const visible=async a=>by(a).waitFor({state:'visible'})
 const panel=p.locator('#isle .scrim')
 const row=txt=>panel.getByRole('button',{name:txt})
 const dismiss=async()=>{await p.locator('#cancel43').tap();await panel.waitFor({state:'hidden'})}
 const shot=async n=>{await p.waitForTimeout(425);await p.screenshot({path:out+'/'+width+'-'+n+'.png'})}
 const input=await c.newCDPSession(p)
 const touch=(type,...touchPoints)=>input.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints})
 async function swipe(){
  for(let i=0;i<=6;i++)await touch(i?'Move':'Start',{x:width*(.72-i*.065),y:height*.43,id:1})
  await touch('End')
  await p.waitForTimeout(270)
 }
 async function pinch(){
  const y=height*.53
  for(let i=0;i<=6;i++)await touch(i?'Move':'Start',{x:width/2-34-i*9,y,id:1},{x:width/2+34+i*9,y,id:2})
  await touch('End')
  await p.waitForTimeout(270)
  const scale=await node('.land').evaluate(el=>new DOMMatrix(getComputedStyle(el).transform).a)
  assert(scale>2&&scale<=2.501)
  for(let i=0;i<3;i++)await tap('minus')
 }
 const state=()=>p.evaluate(()=>({events:RW54.snapshot().parts.portfolio.events,cash:RELEXIA50.snapshot().cash}))
 const now=()=>p.evaluate(()=>RW109Bridge.read().day)
 const clean=async()=>{
  const bad=await node('button').evaluateAll(bs=>bs.flatMap(el=>{
   const r=el.getBoundingClientRect()
   if(!r.width||!r.height)return []
   return r.x<-.6||r.right>innerWidth+.6||r.top<-.6||r.bottom>innerHeight+.6||el.scrollWidth>r.width+2?[el.dataset.a+':'+el.scrollWidth+'/'+Math.round(r.width)]:[]
  }))
  assert.deepEqual(bad,[],'buttons off screen: '+bad)
 }
 try{
  let saved=null
  if(earlier&&width===390){
   await p.goto(earlier)
   await p.locator('#rw330dialog[open] [data-choice=guest]').tap()
   await p.locator('#rwIntegratedAtlas').waitFor()
   saved=await state()
   await p.evaluate(()=>RW72.flush(true))
   assert(saved.events.length>0)
   requested.length=0
  }
  await p.goto(url,{waitUntil:'load',timeout:45000})
  if(!saved){
   await p.locator('#rw330dialog[open] [data-choice=guest]').waitFor()
   if(width===390||width===320)await shot('start')
   await p.locator('#rw330dialog [data-choice='+(width===360?'team':'guest')+']').tap()
  }
  await visible('site-global')
  await clean()
  const initial=await state()
  if(saved)assert.deepEqual(initial,saved,'v56 save migrated without replay changes')
  assert.equal(await node('.marker').count(),8)
  await shot('map')
  assert.deepEqual(await node('nav button').evaluateAll(bs=>bs.map(b=>b.dataset.a)),
   ['map','profile','tasks','business','phone'],'Five main sections on the regional map')
  const beforeHubDay=await now()
  await tap('tasks')
  await panel.waitFor()
  assert((await panel.textContent()).includes('Следующее действие'))
  await row(width===360&&!saved?'Перейти к работе':'Выбрать отель для отдыха').waitFor()
  await dismiss()
  await tap('business')
  await panel.waitFor()
  await row('Недвижимость и инвестиции').waitFor()
  await row('Строительство Островского').waitFor()
  await row('Банк и финансы').waitFor()
  await dismiss()
  assert.deepEqual(await state(),initial,'Opening tasks and business must not charge or alter the ledger')
  assert.equal(await now(),beforeHubDay,'Menus must not advance the day')
  await pinch()
  if(width===390){
   await tap('plus')
   assert((await node('.land').getAttribute('style')).includes('scale(1.5)'))
   await tap('minus')
   for(const k of ids.slice(0,-1)){
    await tap('site-'+k);await visible('focus')
    await clean()
    await shot(k)
    const buttons=await node('.thumbs button').evaluateAll(bs=>bs.map(b=>b.dataset.a))
    for(const z of buttons){
     await tap(z);await visible('z-front')
     await clean()
     await tap('z-front')
    }
    await tap('map')
   }
  }
  await tap('site-global')
  await visible('z-reception')
  assert.equal(await node('.thumbs button').count(),6)
  await clean()
  await shot('global')
  const small=await node('button').evaluateAll(bs=>bs.filter(b=>{const r=b.getBoundingClientRect();return r.width&&r.height&&(r.height<43.5||r.width<43.5)}).map(b=>b.dataset.a))
  assert.deepEqual(small,[],'Global touch targets')
  await swipe()
  await node('main.reception').waitFor()
  await tap('focus')
  await swipe()
  await node('main.restaurant.clear').waitFor()
  await p.touchscreen.tap(width*.54,height*.53)
  await visible('z-front')
  await tap('z-front')
  for(const z of zones){
   await tap('z-'+z);await visible('z-front')
   await clean()
   assert(await node('main.'+z).count())
   if(width===390||z==='reception')await shot(z)
   if(['restaurant','pool','spa'].includes(z)&&width===390){
    await tap('venue');await panel.waitFor()
    assert((await panel.textContent()).includes('Глобал'))
    await dismiss()
   }
   await tap('z-front')
  }
  assert.deepEqual(await state(),initial,'Map, service previews and scenes are read only')
  assert(!requested.some(u=>/\.(glb|gltf)$|babylon\.js|loaders\.js/.test(u)),'No model or 3D engine loads')
  const bytes=await p.evaluate(()=>performance.getEntriesByType('resource').reduce((n,r)=>n+r.transferSize,0)+performance.getEntriesByType('navigation')[0].transferSize)
  if(width===390){
   for(const a of ['stats','manage','guests','staff','finance','tasks','hotels','relex','lexi','menu']){
    await tap(a);await panel.waitFor();assert((await p.locator('#sheetTitle').innerText()).trim())
    if(['hotels','finance','manage'].includes(a))await shot(a)
    await dismiss()
   }
   await tap('finance')
   await row('Банк и счета').tap()
   await p.locator('body.rw57ledger #rw229main [data-e229=tab-bank].active').waitFor()
   await shot('bank')
   await p.locator('#rw42return').tap()
   await visible('z-reception')
   await tap('menu')
   await row('Смартфон').tap()
   await p.locator('#rw389dialog[open]').waitFor()
   await shot('phone')
   await p.keyboard.press('Escape')
   if(await p.locator('#rw42return').isVisible())await p.locator('#rw42return').tap()
   await visible('z-reception')
   await tap('rooms')
   assert.equal(await panel.locator('[data-room]').count(),110)
   assert.equal(await panel.locator('.r-occupied').count(),110,'First holiday is full')
   await shot('rooms')
   const search=panel.getByRole('searchbox')
   await search.fill('110')
   assert.equal(await panel.locator('[data-room]').count(),1)
   await panel.locator('[data-room="GL-110"]').tap()
   assert.equal(await node('[data-a="book"]').count(),0,'Busy room must not offer a charge')
   await tap('z-front')
   await tap('rooms')
   await dismiss()
   await tap('z-reception')
   await tap('book')
   await panel.waitFor()
   assert((await panel.textContent()).includes('Свободно 0'))
   await shot('desk')
   assert((await panel.locator('.rw57forecast').innerText()).includes('9 янв'))
   await dismiss()
   for(let day=2;day<=9;day++){
    await tap('day')
    await row('Завершить сутки').tap()
    assert.equal(await now(),day)
   }
   await tap('rooms')
   const choice=panel.locator('.r-free').first()
   const room=await choice.getAttribute('data-room')
   await panel.locator('.r-occupied').first().tap()
   await tap('freeRoom')
   assert((await node('.roomStatus').innerText()).includes(room))
   await tap('rooms')
   await choice.tap()
   await visible('roomInfo')
   await shot('available')
   const rate=Number((await by('book').innerText()).replace(/\D/g,''))
   await tap('book')
   await panel.waitFor()
   assert.equal(await panel.locator('select').inputValue(),room)
   const count=await panel.locator('select option').count()
   const before=await state()
   const reserve=row(/^Забронировать ·/)
   const cost=Number((await reserve.innerText()).replace(/\D/g,''))
   assert(cost>0&&cost<=before.cash)
   assert.equal(rate,cost)
   await shot('booking')
   await reserve.tap()
   assert.deepEqual(await state(),before,'Quote cannot bill')
   await shot('quote')
   await row(/^Заселиться за/).tap()
   await row('Остаться в холле').waitFor()
   await shot('paid')
   const after=await state()
   assert.equal(after.cash,before.cash-cost)
   assert.equal(after.events.filter(e=>e.kind==='roomStay').length,1)
   await row('Открыть свой номер').tap()
   await shot('key')
   await p.evaluate(()=>RW72.flush(true))
   await p.reload({waitUntil:'load',timeout:45000})
   await visible('site-global')
   assert.deepEqual(await state(),after,'Settled amount and ledger survive reload')
   await tap('tasks')
   await row('Открыть свой номер').tap()
   await node('main.room').waitFor()
   assert.deepEqual(await state(),after,'Resuming accommodation is not a new purchase')
   assert((await node('.roomSteps').innerText()).includes(room))
   assert((await node('.roomSteps').innerText()).includes('Твой ключ'))
   await tap('service');await panel.waitFor();await dismiss()
   await tap('day');await row('Завершить сутки').tap()
   assert.equal(await now(),10)
   assert.equal(await node('.roomSteps .mine').count(),0)
   console.log('Day 9',count,'available, booked',room,'for',cost,'RC, balance',after.cash,'saved and restored, day 10 checkout')
   await tap('map');await tap('site-arli');await tap('z-reception');await tap('book')
   await panel.waitFor()
   const ride=row(/^Автобус/),fare=Number((await ride.innerText()).split('·').pop().replace(/\D/g,''))
   const preRide=await state()
   await ride.tap()
   await panel.waitFor({state:'hidden'})
   assert.equal((await state()).cash,preRide.cash-fare)
   assert.equal((await state()).events.at(-1).kind,'travel')
   console.log('Arli bus',fare,'RC')
  }
  console.log('PASS',width+'x'+height,bytes,'bytes including game and visited scenes',saved?'v56 save OK':'')
 }catch(e){await shot('failure');console.error('captured',width,e);throw e}
 finally{await c.close()}
}
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader']})
 try{await Promise.all(size.map(([w,h])=>run(b,w,h)))
 assert.deepEqual(errors,[]);assert.deepEqual(failures,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
