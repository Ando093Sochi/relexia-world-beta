const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url')
const local=pathToFileURL(__dirname+'/index.html').href
const widths=[[320,568],[360,740],[390,844],[412,915],[430,932]]
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']})
 try{
 for(const [w,h] of widths.filter(x=>!process.env.WIDTH||+process.env.WIDTH===x[0]))for(const m of (process.env.MODES||'ABC')){
 const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:true,hasTouch:true,ignoreHTTPSErrors:true})
 const p=await ctx.newPage(),errs=[];p.setDefaultTimeout(9000)
 p.on('pageerror',e=>errs.push(e.message));p.on('requestfailed',r=>{if(!r.failure().errorText.includes('ABORTED'))errs.push(r.url().slice(0,100))})
 await p.goto((process.env.LAB_URL||local)+'#'+m,{waitUntil:'load',timeout:65000})
 const state=()=>p.evaluate(m=>JSON.parse(localStorage.getItem('relexia68.lab.3.'+m)),m)
 const check=async tag=>{
 const bugs=await p.evaluate(()=>{
 let err=[],box=e=>e.getBoundingClientRect(),obs=[...document.querySelectorAll('button')]
 for(let el of [document.documentElement,...document.querySelectorAll('#view,section,.flat,.city,button,nav,.shelf,.wrap,.feature,.caption')]){
 if(el.clientWidth&&el.scrollWidth>el.clientWidth+2)err.push('overflow '+(el.dataset.do||el.className))
 if(el.matches('button')&&el.offsetHeight&&el.offsetHeight<44)err.push('small '+el.dataset.do)
 if(el.matches('.feature,button')&&el.scrollHeight>el.clientHeight+3&&!el.matches('.pin'))err.push('clipped '+(el.dataset.do||el.className))
 }
 if(document.querySelector('.city'))for(let e of obs)for(let f of obs)if(e!==f){let a=box(e),b=box(f);if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>2&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>2)err.push('overlap '+e.dataset.do+' '+f.dataset.do)}
 return err})
 if(bugs.length){console.log(w,m,tag,bugs.join(', '));process.exitCode=1}
 assert.deepEqual(errs,[])
 }
 const tap=async key=>{
 let el=p.locator('[data-do="'+key+'"]').first()
 await el.tap();if(key==='back'||key==='apply'||key==='nextday'||key==='nav:map'||key==='shelter')await p.waitForTimeout(140)
 await check(key)}
 const steps=async keys=>{for(let k of keys.split(' '))await tap(k)}
 try{
 await check('map')
 await steps('nav:hero go:edit')
 await p.waitForFunction(()=>document.querySelector('.avatar small')?.textContent.includes('Вращайте')&&document.querySelector('canvas')?.height>155,null,{timeout:18000})
 await steps('set:sex:1 set:face:2 tab:1')
 await p.locator('[data-key=weight]').fill('121')
 await steps('tab:2 set:style:3 set:hair:2 apply')
 assert.equal((await state()).look.weight,121)
 await steps('go:wear tab:1 set:shoe:2 tab:2 set:extra:1 apply')
 assert.equal((await state()).look.extra,1)
 await steps('back go:story answer:3 go:catalog filter:3 tab:1 flat:6 back')
 assert.equal(await p.locator('.tabs .sel').innerText(),'30 дней')
 await steps('tab:0 flat:6 lease shower bed food')
 assert.equal((await state()).s.cash,18800)
 assert.equal((await state()).hyg,100)
 await steps('nav:hotel tab:1 month:0 rate:2 team ad report back nav:phone go:marina reply:0 go:date meet:0')
 assert.equal((await state()).s.cash,17900)
 await steps('nav:map go:work shift:admin pick:1 submit pick:0 pick:2 pick:1 submit')
 assert.equal((await state()).s.career.shifts,1)
 await steps('go:wear dress:1 apply nav:map go:day nextday')
 assert.equal((await state()).s.day,2)
 await p.reload({waitUntil:'load'});await check('restart');await steps('nav:phone go:chapters sample:14 testAnswer:0 retry scene:3 testAnswer:1 nav:map')
 await steps('nav:home filter:6 tab:2 flat:13 trial testBuy nav:map nav:phone go:story')
 console.log('PASS',w,m,await p.locator('h1').first().innerText())
 }catch(e){console.error(w,m,e.message.slice(0,460),errs,(await p.locator('body').innerText()).slice(0,480));if(process.env.STOP)throw e;process.exitCode=1}
 await ctx.close()
 }
 }finally{await b.close()}
})()
