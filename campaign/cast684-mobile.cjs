// Real route, two dates, relationship, marriage, separation. No grants, no mocked state.
const {chromium}=require('playwright-core')
const a=require('node:assert/strict')
const fs=require('node:fs')
const {events,cash}=require('./legacy-652.json')
const dir=process.env.SHOTS
if(dir)fs.mkdirSync(dir,{recursive:true})
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--no-sandbox','--disable-gpu']})
 const errors=[]
 const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,serviceWorkers:'block'})
 p.setDefaultTimeout(7500)
 p.on('pageerror',e=>errors.push(e.message))
 try{
  const open=()=>p.goto(process.env.MOBILE_URL,{timeout:60000})
  const snap=async name=>{await p.waitForTimeout(510);if(dir)await p.screenshot({path:dir+'/'+name+'.png'})}
  await open()
  async function replay(history){
   await p.evaluate(events=>localStorage.setItem('rw50-portfolio-v1',JSON.stringify({version:1,events})),history)
   await p.reload({timeout:60000})
   await p.waitForSelector('#rwResort [data-a=profile]')
  }
  const state=()=>p.evaluate(()=>RELEXIA50.snapshot())
  const profile=async()=>{await p.tap('#rwResort [data-a=profile]');await p.waitForSelector('.u-profile canvas[data-ready]')}
  const close=()=>p.tap('#cancel43')
  await replay(events.slice(0,events.findIndex(e=>e.id==='friends.sea')))
  await p.tap('#rwResort [data-a=lifeStory]')
  await p.waitForSelector('.r-story[data-person=artem] canvas[data-ready]')
  await snap('Story')
  await p.tap('[data-answer=no]')
  await snap('Response')
  await close()
  await replay(events)
  a.equal((await state()).cash,cash)
  const dispatch=async(t,kind,fields={})=>{
   const ok=await p.evaluate(({t,kind,fields})=>RELEXIA50.dispatch(t==='day'?{t}:{t,day:RELEXIA50.snapshot().day,kind,...fields}),{t,kind,fields})
   a.ok(ok,kind+' '+JSON.stringify(fields))
  }
  const social=id=>dispatch('story449','social65',{id})
  async function check(id,name){
   await profile()
   a.equal(await p.locator('.u-profile [data-pick=partner]').count(),id?1:0)
   a.equal(await p.locator('.u-profile .u-stage').getAttribute('data-partner'),id)
   if(name)await snap(name)
  }
  await check(null);await close()
  await social('start');await social('romance.anna')
  await check(null);await close()
  for(let i=0;i<2;i++){
   for(let j=0;j<20&&!await p.evaluate(()=>RW39.socialMenu(RELEXIA50.snapshot()).some(x=>x.id==='alt.walk'&&x.enabled));j++)await dispatch('day')
   await social('alt.walk')
   const target=(await state()).foundation.live65.alt660.date.target
   for(let j=0;j<15&&(await state()).day<target;j++)await dispatch('day')
   await dispatch('life349','explore',{kindOf:'walk'});await dispatch('day')
   await check(null);await close()
  }
  await social('alt.couple')
  await check('anna','Couple')
  await p.tap('[data-pick=partner]')
  await p.waitForSelector('#rw389dialog[open] .known681[open] [data-person=anna]')
  a.ok(await p.locator('#rw389dialog .social65[open] [data-phone="social-alt.propose"]').isVisible());await snap('Contacts')
  await p.tap('#rw389dialog [data-phone=close]')
  if(await p.locator('#cancel43').isVisible())await close()
  await social('alt.propose');await dispatch('day');await social('alt.marry')
  await p.reload({timeout:60000});await check('anna')
  a.equal((await state()).foundation.family642.status,'married')
  await close();await social('alt.breakAsk');await social('alt.break')
  await check(null)
  a.deepEqual(errors,[])
  console.log('PASS story, friend, dates, couple, contact, marriage, reload, separation')
 }catch(e){if(dir)await p.screenshot({path:dir+'/cast-error.png'});console.log(errors);throw e}
 finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
