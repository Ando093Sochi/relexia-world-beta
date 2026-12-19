// Detached domain fixtures; no player's saved balance or property is changed.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const html=fs.readFileSync('play/index.html','utf8'),start=html.indexOf('const RW39=(()=>')
const M=vm.runInNewContext(html.slice(start,html.indexOf('</script>',start))+';RW39',{window:{},structuredClone,console})
let s=M.fresh()
const step=e=>{s=M.step(s,e)}
const op=(kind,params={})=>step({t:'build289',kind,day:s.day,...params})
const rejects=(kind,params={})=>assert.throws(()=>M.step(structuredClone(s),{t:'build289',kind,day:s.day,...params}))
step({t:'start330'});step({t:'scope219'});for(let n=250;n<=258;n++)step({t:'ownership'+n})
step({t:'balance419'});step({t:'journey330',kind:'choose',day:s.day,path:'team'})
op('start');s.cash=300000000
assert(M.dev61Sites.polyana.land>M.dev61Sites.sirius.land)
rejects('land',{id:'ritsaAnnex'})
let before=s.cash;op('land',{id:'sirius'});assert.equal(before-s.cash,M.dev61Sites.sirius.land)
rejects('design61',{id:'sirius',type:'hotel',name:'RELEXIA',floors:4,perFloor:8,stars:4})
before=s.cash;op('demolish61',{id:'sirius'});assert.equal(before-s.cash,M.dev61Sites.sirius.demolition)
rejects('demolish61',{id:'sirius'})
for(let i=0;i<M.dev61Sites.sirius.demolitionDays;i++)step({t:'day'})
rejects('design',{id:'sirius',type:'hotel'})
rejects('design61',{id:'sirius',type:'hotel',name:'RELEXIA',floors:100,perFloor:8,stars:4})
op('design61',{id:'sirius',type:'hotel',name:'RELEXIA Sirius',floors:4,perFloor:8,stars:4})
assert.equal(M.dev61Plot(s,'sirius').rooms,32)
for(let i=0;i<6;i++){
 const q=M.build289Quote(s,'sirius','normal','normal');assert(q.ready)
 const cash=s.cash;op('stage',{id:'sirius',contractor:'normal',material:'normal'})
 assert.equal(cash-s.cash,q.price);rejects('open',{id:'sirius'})
 for(let d=0;d<q.days;d++)step({t:'day'})
 assert.equal(s.build289.projects.sirius.completed.length,i+1)
}
op('open',{id:'sirius'});assert.equal(M.build289Daily(s,s.build289.projects.sirius).rooms,32)
step({t:'day'});assert.equal(s.build289.projects.sirius.earned,s.build289.projects.sirius.last.net)
assert(s.build289.projects.sirius.earned>0)
assert(M.dev61Season('polyana',1).load>M.dev61Season('polyana',200).load)
// Separate Ritsa ownership boundary fixture; only the acquired adjacent property is demolished.
s.econ229.contracts.ritsa={mode:'lease',start:s.day,term:365,earned:0}
rejects('land',{id:'ritsaAnnex'})
s.econ229.contracts.ritsa={mode:'owner',start:s.day,term:0,earned:0}
s.cash=300000000
op('land',{id:'ritsaAnnex'})
rejects('design61',{id:'ritsaAnnex',type:'hotel',name:'RELEXIA Ritsa',floors:4,perFloor:8,stars:4})
before=s.cash;op('demolish61',{id:'ritsaAnnex'})
assert.equal(before-s.cash,M.dev61Sites.ritsaAnnex.demolition)
rejects('demolish61',{id:'ritsaAnnex'})
s.day=s.build289.projects.ritsaAnnex.demolitionEnd
op('design61',{id:'ritsaAnnex',type:'hotel',name:'RELEXIA Ritsa',floors:4,perFloor:8,stars:4})
before=s.cash;op('renovate61',{id:'ritsaAnnex'})
assert.equal(before-s.cash,M.dev61Sites.ritsaAnnex.renovation)
rejects('renovate61',{id:'ritsaAnnex'})
assert.equal(M.dev61View(s,'ritsaAnnex').campusRooms,59)
console.log('PASS custom hotel six stages and daily revenue; adjacent land ownership, demolition delay, renovation budget and campus plan')
