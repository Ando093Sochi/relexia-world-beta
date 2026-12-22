
const {chromium}=require('playwright-core')
const a=require('node:assert/strict')
const fs=require('node:fs')
const key='rw50-portfolio-v1'
const fixture=JSON.parse(fs.readFileSync(process.env.SELF_QA_FIXTURE+'-start.json','utf8'))
const choices=[['path','review'],['roots','skip'],['friends','listen'],['audit','review'],['project','none'],['brand','keep'],['international','local'],['fund','hold'],['crisis','plan'],['deal','pass'],['mentor','pass'],['city','review'],['collection','review'],['travel','skip'],['inheritance','keep'],['manager','hold'],['choice','newlife'],['evening','skip'],['legacy','keep'],['end','free']]
async function run(browser,width){
 const context=await browser.newContext({viewport:{width,height:800},isMobile:true,hasTouch:true,serviceWorkers:'allow'})
 const page=await context.newPage();page.setDefaultTimeout(20000)
 const errors=[];page.on('pageerror',e=>errors.push(e.message))
 try{
  await page.addInitScript(({key,fixture})=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({version:1,events:fixture.events}))},{key,fixture})
  await page.goto(process.env.MOBILE_URL,{waitUntil:'load',timeout:60000})
  if(await page.getByRole("button",{name:"Продолжить",exact:true}).and(page.locator("#rw330dialog[open] [data-choice]")).count()) await page.locator("#rw330dialog[open] [data-choice]").tap()
  const state=()=>page.evaluate(()=>RELEXIA50.snapshot())
  await page.waitForFunction(()=>window.RELEXIA50?.snapshot().foundation?.done['gen.end'])
  a.equal((await state()).cash,fixture.cash)
  await page.locator('#rwResort [data-a="lifeStory"]').first().tap()
  const panel=page.locator('#isle .scrim')
  for(const [id,choice] of choices){
   await panel.locator('[data-foundation="heritage.'+id+'"]').waitFor()
   await panel.locator('[data-answer="'+choice+'"]').first().tap()
  }
  a.doesNotMatch(await panel.innerText(),/15\/15|из 15 глав|Глава [0-9]/)
  const before=await state();a.equal(before.cash,fixture.cash);a.equal(before.foundation.outlook643.ending,'newlife')
  a.ok(await panel.evaluate(d=>d.firstElementChild.scrollWidth<=d.firstElementChild.clientWidth+1))
  await page.waitForFunction(()=>navigator.serviceWorker.controller,null,{timeout:30000})
  await context.setOffline(true)
  const response=await page.reload({waitUntil:'load'});a.ok(response.fromServiceWorker())
  if(await page.getByRole("button",{name:"Продолжить",exact:true}).and(page.locator("#rw330dialog[open] [data-choice]")).count()) await page.locator("#rw330dialog[open] [data-choice]").tap()
  const after=await state();a.equal(after.cash,before.cash);a.deepEqual(after.foundation,before.foundation)
  a.deepEqual(errors,[])
  console.log('Chromium chapter 15 / offline / save OK',width)
 }finally{await context.close()}
}
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{for(const width of [320,360,390,430])await run(browser,width)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
