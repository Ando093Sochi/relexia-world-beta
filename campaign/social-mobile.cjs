const {chromium}=require('playwright-core')
const a=require('node:assert/strict'),fs=require('node:fs')
const key='rw50-portfolio-v1',url=process.env.MOBILE_URL,base=process.env.SELF_QA_FIXTURE
const out=process.env.SHOTS
if(out)fs.mkdirSync(out,{recursive:true})
async function run(browser,width,route){
 const ctx=await browser.newContext({viewport:{width,height:width===320?640:844},hasTouch:true,isMobile:true})
 try{
  const page=await ctx.newPage(),errors=[]
  page.setDefaultTimeout(15000)
  page.on('pageerror',err=>errors.push(err.message))
  const fixture=route==='friends'?require('./legacy-652.json'):JSON.parse(fs.readFileSync(base+'-'+route+'.json','utf8'))
  await page.addInitScript(({key,fixture})=>{
   if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({version:1,events:fixture.events}))
  },{key,fixture})
  await page.goto(url,{waitUntil:'load',timeout:60000})
  if(await page.getByRole("button",{name:"Продолжить",exact:true}).and(page.locator("#rw330dialog[open] [data-choice]")).count()) await page.locator("#rw330dialog[open] [data-choice]").tap()
  const start=await page.evaluate(()=>performance.now())
  const state=()=>page.evaluate(()=>RELEXIA50.snapshot())
  const tap=key=>page.locator('[data-phone="'+key+'"]').first().tap()
  const open=async()=>{await page.locator('#rwResort [data-a=phone]').first().tap();await tap('app-messages')}
  const check=async name=>{
   const layout=await page.locator('#rw389dialog[open]').evaluate(d=>{
    const rect=d.getBoundingClientRect(),body=d.querySelector('#rw389body')
    return rect.left>=0&&rect.right<=innerWidth+1&&body.scrollWidth<=body.clientWidth+1&&
     [...body.querySelectorAll('button')].filter(el=>el.offsetHeight).every(el=>el.offsetHeight>=44&&el.getBoundingClientRect().right<=rect.right+1)
   })
   a.ok(layout,'phone overflow '+name)
   if(out)await page.screenshot({path:out+'/'+name+'-'+width+'.png'})
  }
  const first=await state()
  a.ok(first.foundation.done['heritage.end'])
  if(route==='friends'&&out)await page.screenshot({path:out+'/map-'+width+'.png'})
  await open()
  if(route==='friends'){
   await tap('social-start');await tap('choice-extra13.socialcircle-enable')
   for(let i=0;i<3;i++){
    await tap('close')
    await page.locator('#rwResort [data-a=business]').first().tap()
    for(const name of ['Завершить игровые сутки','Завершить сутки'])await page.locator('#isle .scrim').getByRole('button',{name,exact:true}).tap()
    await open()
   }
   await check('invite')
   await tap('choice-extra13.groupinvite-accept')
   a.equal((await state()).foundation.stage13.social651.invite.status,'accepted')
   await page.getByText('Близкие и знакомые',{exact:true}).tap()
   await tap('social-call.artem');await check('friends')
  }else if(route==='family'){
   await page.getByText('Дом и семья',{exact:true}).tap()
   await tap('social-groceries');await check('family')
   a.equal((await state()).cash,first.cash-150)
   a.equal(first.foundation.family642.partnerWallet.balance-(await state()).foundation.family642.partnerWallet.balance,150)
  }else{
   a.equal(first.foundation.stage13.social651.days,1000);await check('long')
   a.equal(first.cash,(await state()).cash)
  }
  const snapshot=await state()
  await page.evaluate(()=>RW72.flush(true))
  await page.waitForFunction(()=>navigator.serviceWorker.controller,null,{timeout:30000})
  await ctx.setOffline(true)
  const response=await page.reload({waitUntil:'load',timeout:60000})
  if(await page.getByRole("button",{name:"Продолжить",exact:true}).and(page.locator("#rw330dialog[open] [data-choice]")).count()) await page.locator("#rw330dialog[open] [data-choice]").tap()
  a.ok(response.fromServiceWorker())
  const saved=await state()
  a.equal(saved.cash,snapshot.cash);a.deepEqual(saved.foundation,snapshot.foundation)
  a.deepEqual(errors,[])
  console.log('PASS touch and offline',width,route,'load ms',Math.round(start),'offline ms',Math.round(await page.evaluate(()=>performance.now())))
 }finally{await ctx.close()}
}
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{for(const width of (process.env.WIDTHS||'320,360,390,430').split(',').map(Number))
  for(const route of ['friends','family','long'])await run(b,width,route)
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
