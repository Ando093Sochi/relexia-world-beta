const {chromium}=require('playwright-core')
;(async()=>{let b=await chromium.launch({executablePath:process.env.CHROME_BIN||chromium.executablePath(),args:['--disable-gpu','--no-sandbox']});try{
let p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});p.setDefaultTimeout(4500);const errors=[];p.on('pageerror',e=>errors.push(e.message))
await p.goto(process.env.MOBILE_URL||'file://'+process.cwd()+'/play/index.html')
const tap=async s=>p.locator(s).first().tap(),state=()=>p.evaluate(()=>RELEXIA50.snapshot()),row=async name=>p.locator('#isle .sheet').getByRole('button',{name}).first().tap(),shot=async name=>{await p.waitForTimeout(300);await p.screenshot({path:'../'+name+'.jpg'})}
await tap('[data-choice=guest]')
const panel=p.locator('#isle .sheet'),fs=require('fs')
const out=process.env.SHOTS||(process.env.ALT?'../altshots':'../shots')
const assert=require('node:assert/strict')
let finished=false
fs.mkdirSync(out,{recursive:true})
const seen={}
const pick={welcome:0,'life.arrival':3,keys:0,rent:0,'life.keys':1,walk:0,'life.city':0,'life.lens':0,'life.day':0,marina:0,study:0,practice:0,interview:0,join:0,tomorrow:0,'life.plan':0,shift:0,sofia:0,'friends.sea':-1,'friends.road':-1,denis:0,'friends.circle':-1,'money.start':0,'money.audit':0,'money.path':0,experience:0,lead:0,promotion:0,manager:0,missed:0}
for(let n=0;n<75;n++){
 await p.waitForTimeout(140)
 const [day,g,cash,count]=await p.evaluate(()=>{let s=RELEXIA50.snapshot();return [s.day,RW39.route701(s),s.cash,Object.values(s.career.counts).reduce((a,b)=>a+b,0)]})
 const txt=await panel.innerText()
 const opts=panel.locator('.q69-choice')
 let list=await opts.allTextContents()
 console.log(day,g,cash,count,txt.slice(0,43).replaceAll('\n',' '),list.join('|').slice(0,116))
 if(!seen[day+g]||txt.includes('Смена закрыта'))await p.screenshot({path:out+'/'+day+'-'+(txt.includes('Смена закрыта')?'paid':g)+'.jpg',quality:92})
 if((seen[day+g]=(seen[day+g]||0)+1)>12){console.log(txt.slice(0,520));break}
 if(!await panel.isVisible()){await tap('#rwResort [data-a=tasks]');continue}
 if(txt.includes('Смена закрыта')){await tap('#cancel43');await tap('#rwResort [data-a=tasks]');continue}
 if(txt.includes('Заселение семьи')||txt.includes('В206')||txt.includes('В203')&&!list.length||txt.includes('Зарплата')){
 const manager=txt.includes('Зарплата'),first=txt.includes('В203')
 if(manager){await row(/Зарплата/);await row(/Коммунальные/)}else await row(first?/В203/:/В206/)
 await row(/Дальше/)
 for(const label of manager?[/4.000 RC/]:first?[/Проверка документов/,/Подтверждение условий/,/Ключ от выбранного/]:[/Предложить хранение/,/Уточнить время/,/Согласовать альтернативу/])await row(label)
 await row(/Сдать смену/);continue
 }
 if(g==='open'){
  assert.equal(day,process.env.ALT?12:10)
  assert.equal(count,9)
  await tap('#cancel43')
  await tap('#rwResort [data-a=day]')
  await row(/Завершить сутки/)
  await p.waitForTimeout(300)
  assert.equal((await state()).day,day+1)
  await p.reload()
  await p.waitForTimeout(800)
  assert.equal((await state()).day,day+1)
  assert.equal((await state()).cash,cash)
  await p.screenshot({path:out+'/'+(day+1)+'-reload.jpg'})
  console.log('reload',day+1,cash)
  finished=true;break
 }
 if(g==='join'&&!seen.phone){
  seen.phone=true
  await tap('#cancel43')
  await tap('#rwResort [data-a=phone]')
  await tap('[data-phone=app-messages]')
  await tap('.p70sender')
  await p.screenshot({path:out+'/1-phone.jpg'})
  await tap('[data-phone=call-sergey]')
  continue
 }
 if(g==='tomorrow'&&day===1&&!seen.nav){
  seen.nav=true
  await tap('#cancel43')
  await tap('#rwResort [data-a=business]')
  assert.equal((await state()).career.shifts,0)
  await p.screenshot({path:out+'/1-locked.jpg'})
  await tap('#cancel43')
  await tap('#rwResort [data-a=tasks]')
  continue
 }
 if(!list.length){console.log(txt.slice(0,450));break}
 let i=pick[g]??0
 if(process.env.ALT){
 if(['marina','life.lens','sofia','denis'].includes(g))i=-1
 if(g==='shift'&&day===2)i=1
 if(['keys','practice'].includes(g)&&seen[day+g]===1)i=1
 }
 await opts.nth(i).tap()
}

assert.deepEqual(errors,[])
assert.ok(finished,'Campaign stopped before the first management shift')
}finally{await b.close()}})()
