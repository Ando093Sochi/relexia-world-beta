const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const html=fs.readFileSync('play/index.html','utf8'),start=html.indexOf('const RW39=(()=>')
const M=vm.runInNewContext(html.slice(start,html.indexOf('</script>',start))+';RW39',{window:{},structuredClone,console})
const src=fs.readFileSync('mobile/resort.js','utf8'),a=src.indexOf('// DEV66 ESTIMATE START'),b=src.indexOf('// DEV66 ESTIMATE END')
assert(a>=0&&b>a,'Financial estimate model must exist')
const estimate=vm.runInNewContext(src.slice(a,b)+';dev66Estimate')
let s=M.fresh()
const step=e=>{s=M.step(s,e)},op=(kind,params={})=>step({t:'build289',kind,day:s.day,...params})
const days=n=>{for(let i=0;i<n;i++)step({t:'day'})}
step({t:'start330'});step({t:'scope219'});for(let n=250;n<=258;n++)step({t:'ownership'+n})
step({t:'balance419'});step({t:'journey330',kind:'choose',day:s.day,path:'team'});op('start')
const id='adler_2',params={floors:1,perFloor:6,stars:0,mode:'new',package:false}
const original=JSON.stringify(s),q=estimate(s,M,id,params),c=estimate(s,M,id,{...params,mode:'convert'})
assert.equal(JSON.stringify(s),original,'Planning must not touch state')
assert(q&&c&&q.total>c.total&&q.openDay>c.openDay)
assert.equal(c.total,8886560);assert.equal(c.days,28)
assert.equal(q.total,12696400)
assert.equal(q.scenarios.length,3)
for(const v of [...q.scenarios,...c.scenarios]){
 assert.equal(v.net,v.revenue-v.expenses)
 assert(v.reserve>=v.peakDeficit&&v.reserve>=0)
 assert.equal(v.recommended,v.total+v.reserve)
 assert(v.occupancy>=0&&v.occupancy<=100)
}
assert.equal(estimate(s,M,'invalid',params),null)
assert.equal(estimate(s,M,id,{...params,floors:99}),null)
assert.equal(estimate(s,M,'adler_1',{...params,mode:'convert'}),null)
assert.equal(estimate(s,M,id,{...params,mode:'convert',stars:4}),null)
// Validate actual acquisition, construction and 365 operating days against model.
s.cash=300000000
const startCash=s.cash;op('land',{id})
assert.equal(estimate(s,M,id,params).remaining,q.total-M.dev61Sites[id].land)
op('demolish61',{id});days(M.dev61Sites[id].demolitionDays)
op('design61',{id,type:'hotel',name:'Forecast Test',floors:1,perFloor:6,stars:0})
for(let i=0;i<6;i++){const stage=M.build289Quote(s,id,'normal','normal');op('stage',{id,contractor:'normal',material:'normal'});days(stage.days)}
assert.equal(startCash-s.cash,q.total);assert.equal(s.day,q.openDay)
op('open',{id});let net=0,gross=0,expenses=0
for(let i=0;i<365;i++){step({t:'day'});const d=s.build289.projects[id].last;net+=d.net;gross+=d.gross+d.serviceGross;expenses+=d.variable+d.fixed+d.owners+d.serviceCost}
const base=q.scenarios.find(x=>x.rate===100)
assert.equal(net,base.net);assert.equal(gross,base.revenue);assert.equal(expenses,base.expenses)
const mountain=estimate(s,M,'mountain_2',{floors:2,perFloor:6,stars:5,mode:'new',package:true})
assert(mountain&&mountain.servicesCost===5600000)
console.log('PASS read-only native construction estimate, conversion comparison, three tariff scenarios and exact 365-day cashflow',JSON.stringify({new:q.total,conversion:c.total,days:q.days,net:base.net,reserve:base.reserve,conversionNet:c.scenarios[1].net,conversionReserve:c.scenarios[1].reserve}))
