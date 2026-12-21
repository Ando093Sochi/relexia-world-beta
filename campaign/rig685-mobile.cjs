// Read-only rendering checks. Transactions below run only on a detached snapshot.
const {chromium}=require('playwright-core')
const a=require('node:assert/strict')
const fs=require('node:fs')
const dir=process.env.SHOTS
if(dir)fs.mkdirSync(dir,{recursive:true})
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--no-sandbox','--disable-gpu']})
 const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,serviceWorkers:'block'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 try{
  await p.goto(process.env.MOBILE_URL,{timeout:85000})
  await p.tap('[data-choice=guest]')
  const initial=await p.evaluate(()=>RELEXIA50.snapshot())
  await p.tap('#rwResort [data-a=profile]')
  await p.waitForSelector('.u-profile canvas[data-ready]')
  const perf=await p.evaluate(async()=>{
   const scene=document.querySelector('.u-profile canvas'),start=performance.now(),frames=[]
   const ctx=scene.getContext('2d'),draw=ctx.drawImage
   ctx.drawImage=function(...args){if(args[0].width===scene.width&&args[0].height===scene.height)frames.push(performance.now());return draw.apply(this,args)}
   await new Promise(resolve=>setTimeout(resolve,2400))
   delete ctx.drawImage
   return {draws:frames.length,ms:Math.round(performance.now()-start)}
  })
  console.log('idle sample',perf)
  a.ok(perf.draws>5&&perf.draws<68)
  const row=name=>p.locator('#isle .sheet').getByRole('button',{name,exact:true}).first().tap()
  await row('Внешность')
  const captures=[]
  for(const name of ['Мужчина','Женщина']){
   await row('Образ');await row(name);await row('Тело')
   for(let i=0;i<8;i++){
    const selector='.r-builds button[data-build="'+i+'"]'
    await p.tap(selector)
    const canvas=p.locator('.u-edit>.u-stage canvas[data-ready]')
    await canvas.waitFor()
    const png=await canvas.evaluate(c=>c.toDataURL('image/png'))
    const text=await p.locator(selector).textContent()
    captures.push({name,text,png})
   }
  }
  a.equal(new Set(captures.map(x=>x.png)).size,16)
  await p.tap('#isle .u-back')
  await p.waitForSelector('.u-profile canvas[data-ready]')
  const proof=await p.evaluate(async()=>{
   const scene=document.querySelector('.u-profile .u-stage')
   const c=scene.querySelector('canvas'),frame=()=>new Promise(r=>requestAnimationFrame(r))
   const step=async(a,view)=>{
    Studio68.show(scene,a,{},false,view)
    for(let i=0;i<100&&!c.dataset.ready;i++)await frame()
    if(!c.dataset.ready||c.dataset.missing)throw Error('Missing layer')
    return c.toDataURL('image/webp',.6)
   }
   const seen=new Set()
   const poses=['smile','tired','joy','angry','surprise','sad','talk','walk','hello','purchase','money','fail']
   for(let sex=0;sex<2;sex++)for(let outfit=0;outfit<4;outfit++)for(let [i,[name,weight,muscle]]of Studio68.presets.entries()){
    const person={...Inside68.restore({sex,weight,muscle,style:sex?3:0}),outfit}
    seen.add(await step(person,{mode:'outfit'}))
   }
   const extremes=new Set()
   for(let sex=0;sex<2;sex++)for(let weight of [47,151])for(let height of [150,207])for(let muscle of [0,100]){
    const i=extremes.size
    const a=Inside68.restore({height,weight,muscle,sex,age:i%2?75:18,face:i%3,eyes:i%3,nose:i%3,lips:i%3,iris:i%6,hair:i%7,style:i%6,skin:i%5,glasses:i%4,moustache:i%3,beard:i%3})
    extremes.add(await step({...a,outfit:i%4},{mode:'outfit'}))
   }
   const hero={...Inside68.restore({}),outfit:0}
   const face=new Set()
   for(const action of poses){
    const sample=await step(hero,{mode:'studio',action})
    if(c.dataset.emotion!==action)throw Error(action)
    if(!['walk','hello','purchase','money','fail'].includes(action))face.add(sample)
   }
   let s={...RELEXIA50.snapshot(),cash:5000000}
   const change=(kind,data={})=>s=RW39.step(structuredClone(s),{t:'life349',day:s.day,kind,...data})
   change('buyHome');change('buyCar',{id:'compact'})
   if(s.cash!==2550000)throw Error('purchase')
   change('travel',{to:'armenia',mode:'car'})
   const vehicle=s.life349.car
   if(!vehicle.km||vehicle.condition>=90)throw Error('wear')
   const before=s.cash
   change('serviceCar')
   if(s.life349.car.condition!==100||s.cash!==before-12000)throw Error('service')
   change('sellCar')
   if(s.life349.car||s.cash!==before-12000+175000)throw Error('resale')
   change('buyCar',{id:'suv'})
   if(s.life349.car.id!=='suv'||s.cash!==before-12000+175000-540000)throw Error('SUV')
   return {combinations:seen.size,extremes:extremes.size,emotions:face.size,actions:poses.length,km:vehicle.km,wear:100-vehicle.condition}
  })
  console.log(proof)
  a.equal(proof.combinations,64);a.equal(proof.extremes,16);a.ok(proof.emotions>=6)
  a.deepEqual(await p.evaluate(()=>RELEXIA50.snapshot()),initial)
  a.deepEqual(errors,[])
  if(dir){
   // Arrange unedited captures from the editor on a comparison sheet.
   const board=await b.newPage({viewport:{width:1560,height:1670}})
   await board.setContent('<html lang="ru"><meta charset="utf-8"><style>*{box-sizing:border-box}body{margin:0;padding:26px 30px;background:#edf5f5;font:500 22px system-ui;color:#18344b}h1{font-size:35px;margin:0 0 15px}main{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}section{border-radius:18px;overflow:hidden;background:white;text-align:center;padding-bottom:10px;font-weight:710}img{width:100%;display:block;margin-bottom:8px}h2{grid-column:1/-1;margin:0;color:#056b66;font-size:26px}</style><h1>RELEXIA WORLD · Телосложение в редакторе</h1><main></main></html>')
   await board.evaluate(async items=>{
    const main=document.querySelector('main')
    for(let [i,{name,text,png}]of items.entries()){
     if(i%8===0){const heading=document.createElement('h2');heading.textContent=name;main.append(heading)}
     const card=document.createElement('section'),img=new Image()
     img.src=png;await img.decode();card.append(img,text);main.append(card)
    }
   },captures)
   await board.locator('body').screenshot({path:dir+'/Builds.jpg',quality:94})
  }
  console.log('PASS 16 real presets, combinations, transactions and unchanged game state')
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
