// Take a genuine v1 journal back to the last 64.0 decision. Replay the remaining
// decisions through the rendered touch controls, never by injecting a game state.
const {chromium}=require('playwright-core')
const a=require('node:assert/strict')
const {events,cash}=require('./legacy-652.json')
const n=events.findIndex(e=>e.id==='scale.end')+1
a.ok(n>0)
async function run(browser){
 const ctx=await browser.newContext({viewport:{width:430,height:860},isMobile:true,hasTouch:true})
 try{
  const page=await ctx.newPage(),errors=[]
  page.setDefaultTimeout(15000)
  page.on('pageerror',err=>errors.push(err.message))
  await page.addInitScript(events=>{
   const key='rw50-portfolio-v1'
   if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({version:1,events}))
  },events.slice(0,n))
  await page.goto(process.env.MOBILE_URL,{waitUntil:'load',timeout:60000})
  if(await page.getByRole("button",{name:"Продолжить",exact:true}).and(page.locator("#rw330dialog[open] [data-choice]")).count()) await page.locator("#rw330dialog[open] [data-choice]").tap()
  const open=()=>page.locator('#rwResort [data-a="lifeStory"]').first().tap()
  const panel=page.locator('#isle .scrim'),state=()=>page.evaluate(()=>RELEXIA50.snapshot())
  const row=label=>panel.getByRole('button',{name:label}).first().tap()
  a.ok((await state()).foundation.outlook640)
  await open()
  for(const e of events.slice(n)){
   if(e.t==='day'){
    await row('Завершить день');await row('Завершить сутки');await open()
   }else if(e.t==='life349'){
    a.equal(e.kindOf,'walk');await row('Прогулка');await row('Пойти пешком');await row('Подтвердить бесплатно')
   }else{
    a.equal(e.kind,'choose636')
    await panel.locator('[data-foundation="'+e.id+'"]').waitFor()
    if(process.env.SHOTS&&['price.overload','gen.talk','heritage.end'].includes(e.id))
     await page.screenshot({path:process.env.SHOTS+'/'+e.id+'-430.png'})
    a.ok(await panel.evaluate(d=>d.firstElementChild.scrollWidth<=d.firstElementChild.clientWidth+1),e.id)
    await panel.locator('[data-answer="'+e.choice+'"]').first().tap()
   }
  }
  const s=await state()
  a.equal(s.cash,cash);a.equal(s.foundation.outlook643.ending,'newlife')
  for(const id of ['price.end','gen.end','heritage.end'])a.ok(s.foundation.done[id])
  await page.waitForFunction(()=>navigator.serviceWorker.controller)
  await ctx.setOffline(true);a.ok((await page.reload()).fromServiceWorker())
  if(await page.getByRole("button",{name:"Продолжить",exact:true}).and(page.locator("#rw330dialog[open] [data-choice]")).count()) await page.locator("#rw330dialog[open] [data-choice]").tap()
  a.deepEqual((await state()).foundation,s.foundation);a.deepEqual(errors,[])
  console.log('PASS 430 · scale.end → 13 → 14 → 15 → free play and offline restart')
 }finally{await ctx.close()}
}
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{await run(b)}finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
