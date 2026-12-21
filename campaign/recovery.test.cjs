const {test}=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const html=fs.readFileSync('play/index.html','utf8'),start=html.indexOf('const RW39=(()=>')
const M=vm.runInNewContext(html.slice(start,html.indexOf('</script>',start))+';RW39',{structuredClone,console,window:{}})
function game(couple=false){
 const old=require('./legacy-639.json'),log=structuredClone(old.events)
 if(couple){
  const first=log.findIndex(e=>e.id==='love.signal')
  let state=M.replay(log.slice(0,first))
  for(const e of log.slice(first)){
   if(e.kind==='choose636'){
    const v=M.foundationView(state).available.find(v=>v.id===e.id)
    e.variant=v.variant
    e.choice=({'love.signal':'yes','love.status':'couple','love.future':'couple','love.budget':'goal'})[e.id]||e.choice
    if(!v.options.some(o=>o.id===e.choice))e.choice=v.options[0].id
   }
   state=M.step(state,e)
  }
 }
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
function scale(g,route='dev',site='adler_1',method='build'){
 for(const c of [route,'small','market',site,'apart','visit',method])g.pick(c)
 a.ok(!g.main())
}
function land(g,id='adler_1',stars=0){
 const op=(kind,fields)=>g.act('build289',kind,{id,...fields})
 if(!g.s.build289)g.act('build289','start')
 const q=M.dev61Plot(g.s,id)
 a.equal(op('land'),-q.land);a.throws(()=>op('land'))
 if(!q.demolition)op('design61',{type:'apart',name:'Сад',floors:1,perFloor:4,stars})
 return op
}
function stage(g,op,id='adler_1'){
 const q=M.build289Quote(g.s,id,'normal','normal')
 a.equal(op('stage',{material:'normal',contractor:'normal'}),-q.ownPay)
 a.throws(()=>op('stage',{material:'normal',contractor:'normal'}))
 for(let i=0;i<q.days;i++)g.day()
 a.equal(g.s.build289.projects[id].completed.length,q.stage+1)
}
function finish12(g,goal='dev'){
 for(let i=0;i<7;i++)g.pick()
 a.ok(!g.main())
 g.day();a.ok(!g.main());g.walk();a.ok(!g.main());g.day()
 g.pick(goal,'scale.end')
 const v=g.view()
 a.equal(v.campaign.done,12);a.equal(v.campaign.free,false);a.equal(v.campaign.total,15)
 a.equal(g.s.foundation.outlook640.goal,goal)
 a.equal(g.main()?.id,'price.overload');a.ok(!v.available.some(e=>e.chapter>13))
 a.ok(g.s.foundation.history.filter(e=>e.chapter>=10).every(h=>!/(undefined|NaN|\[object Object\])/.test(h.lines.join(' ')+h.result)))
}
for(const path of ['dev','chain','invest','chief','family','travel','reset'])test('1–12 · free choice and restart · '+path,()=>{
 const g=game();eleven(g);scale(g,path,'adler_2','field')
 g.day();g.walk()
 a.equal(g.main().variant,'outside')
 finish12(g,path);g.reload()
 a.equal(g.s.cash,21750)
 a.equal(g.s.build289,undefined)
 a.equal(g.s.foundation.outlook640.crisis,'restart')
})
test('real developer · land, six stages, escrow and receipt on handover exactly once',()=>{
 const g=game();eleven(g);g.s.cash=50000000;scale(g)
 a.ok(!g.scene('extra12.cost'))
 const op=land(g)
 a.ok(!g.scene('extra12.accept'))
 stage(g,op);a.ok(g.scene('extra12.accept'));stage(g,op)
 const block=g.s.build289.projects.adler_1
 a.equal(op('presell',{room:1}),0);a.throws(()=>op('presell',{room:1}))
 const escrow=block.sold[1].price
 a.equal(M.build289Escrow(block),escrow)
 for(let i=0;i<4;i++)stage(g,op)
 const before=g.s.cash
 a.equal(before,50000000-block.spent)
 a.equal(op('open'),escrow);a.throws(()=>op('open'));a.equal(g.s.cash,before+escrow)
 a.equal(g.main().variant,'works')
 console.log('developer',block.spent,escrow,g.s.cash)
 finish12(g)
})
test('old house, signed conversion and insufficient funds',()=>{
 const g=game();eleven(g);scale(g,'dev','adler_2')
 g.act('build289','start');a.throws(()=>g.act('build289','land',{id:'adler_2'}))
 a.ok(!g.main());g.s.cash=100000000
 const op=land(g,'adler_2')
 const q=M.dev65Quote(g.s,'adler_2',4)
 a.equal(op('convert65',{name:'Море',rooms:4}),-q.cost)
 a.equal(g.main().variant,'works')
 a.throws(()=>op('demolish61'))
})
test('sales office, listing, bid, realized margin, no double ownership or duplicate income',()=>{
 const g=game();eleven(g);scale(g,'invest');g.s.cash=10000000;access(g)
 const id='ritsa',room='В101',run=(kind,more={})=>g.act('econ229',kind,{id,...more})
 for(const {right:answer} of M.sales257Questions)run('sales257',{answer})
 a.ok(g.scene('extra12.office'))
 const cost=-run('buyRitsa251',{room})
 a.ok(!g.scene('extra12.sale'));a.throws(()=>run('list255',{room,ask:cost}))
 for(let i=0;i<7;i++)g.day()
 run('list255',{room,ask:cost+300000});g.day()
 const amount=M.market255Price(g.s,id,room).bid
 a.ok(amount>0)
 const prev=g.s.cash
 a.equal(run('accept255',{room,amount}),amount)
 a.equal(g.s.cash,prev+amount);a.throws(()=>run('accept255',{room,amount}))
 a.ok(!M.econ229State(g.s).contracts[id])
 const m=M.market255Read(g.s,id);a.equal(m.npc[room].paid,amount)
 a.equal(m.realized,amount-m.history.at(-1).cost)
 console.log('sale',cost,amount,m.realized)
 a.ok(g.scene('extra12.customer')||g.scene('extra12.bid'));a.ok(g.scene('extra12.sale'))
})
test('own and managed hotel, dynamic payroll, real delegation restricts manual scheduling',()=>{
 const g=game();eleven(g);scale(g,'chief')
 g.s.cash=200000000
 contract(g,'global','manager');contract(g)
 const id='ritsa',hr=(kind,data={})=>g.act('hr249',kind,{id,...data})
 g.act('ops239','activate',{id});hr('activate')
 a.throws(()=>hr('delegate',{value:true}))
 const h=g.s.econ229.contracts.ritsa.hr249,p=h.people.find(p=>p.role===0),n=p.n
 if(p.skill<2)hr('train',{n})
 hr('promote',{n});hr('delegate',{value:true})
 a.ok(h.delegate);a.throws(()=>hr('schedule',{n,phase:0,shift:0}))
 a.ok(g.scene('extra12.delegate'));a.ok(g.scene('extra12.promote'))
 const cash=g.s.cash;g.day()
 const rows=g.s.econ229.books549.at(-1).rows
 a.equal(rows.find(r=>r.id==='global').gross,0)
 a.equal(g.s.cash-cash,rows.reduce((n,r)=>n+r.amount,0))
 a.ok(g.scene('extra12.compare'))
 for(let i=0;i<5;i++)g.pick()
 a.equal(g.main().variant,'group')
 a.match(g.main().lines[0],/управление.*собственность/)
})
test('no capital route to 12 with ordinary paid tasks and independent life',()=>{
 const g=game();g.s.cash=0;eleven(g);scale(g,'reset')
 g.day();g.gig();a.equal(g.main().variant,'funded')
 finish12(g,'reset')
})
test('65.1 catalogue and all chapter shell data',()=>{
 const rows=require('./foundation.cjs').foundationData({}).events
 for(const [ch,m,d] of [[10,10,10],[11,12,20],[12,15,30]]){
  const events=rows.filter(e=>e.chapter===ch)
  a.equal(events.filter(e=>e.type==='main').length,m);a.equal(events.length,m+d)
 }
 a.equal(rows.filter(e=>e.chapter===13&&e.type==='main').length,15)
 a.equal(rows.filter(e=>e.chapter===13&&e.type==='side').length,113)
 a.equal(rows.filter(e=>e.chapter===14&&e.type==='main').length,20)
 a.equal(rows.filter(e=>e.chapter===14&&e.type==='side').length,35)
 a.equal(rows.filter(e=>e.chapter===15&&e.type==='main').length,20)
 a.equal(rows.filter(e=>e.chapter===15&&e.type==='side').length,40)
 a.equal(rows.find(e=>e.id==='heritage.end').variants.length,12)
 a.ok(!rows.some(e=>e.chapter>15))
 a.deepEqual(JSON.parse(html.match(/^const main69=new Set\((.*)\)$/m)[1]),rows.filter(e=>e.type==='main').map(e=>e.id))
 a.doesNotMatch(html,/15\/15|из 15 глав|основных глав/)
})
for(const kept of [true,false])test('actual couple from chapter 7 · promised evening · '+kept,()=>{
 const g=game(true);eleven(g);scale(g,'family')
 g.day();g.walk()
 for(let i=0;i<6;i++)g.pick()
 a.equal(g.main().variant,'family')
 g.pick('evening')
 const day=g.s.day,trust=g.s.foundation.npc.marina.trust
 g.act('personal399','activity',{id:'rest'})
 if(!kept)g.gig()
 g.day()
 const p=g.s.foundation.promises.evening640
 a.equal(p.status,kept?'kept':'broken')
 a.equal(p.closed,kept?day:day+1)
 a.equal(g.s.foundation.npc.marina.trust,trust+(kept?2:-1))
 g.pick('family');g.reload()
})
test('real Ostrovsky lot and 180 days of independent development',()=>{
 const g=game();eleven(g);scale(g)
 g.s.cash=10000000
 const room=M.registry252Catalog('ostrovsky')[0].id
 a.equal(g.act('project258','buy',{room}),-8125000)
 a.throws(()=>g.act('project258','buy',{room}))
 g.act('build289','start')
 const before=g.s.cash
 for(let day=0;day<180;day++)g.day()
 a.equal(g.s.cash,before)
 const o=M.build289Ost(g.s);a.ok(o.opened);a.equal(o.held,1)
 a.equal(g.day(),o.income);a.ok(o.income>0)
})
test('existing balance, rates and cumulative interest remain intact on ordinary bank deposit',()=>{
 const g=game();eleven(g);scale(g,'invest','central_1','capital')
 g.act('bank279','start')
 a.equal(g.act('bank279','deposit',{amount:10000,term:90,bank:'capital'}),-10000)
 a.ok(g.scene('extra12.buffer'));a.ok(!g.scene('extra12.reserve'))
 a.equal(g.main().variant,'funded')
 finish12(g,'invest')
 g.reload();a.equal(g.s.cash,11750);a.equal(M.bank279Summary(g.s).deposits,10000)
})
test('ordinary save, earn entry price and qualify for Ritsa management without seed money',()=>{
 const g=game()
 ten(g)
 g.pick();g.pick('manage');g.pick();g.pick('ritsa')
 const id='ritsa',price=M.econ229Quote(id,'manager',g.s).price
 g.act('city179','start')
 g.act('city179','travel',{to:id,mode:'bus'})
 const zones=M.grace199Zones(id),zone=Object.keys(zones)[0]
 g.act('grace199','visit',{hotel:id,zone})
 g.act('grace199','answer',{hotel:id,zone,answer:zones[zone].answer})
 a.ok(g.scene('extra11.visit'))
 a.ok(!g.main().options.some(o=>o.id==='manager'))
 const role=M.careerRole('admin')
 let count=0
 while(g.s.cash<price){
  a.ok(++count<100)
  const answers=M.workGame44(g.s,role)[2].map((r,i)=>M.order52(g.s,role,i)||r[3])
  a.ok(g.act('shift44',null,{role:'admin',answers,rules:52})>0)
  g.day()
 }
 g.pick('manager')
 const before=g.s.cash
 a.equal(g.act('econ229','sign',{id,mode:'manager'}),-price)
 g.act('ops239','activate',{id});g.act('ops239','policy',{id,what:'price',value:110})
 g.day()
 console.log('ordinary contract',count,before,price,g.s.cash,g.s.econ229.last[0].amount)
 finish11(g,'hotel');g.reload()
})

test('Chapter 13 opens after scale.end and offers a real rest-or-work decision',()=>{
 const g=game();eleven(g);scale(g,'travel','adler_2','field');g.day();g.walk();finish12(g,'travel')
 a.equal(g.view().campaign.done,12)
 a.equal(g.main()?.id,'price.overload')
})

function to13(g){
 eleven(g);scale(g,'travel','adler_2','field');g.day();g.walk();finish12(g,'travel')
}
function before13audit(g){
 g.pick('review','price.overload');g.pick('later','price.promise');g.pick('rest','price.health')
 a.ok(!g.main());g.walk();g.pick('self','price.delegate');g.pick()
 g.pick('pass','price.offer');g.pick('boundary','price.conflict');g.pick('keep','price.home')
 g.pick();g.pick('off','price.rest');a.ok(!g.main());g.day();g.walk();g.pick('honest','price.truth')
 a.equal(g.main().id,'price.audit')
}
test('13 · independent life, real action gates, 13/15, no new money or property',()=>{
 const g=game();to13(g);const cash=g.s.cash;before13audit(g)
 a.ok(!g.main().options.some(o=>o.id==='start'))
 g.pick('skip','price.audit');g.pick('inspect','price.community');a.ok(!g.main())
 g.day();g.walk();g.pick('balance','price.priority');a.equal(g.main().variant,'balance');g.pick()
 a.equal(g.view().campaign.done,13);a.equal(g.view().campaign.free,false)
 a.equal(g.s.cash,cash);a.equal(g.s.foundation.outlook641.ending,'balance')
 a.ok(g.s.foundation.outlook641.restDays>0);a.equal(g.main()?.id,'gen.talk');a.ok(!g.view().available.some(e=>e.chapter>14))
 g.reload()
})
test('13 · no partner or business required; unproven career plan is not a title',()=>{
 const g=game();to13(g);before13audit(g);g.pick('skip');g.pick('pass');g.pick('career')
 a.equal(g.main().variant,'reset');g.pick();a.equal(g.view().campaign.done,13);g.reload()
})
test('13 · actual promise kept only after a real free evening and day close',()=>{
 const g=game(true);to13(g);g.pick();a.equal(g.main().variant,'couple');g.pick('evening');g.pick('rest')
 g.walk();g.day()
 a.equal(g.s.foundation.promises['price.evening'].status,'kept')
 a.ok(g.scene('extra13.evening'));g.reload()
})
test('13 · actual promise can expire without a free evening',()=>{
 const g=game(true);to13(g);g.pick();g.pick('evening');g.pick('work')
 g.day();g.day()
 a.equal(g.s.foundation.promises['price.evening'].status,'broken')
 a.ok(g.scene('extra13.repair'));g.reload()
})

test('13 · real delegated hotel · optional 30-day audit records native financial result',()=>{
 const g=game();to13(g);g.s.cash=140000000;contract(g)
 const id='ritsa',hr=(kind,data={})=>g.act('hr249',kind,{id,...data})
 g.act('ops239','activate',{id});hr('activate')
 const p=g.s.econ229.contracts.ritsa.hr249.people.find(p=>p.role===0),n=p.n
 if(p.skill<2)hr('train',{n})
 hr('promote',{n});hr('delegate',{value:true})
 before13audit(g);a.ok(g.main().options.some(o=>o.id==='start'))
 g.pick('start');a.ok(!g.main())
 let net=0
 for(let i=0;i<30;i++){g.day();net+=g.s.econ229.last.filter(r=>r.id===id).reduce((n,r)=>n+r.amount,0)}
 const a13=g.s.foundation.stage13.audit
 a.equal(a13.days.length,30);a.ok(a13.days.every(d=>!d.manual&&d.delegated))
 a.equal(a13.days.reduce((n,d)=>n+d.net,0),net)
 g.pick('pass','price.community');g.pick('delegate','price.priority')
 a.equal(g.main().variant,'delegated');g.pick();a.equal(g.view().campaign.done,13)
})
test('13 · cancelled audit is not credited as delegated success',()=>{
 const g=game();to13(g);g.s.cash=140000000;contract(g)
 const id='ritsa',hr=(kind,data={})=>g.act('hr249',kind,{id,...data})
 g.act('ops239','activate',{id});hr('activate')
 const p=g.s.econ229.contracts.ritsa.hr249.people.find(p=>p.role===0),n=p.n
 if(p.skill<2)hr('train',{n})
 hr('promote',{n});hr('delegate',{value:true})
 before13audit(g);g.pick('start');g.day();g.pick('stop','extra13.auditstop')
 a.ok(g.s.foundation.stage13.audit.cancelled)
 g.pick('pass','price.community');g.pick('delegate','price.priority');a.equal(g.main().variant,'reset')
 g.pick();a.equal(g.view().campaign.done,13)
})

function finish13(g,priority='balance'){
 to13(g);before13audit(g);g.pick('skip','price.audit');g.pick('pass','price.community');g.pick(priority,'price.priority');g.pick()
 a.equal(g.view().campaign.done,13)
}
test('Chapter 14 opens after price.end without requiring marriage or capital',()=>{
 const g=game();finish13(g)
 a.equal(g.main()?.id,'gen.talk')
})

function paidChoice14(g,id,choice,cost){
 const v=g.scene(id);a.ok(v?.options.some(o=>o.id===choice))
 a.equal(g.act('story449','choose636',{id,variant:v.variant,choice}),-cost)
}
function independent14(g){
 finish13(g);g.pick('talk','gen.talk');g.pick('later');g.pick('later');g.pick('keep');g.pick('none')
 g.pick('own');g.pick('separate');g.pick('plan');g.pick('stay');g.pick('none');g.pick('listen')
 g.pick('own');g.pick('career');g.pick('plan');g.pick('respect');g.pick('hold');g.pick('none');g.pick('hold')
 g.pick('independent');a.equal(g.main().variant,'independent');g.pick()
}
test('14 · independent ending, no child or marriage required, unchanged wallet',()=>{
 const g=game();independent14(g)
 a.equal(g.view().campaign.done,14);a.equal(g.view().campaign.free,false)
 a.equal(g.s.foundation.family642.person,null);a.equal(g.s.foundation.outlook642.ending,'independent')
 a.equal(g.s.cash,21750);g.reload()
})
test('14 · marriage optional and celebration is a real one-time wallet expense',()=>{
 const g=game(true);finish13(g);g.pick('talk')
 a.ok(g.main().options.some(o=>o.id==='offer'));g.pick('offer')
 const cash=g.s.cash;paidChoice14(g,'gen.wedding','celebrate',1500)
 a.equal(g.s.cash,cash-1500);a.equal(g.s.foundation.family642.status,'married')
 a.equal(g.s.foundation.family642.expenses.at(-1).cost,1500)
 a.throws(()=>g.act('story449','choose636',{id:'gen.wedding',variant:'offer',choice:'celebrate'}))
 g.reload()
})
test('14 · adoption, actual care, age-gated school and learning expense',()=>{
 const g=game();finish13(g);g.pick('talk');g.pick('later');g.pick('later');g.pick('keep');g.pick('adopt')
 g.pick('care');a.ok(!g.main());g.day();g.walk()
 a.equal(g.s.foundation.family642.person.wellbeing,68)
 g.pick('separate');a.equal(g.main().variant,'young');g.pick('plan')
 a.ok(!g.scene('extra14.school'))
 for(let i=0;i<6;i++)g.day()
 a.ok(g.scene('extra14.school'));paidChoice14(g,'extra14.school','materials',300)
 a.equal(g.s.foundation.family642.person.education,15)
 a.ok(!g.scene('extra14.school'))
 paidChoice14(g,'extra14.books','buy',180)
 a.equal(g.s.foundation.family642.person.education,21)
 a.equal(g.s.foundation.family642.expenses.reduce((n,e)=>n+e.cost,0),480)
 g.reload()
})
test('14 · trip cancellation unlocks the next scene without spending',()=>{
 const g=game();finish13(g);g.pick('talk');g.pick('later');g.pick('later');g.pick('keep');g.pick('mentor')
 g.pick('later');g.pick('separate');g.pick('plan');g.pick('trip')
 a.ok(!g.main());const cash=g.s.cash;g.pick('cancel','extra14.canceltrip');a.equal(g.s.cash,cash)
 a.equal(g.main().id,'gen.character');a.ok(g.s.foundation.family642.tripPlan.cancelled)
 g.reload()
})
test('14 · adult mentor practical project requires a real player action, not fictitious wages',()=>{
 const g=game();finish13(g);g.pick('talk');g.pick('later');g.pick('later');g.pick('keep');g.pick('mentor')
 g.pick('later');g.pick('separate');g.pick('plan');g.pick('stay');g.pick('practical');g.pick('listen');g.pick('own');g.pick('teach');g.pick('observe')
 a.ok(!g.scene('extra14.project'));g.gig()
 a.ok(g.scene('extra14.project'));a.equal(g.s.foundation.family642.person.projects,1);a.equal(g.s.foundation.family642.person.education,5)
 g.reload()
})

test('Chapter 15 opens after independent chapter 14 and keeps old campaign available',()=>{
 const g=game();independent14(g)
 a.equal(g.main()?.id,'heritage.path');a.ok(M.story73View(g.s))
})

function start15(g,root='skip',project='none'){
 independent14(g);g.pick('review','heritage.path');g.pick(root)
 if(root!=='skip')return
 g.pick('listen');g.pick('review');g.pick(project)
}
function to15choice(g){
 for(const [id,c] of [['heritage.brand','keep'],['heritage.international','local'],['heritage.fund','hold'],['heritage.crisis','plan'],['heritage.deal','pass'],['heritage.mentor','pass'],['heritage.city','review'],['heritage.collection','review'],['heritage.travel','skip'],['heritage.inheritance','keep'],['heritage.manager','hold']])g.pick(c,id)
 a.equal(g.main().id,'heritage.choice')
}
function final15(g,key){
 g.pick(key,'heritage.choice');g.pick('skip','heritage.evening');g.pick('keep','heritage.legacy')
 a.equal(g.main().variant,key);g.pick('free','heritage.end')
 a.equal(g.view().campaign.done,15);a.equal(g.view().campaign.free,true);a.equal(g.s.foundation.outlook643.ending,key)
}
test('15 · independent complete campaign, free play, no reset and repeat protection',()=>{
 const g=game();independent14(g)
 if(process.env.SELF_QA_FIXTURE)require('node:fs').writeFileSync(process.env.SELF_QA_FIXTURE+'-start.json',JSON.stringify({version:1,events:g.log,cash:g.s.cash}))
 g.pick('review');g.pick('skip');g.pick('listen');g.pick('review');g.pick('none')
 const cash=g.s.cash;to15choice(g)
 a.ok(!g.main().options.some(o=>o.id==='hotel'))
 final15(g,'newlife');a.equal(g.s.cash,cash)
 a.throws(()=>g.act('story449','choose636',{id:'heritage.end',variant:'newlife',choice:'free'}))
 g.reload();a.ok(M.story73View(g.s))
 if(process.env.SELF_QA_FIXTURE)require('node:fs').writeFileSync(process.env.SELF_QA_FIXTURE+'-final.json',JSON.stringify({version:1,events:g.log,cash:g.s.cash}))
 const before=g.s.cash;g.day();g.gig();a.ok(g.s.cash>before)
 a.equal(g.view().campaign.free,true);a.equal(g.s.foundation.outlook643.finances.cash,cash)
})
test('15 · returning requires an actual action or explicit cancellation',()=>{
 const g=game();start15(g,'local')
 a.ok(!g.main());g.day();g.walk();a.equal(g.main().id,'heritage.friends');a.ok(g.scene('extra15.root'))
 g.reload()
 const h=game();start15(h,'visit');a.ok(!h.main());h.pick('cancel','extra15.cancelroot')
 a.equal(h.main().id,'heritage.friends');a.ok(!h.scene('extra15.root'));h.reload()
})
test('15 · real paid project receipt, no double reward',()=>{
 const g=game();start15(g,'skip','work')
 a.ok(!g.scene('extra15.project'));const before=g.s.cash;g.gig()
 a.ok(g.scene('extra15.project'));a.ok(g.s.cash>before)
 const after=g.s.cash;g.pick('review','extra15.project');a.equal(g.s.cash,after);g.reload()
})
test('15 · native career qualifies for the professional ending',()=>{
 const g=game();start15(g)
 const role=M.careerRole('admin')
 let attempts=0
 while(Object.values(g.s.career.counts).reduce((a,b)=>a+b,0)<8){
  a.ok(++attempts<=8)
  g.day();const answers=M.workGame44(g.s,role)[2].map((r,i)=>M.order52(g.s,role,i)||r[3])
  a.ok(g.act('shift44',null,{role:'admin',answers,rules:52})>0)
 }
 to15choice(g);a.ok(g.main().options.some(o=>o.id==='professional'))
 final15(g,'professional');a.ok(g.s.foundation.outlook643.finances.totalShifts>=8);g.reload()
})
test('15 · financial ending checks actual liquidity and does not create money',()=>{
 const g=game();start15(g);g.s.cash=1000000;to15choice(g)
 a.ok(g.main().options.some(o=>o.id==='finance'));final15(g,'finance')
 a.equal(g.s.cash,1000000)
})
test('15 · planned trip can be cancelled, and all assets remain available after final',()=>{
 const g=game();start15(g)
 for(const c of ['keep','local','hold','plan','pass','pass','review','review','trip'])g.pick(c)
 a.ok(!g.main());g.pick('cancel','extra15.canceltrip')
 g.pick('keep');g.pick('hold');g.pick('newlife');g.pick('meet')
 a.ok(!g.main());g.pick('cancel','extra15.cancelevening');g.pick('keep');g.pick('free')
 a.equal(g.view().campaign.free,true);g.reload()
})
test('campaign totals use actual data, not a count of choices',()=>{
 const rows=require('./foundation.cjs').foundationData({}).events,main=rows.filter(e=>e.chapter>=1)
 console.log('campaign counts',JSON.stringify({events:main.length,main:main.filter(e=>e.type==='main').length,variants:main.reduce((n,e)=>n+e.variants.length,0),independent:rows.filter(e=>e.chapter===0).length}))
 a.equal(main.length,572)
})


// Chapter 13 refinement: daily load is based on actual actions, not dialog choices.
test('13 refinement · closing work and rest days changes load once and survives replay',()=>{
 const g=game();to13(g);g.pick('review','price.overload')
 const rhythm=()=>g.s.foundation.stage13.rhythm
 a.equal(rhythm().stress,20)
 g.day();a.equal(rhythm().stress,20)
 g.gig();a.equal(rhythm().stress,20);g.day()
 a.equal(rhythm().stress,30);a.equal(rhythm().workDays,1)
 g.walk();g.day();a.equal(rhythm().stress,20);a.equal(rhythm().recoveryDays,1)
 a.equal(rhythm().days.length,3);a.equal(new Set(rhythm().days.map(d=>d.day)).size,3)
 a.ok(g.scene('extra13.hobby'))
 a.match(g.scene('extra13.hobby').lines.join(' '),/Нагрузка \(игровой индекс\) 20\/100/)
 const cash=g.s.cash;g.pick('own','extra13.hobby');a.equal(g.s.cash,cash)
 a.ok(!g.scene('extra13.hobby'));g.reload()
})
test('13 refinement · idle dates do not masquerade as recovery, reports and stress events are gated',()=>{
 const g=game();to13(g);g.pick('review','price.overload')
 a.ok(!g.scene('extra13.weekcheck'));a.ok(!g.scene('extra13.latecall'))
 g.day();g.gig();g.day();g.gig();g.day()
 a.equal(g.s.foundation.stage13.rhythm.stress,40)
 a.ok(g.scene('extra13.latecall'))
 const cash=g.s.cash;g.pick('protect','extra13.latecall');a.equal(g.s.cash,cash)
 for(let i=0;i<4;i++)g.day()
 a.equal(g.s.foundation.stage13.rhythm.stress,40)
 a.ok(g.scene('extra13.weekcheck'));g.reload()
})
test('13 refinement · chapter end retains workload report without affecting chapter 14',()=>{
 const g=game();finish13(g)
 a.ok(g.s.foundation.outlook641.rhythm)
 a.equal(g.s.foundation.outlook641.rhythm.recoveryDays,1)
 a.equal(g.main()?.id,'gen.talk');g.reload()
})


function encounters645(g){return g.s.foundation.stage13.encounters}
function offer645(g){
 to13(g);g.pick('review','price.overload')
 g.day();a.equal(encounters645(g).active,null)
 g.day();a.equal(encounters645(g).active,'recovery')
 a.ok(g.scene('event13.recovery'))
}
test('13 encounters · actual rest fulfills the accepted promise once, replay is identical',()=>{
 const g=game();offer645(g)
 const trust=g.s.foundation.npc.max.trust,cash=g.s.cash
 g.pick('accept','event13.recovery')
 a.equal(g.s.foundation.promises['price.encounter.recovery'].status,'open')
 a.equal(g.s.foundation.npc.max.trust,trust)
 a.ok(!g.scene('event13.recovery'))
 g.walk()
 a.equal(g.s.foundation.promises['price.encounter.recovery'].status,'kept')
 a.equal(encounters645(g).history[0].status,'kept')
 a.equal(encounters645(g).active,null)
 a.equal(g.s.foundation.npc.max.trust,trust+2)
 a.equal(g.s.cash,cash);g.reload()
})
test('13 encounters · declined invitation is free, next offers are unique and replayable',()=>{
 const g=game();offer645(g)
 const cash=g.s.cash,trust=g.s.foundation.npc.max.trust
 g.pick('decline','event13.recovery')
 a.equal(encounters645(g).history[0].status,'declined')
 a.ok(!g.s.foundation.promises['price.encounter.recovery'])
 a.equal(g.s.foundation.npc.max.trust,trust)
 for(let i=0;i<15;i++){
  g.day()
  const key=encounters645(g).active
  if(key)g.pick('decline','event13.'+key)
 }
 const rows=encounters645(g).history
 a.ok(rows.length>=3);a.equal(new Set(rows.map(r=>r.key)).size,rows.length)
 a.ok(rows.every(r=>r.status==='declined'))
 a.equal(g.s.cash,cash);g.reload()
})
test('13 encounters · ignored offer expires without penalty; accepted obligation can be broken',()=>{
 const g=game();offer645(g)
 const trust=g.s.foundation.npc.max.trust
 for(let i=0;i<3;i++)g.day()
 a.equal(encounters645(g).history[0].status,'expired')
 a.equal(g.s.foundation.npc.max.trust,trust)
 a.ok(!g.scene('event13.recovery'))
 const h=game();offer645(h);h.pick('accept','event13.recovery')
 for(let i=0;i<3;i++)h.day()
 a.equal(h.s.foundation.promises['price.encounter.recovery'].status,'broken')
 a.equal(encounters645(h).history[0].status,'broken')
 a.equal(h.s.foundation.npc.max.trust,trust-1);h.reload()
})
test('13 encounters · no additional offers after chapter completion',()=>{
 const g=game();finish13(g)
 const before=encounters645(g).history.length
 for(let i=0;i<8;i++)g.day()
 a.equal(encounters645(g).history.length,before)
 a.ok(!g.view().available.some(e=>e.id.startsWith('event13.')))
 a.equal(g.view().campaign.done,13);g.reload()
})


test('64.6 · forty unique contextual events and opt-in preserves legacy route',()=>{
 const rows=require('./foundation.cjs').foundationData({}).events.filter(e=>e.id.startsWith('event13.'))
 a.equal(rows.length,40);a.equal(new Set(rows.map(e=>e.id)).size,40)
 const g=game();offer645(g);a.ok(g.scene('extra13.extended'))
 g.pick('enable','extra13.extended')
 a.equal(encounters645(g).active,'recovery')
 g.pick('decline','event13.recovery')
 for(let i=0;i<70;i++){
  g.day();const key=encounters645(g).active
  if(key)g.pick('decline','event13.'+key)
 }
 a.ok(encounters645(g).history.some(v=>!['recovery','paidwork','friendwalk','course','trip','marina','repay','delegate','tariff','visit','home','spa'].includes(v.key)))
 a.equal(new Set(encounters645(g).history.map(v=>v.key)).size,encounters645(g).history.length)
 g.reload()
})
test('64.6 · work pressure is triggered by actual closed workdays and recovery is not idle time',()=>{
 const g=game();to13(g);g.pick('review','price.overload');g.pick('enable','extra13.extended')
 const role=M.careerRole('admin')
 for(let i=0;i<5;i++){
  const answers=M.workGame44(g.s,role)[2].map((r,j)=>M.order52(g.s,role,j)||r[3])
  a.ok(g.act('shift44',null,{role:'admin',answers,rules:52})>0);g.day()
  const key=encounters645(g).active;if(key)g.pick('decline','event13.'+key)
 }
 const p=()=>g.s.foundation.stage13.pressure646
 a.equal(g.s.foundation.stage13.rhythm.stress,70);a.equal(p().episodes,1);a.equal(p().high,true)
 a.ok(g.s.foundation.messages.some(m=>m.source==='price.pressure646'))
 g.day();a.equal(p().high,true)
 for(let i=0;i<3;i++){g.walk();g.day()}
 a.equal(g.s.foundation.stage13.rhythm.stress,40);a.equal(p().high,false);a.equal(p().recoveryDays,3)
 a.equal(p().history.length,2);g.reload()
})


function calendar647(g){
 to13(g);g.pick('review','price.overload');g.pick('enable','extra13.calendar')
 g.day()
 const c=g.s.foundation.stage13.calendar647
 a.equal(c.active,'artemwalk');a.ok(g.scene('appointment13.artemwalk'))
 return ()=>g.s.foundation.stage13.calendar647
}
function work647(g){
 const role=M.careerRole('admin'),answers=M.workGame44(g.s,role)[2].map((r,j)=>M.order52(g.s,role,j)||r[3])
 a.ok(g.act('shift44',null,{role:'admin',answers,rules:52})>0)
}
test('64.7 · booked free day requires actual action on exact scheduled date, not just waiting',()=>{
 const g=game(),c=calendar647(g),cash=g.s.cash,trust=g.s.foundation.npc.artem.trust
 g.pick('accept','appointment13.artemwalk')
 const date=c().history[0].target
 a.ok(date>g.s.day)
 g.walk()
 while(g.s.day<date)g.day()
 a.equal(c().history[0].status,'booked')
 a.equal(c().history[0].reminded,date)
 a.equal(g.s.foundation.messages.filter(m=>m.source==='price.calendar647'&&m.text.startsWith('Сегодня согласованный день.')).length,1)
 g.walk();g.day()
 a.equal(c().history[0].status,'kept');a.equal(g.s.foundation.npc.artem.trust,trust+2)
 a.equal(g.s.cash,cash);g.reload()
})
test('64.7 · actual work conflicts with booked private day, even after a walk',()=>{
 const g=game(),c=calendar647(g),trust=g.s.foundation.npc.artem.trust
 g.pick('accept','appointment13.artemwalk')
 while(g.s.day<c().history[0].target)g.day()
 g.walk();work647(g);g.day()
 a.equal(c().history[0].status,'conflict');a.equal(g.s.foundation.npc.artem.trust,trust-2)
 a.equal(c().history[0].worked,true);g.reload()
})
test('64.7 · one reschedule, cancellation without penalty and no appointment after chapter end',()=>{
 const g=game(),c=calendar647(g),trust=g.s.foundation.npc.artem.trust
 g.pick('accept','appointment13.artemwalk')
 const old=c().history[0].target
 g.pick('move','appointment13.move.artemwalk')
 a.ok(c().history[0].target>old);a.ok(!g.scene('appointment13.move.artemwalk'))
 a.ok(g.s.foundation.messages.some(m=>m.source==='price.calendar647'&&m.text.startsWith('Встреча перенесена.')&&m.text.includes(String(c().history[0].target))))
 g.pick('cancel','appointment13.cancel.artemwalk')
 a.equal(c().history[0].status,'cancelled');a.equal(g.s.foundation.npc.artem.trust,trust)
 g.reload()
 const h=game();finish13(h);a.equal(h.s.foundation.stage13.calendar647,undefined)
 h.day();a.ok(!h.view().available.some(e=>e.id.startsWith('appointment13.')))
})
test('64.7 · missed appointment is not a completed meeting and the NPC keeps their own plans',()=>{
 const g=game(),c=calendar647(g)
 g.pick('accept','appointment13.artemwalk')
 while(g.s.day<=c().history[0].target)g.day()
 a.equal(c().history[0].status,'missed');a.ok(!c().history[0].receipt)
 a.ok(g.s.foundation.messages.some(m=>m.source==='price.calendar647'&&m.from==='artem'))
 for(let i=0;i<8;i++)g.day()
 a.ok(c().history.length>=2);a.equal(new Set(c().history.map(r=>r.key)).size,c().history.length)
 g.reload()
})

test('64.8 · independent NPC calendar forecasts seven days, follows booked plans and preserves history',()=>{
 const g=game(),c=calendar647(g),cash=g.s.cash
 a.equal(g.s.foundation.stage13.npc648,undefined)
 g.pick('enable','extra13.npclife')
 const n=()=>g.s.foundation.stage13.npc648
 a.equal(n().forecast.length,7)
 a.equal(n().forecast[0].day,g.s.day)
 a.ok(n().forecast.every(d=>d.people.length===8&&new Set(d.people.map(p=>p.who)).size===8))
 a.ok(n().forecast.some(d=>d.people.some(p=>p.status==='busy')))
 a.ok(n().forecast.some(d=>d.people.some(p=>p.status==='free')))
 g.pick('accept','appointment13.artemwalk')
 const date=c().history[0].target
 a.equal(n().forecast.find(d=>d.day===date).people.find(p=>p.who==='artem').status,'booked')
 while(g.s.day<date)g.day()
 g.walk();g.day()
 const closed=n().history.find(d=>d.day===date)
 a.equal(closed.people.find(p=>p.who==='artem').status,'kept')
 a.ok(closed.people.some(p=>p.who!=='artem'&&['free','busy'].includes(p.status)))
 for(let i=0;i<20;i++)g.day()
 a.equal(n().history.length,14);a.ok(n().days>=21)
 a.equal(n().forecast[0].day,g.s.day)
 a.equal(g.s.cash,cash);g.reload()
})
test('64.8 · cancellation restores independent schedule without new relationship or cash effects',()=>{
 const g=game(),c=calendar647(g)
 g.pick('enable','extra13.npclife');g.pick('accept','appointment13.artemwalk')
 const date=c().history[0].target,trust=g.s.foundation.npc.artem.trust,cash=g.s.cash
 g.pick('cancel','appointment13.cancel.artemwalk')
 const n=g.s.foundation.stage13.npc648
 a.equal(n.forecast.find(d=>d.day===date).people.find(p=>p.who==='artem').status,'free')
 a.equal(g.s.foundation.npc.artem.trust,trust);a.equal(g.s.cash,cash);g.reload()
})

test('64.9 · two actual heavy weeks unlock recovery plan; three real free days fulfill it once',()=>{
 const g=game();to13(g);g.pick('review','price.overload')
 g.pick('enable','extra13.longview')
 const q=()=>g.s.foundation.stage13.long649
 a.equal(q().weeks.length,0);a.ok(!g.scene('extra13.longload'))
 for(let i=0;i<14;i++){work647(g);g.day()}
 a.equal(q().weeks.length,2);a.ok(q().weeks.every(w=>w.work===7&&w.restOnly===0))
 a.ok(g.scene('extra13.longload'))
 const cash=g.s.cash;g.pick('plan','extra13.longload');a.equal(g.s.cash,cash)
 for(let i=0;i<7;i++){if(i<3)g.walk();g.day()}
 a.equal(q().plan.status,'kept');a.equal(q().plan.restOnly,3)
 a.ok(g.scene('extra13.longresult'))
 g.pick('review','extra13.longresult')
 a.equal(g.s.foundation.messages.filter(m=>m.source==='price.long649'&&m.text.startsWith('План восстановления выполнен')).length,1)
 g.day();a.equal(q().plan.status,'kept');a.ok(!g.scene('extra13.longresult'));g.reload()
})
test('64.9 · balanced weeks need real paid work and real rest; idle time is not recovery',()=>{
 const g=game();to13(g);g.pick('review','price.overload')
 g.pick('enable','extra13.longview')
 const q=()=>g.s.foundation.stage13.long649
 for(let i=0;i<14;i++)g.day()
 a.ok(q().weeks.every(w=>w.work===0&&w.restOnly===0))
 a.ok(!g.scene('extra13.longbalance'));a.ok(!g.scene('extra13.longload'))
 for(let i=0;i<14;i++){if(i%7<3)work647(g);else if(i%7<5)g.walk();g.day()}
 a.equal(q().weeks.length,4);a.ok(q().weeks.slice(-2).every(w=>w.work===3&&w.restOnly===2))
 a.ok(g.scene('extra13.longbalance'))
 const cash=g.s.cash;g.pick('review','extra13.longbalance');a.equal(g.s.cash,cash)
 a.ok(!g.scene('extra13.longbalance'));g.reload()
})
test('64.9 · idle week cannot fulfill recovery plan and no hidden financial penalty',()=>{
 const g=game();to13(g);g.pick('review','price.overload');g.pick('enable','extra13.longview')
 for(let i=0;i<14;i++){work647(g);g.day()}
 g.pick('plan','extra13.longload')
 const cash=g.s.cash
 for(let i=0;i<7;i++)g.day()
 const p=g.s.foundation.stage13.long649.plan
 a.equal(p.status,'missed');a.equal(p.restOnly,0);a.equal(g.s.cash,cash)
 a.ok(g.scene('extra13.longresult'));g.reload()
})

test('65.0 · missed date opens conflict; apology is not proof; a later free walk repairs once',()=>{
 const g=game(),c=calendar647(g)
 g.pick('accept','appointment13.artemwalk')
 while(g.s.day<=c().history[0].target)g.day()
 const q=()=>g.s.foundation.stage13.relations650.cases.artem
 a.equal(q().status,'hurt');a.equal(q().reasons.length,1)
 const trust=g.s.foundation.npc.artem.trust,cash=g.s.cash
 g.pick('admit','relationship13.talk.artem')
 a.equal(g.s.foundation.npc.artem.trust,trust)
 g.pick('accept','relationship13.plan.artem')
 a.ok(!g.scene('relationship13.result.artem'))
 g.walk();g.day()
 a.equal(q().status,'repaired')
 a.equal(g.s.foundation.npc.artem.trust,trust+1)
 g.pick('review','relationship13.result.artem')
 g.day();a.equal(g.s.foundation.npc.artem.trust,trust+1)
 a.equal(g.s.cash,cash);g.reload()
})
test('65.0 · ignoring the repair window does not manufacture reconciliation',()=>{
 const g=game(),c=calendar647(g)
 g.pick('accept','appointment13.artemwalk')
 while(g.s.day<=c().history[0].target)g.day()
 g.pick('admit','relationship13.talk.artem');g.pick('accept','relationship13.plan.artem')
 const trust=g.s.foundation.npc.artem.trust,cash=g.s.cash
 for(let i=0;i<4;i++)g.day()
 a.equal(g.s.foundation.stage13.relations650.cases.artem.status,'missed')
 a.equal(g.s.foundation.npc.artem.trust,trust-1)
 a.equal(g.s.cash,cash);g.reload()
})
test('65.0 · advance cancellation does not create conflict; respectful distance is not punished',()=>{
 const h=game(),hc=calendar647(h)
 h.pick('accept','appointment13.artemwalk');h.pick('cancel','appointment13.cancel.artemwalk')
 h.day();a.equal(h.s.foundation.stage13.relations650?.cases.artem,undefined)
 const g=game(),c=calendar647(g)
 g.pick('accept','appointment13.artemwalk')
 while(g.s.day<=c().history[0].target)g.day()
 const trust=g.s.foundation.npc.artem.trust,cash=g.s.cash
 g.pick('space','relationship13.talk.artem')
 a.equal(g.s.foundation.stage13.relations650.cases.artem.status,'space')
 a.ok(!g.scene('relationship13.plan.artem'))
 a.equal(g.s.foundation.npc.artem.trust,trust)
 a.equal(g.s.cash,cash);g.reload()
})

test('65.1 · autonomous circle, bounded history and deterministic replay',()=>{
 const g=game();to13(g);g.pick('review','price.overload')
 g.pick('enable','extra13.socialcircle')
 const circle=()=>g.s.foundation.stage13.social651
 a.equal(Object.keys(circle().pairs).length,28)
 const initial=JSON.stringify(circle().pairs),cash=g.s.cash
 for(let i=0;i<35;i++)g.day()
 a.notEqual(JSON.stringify(circle().pairs),initial)
 a.ok(circle().history.some(r=>r.kind==='friendship'||r.kind==='rivalry'))
 a.ok(circle().history.length<=24)
 a.equal(g.s.cash,cash);g.reload()
})
test('65.1 · group invitation decline is voluntary and no fake meeting',()=>{
 const g=game();to13(g);g.pick('review','price.overload')
 g.pick('enable','extra13.socialcircle')
 for(let i=0;i<14&&!g.scene('extra13.groupinvite');i++)g.day()
 a.ok(g.scene('extra13.groupinvite'))
 const cash=g.s.cash,trust=g.s.foundation.npc.artem.trust
 g.pick('decline','extra13.groupinvite')
 a.equal(g.s.foundation.stage13.social651.invite.status,'declined')
 a.equal(g.s.foundation.npc.artem.trust,trust);a.equal(g.s.cash,cash);g.reload()
})
test('65.1 · opt out leaves social simulation absent',()=>{
 const g=game();to13(g);g.pick('review','price.overload');g.pick('keep','extra13.socialcircle')
 for(let i=0;i<14;i++)g.day()
 a.equal(g.s.foundation.stage13.social651,undefined);g.reload()
})

test('65.1 · group acceptance requires the exact free day and action receipt',()=>{
 const g=game();to13(g);g.pick('review','price.overload');g.pick('enable','extra13.socialcircle')
 for(let n=0;n<14&&!g.scene('extra13.groupinvite');n++)g.day()
 a.ok(g.scene('extra13.groupinvite'));g.pick('accept','extra13.groupinvite')
 const q=()=>g.s.foundation.stage13.social651.invite
 while(g.s.day<q().target)g.day()
 g.walk();g.day();a.equal(q().status,'kept');a.equal(q().receipt.walk,true)
 a.ok(g.scene('extra13.groupresult'));g.pick('review','extra13.groupresult');g.reload()
})

test('65.1 · an accepted but missed group date affects reputation exactly once',()=>{
 const g=game();to13(g);g.pick('review','price.overload');g.pick('enable','extra13.socialcircle')
 for(let n=0;n<14&&!g.scene('extra13.groupinvite');n++)g.day()
 g.pick('accept','extra13.groupinvite')
 const circle=()=>g.s.foundation.stage13.social651
 while(g.s.day<circle().invite.target)g.day()
 const prior=circle().reputation.broken,cash=g.s.cash
 g.day()
 a.equal(circle().invite.status,'missed');a.equal(circle().reputation.broken,prior+1)
 a.equal(circle().invite.receipt,undefined)
 const broken=circle().reputation.broken;g.day();a.equal(circle().reputation.broken,broken)
 a.equal(g.s.cash,cash);g.reload()
})
test('65.1 · a closed individual appointment occupies the group date',()=>{
 const g=game();to13(g);g.pick('review','price.overload');g.pick('enable','extra13.socialcircle')
 for(let n=0;n<14&&!g.scene('extra13.groupinvite');n++)g.day()
 g.pick('accept','extra13.groupinvite')
 const q=()=>g.s.foundation.stage13.social651.invite
 while(g.s.day<q().target)g.day()
 // A synthetic receipt models the calendar observer having closed a separate appointment before the circle observer.
 const who=q().people[0],keys={artem:'artemwalk',sergey:'sergeywork',marina:'marinawalk',denis:'denisroute',max:'maxbreak',anna:'annawalk',david:'davidwalk',kristina:'kristinawalk'}
 g.s.foundation.stage13.calendar647={history:[{key:keys[who],target:q().target,accepted:q().target-1,status:'kept',closed:q().target}]}
 g.walk();g.day()
 a.equal(q().status,'unavailable');a.equal(q().receipt,undefined)
})
test('65.1 · autonomous rivalry opens mediation; it does not change player money or romance',()=>{
 const g=game();to13(g);g.pick('review','price.overload');g.pick('enable','extra13.socialcircle')
 for(let n=0;n<90&&!g.scene('extra13.groupconflict');n++)g.day()
 a.ok(g.scene('extra13.groupconflict'))
 const q=()=>g.s.foundation.stage13.social651,c=q().conflict,p=q().pairs[c.key],before=p.rivalry+p.jealousy,cash=g.s.cash,romance=g.s.foundation.npc.marina.romance
 g.pick('mediate','extra13.groupconflict')
 a.equal(q().conflict.status,'discussed');a.ok(q().pairs[c.key].rivalry+q().pairs[c.key].jealousy<before)
 a.equal(g.s.cash,cash);a.equal(g.s.foundation.npc.marina.romance,romance);g.reload()
})

test('65.2 · enabled social circle survives chapter 13, preserves snapshot and repeats invitations',()=>{
 const g=game();to13(g);before13audit(g);g.pick('enable','extra13.socialcircle')
 g.pick('skip','price.audit');g.pick('pass','price.community');g.pick('balance','price.priority');g.pick()
 const q=()=>g.s.foundation.stage13.social651,cash=g.s.cash,day=q().days
 const snapshot=JSON.stringify(g.s.foundation.outlook641.social651)
 for(let n=0;n<21&&!g.scene('extra13.groupinvite');n++)g.day()
 a.ok(g.scene('extra13.groupinvite'));g.pick('decline','extra13.groupinvite')
 const first=q().invite.offered
 for(let n=0;n<21&&!g.scene('extra13.groupinvite');n++)g.day()
 a.ok(g.scene('extra13.groupinvite'));a.ok(q().invite.offered>first)
 g.pick('accept','extra13.groupinvite');while(g.s.day<q().invite.target)g.day()
 g.walk();g.day();a.equal(q().invite.status,'kept')
 a.ok(q().days>day);a.equal(JSON.stringify(g.s.foundation.outlook641.social651),snapshot)
 a.equal(g.s.cash,cash);g.reload()
})
test('65.2 · free play can activate social circle after all fifteen chapters and runs 365 days',()=>{
 const g=game();start15(g);to15choice(g);final15(g,'newlife')
 a.ok(g.scene('extra13.socialcircle'));g.pick('enable','extra13.socialcircle')
 const q=()=>g.s.foundation.stage13.social651,cash=g.s.cash
 let invitations=0
 for(let n=0;n<365;n++){
  if(g.scene('extra13.groupinvite')){g.pick('decline','extra13.groupinvite');invitations++}
  if(g.scene('extra13.groupconflict'))g.pick('space','extra13.groupconflict')
  g.day()
 }
 a.equal(q().days,365);a.ok(invitations>10);a.ok(q().history.length<=24)
 a.equal(g.view().campaign.free,true);a.equal(g.s.cash,cash);g.reload()
})
test('65.2 · multiple missed meetings count cumulatively, no double penalty',()=>{
 const g=game();to13(g);g.pick('review','price.overload');g.pick('enable','extra13.socialcircle')
 const q=()=>g.s.foundation.stage13.social651
 const start=q().reputation.broken
 for(let round=0;round<2;round++){
  for(let n=0;n<21&&!g.scene('extra13.groupinvite');n++)g.day()
  a.ok(g.scene('extra13.groupinvite'));g.pick('accept','extra13.groupinvite')
  while(g.s.day<=q().invite.target)g.day()
  a.equal(q().invite.status,'missed');a.equal(q().reputation.broken,start+round+1)
  g.pick('review','extra13.groupresult');a.ok(!g.scene('extra13.groupresult'))
 }
 g.reload()
})

const phone65=(g,id)=>g.act('story449','social65',{id})
const can65=(g,id)=>M.socialMenu(g.s).some(a=>a.id===id&&a.enabled)
function date65(g,meet=true){
 for(let i=0;i<14&&!can65(g,'date.walk');i++)g.day()
 a.ok(can65(g,'date.walk'),JSON.stringify(M.socialMenu(g.s).slice(0,5)))
 phone65(g,'date.walk')
 const l=g.s.foundation.live65
 while(g.s.day<l.date.target)g.day()
 if(meet)g.walk()
 g.day()
}
function marriage65(g){
 finish13(g);phone65(g,'start');g.pick('talk')
 a.ok(!g.main().options.some(o=>o.id==='offer'))
 date65(g);date65(g)
 g.pick('offer');g.pick('civil');g.pick('keep')
}
test('65.6 · missed date, conversation, repair, separation and mutual reunion',()=>{
 const g=game(true);finish13(g);phone65(g,'start')
 const l=g.s.foundation.live65
 date65(g,false);a.ok(l.tension);a.ok(!can65(g,'date.walk'))
 phone65(g,'listen');date65(g);a.ok(!l.tension);a.equal(l.dates,1)
 phone65(g,'breakAsk');phone65(g,'break');a.ok(!can65(g,'reconnect'))
 for(let i=0;i<7;i++)g.day()
 phone65(g,'reconnect');date65(g);a.ok(!l.separated);g.reload()
})
test('65.6 · two mutual dates, partner payroll, equal split, education and autonomous adult job',()=>{
 const g=game(true);marriage65(g)
 g.pick('adopt');g.pick('later');g.pick('shared');g.pick('plan');g.pick('trip')
 const f=g.s.foundation.family642
 g.day();g.walk();a.ok(!f.proof.familyTrip)
 g.pick('cancel','extra14.canceltrip')
 const cash=g.s.cash
 phone65(g,'study');g.day();g.walk()
 for(let n=0;n<7;n++)g.day()
 paidChoice14(g,'extra14.school','materials',300)
 a.ok(f.partnerWallet.balance>=150)
 const before=f.partnerWallet.balance
 a.equal(phone65(g,'groceries'),-150);a.equal(f.partnerWallet.balance,before-150)
 a.throws(()=>phone65(g,'groceries'))
 for(let n=0;n<60;n++)g.day()
 a.equal(g.s.cash,cash-450)
 const j=f.person.employment
 a.equal(j.status,'работает');a.equal(j.balance,j.shifts*850);a.ok(f.person.independent)
 a.equal(f.partnerWallet.balance,f.partnerWallet.shifts*900-150)
 g.reload()
})
test('65.6 · friendship does not give access to dates, wrong district is not a family address',()=>{
 const g=game();finish13(g);phone65(g,'start')
 a.ok(!can65(g,'date.walk'));g.pick('talk');g.pick('later');g.pick('later')
 g.day();g.act('life349','sleep')
 a.ok(g.main().options.some(o=>o.id==='address'))
 a.throws(()=>g.act('life349','travel',{to:'central',mode:'bus'}))
 g.day()
 const hotel='global',room=M.journey339Rooms(g.s,hotel)[0]
 g.act('life349','travel',{to:'central',mode:'bus'})
 a.throws(()=>g.act('journey339','roomStay',{hotel,room}))
 a.ok(!g.main().options.some(o=>o.id==='address'));g.reload()
})
function family15(g,kind){
 if(kind==='mentor'){
  finish13(g);phone65(g,'start')
  for(const c of ['talk','later','later','keep','mentor'])g.pick(c)
 }else{marriage65(g);g.pick('adopt')}
 for(const c of ['later','shared','plan','stay','practical','listen','own'])g.pick(c)
 if(kind!=='mentor'){
  for(let n=0;n<7;n++)g.day()
  g.pick('enroll','extra14.school')
  for(let n=0;n<60;n++)g.day()
 }
 g.pick('teach');g.pick('observe');g.day();g.gig()
 for(const c of ['respect','hold','none','successor',kind==='mentor'?'mentor':'family'])g.pick(c)
 g.pick();a.equal(g.view().campaign.done,14)
 for(const c of ['review','skip','listen','review','none'])g.pick(c)
}
function staff65(g,id='ritsa'){
 contract(g,id);g.act('ops239','activate',{id});g.act('hr249','activate',{id})
 const h=g.s.econ229.contracts[id].hr249,p=h.people.find(v=>v.role===0)
 if(p.skill<2)g.act('hr249','train',{id,n:p.n})
 g.act('hr249','promote',{id,n:p.n});g.act('hr249','delegate',{id,value:true})
}
for(const key of ['hotel','international','realty','world','manager','creator','mentor','dynasty','happy']){
 test('65.9 · ending / '+key+' and continued play',()=>{
  const family=['mentor','dynasty','happy'].includes(key)
  const g=game(family&&key!=='mentor')
  if(family)family15(g,key);else start15(g)
  const rich=['hotel','international','realty','manager','creator'].includes(key)
  if(rich)g.s.cash=2000000000
  if(['hotel','international','realty'].includes(key)){
   for(const id of ['ritsa','global','don'])contract(g,id)
  }
  if(key==='manager')staff65(g)
  if(key==='creator'){
   const op=land(g)
   for(let n=0;n<6;n++)stage(g,op)
   op('open')
  }
  if(key==='world'){
   for(const to of ['central','mountain']){g.day();g.act('life349','travel',{to,mode:'bus'})}
  }
  to15choice(g)
  const before=JSON.stringify([g.s.econ229,g.s.bank279,g.s.build289,g.s.life349,g.s.cash])
  final15(g,key)
  a.equal(JSON.stringify([g.s.econ229,g.s.bank279,g.s.build289,g.s.life349,g.s.cash]),before)
  g.day();a.ok(g.view().campaign.free)
  if(!rich)g.reload()
 })
}
test('65.9 · inheritance debits the player once, a deed moves an existing asset, tariff authority can be revoked',()=>{
 const g=game(true);family15(g,'dynasty');to15choice(g);final15(g,'dynasty')
 const p=g.s.foundation.family642.person,old=p.employment.balance
 a.equal(phone65(g,'estate'),-1000);a.equal(p.employment.balance,old+1000)
 a.throws(()=>phone65(g,'estate'));g.reload()
 g.s.cash=200000000;g.act('life349','buyHome')
 phone65(g,'deed');phone65(g,'signDeed')
 a.ok(g.s.foundation.family642.person.home);a.equal(g.s.life349.homes.length,0)
 a.throws(()=>phone65(g,'signDeed'))
 staff65(g)
 g.act('ops239','policy',{id:'ritsa',what:'price',value:140})
 phone65(g,'delegate.ritsa');g.day()
 a.ok(g.s.foundation.live65.mandate.decisions>0,JSON.stringify(Object.keys(g.s.econ229.last[0])))
 a.ok(g.s.econ229.contracts.ritsa.ops239.price<=110)
 phone65(g,'revoke');a.ok(!g.s.foundation.live65.mandate)
})
test('65.9 · paid HR training, common project, personal date, free play and multi-hotel accounting',()=>{
 const g=game(true);family15(g,'dynasty');to15choice(g);final15(g,'dynasty')
 if(process.env.SELF_QA_FIXTURE)fs.writeFileSync(process.env.SELF_QA_FIXTURE+'-family.json',JSON.stringify({version:1,events:g.log}))
 g.s.cash=2000000000
 contract(g,'global');contract(g,'don');staff65(g)
 const id='ritsa',c=g.s.econ229.contracts[id]
 phone65(g,'referral');phone65(g,'project.ritsa')
 phone65(g,'date.walk')
 const l=g.s.foundation.live65,b=l.business
 const n=c.hr249.people.find(p=>p.skill===1).n
 a.equal(g.act('hr249','train',{id,n}),-5000)
 g.act('ops239','policy',{id,what:'price',value:110})
 a.equal(b.projects,1);a.equal(b.last.success,true)
 for(let i=0;i<90;i++){
  if(l.date?.target===g.s.day)g.walk()
  const before=g.s.cash
  g.day()
  const entries=g.s.econ229.books549.at(-1).rows
  a.equal(entries.length,3);a.equal(g.s.cash-before,entries.reduce((n,r)=>n+r.amount,0))
 }
 a.equal(l.dates,3);a.equal(b.projects,1);a.equal(g.s.foundation.outlook643.ending,'dynasty')
})
