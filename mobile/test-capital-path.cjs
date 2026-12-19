// Economic integration path using only validated native events. No state/cash fixtures.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const core=fs.readFileSync('play/index.html','utf8'),start=core.indexOf('const RW39=(()=>')
const M=vm.runInNewContext(core.slice(start,core.indexOf('</script>',start))+';RW39',{window:{},structuredClone,console})
const independent=process.argv.includes('--business-only')
let s=M.fresh(),events=[],milestones=[],wages=0,lowest=s.cash,shiftStop=null
const mark=label=>milestones.push({label,day:s.day,cash:s.cash,shifts:s.career.counts.manager||0})
function apply(e){
 s=M.step(s,e);events.push(e);lowest=Math.min(lowest,s.cash)
 assert(Number.isSafeInteger(s.cash)&&s.cash>=0,'Cash must remain solvent')
}
const event=(t,kind,params={})=>apply({t,kind,day:s.day,...params})
apply({t:'start330'})
apply({t:'scope219'})
for(let n=250;n<=258;n++)apply({t:'ownership'+n})
apply({t:'balance419'})
event('journey330','choose',{path:'team'})
apply({t:'season53',day:s.day})
event('life349','start')
event('world359','start')
event('city179','start')
event('build289','start')
event('biz379','start')
apply({t:'hire43',role:'manager'})
assert.equal(s.cash,20000)
mark('Start')
const role=M.careerRole('manager'),type='clean',d=M.biz379Types[type]
const needed=d.entry+M.balance419Reserve(s,d)
function work(){
 const expected=M.careerPay(s,role),before=s.cash
 apply({t:'shift44',role:role.id,answers:M.workGame44(s,role)[2].map((x,i)=>M.order52(s,role,i)||x[3]),rules:52})
 assert.equal(s.cash-before,expected);wages+=expected
}
function goHotel(id){
 if(s.city179.place!==id){
  const q=M.cityQuote179(s,id,'bus')
  assert(q&&q.cost<=s.cash,'Accessible city route')
  event('city179','travel',{to:id,mode:'bus'})
 }
 if(!M.econ229Open(s,id)){
  const [zone,z]=Object.entries(M.grace199Zones(id))[0]
  event('grace199','visit',{hotel:id,zone})
  event('grace199','answer',{hotel:id,zone,answer:z.answer})
 }
 assert(M.econ229Open(s,id))
}
let purchased=false,firstProfit=false,firstHotel=false,secondHotel=false,lot=false
for(let n=0;n<1000;n++){
 // Stop wage work as soon as the first enterprise has proven profitable.
 if(!independent||!firstProfit)work()
 else if(shiftStop===null)shiftStop=s.career.counts.manager
 if(!purchased&&s.cash>=needed+15000){
  const trial={type,region:'adler',level:1,rate:100,active:true,adsEnd:0,contractEnd:0,hotel:null}
  const forecast=Array.from({length:30},(_,i)=>M.biz379Daily({...s,day:s.day+i},trial).net).reduce((a,b)=>a+b,0)
  if(forecast>0){
   const before=s.cash;event('biz379','open',{type})
   assert.equal(before-s.cash,d.entry);purchased=true;mark('First enterprise')
  }
 }
 if(purchased&&!firstProfit&&s.biz379.firms[0].earned>0){firstProfit=true;mark('First enterprise profit')}
 if(firstProfit){
  if(independent&&!firstHotel){
   const b=s.biz379.firms[0]
   const forecast=(f,days=90)=>{
    let net=0,min=0
    for(let i=0;i<days;i++){net+=M.biz379Daily({...s,day:s.day+i},f).net;min=Math.min(min,net)}
    return {net,deficit:-min}
   }
   const best=f=>[80,90,100,110,120].map(rate=>({rate,...forecast({...f,rate})})).sort((a,b)=>b.net-a.net)[0]
   const current=best(b)
   if(b.rate!==current.rate)event('biz379','price',{n:b.n,rate:current.rate})
   if(b.level===1){
    const future=best({...b,level:2}),cost=Math.ceil(d.entry*.65),reserve=Math.ceil(M.balance419Reserve(s,d)*1.65)
    if(s.cash>=cost+Math.max(reserve,future.deficit)+15000&&future.net-current.net>cost){
     event('biz379','upgrade',{n:b.n})
     if(b.rate!==future.rate)event('biz379','price',{n:b.n,rate:future.rate})
     mark('Enterprise expanded')
    }
   }
  }
  for(const id of ['ritsa','nairi']){
   const current=M.econ229State(s).contracts[id]
   if(current){
    if(current.start+current.term-s.day===15&&s.cash>=M.econ229Quote(id,'lease',s).reserve+50000){
     goHotel(id);event('econ229','renewHotel253',{id})
    }
    continue
   }
   if(id==='nairi'&&!firstHotel)continue
   const q=M.progress450Lease(s,id)
   // Reserve for the whole year, plus an extra buffer for existing obligations.
   if(q&&!q.blocked&&q.annual>0&&q.net90>0&&s.cash>=q.recommended+Math.max(150000,Math.ceil(q.recommended*.25))){
    goHotel(id);event('econ229','sign',{id,mode:'lease'})
    assert(M.story449Contract(s,id))
    if(id==='ritsa'&&!firstHotel){firstHotel=true;mark('First hotel lease')}
    if(id==='nairi'&&!secondHotel){secondHotel=true;mark('Second hotel lease')}
   }
  }
 }
 if(secondHotel&&!lot&&s.cash>=M.project258Price+2000000&&['ritsa','nairi'].every(id=>M.story449Contract(s,id)&&M.econ229State(s).contracts[id].earned>0)){
  const before=s.cash;event('project258','buy',{room:'OS-001'})
  assert.equal(before-s.cash,M.project258Price);lot=true;mark('Ostrovsky purchased')
 }
 apply({t:'day'})
 assert.equal(M.econ229State(s).debt,0,'No operating debt in this conservative route')
 if(lot&&s.build289.ost.earned>0){mark('Ostrovsky paid income');break}
}
console.log('Economic path',JSON.stringify({independent,milestones,wages,lowest,finalDay:s.day,finalCash:s.cash,events:events.length,shiftStop}))
if(independent){
 assert(shiftStop!==null,'Enterprise phase reached')
 assert.equal(s.career.counts.manager,shiftStop,'No wage shifts during independent business phase')
 assert.equal(s.biz379.firms[0].level,2,'Reinvested earnings in expanded capacity')
}
assert(purchased&&firstProfit,'Starting wages can finance profitable enterprise')
assert(firstHotel&&secondHotel,'Two leases can be reached without injected cash')
assert(lot&&s.build289.ost.earned>0,'Ostrovsky purchased and paid income without injected cash')
const restored=M.replay(JSON.parse(JSON.stringify(events)))
assert.equal(restored.cash,s.cash);assert.equal(restored.day,s.day)
assert.equal(restored.build289.ost.earned,s.build289.ost.earned)
assert.deepEqual(restored.career.counts,s.career.counts)
console.log('PASS real-event capital path and deterministic replay')

if(independent){
 const reject=(kind,id='business')=>assert.throws(()=>M.step(structuredClone(s),{t:'story449',kind,day:s.day,id}))
 // Regression: the player configured operations before accepting the mentor story.
 const target='nairi'
 goHotel(target)
 event('ops239','activate',{id:target})
 event('ops448','enable',{id:target})
 event('story449','start',{id:'business'})
 reject('verifyOps')
 event('story449','select',{id:'business',hotel:target})
 event('story449','confirm',{id:'business'})
 assert.equal(M.story449View(s,'business').ready,false,'Historical activation needs explicit verification')
 const cash=s.cash
 event('story449','verifyOps',{id:'business'})
 assert.equal(s.cash,cash)
 assert.equal(M.story449View(s,'business').stage,1,'Verification is not a stage skip')
 assert.equal(M.story449View(s,'business').proof.length,1)
 reject('verifyOps')
 event('story449','confirm',{id:'business'})
 assert.equal(M.story449View(s,'business').stage,2)
 reject('verifyOps')
 for(let n=0;n<45&&!M.story449View(s,'business').ready;n++){
  apply({t:'day'})
  assert.equal(M.econ229State(s).debt,0)
 }
 assert(M.story449View(s,'business').ready,'Three profitable operating days must be attainable')
 const proof=M.story449View(s,'business').proof
 assert.equal(new Set(proof.map(p=>p.day)).size,3)
 const prior=s.cash
 event('story449','confirm',{id:'business'})
 assert.equal(s.cash-prior,M.story449Tracks.business.reward)
 assert(M.story449View(s,'business').done)
 reject('confirm')
 // Finish the travel story and a real course, also through native events.
 event('story449','start',{id:'travel'})
 event('life349','explore',{kindOf:'walk'})
 event('story449','confirm',{id:'travel'})
 const to=Object.keys(M.life349Regions).find(k=>k!==M.life349State(s).region&&M.life349Travel(s,k,'bus')?.ready)
 assert(to)
 event('life349','travel',{to,mode:'bus'})
 event('story449','confirm',{id:'travel'})
 apply({t:'day'})
 event('life349','explore',{kindOf:'walk'})
 event('story449','confirm',{id:'travel'})
 assert(M.story449View(s,'travel').done)
 event('personal399','start')
 event('personal399','study',{id:'service'})
 assert.equal(s.personal399.skills.service,1)
 const saved=M.replay(JSON.parse(JSON.stringify(events)))
 assert.equal(saved.cash,s.cash)
 assert.equal(saved.day,s.day)
 assert.equal(saved.story449.business.stage,3)
 assert.equal(saved.story449.travel.stage,3)
 assert.equal(saved.personal399.skills.service,1)
 assert.equal(saved.career.counts.manager,shiftStop)
 const source=fs.readFileSync('mobile/resort.js','utf8')
 const road=vm.runInNewContext(source.slice(source.indexOf('// CAMPAIGN ROAD MODEL START'),source.indexOf('// CAMPAIGN ROAD MODEL END'))+';campaignRoadState')
 const result=road(saved,M)
 assert.equal(result.completed,7,'Career story remains separate; no claim of full finale')
 assert.equal(result.next,'career')
 console.log('PASS existing operations proof, business story, travel story, study, 7/8 chapters and native replay',JSON.stringify({day:s.day,cash:s.cash,chapters:result.completed,profitDays:proof.map(p=>p.day)}))

 // Complete the remaining chapter with the actual team-shift journal, not synthetic proof.
 event('story449','start',{id:'career'})
 const careers=['maid','admin','tech','manager']
 let actions=0,careerWages=0
 const move=action=>{event('hotel519','act',{action});actions++}
 function linkedShift(role){
  if(s.career.role!==role)apply({t:'hire43',role})
  event('hotel519','start52')
  const view=()=>M.hotel519View(s)
  const p=view().admin.plan
  move('a:settle:'+(p.departing.total-p.departing.paid))
  move('a:checkout:'+p.departing.room)
  for(let i=0;i<3;i++){
   const plan=view().plans[i],prefix='m:'+i+':'
   move('s:issue:'+i)
   for(const action of ['inspect',plan.checkout?'report':'protect','trash',...(plan.full?['strip']:[]),'surfaces','bathroom'])move(prefix+action)
   for(const [key,n] of Object.entries(plan.need))for(let j=0;j<n;j++)move(prefix+'load:'+key)
   for(const action of [...(plan.full?['bed']:[]),'towels','floor','supplies','check'])move(prefix+action)
   assert(view().maid.rooms[i].ready)
  }
  for(const action of ['pickup','laundry:receive','laundry:sort','laundry:wash','laundry:dry','laundry:verify','laundry:return','tech:inspect','tech:isolate','tech:quote','tech:approve','tech:repair','tech:verify'])move('s:'+action)
  move('a:confirm:'+p.departing.room)
  // Two compatible non-overlapping allocations, payment and key issuance.
  for(const [i,g] of p.requests.entries()){
   const room=p.rooms[i+1].id
   for(const action of ['book:'+g.id+':'+room,'identity:'+g.id,'pay:'+g.id+':'+g.balance,'key:'+g.id+':'+room])move('a:'+action)
  }
  move('a:audit')
  for(const action of ['guest:accept','guest:deliver','guest:verify','meal:order','meal:check','meal:cook','meal:serve','meal:pay','meal:verify','manager:audit'])move('s:'+action)
  assert(view().ready&&view().service.closed)
  const before=s.cash,wage=M.careerPay(s,M.careerRole(role)),pay={t:'shift529',day:s.day,role}
  apply(pay);assert.equal(s.cash-before,wage);careerWages+=wage
  assert.throws(()=>M.step(structuredClone(s),pay),'No duplicate payroll')
  assert(M.story449View(s,'career').ready)
 }
 for(const [i,role] of careers.entries()){
  assert.equal(M.story449View(s,'career').stage,i)
  if(i)apply({t:'day'})
  linkedShift(role)
  const cash=s.cash
  event('story449','confirm',{id:'career'})
  assert.equal(s.cash-cash,i===3?M.story449Tracks.career.reward:0)
  assert.equal(M.story449View(s,'career').stage,i+1)
 }
 assert(M.story449View(s,'career').done)
 reject('confirm','career')
 const full=road(s,M)
 assert.equal(full.completed,8)
 assert(full.done&&full.clean&&full.hotels>=2&&full.firms>=1&&full.lots>=1)
 const finaleDay=s.day
 // Append only the required legacy portfolio initialization events to form a valid full backup.
 for(const [flag,t] of [['bots','bots'],['expanded','expand42'],['skills45','skills45'],['estate46','estate46'],['market47','market47'],['ops48','ops48']])if(!s[flag])apply({t})
 const finale=M.replay(JSON.parse(JSON.stringify(events)))
 assert(road(finale,M).done)
 assert.equal(finale.cash,s.cash)
 assert.equal(finale.career.counts.manager,shiftStop+1)
 fs.mkdirSync('shots',{recursive:true})
 fs.writeFileSync('shots/campaign-completed-events.json',JSON.stringify({events,day:s.day,cash:s.cash,earned:s.build289.ost.earned}))
 const before=s.build289.ost.earned
 apply({t:'day'})
 assert.equal(s.day,finaleDay+1)
 assert(s.build289.ost.earned>before)
 assert(road(s,M).done,'Free play remains available after finale')
 console.log('PASS full 8/8 campaign, four complete team shifts, exact payroll, replay and free play',JSON.stringify({finaleDay,day:s.day,cash:s.cash,careerWages,actions,events:events.length,ostIncome:s.build289.ost.earned}))
 // New campaign: verify real accepted events, choice, expiration, reward and replay.
 assert.equal(M.story60View(s,'firm').entry,null,'Old saves have no invented progress')
 const firm=String(s.biz379.firms[0].n)
 const reject60=(kind,id,extra={})=>assert.throws(()=>M.step(structuredClone(s),{t:'story449',kind,id,day:s.day,...extra}))
 reject60('start60','firm',{target:firm,choice:'bad'})
 event('story449','start60',{id:'firm',target:firm,choice:'expand'})
 reject60('claim60','firm')
 reject60('start60','firm',{target:firm,choice:'contract'})
 for(let i=0;i<45&&!M.story60View(s,'firm').ready;i++)apply({t:'day'})
 assert(M.story60View(s,'firm').ready)
 const f=M.story60View(s,'firm')
 assert.equal(new Set(f.entry.proof.map(p=>p.day)).size,3)
 const cashBeforeFirmReward=s.cash
 event('story449','claim60',{id:'firm'})
 assert.equal(s.cash-cashBeforeFirmReward,f.reward)
 reject60('claim60','firm')
 reject60('start60','firm',{target:firm,choice:'contract'})
 const hotel='nairi'
 event('story449','start60',{id:'hotel',target:hotel,choice:'premium'})
 reject60('claim60','hotel')
 event('story449','abandon60',{id:'hotel'})
 assert(M.story60View(s,'hotel').expired)
 event('story449','start60',{id:'hotel',target:hotel,choice:'value'})
 assert.equal(M.story60View(s,'hotel').entry.attempts,2)
 for(let i=0;i<45&&!M.story60View(s,'hotel').ready;i++)apply({t:'day'})
 assert(M.story60View(s,'hotel').ready)
 event('story449','claim60',{id:'hotel'})
 const contact=M.story60View(s,'contact').targets.friend.find(t=>M.social369View(s,t.id).local).id
 event('story449','start60',{id:'contact',target:contact,choice:'friend'})
 if(!s.social369)event('social369','start')
 event('social369','meet',{region:contact})
 let person=M.social369View(s,contact)
 event('social369','talk',{region:contact,answer:person.best})
 event('social369','accept',{region:contact})
 apply({t:'day'})
 event('life349','explore',{kindOf:'walk'})
 event('social369','finish',{region:contact})
 event('social369','invite',{region:contact})
 assert(M.story60View(s,'contact').ready)
 event('story449','claim60',{id:'contact'})
 assert(M.story60View(s,'council').targets.integrate.length)
 event('story449','start60',{id:'council',target:'holding',choice:'integrate'})
 reject60('claim60','council')
 // The previous capital path incurred genuine debt when financing construction.
 // Separate funded fixture: exercise the native construction lifecycle, not claim self-financing.
 const capitalState=s,capitalEventLength=events.length
 s=structuredClone(s);s.cash=100000000
 event('story449','start60',{id:'developer',target:'hill',choice:'hotel'})
 reject60('claim60','developer')
 const waitFor=condition=>{for(let i=0;i<120&&!condition();i++){apply({t:'day'});assert.equal(M.econ229State(s).debt,0)}assert(condition(),'Construction financing or completion deadline')}
 waitFor(()=>s.cash>=M.build289Plots.hill.land+500000)
 event('build289','land',{id:'hill'})
 event('build289','design',{id:'hill',type:'hotel'})
 for(let stage=0;stage<2;stage++){
  waitFor(()=>{const q=M.build289Quote(s,'hill','normal','normal');return q?.ready&&s.cash>=q.price+500000})
  const q=M.build289Quote(s,'hill','normal','normal'),beforeStage=s.cash
  event('build289','stage',{id:'hill',contractor:'normal',material:'normal'})
  assert.equal(beforeStage-s.cash,q.price)
  reject60('claim60','developer')
  waitFor(()=>s.build289.projects.hill.completed.length===stage+1)
 }
 assert(M.story60View(s,'developer').ready,'Two accepted quality stages complete the developer episode')
 const beforeDeveloperReward=s.cash
 event('story449','claim60',{id:'developer'})
 assert.equal(s.cash-beforeDeveloperReward,M.story60Episodes.developer.reward)
 reject60('claim60','developer')
 s=capitalState;events.splice(capitalEventLength)
 const saved60=M.replay(JSON.parse(JSON.stringify(events)))
 assert.deepEqual(saved60.campaign60,s.campaign60)
 assert.equal(saved60.cash,s.cash)
 assert(road(saved60,M).done)
 fs.writeFileSync('shots/campaign60-events.json',JSON.stringify({events,day:s.day,cash:s.cash}))
 console.log('PASS 60.0 story choices, real business proof, hotel discipline, social relationship, two funded fixture construction stages, one-time rewards, retry and replay')
}

