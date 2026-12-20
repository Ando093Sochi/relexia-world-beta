const {chromium}=require('playwright-core')
const a=require('node:assert/strict')
const fs=require('node:fs')
async function run(b){
 const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'})
 const page=await ctx.newPage(),errors=[]
 page.setDefaultTimeout(45000)
 page.on('pageerror',err=>errors.push(err.message))
 const fixture=JSON.parse(fs.readFileSync(process.env.SELF_QA_FIXTURE+'-family.json','utf8'))
 await page.addInitScript(f=>localStorage.setItem('rw50-portfolio-v1',JSON.stringify(f)),fixture)
 await page.goto(new URL('?legacy=1',process.env.MOBILE_URL).href)
 const snapshot=()=>page.evaluate(()=>{
  const s=RELEXIA50.snapshot()
  return {day:s.day,cash:s.cash,foundation:s.foundation}
 })
 const before=await snapshot()
 a.ok(before.foundation.family642.person.independent)
 a.equal(before.foundation.outlook643.ending,'dynasty')
 await page.locator('#rnAtlas:not([hidden]) .rwPin-shore').tap()
 await page.getByLabel('Набережная Адлера · 3D',{exact:true}).waitFor()
 await page.locator('#rnLoad').waitFor({state:'hidden',timeout:90000})
 await page.locator('#rnRoute').tap()
 await page.locator('#rnAtlas:not([hidden]) .rwPin-hotel').tap()
 const canvas=page.getByLabel('Грейс Рица · 3D',{exact:true})
 await canvas.waitFor()
 await page.locator('#rnLoad').waitFor({state:'hidden'})
 await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))))
 a.ok(await canvas.evaluate(c=>c.width>0&&c.height>0))
 if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/family-3d-390.png'})
 await page.locator('#rnExit').tap()
 a.deepEqual(await snapshot(),before)
 a.deepEqual(errors,[])
 console.log('PASS 390 · family save → waterfront → Ritsa 3D → same money, day and story')
}
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
 try{await run(b)}finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
