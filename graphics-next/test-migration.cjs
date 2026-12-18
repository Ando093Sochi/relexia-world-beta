// Load a real previous-version save, then open the graphics release at the same origin.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
const url='http://127.0.0.1:8090/'
async function run(){
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
 try{
  const c=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'}),p=await c.newPage(),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(url+'core54/',{waitUntil:'load',timeout:60000})
  const guest=p.locator('#rw330dialog[open] [data-choice=guest]')
  await guest.waitFor({timeout:45000});await guest.click()
  await p.waitForFunction(()=>RW54.snapshot().parts.portfolio.events.some(e=>e.t==='journey330'&&e.kind==='choose'),null,{timeout:30000})
  const before=await p.evaluate(()=>{RW72.flush(true);return {events:RW54.snapshot().parts.portfolio.events,stored:localStorage.getItem('rw72-full-A')||localStorage.getItem('rw72-full-B')}})
  assert(before.events.length>0&&before.stored,'Real previous version save must exist')
  await p.goto(url+'v50/',{waitUntil:'load',timeout:60000})
  await p.waitForFunction(()=>typeof RW54!=='undefined'&&RW54.snapshot().parts.portfolio.events.length>0,null,{timeout:45000})
  const after=await p.evaluate(()=>({events:RW54.snapshot().parts.portfolio.events,graphics:!!window.RitsaNext}))
  assert(after.graphics,'Integrated graphical runtime at the real v50 route')
  assert.deepEqual(after.events.slice(0,before.events.length),before.events,'Existing economic event log preserved')
  assert.equal(errors.length,0,errors.join('\n'))
  console.log('PASS legacy 54.9 save loads into v50 integrated graphics; previous event history retained')
  await c.close()
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
