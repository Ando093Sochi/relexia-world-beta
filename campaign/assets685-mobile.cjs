// Play the existing route and pay for a vehicle with completed shifts. No state grants.
const {chromium}=require('playwright-core')
const a=require('node:assert/strict')
const fs=require('node:fs')
const {events}=require('./legacy-639.json')
const dir=process.env.SHOTS
if(dir)fs.mkdirSync(dir,{recursive:true})
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--no-sandbox','--disable-gpu']})
 const errors=[]
 const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:1.75,isMobile:true,hasTouch:true,serviceWorkers:'block'})
 p.setDefaultTimeout(9000)
 p.on('pageerror',e=>errors.push(e.message))
 try{
  await p.goto(process.env.MOBILE_URL,{timeout:85000})
  if(await p.getByRole("button",{name:"Продолжить",exact:true}).and(p.locator("#rw330dialog[open] [data-choice]")).count()) await p.locator("#rw330dialog[open] [data-choice]").tap()
  const result=await p.evaluate(events=>{
   const M=RW39,at=events.findIndex(e=>e.id==='love.signal')
   let s=M.replay(events.slice(0,at))
   const choices={'love.signal':'yes','love.status':'couple','love.future':'couple','love.budget':'goal'}
   for(const e of events.slice(at)){
    if(e.kind==='choose636'){
     const v=M.foundationView(s).available.find(v=>v.id===e.id)
     e.variant=v.variant
     e.choice=choices[e.id]||e.choice
     if(!v.options.some(o=>o.id===e.choice))e.choice=v.options[0].id
    }
    s=M.step(s,e)
   }
   function act(e){s=M.step(s,e);events.push(e)}
   const role=M.careerRole('admin')
   let shifts=0
   const start=s.cash
   while(s.cash<265000){
    if(++shifts>180)throw Error('Insufficient earned income')
    act({t:'day'})
    const answers=M.workGame44(s,role)[2].map((r,j)=>M.order52(s,role,j)||r[3])
    act({t:'shift44',day:s.day,role:'admin',answers,rules:52})
    if(s.cash>245000)for(const id of ["meal","walk","rest"])act({t:"personal399",kind:"activity",id,day:s.day})
   }
   act({t:'life349',day:s.day,kind:'clothes',id:'formal'})
   act({t:'life349',day:s.day,kind:'sleep'})
   localStorage.setItem('rw50-portfolio-v1',JSON.stringify({version:1,events}))
   return {shifts,start,day:s.day,cash:s.cash}
  },events)
  console.log(result)
  const state=()=>p.evaluate(()=>RELEXIA50.snapshot())
  const profile=async()=>{await p.tap('#rwResort [data-a=profile]');await p.waitForSelector('.p70life .p70scene,.p70life .p70actor img')}
  const row=name=>p.locator('#isle .sheet').getByRole('button',{name,exact:true}).first().tap()
  await p.reload({timeout:60000})
  if(await p.getByRole("button",{name:"Продолжить",exact:true}).and(p.locator("#rw330dialog[open] [data-choice]")).count()) await p.locator("#rw330dialog[open] [data-choice]").tap()
  a.equal((await state()).cash,result.cash)
  await profile()
  a.equal(await p.locator('[data-pick=partner]').count(),1)
  a.equal(await p.locator('[data-pick=car]').count(),0)
  await row('Гараж и транспорт')
  await p.locator('.u-card:has(.u-car)').first().tap()
  await p.waitForSelector('.p70preview img')
  a.equal((await state()).cash,result.cash)
  await p.tap('.sheet button:text-matches("^Подтвердить за")')
  a.equal((await state()).cash,result.cash-250000)
  a.equal((await state()).life349.car.id,'compact')
  await p.reload({timeout:60000})
  if(await p.getByRole("button",{name:"Продолжить",exact:true}).and(p.locator("#rw330dialog[open] [data-choice]")).count()) await p.locator("#rw330dialog[open] [data-choice]").tap()
  await profile()
  await p.waitForSelector('.p70life[data-outfit="formal"] [data-vehicle="compact"]')
  await p.waitForTimeout(2360)
  if(dir)await p.screenshot({path:dir+'/Assets.png'})
  await p.tap('[data-pick=car]')
  a.match(await p.locator('#isle .sheet').innerText(),/Продать/)
  a.equal((await state()).cash,result.cash-250000)
  a.deepEqual(errors,[])
  console.log('PASS employment, partner, suit, stay, purchase, reload, open garage')
 }catch(e){if(dir)await p.screenshot({path:dir+'/assets-error.png'});console.log(errors);throw e}
 finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})

