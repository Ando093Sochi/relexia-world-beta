const {test}=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const html=fs.readFileSync('play/index.html','utf8'),start=html.indexOf('const RW39=(()=>')
const M=vm.runInNewContext(html.slice(start,html.indexOf('</script>',start))+';RW39',{structuredClone,console,window:{}})
function game(){
 const old=require('./legacy-639.json'),log=structuredClone(old.events)
 let s=M.replay(log)
 const view=()=>M.foundationView(s),scene=id=>view().available.find(e=>e.id===id)
 a.equal(s.cash,old.cash);a.equal(view().campaign.done,9)
 function act(t,kind,fields={}){
  const e=t==='day'?{t}:{t,...(kind?{kind}:{}),day:s.day,...fields},cash=s.cash
  s=M.step(s,e);log.push(e)
  if(t!=='day'&&s.cash!==cash)a.equal(s.log.at(-1).delta,s.cash-cash)
  return s.cash-cash
 }
 const main=()=>view().available.find(e=>e.type==='main')
 function pick(choice,id=main()?.id){
  const v=scene(id)
  a.ok(v,'closed '+id+' after '+s.foundation.history.at(-1).id)
  choice??=v.options[0].id
  a.ok(v.options.some(o=>o.id===choice),id+' / '+choice+' '+JSON.stringify(v))
  a.equal(act('story449','choose636',{id,variant:v.variant,choice}),0)
 }
 function reload(){
  const next=M.replay(JSON.parse(JSON.stringify(log)))
  for(const key of ['foundation','cash','bank279','econ229','career','build289'])a.deepEqual(next[key],s[key])
  a.ok(M.story73View(next));s=next
 }
 function gig(wrong=false){
  const m=M.journey339Mission(s);a.ok(m.ready)
  a.equal(act('journey339','mission',{index:m.index,answer:wrong?(m.ok+1)%m.options.length:m.ok}),wrong?0:m.pay)
 }
 const day=()=>act('day'),walk=()=>act('life349','explore',{kindOf:'walk'})
 return {get s(){return s},pick,act,scene,reload,view,main,day,walk,gig,log}
}
function access(g,id='ritsa'){
 const s=g.s
 s.city179={...M.cityState179(s),enabled:true,place:id,visits:[id]}
 s.grace199??={hotels:{}}
 s.grace199.hotels[id]={done:['entry']}
}
function contract(g,id='ritsa',mode='owner'){
 access(g,id)
 const q=M.econ229Quote(id,mode,g.s)
 a.equal(g.act('econ229','sign',{id,mode}),-q.price)
}
function plan(g,choice='job'){
 for(let i=0;i<7;i++)g.pick()
 g.pick(choice,'dark.decision')
 a.ok(!g.main())
}
function end10(g,want='restart'){
 g.day();g.pick(want==='partner'?'share':'check','dark.check')
 a.equal(g.main().variant,want);g.pick()
 a.equal(g.view().campaign.done,10)
}
function ten(g){plan(g);g.gig();end10(g)}
test('63.9 worker → 10, failed mission, later payment, deterministic replay',()=>{
 const g=game()
 a.equal(g.main().variant,'staff');plan(g);g.gig(true);g.day();a.ok(!g.main())
 g.gig();end10(g);a.equal(g.s.cash,21100)
 a.throws(()=>g.act('story449','choose636',{id:'dark.end',choice:'next',variant:'restart'}));g.reload()
})
test('actual contract net after tariff change and day close',()=>{
 const g=game();g.s.cash=140000000;contract(g)
 a.equal(g.main().variant,'hotel')
 plan(g,'manage');g.act('ops239','activate',{id:'ritsa'})
 g.act('ops239','policy',{id:'ritsa',what:'price',value:110})
 const before=g.s.cash;end10(g,'manager')
 const r=g.s.econ229.last[0]
 a.equal(g.s.cash-before,r.amount);a.equal(g.s.foundation.stage10.close.result,r.amount)
 a.equal(g.s.foundation.stage10.close.cost,r.opex)
 a.doesNotMatch(g.s.foundation.history.find(h=>h.id==='dark.check').lines.join(' '),/NaN|undefined/)
})
test('stable independent without work, no forced loss',()=>{
 const g=game();g.s.career.role=null
 a.equal(g.main().variant,'quiet');plan(g,'quiet');g.walk();end10(g,'stable');a.equal(g.s.cash,20600)
})
test('partnership is an actual delivered report, no financing',()=>{
 const g=game();plan(g,'joint');g.gig();end10(g,'partner')
 a.equal(g.s.foundation.promises.control640.status,'kept');a.equal(g.s.cash,21100);g.reload()
})
function bank(g){
 g.act('bank279','start')
 g.s.balance419.days=Array.from({length:30},(_,i)=>({day:i+1,wages:1800,net:0}))
 const q=M.bank279Quote(g.s,'capital',360,100000)
 a.equal(g.act('bank279','loan',{bank:'capital',term:360,amount:100000}),100000-q.fee)
}
test('real principal repayment and personal receivable survive retreat',()=>{
 const g=game();bank(g)
 g.s.foundation.loan={from:'denis',amount:400,day:1,due:3,history:[]}
 plan(g,'cut');a.equal(g.act('bank279','pay',{loan:1,amount:5000}),-5000)
 end10(g,'retreat');a.equal(g.s.foundation.stage10.close.personal,400)
 a.equal(g.s.bank279.loans[0].principal,95000)
})
test('forecast matches native loan rounding, due dates and maturity without mutating cash',()=>{
 const g=game();bank(g);g.act('bank279','deposit',{amount:10000,term:90,bank:'capital'})
 g.pick();const before=g.s.cash,line=g.main().lines.at(-1)
 a.equal(g.s.cash,before)
 for(let i=1;i<=90;i++){
  g.day()
  if([7,30,90].includes(i)){
   const paid=g.s.bank279.loans[0].paid
   a.ok(line.includes(i+' дн. · банку '+paid+', возврат вкладов '+(g.s.cash-before+paid)+','),line+' / '+paid+' / '+i)
  }
 }
})
test('zero capital can recover, investor and arrears have separate variants',()=>{
 const g=game();g.s.cash=0;a.equal(g.main().variant,'short')
 ten(g);a.equal(g.s.cash,500)
 const h=game();h.act('bank279','start');h.act('bank279','deposit',{amount:10000,term:90,bank:'capital'})
 a.equal(h.main().variant,'invest')
 h.s.econ229={...M.econ229State(h.s),debt:100};a.equal(h.main().variant,'due')
})
function terms(g,goal='career',method='practice'){
 g.pick('now');g.pick(goal);g.pick();g.pick('ritsa');g.pick(method)
 a.ok(!g.main())
}
function finish11(g,method){
 g.pick(method,'again.improve')
 g.pick();g.pick('compare');g.pick()
 a.match(g.main().lines[0],/До кризиса.*После.*Сейчас/)
 for(let i=0;i<3;i++)g.pick()
 a.equal(g.view().campaign.done,11)
}
function eleven(g){
 ten(g);terms(g);g.gig();a.ok(!g.main());g.walk();finish11(g,'practice')
}
test('ordinary career path, native wage and inspection without buying hotel',()=>{
 const g=game();ten(g);terms(g)
 a.equal(g.act('shift44',null,{role:'admin',answers:[[0],[0,1,3]],rules:52}),1800)
 a.ok(!g.main());g.walk();finish11(g,'practice')
 a.equal(g.s.cash,22900);a.equal(Object.keys(M.econ229State(g.s).contracts).length,0);g.reload()
})
test('actual binding management contract, change and P&L with seeded access',()=>{
 const g=game();ten(g);access(g);g.s.cash=1000000
 terms(g,'manage','manager');a.equal(Object.keys(M.econ229State(g.s).contracts).length,0)
 contract(g,'ritsa','manager');g.day();a.ok(!g.main())
 g.act('ops239','activate',{id:'ritsa'})
 g.act('ops239','policy',{id:'ritsa',what:'ads',value:1})
 g.day();finish11(g,'hotel')
 a.equal(g.s.foundation.stage11.close.turnover,0)
 a.equal(g.s.foundation.stage11.close.result,g.s.econ229.last[0].amount)
})
test('declining work and a partner, travel and no required purchase',()=>{
 const g=game();ten(g);terms(g,'solo','pass')
 g.act('life349','travel',{to:'central',mode:'bus'})
 a.ok(g.scene('extra11.region'));g.walk();finish11(g,'local');g.reload()
})
test('zero capital and a failed negotiation still allow immediate tasks',()=>{
 const g=game();g.s.cash=0;eleven(g)
 a.equal(g.s.cash,1150);a.equal(g.s.foundation.done['again.meeting'].variant,'counter')
})
test('broken report followed by a delivered assignment recovers trust',()=>{
 const g=game();plan(g,'joint');g.gig();g.day();g.day();end10(g)
 a.equal(g.s.foundation.promises.control640.status,'broken')
 terms(g);a.ok(!g.scene('extra11.trust'));g.gig()
 const before=g.s.foundation.npc.denis.trust
 g.pick('share','extra11.trust')
 a.equal(g.s.foundation.npc.denis.trust,before+2);g.reload()
})
