// Test the same mobile save, real panels and confirmations used by the public game.
const {chromium}=require('playwright-core')
const a=require('node:assert/strict')
async function run(b,width,height){
 const ctx=await b.newContext({viewport:{width,height},isMobile:true,hasTouch:true,serviceWorkers:'block'})
 try{
 const p=await ctx.newPage(),errors=[]
 p.setDefaultTimeout(28000)
 p.on('pageerror',e=>errors.push(e.message))
 const tap=async q=>p.locator(q).first().tap()
 const title=async t=>{await p.waitForFunction(t=>document.querySelector('#sheetTitle').textContent===t&&!document.querySelector('#isle .scrim').hidden,t,{timeout:4800})}
 const panel=p.locator('#isle .scrim')
 const row=t=>panel.getByRole('button',{name:t,exact:typeof t==='string'}).first().tap()
 const back=()=>tap('#isle .u-back')
 const state=()=>p.evaluate(()=>RELEXIA50.snapshot())
 const go=n=>tap('#rwResort [data-a="'+n+'"]')
 const check=async (label,sel='#isle .sheet')=>{
  await p.waitForTimeout(225)
  const bad=await p.locator(sel).evaluate(x=>{
   const a=x.getBoundingClientRect()
   if(a.left< -1){let e=x,r=[];while(e){r.push([e.id,e.className,e.getBoundingClientRect().left,e.scrollLeft,e.scrollWidth,e.clientWidth]);e=e.parentElement}return [r]}
   const bad=Array.from(x.querySelectorAll('button:not([hidden]),.u-cap,.u-grid,.rows,#rw389body,.u-fields')).filter(y=>y.clientWidth&&y.scrollWidth>y.clientWidth+2)
   return [a.left>=-1,a.right<=innerWidth+1,a.bottom<=innerHeight+1,x.scrollWidth<=x.clientWidth+2,bad.map(y=>[y.className,y.innerText.slice(0,55)])]
  })
  a.deepEqual(bad,[true,true,true,true,[]],label+' '+JSON.stringify(bad)+' '+JSON.stringify(await p.locator(sel).boundingBox()))
 }
 await p.goto(process.env.MOBILE_URL,{timeout:60000})
 await tap('[data-choice=guest]')
 const before=await state()
 await go('menu');await title('Меню');await check('menu')
 a.equal(await panel.locator('.premium67quick button').count(),6)
 a.ok(await panel.locator('.premium67quick button').evaluateAll(bs=>bs.every(n=>n.getBoundingClientRect().height>=44)))
 await tap('.premium67group summary')
 await row('Штаб и сеть отелей');await back();await title('Меню')
 a.ok(await panel.locator('details').first().evaluate(d=>d.open))
 await row('Настройки');await row('Перенос сохранения');await row('Сохранить сейчас')
 await back();await title('Настройки');await back();await title('Меню')
 await row('Завершить день')
 a.ok(await panel.getByRole('button',{name:'Завершить сутки',exact:true}).isVisible())
 await back();await title('Меню');await row('Смартфон');await check('phone','#rw389dialog[open]')
 a.equal(await p.locator('.p389grid button').count(),12)
 for(const tab of ['messages','bank','stay','ride','delivery','map','property','work','business','news','wallet','personal']){
  await tap('[data-phone=app-'+tab+']');await check(tab,'#rw389dialog[open]');await tap('#rw389dialog .u-back')
 }
 await tap('.u-dock button');a.ok(await p.locator('#rw389body details').first().evaluate(x=>x.open))
 await tap('#rw389dialog .u-back');await tap('#rw389dialog .u-back');await title('Меню')
 await tap('#cancel43');await go('business');await check('business')
 await row('Управление гостиницами');await p.fill('[type=search][aria-label="Поиск гостиницы"]','Рица')
 await tap('[data-hotel-result=ritsa]');await back();await title('Управление гостиницами')
 a.equal(await panel.locator('input[type=search]').inputValue(),'Рица')
 await back();await row('Купить землю');await tap('.rw71regions button:nth-child(2)');await tap('.rw71landcard button')
 await back();a.equal(await panel.locator('.rw71regions [aria-pressed=true]').innerText(),'Сочи');await back();await title('Бизнес')
 await tap('#cancel43');await go('tasks');await check('today');await tap('.u-lead');await check('opening')
 await p.goBack();await title('Задание на сегодня')
 await tap('#cancel43');await go('profile');await check('hero');await tap('.u-change')
 await p.waitForFunction(()=>document.querySelector('.u-edit canvas')?.width>0&&document.querySelector('.u-stage small')?.textContent!=='Загружаем 3D…'&&window.BABYLON?.EngineStore.LastCreatedScene?.meshes?.length>10)
 await check('editor')
 await row('Женщина');await row('Скулы');await row('Тело')
 await p.locator('[aria-label="Вес, кг"]').fill('137')
 await row('Волосы');await row('Волны');await row('Стиль');await row('Очки');await row('Сохранить')
 await title('Герой')
 a.deepEqual([(await state()).day,(await state()).cash],[before.day,before.cash])
 await row('Гардероб');await check('clothes');await row(/^Курортная/);await back();await title('Гардероб')
 a.equal((await state()).cash,before.cash)
 await row(/^Курортная/);await row(/^Подтвердить за/)
 a.equal((await state()).cash,before.cash-1200);a.equal((await state()).life349.outfit,'beach')
 await back();await title('Герой')
 await row('Жильё');await row(/^Снять жильё/);await row(/^Подтвердить за/)
 a.equal((await state()).cash,before.cash-2400)
 await p.reload({timeout:60000});await go('profile');await tap('.u-change')
 const saved=await p.evaluate(()=>JSON.parse(localStorage.getItem('rw50-look')).avatar68)
 a.deepEqual([saved.sex,saved.face,saved.weight,saved.style,saved.extra],[1,2,137,1,1])
 await row('Стиль');a.match(await panel.innerText(),/Курортная одежда/)
 a.equal((await state()).cash,before.cash-2400);a.equal((await state()).life349.outfit,'beach')
 a.deepEqual(errors,[])
 console.log('PASS',width,height,'phone / stack / land / model / purchases / save')
 }finally{await ctx.close()}
}
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']})
 try{
  for(const [w,h] of [[320,568],[360,740],[390,844],[412,915],[430,932]])if(!process.env.WIDTH||w===+process.env.WIDTH)await run(b,w,h)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
