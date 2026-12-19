const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const url=process.env.MOBILE_URL||'http://127.0.0.1:8191/dist-mobile/'
const out=process.env.SHOTS||'shots'
const sizes=JSON.parse(process.env.VIEW||'[[390,844],[320,568],[360,800],[412,915]]')
fs.mkdirSync(out,{recursive:true})
async function run(b,width,height){
 const c=await b.newContext({viewport:{width,height},isMobile:true,hasTouch:true,serviceWorkers:'block'})
 const p=await c.newPage(),errors=[]
 p.setDefaultTimeout(7500)
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)})
 p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
 const find=q=>p.locator('#rwResort '+q)
 const by=a=>find('[data-a="'+a+'"]').first()
 const tap=a=>by(a).tap()
 const panel=p.locator('#isle .scrim')
 const row=name=>panel.getByRole('button',{name,exact:typeof name==='string'})
 const press=name=>row(name).first().tap()
 const close=()=>p.locator('#cancel43').tap()
 const shot=async n=>{
  if(width!==390&&!['front','golf','plan','lots','pent','arli-wings'].includes(n))return
  await p.waitForTimeout(475)
  await p.screenshot({path:out+'/'+width+'-ost-'+n+'.png'})
 }
 const state=()=>p.evaluate(()=>{const s=RW109Bridge.read()
  return {day:s.day,cash:s.cash,events:RW54.snapshot().parts.portfolio.events.length,build:RW39.build289Ost(s),office:RW39.rw13State(s)}
 })
 const check=async k=>{
  await find('main.ost.'+k).waitFor()
  const bad=await find('button').evaluateAll(bs=>bs.flatMap(el=>{
   const r=el.getBoundingClientRect()
   return r.width&&r.height&&(r.x<-.6||r.right>innerWidth+.6||r.top<-.6||r.bottom>innerHeight+.6||r.height<43.5||r.width<43.5||el.scrollWidth>r.width+2)?[el.dataset.a+':'+JSON.stringify(r)]:[]
  }))
  assert.deepEqual(bad,[],k+' touch targets '+width+' '+bad)
  await shot(k)
 }
 try{
  await p.goto(url,{timeout:45000})
  await p.locator('#rw330dialog[open] [data-choice=guest]').tap()
  await by('site-ostrovsky').waitFor()
  const initial=await state()
  // Visit every building before returning to the same portfolio and regional map.
  await tap('site-arli')
  await shot('arli-facade')
  await tap('z-wings')
  await find('main.arliMap').waitFor()
  await shot('arli-wings')
  for(let i=1;i<=5;i++){
   await tap('wing-'+i)
   await find('.arliCanvas.detail').waitFor()
   assert((await find('.ostTitle small').innerText()).includes('Корпус '+i))
   if(i===5)await shot('arli-five')
   await tap('wingAll')
  }
  await tap('wingPrev')
  assert((await find('.ostTitle small').innerText()).includes('за бассейном'))
  await tap('wingNext')
  assert((await find('.ostTitle small').innerText()).includes('Корпус 1'))
  await tap('z-pool');await find('main.pool').waitFor()
  await tap('z-front');await tap('map')
  assert.deepEqual(await state(),initial)
  await tap('site-ostrovsky')
  await check('front')
  assert.equal(await find('.ostPin').count(),7)
  await tap('zones')
  assert.equal(await panel.locator('.rw57row').count(),11)
  await shot('places')
  await press('Корпус 1')
  await check('one')
  await tap('z-front')
  for(const [k,sub] of [['one','pent'],['four','golf'],['two'],['three'],['bath','thermal'],['pool'],['restaurant']]){
   await tap('z-'+k)
   if(k!=='one')await check(k)
   if(sub){
    await tap('z-'+sub);await check(sub)
    if(sub!=='thermal'){
     const n=sub==='pent'?3:6
     assert.equal(await find('.ostPin').count(),n)
     for(let i=1;i<=n;i++){
      await tap('ost-'+i)
      await find('.ostDetail').waitFor()
      if(i===2)await shot(sub+'-detail')
      await tap('ostZoom')
      assert.equal(await find('.ostPin[aria-pressed=true]').getAttribute('data-a'),'ost-'+i)
     }
    }
   }
   await tap('z-front')
  }
  await tap('ostLots');await shot('lots');await press('OS-001')
  assert(await row(/^Купить за/).isDisabled())
  await press('К списку')
  for(let i=0;i<7;i++)await press(/^Далее/)
  await row('OS-086').waitFor()
  assert(await row(/^Далее/).isDisabled());await close()
  await tap('ostPlan');await shot('plan')
  assert.deepEqual(await state(),initial,'tour has no side effects')
  await press(/^Запустить стройку/)
  const started=await state()
  assert.equal(started.build.stage,0)
  assert.equal(started.build.opening,initial.day+180)
  assert.equal(started.cash,initial.cash)
  assert.equal(started.build.income,0)
  await close()
  await tap('ostBuy');await shot('budget')
  await press(/^Вступить в команду/)
  assert((await state()).office.enabled)
  if(width===390){
   await press('Подготовка и осмотр')
   await press(/^Финансы/);await press('Учесть расходы и резерв')
   await press(/^Строительство/);await press('Проверить проект и комплектность')
   for(let j=0;j<7;j++){
    await press(/^Осмотреть ·/);await press('Отметить осмотр')
   }
   await press('Вернуться к закупкам')
   await press(/^Банный комплекс/)
   assert(!(await panel.innerText()).includes('SPA · два этажа корпуса 4'))
   await press(/Баня · отдельный/)
   await press('Выбрать этот вариант')
   assert.equal((await state()).office.projects.wellness.concept,'bath1')
   await press('Все закупки')
   await press(/^Оснащение крыши/)
   await press(/лаунж/);await press('Сравнить вариант')
   await press(/занятия и встречи/);await press('Сравнить вариант')
   const items=await p.evaluate(()=>Object.values(RW39.rw13Catalog('roof','club')).map(a=>a[0].slice(0,2)))
   for(const [item] of items){
    await press(/^Выбрать ·/);await press(new RegExp('^'+item.split(' ')[0]))
   }
   await press('Согласовать смету')
   await shot('approved')
   for(const _ of items){await press(/^Заказать ·/);await press('Подтвердить закупку')}
   const purchased=await state()
   assert.equal(purchased.office.projects.roof.spent,items.reduce((a,t)=>a+t[1],0))
   await press(/^Бригада ·/);await press(/^Заказать за/)
   const worked=await state()
   assert.equal(worked.office.projects.roof.stage,1)
   assert(worked.office.projects.roof.spent>purchased.office.projects.roof.spent)
   assert.equal(worked.cash,initial.cash)
   await shot('crew')
   console.log('Investor equipment and crew',items.length,worked.office.projects.roof.spent)
  }
  await close()
  const saved=await state()
  await p.reload({timeout:45000})
  await by('site-ostrovsky').waitFor()
  assert.deepEqual(await state(),saved,'resume after construction and procurement')
  await tap('project')
  await tap('ostPlan')
  assert((await panel.innerText()).includes('Доход 0 RC'))
  // Evaluate the original model on a detached fixture, never write it to the player save.
  const boundary=await p.evaluate(()=>{
   const s=structuredClone(RW109Bridge.read()),start=s.day
   s.project258=[{id:'OS-001',cost:RW39.project258Price,day:start}]
   const result=[0,29,30,60,90,120,150,179,180].map(d=>{s.day=start+d;return RW39.build289Ost(s)})
   s.project258[0].managed289=false
   return [...result,RW39.build289Ost(s)]
  })
  assert.deepEqual(boundary.map(p=>p.stage),[0,0,1,2,3,4,5,5,6,6])
  for(const s of boundary.slice(0,8))assert.deepEqual([s.gross,s.commission,s.ownerPool,s.income],[0,0,0,0])
  assert(boundary[8].income>0&&boundary[8].opened)
  assert.equal(boundary[9].income,0)
  if(width===390){
   const actual=await p.evaluate(()=>{
    let s=structuredClone(RW109Bridge.read())
    const step=(t,params)=>{s=RW39.step(s,{t,day:s.day,...params})}
    s.cash=10000000
    step('project258',{kind:'buy',room:'OS-001'})
    const cost=10000000-s.cash
    for(let i=0;i<180;i++)s=RW39.step(s,{t:'day'})
    const prior=s.build289.ost.earned,first=RW39.build289Ost(s).income
    s=RW39.step(s,{t:'day'})
    const earned=s.build289.ost.earned
    step('build289',{kind:'ostManage',managed:false,room:'OS-001'})
    s=RW39.step(s,{t:'day'})
    const held=s.build289.ost.earned
    const cash=s.cash
    step('project258',{kind:'cancel',room:'OS-001'})
    return {cost,prior,first,earned,held,refund:s.cash-cash}
   })
   assert.equal(actual.cost,8125000)
   assert.equal(actual.prior,0)
   assert(actual.first>0)
   assert.equal(actual.earned,actual.first)
   assert.equal(actual.held,actual.earned)
   assert.equal(actual.refund,Math.floor(.9*actual.cost))
   console.log('Original daily rollover and property transaction',actual)
  }
  assert.deepEqual(await state(),saved)
  assert.deepEqual(errors,[])
  console.log('PASS Ostrovsky',width,height,'income day 179/180',boundary[7].income,boundary[8].income)
 }catch(e){await p.screenshot({path:out+'/'+width+'-ost-failure.png'});console.error(width,e);throw e}
 finally{await c.close()}
}
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader']})
 try{await Promise.all(sizes.map(([w,h])=>run(b,w,h)))}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
