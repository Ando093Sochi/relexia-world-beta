const {chromium}=require('playwright-core')
const a=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const file=pathToFileURL(process.argv[2]).href
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--no-sandbox','--disable-gpu']})
 const errors=[]
 try{
 for(const flags of ['','?classic=1','?photo=1']){
  const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,offline:true})
  p.setDefaultTimeout(7500)
  p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
  p.on('requestfailed',r=>{errors.push(r.url().slice(0,120));console.log('failed',r.url().slice(0,120))})
  p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,200))})
  await p.goto(file+flags,{timeout:85000})
  await p.tap('[data-choice=guest]')
  await p.waitForTimeout(1250)
  console.log(flags,await p.evaluate(()=>[location.origin,document.querySelector('#rwIntegratedAtlas').hidden,RELEXIA50.snapshot().cash]))
  if(!flags){
   await p.tap('#rwResort [data-a=profile]');await p.waitForSelector('.u-profile canvas[data-ready]')
   await p.tap('[data-pick=hero]');await p.tap('[data-feature=sex][data-value="1"]');await p.tap('.u-save')
   await p.reload({timeout:60000})
   await p.tap('#rwResort [data-a=profile]');await p.waitForSelector('.u-profile canvas[data-look="1:0:0:"]')
  }else if(flags.includes('classic')){
   const frame=p.frameLocator('#rwIntegratedAtlas')
   await frame.locator('#liveCash').filter({hasText:/20.000/}).waitFor()
   a.match(await frame.locator('#liveCash').textContent(),/20.000/)
   a.ok(await frame.locator('img').first().evaluate(n=>n.naturalWidth>0))
   await frame.locator('#leaveMap').tap();await p.locator('#rwIntegratedAtlas').waitFor({state:'hidden'})
  }else a.ok(await p.locator('#rwPhotoTour img').first().evaluate(n=>n.naturalWidth>0))
  await p.close()
 }
 a.deepEqual(errors,[]);console.log('PASS offline file, appearance retained, classic map, original photo')
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
