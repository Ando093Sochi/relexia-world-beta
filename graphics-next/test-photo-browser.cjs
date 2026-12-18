const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
const url='http://127.0.0.1:8090/v50/?photo=1'
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']})
 try{for(const viewport of [{width:390,height:844},{width:1280,height:800}]){
  const c=await b.newContext({viewport,serviceWorkers:'block'}),p=await c.newPage(),errors=[],glbs=[]
  p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(r.url().endsWith('.glb'))glbs.push(r.url())})
  await p.goto(url,{waitUntil:'load',timeout:60000})
  const guest=p.locator('#rw330dialog[open] [data-choice=guest]');await guest.waitFor({timeout:45000});await guest.click()
  const t=p.locator('#rwPhotoTour');await t.waitFor({timeout:45000})
  async function scene(s,k){await p.waitForFunction(({s,k})=>{const t=document.querySelector('#rwPhotoTour'),i=t?.querySelector('img');return t&&!t.hidden&&t.dataset.scene===s&&i?.complete&&i.naturalWidth>0&&i.src.endsWith(k+'.webp')},{s,k});assert(await t.isVisible())}
  const click=name=>t.getByRole('button',{name,exact:true}).click()
  await scene('front','front');await p.screenshot({path:'preview-check/'+viewport.width+'-photo-front.png'})
  await click('Другой ракурс');await scene('front','side');await click('Вид спереди');await scene('front','front')
  await click('Войти в гостиницу');await scene('hall','hall');await p.screenshot({path:'preview-check/'+viewport.width+'-photo-hall.png'})
  await click('Выбрать этаж');await scene('floor','hall')
  let count=0
  for(let f=1;f<=5;f++){
   await click('Этаж '+f);await scene('floor',f===1?'hall':f===3?'corridor':'floor'+f)
   const rows=t.locator('.ptRoom');count+=await rows.count()
   if(f===3){await p.screenshot({path:'preview-check/'+viewport.width+'-photo-corridor.png'})
    await rows.filter({hasText:'В304'}).click();await scene('room','pc');await p.screenshot({path:'preview-check/'+viewport.width+'-photo-room.png'})
    await click('Назад на этаж');await scene('floor','corridor')}
  }
  assert.equal(count,27)
  assert.equal(glbs.length,0,'Photo navigation must not request 3D models')
  await click('В холл');await scene('hall','hall');await click('Бронирование и услуги')
  await t.waitFor({state:'hidden'});assert.equal(await p.evaluate(()=>!!window.RitsaActive),false)
  assert.equal(errors.length,0,errors.join('\n'))
  console.log('PASS photo route, 27 real room IDs, no GLB requests, live booking action',viewport.width)
  await c.close()
 }}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
