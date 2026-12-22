// Browser checks of the assembled game, no injection of model events.
const {chromium}=require('playwright-core'),fs=require('fs'),assert=require('node:assert/strict')
const url=process.env.MOBILE_URL||'file://'+process.cwd()+'/play/index.html'
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN||'/tmp/chromium',args:['--no-sandbox','--disable-gpu']})
 try{for(const [w,h]of [[390,844],[320,568],[360,800],[430,932]]){
 const p=await b.newPage({viewport:{width:w,height:h},isMobile:true,hasTouch:true,serviceWorkers:'block',deviceScaleFactor:process.env.SHOTS&&w===390?2:1})
 const err=[]
 p.on('pageerror',e=>{err.push(e.message);console.log('ERR',e.stack.slice(0,320))});p.setDefaultTimeout(4500)
 const tap=async sel=>p.locator(sel).first().tap()
 const go=k=>tap('#rwResort [data-a="'+k+'"]')
 const row=async t=>p.locator('#isle .sheet').getByRole('button',{name:t}).first().tap()
 const shot=async n=>{
  await p.waitForTimeout(w===390?300:80)
  const [offset,broken]=await p.evaluate(()=>{
   const root=document.querySelector('#rw389dialog[open] #rw389body,#isle .p70 .sheet,#rw330dialog[open]')||document.documentElement
   return [root.scrollWidth-root.clientWidth,Array.from(root.querySelectorAll('img')).filter(x=>x.complete&&!x.naturalWidth).map(x=>x.src.slice(-28))]
  })
  assert.ok(offset<=1,n+' overflow: '+offset);assert.deepEqual(broken,[])
  if(process.env.SHOTS&&w===390)await p.screenshot({path:process.env.SHOTS+'/'+n+'.png'})
  console.log(w,n)
 }
 const state=()=>p.evaluate(()=>RELEXIA50.snapshot())
 const back=()=>tap('#isle .u-back'),close=()=>tap('#cancel43')
 await p.goto(url);await shot('01-Start');await tap('[data-choice=guest]');await shot('02-Map')
 const initial=await state()
 await go('profile');await shot('03-Life')
 await row('Гардероб');await shot('04-Wardrobe')
 await tap('.p70looks button:nth-child(4)');await shot('05-Fitting')
 await tap('.p70ward .p70gold');await shot('06-Confirm')
 await row(/Подтвердить/);await shot('07-Clothes')
 let after=await state()
 assert.equal(after.life349.outfit,'formal')
 assert.equal(initial.cash-after.cash,await p.evaluate(()=>RW39.life349Clothes.formal.price))
 await back();await shot('08-Dressed')
 await close()
 await go('profile')
 for(const [key,n]of [['Жильё','09-Home'],['Гараж','10-Garage'],['Личная жизнь','11-Meetings'],['Карьера','12-Career'],['Обучение','13-Study'],['Личный распорядок','14-Day']]){
  await row(new RegExp(key));await shot(n);await back()
 }
 await row('Внешность');await shot('15-Editor')
 await row('Женщина');await shot('16-Woman');await row('Сохранить')
 await p.reload();if(await p.locator('#rw330dialog[open]').count())await tap('[data-choice=guest]')
 assert.equal((await state()).cash,after.cash)
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage['rw50-look']).avatar68.sex),1)
 await go('business');await shot('17-Business');await close()
 await go('phone');await shot('18-Phone')
 const apps=p.locator('#rw389dialog [data-phone^=app-]')
 const names=await apps.evaluateAll(nodes=>nodes.map(q=>q.dataset.phone))
 assert.equal(names.length,12)
 for(const [i,name] of names.entries()){
  await tap('[data-phone="'+name+'"]')
  await shot((i+19)+'-'+name)
  if(name==='app-bank'){
   await tap('.p70poster')
   await shot('31-Accounts')
  }
  if(name==='app-messages'&&await p.locator('.p70sender').count()){
   await tap('.p70sender');await shot('32-Chat')
  }
  await tap('#rw389dialog .u-back')
 }
 await tap('[data-phone=close]')
 assert.deepEqual(err,[])
 await p.close()
 }}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

