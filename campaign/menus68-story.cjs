// Replay an existing journal in order. Every visible narrative decision uses its real DOM button.
const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const {events,cash}=require('./legacy-652.json')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--no-sandbox']})
 try{
  const p=await browser.newPage({viewport:{width:360,height:780},isMobile:true,hasTouch:true,serviceWorkers:'block'})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(9000)
  await p.addInitScript(events=>{if(!localStorage.getItem('rw50-portfolio-v1'))localStorage.setItem('rw50-portfolio-v1',JSON.stringify({version:1,events}))},events.slice(0,21))
  await p.goto(process.env.MOBILE_URL)
  if(await p.getByRole("button",{name:"Продолжить",exact:true}).and(p.locator("#rw330dialog[open] [data-choice]")).count()) await p.locator("#rw330dialog[open] [data-choice]").tap()
  await p.locator('#rwResort [data-a=lifeStory]').first().waitFor()
  const state=()=>p.evaluate(()=>RELEXIA50.snapshot())
  const panel=p.locator('#isle .scrim')
  const open=async()=>{
   if(await panel.isVisible())await p.locator('#cancel43').click()
   await p.locator('#rwResort [data-a=lifeStory]').first().click()
  }
  let played=0,dirty=true
  for(const e of events.slice(21)){
   if(e.kind!=='choose636'){
    assert.ok(await p.evaluate(e=>RELEXIA50.dispatch(e),e),JSON.stringify(e))
    dirty=true;continue
   }
   if(dirty){await open();dirty=false}
   const scene=panel.locator('[data-foundation="'+e.id+'"]')
   if(!await scene.count()){
    if(await panel.locator(".q69-tools:visible").count())await panel.locator(".q69-tools").first().click()
    const title=await p.evaluate(id=>RW39.foundationView(RELEXIA50.snapshot()).available.find(x=>x.id===id)?.title,e.id)
    if(title&&await panel.getByRole('button',{name:title,exact:true}).count())await panel.getByRole('button',{name:title,exact:true}).first().click()
   }
   assert.ok(await scene.count(),e.id+' / '+(await panel.innerText()).slice(0,340))
   const answer=panel.locator('button.u-card[data-answer="'+e.choice+'"]').first()
   assert.equal(await scene.getAttribute('data-variant'),e.variant,e.id)
   assert.ok(await answer.isVisible(),e.id)
   assert.ok(await panel.locator('.rows').evaluate(d=>d.scrollWidth<=d.clientWidth+1),e.id)
   await answer.tap()
   const s=await state()
   assert.equal(s.foundation.done[e.id].choice,e.choice,e.id)
   played++
   if(e.id.endsWith('.end')||played%15===0)console.log(played,e.id)
  }
  const s=await state()
  assert.equal(played,164);assert.equal(s.cash,cash)
  assert.equal(s.foundation.outlook643.ending,'newlife')
  await p.reload();assert.deepEqual((await state()).foundation,s.foundation)
  if(await p.getByRole("button",{name:"Продолжить",exact:true}).and(p.locator("#rw330dialog[open] [data-choice]")).count()) await p.locator("#rw330dialog[open] [data-choice]").tap()
  assert.deepEqual(errors,[]);console.log('PASS',played,'choices',s.day,s.cash)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
