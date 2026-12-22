// Fresh, isolated browser profiles. Use real buttons for the playthrough.
// Dispatch is used only for attempts to jump ahead, never to grant resources.
const {chromium}=require('playwright-core')
const a=require('node:assert/strict')
const fs=require('node:fs')
const shots=process.env.SHOTS
if(shots)fs.mkdirSync(shots,{recursive:true})
async function run(b,width,height,choice){
 const p=await b.newPage({viewport:{width,height},deviceScaleFactor:1.75,isMobile:true,hasTouch:true,serviceWorkers:'block'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(5800)
 const panel=p.locator('#isle .sheet')
 const tap=async sel=>p.locator(sel).first().tap()
 const go=k=>tap('#rwResort [data-a="'+k+'"]')
 const row=async name=>panel.getByRole('button',{name}).first().tap()
 const state=()=>p.evaluate(()=>RELEXIA50.snapshot())
 async function inspect(name){
  const scene=panel.locator('.p70img').first()
  if(await scene.count())await scene.evaluate(img=>img.decode())
  await p.waitForTimeout(300)
  a.doesNotMatch(await panel.innerText(),/\b15\/15|[Гг]лав[ауы]\s|Весь разговор|Сюжетная кампания|Знакомства и доверие/)
  a.ok(await panel.evaluate(d=>d.scrollWidth<=d.clientWidth+1&&d.ownerDocument.documentElement.scrollWidth<=innerWidth+1),name)
  if(shots&&width===390)await p.screenshot({path:shots+'/RELEXIA-69-'+name+'.png'})
 }
 try{
  await p.goto(process.env.MOBILE_URL,{timeout:85000})
  if(await p.getByRole("button",{name:"Продолжить",exact:true}).and(p.locator("#rw330dialog[open] [data-choice]")).count()) await p.locator("#rw330dialog[open] [data-choice]").tap()
  await tap('[data-choice=guest]')
  const initial=await state()
  const blocked=await p.evaluate(()=>{
   const s=RELEXIA50.snapshot(),common={t:'story449',day:s.day}
   const attempts=[{kind:'start74',type:'clean',n:0},{kind:'start77',id:'ritsa'},{kind:'start84'},
    {kind:'personal632',id:'arrival',choice:'help'},{kind:'adventure633',id:'invitation',choice:'join'},
    {kind:'message635',id:'artem_invite',choice:'accept'},{kind:'choose636',id:'pier.invite',choice:'meet',variant:'base'},
    {kind:'choose636',id:'heritage.path',choice:'review',variant:'base'}]
   return attempts.map(q=>{
    const e={...common,...q}
    let rejected=false
    try{RW39.step(structuredClone(s),e)}catch{rejected=true}
    return rejected&&!RELEXIA50.dispatch(e)
   })
  })
  a.deepEqual(blocked,Array(8).fill(true))
  a.deepEqual(await state(),initial)
  await go('business');await inspect('Business')
  a.doesNotMatch(await panel.innerText(),/Форум|Первая гостиница|Первое предприятие|Империя/)
  await tap('#cancel43')
  await go('phone');await tap('.u-dock button')
  a.doesNotMatch(await p.locator('#rw389body').innerText(),/Марина|Артём|Денис|София|причала/)
  await tap('#rw389dialog .u-back');await tap('#rw389dialog .u-back')
  await go('tasks');await inspect('Today')
  await tap('.q69-c1');await inspect('Festival')
  await tap(choice==='earn'?'.q69-c1':'.q69-c0')
  await inspect('After')
  const known=choice!=='earn'
  a.equal(await p.evaluate(()=>RW39.daily634View(RELEXIA50.snapshot()).contacts.length),+known)
  await tap('#cancel43')
  await go('lifeStory');await inspect('Arrival')
  await tap('[data-answer="'+choice+'"]')
  await inspect('Goal')
  a.equal((await state()).foundation.done['life.arrival'].choice,choice)
  if(choice==='earn'){
   await row('Посмотреть вакансии');await inspect('Jobs')
   await row(/Администратор/);await row(/Вступить в команду/)
   a.equal((await state()).journey330.path,'team')
  }else{
   await row('Сравнить жильё');await inspect('Lodging')
   await row(/Арендованная/);await tap('#isle .u-back')
   a.match(await panel.innerText(),/Арендованная/)
   await row(/Арендованная/);await row(/Подтвердить за/)
   const paid=await state()
   a.equal(paid.cash,initial.cash-await p.evaluate(()=>RW39.life349Housing(RELEXIA50.snapshot()).rent))
   await tap('[data-answer=walk]');await row('Пойти на прогулку')
   await row(/Пойти пешком/);await row(/Подтвердить бесплатно/)
   await tap('[data-answer]');await tap('.q69-tools')
   await row(/На набережной ищут телефон/)
   await inspect('Meeting')
   await row(/Помочь Марине/);await inspect('Found')
   a.equal((await state()).personal632.arrival.choice,'help')
  }
  await tap('#cancel43')
  await go('profile');await inspect('Life')
  await row('Внешность');await inspect('Editor')
  await row('Женщина');await inspect('Woman')
  await tap('.u-save');await tap('#cancel43')
  const before=await state()
  await p.reload()
  if(await p.getByRole("button",{name:"Продолжить",exact:true}).and(p.locator("#rw330dialog[open] [data-choice]")).count()) await p.locator("#rw330dialog[open] [data-choice]").tap()
  await go('profile')
  a.equal(await p.evaluate(()=>JSON.parse(localStorage['rw50-look']).avatar68.sex),1)
  a.equal((await state()).cash,before.cash)
  a.deepEqual((await state()).foundation,before.foundation)
  a.deepEqual(errors,[])
  console.log('PASS',width,height,choice,before.cash,'8 blocked commands, back, first contact, persistence')
 }catch(e){console.error(errors, (await panel.innerText().catch(()=>'' )).slice(0,320));throw e}
 finally{await p.close()}
}
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--no-sandbox','--disable-gpu']})
 try{for(const dims of [[390,844,'rest'],[320,640,'earn'],[360,780,'build'],[430,932,'new']])await run(b,...dims)}
 finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
