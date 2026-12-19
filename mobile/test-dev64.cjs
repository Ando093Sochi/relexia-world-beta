const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const html=fs.readFileSync('play/index.html','utf8'),start=html.indexOf('const RW39=(()=>')
const M=vm.runInNewContext(html.slice(start,html.indexOf('</script>',start))+';RW39',{window:{},structuredClone,console})
let s=M.fresh()
const step=e=>{s=M.step(s,e)},op=(kind,params={})=>step({t:'build289',kind,day:s.day,...params})
const reject=(kind,params={})=>assert.throws(()=>M.step(structuredClone(s),{t:'build289',kind,day:s.day,...params}))
step({t:'start330'});step({t:'scope219'});for(let n=250;n<=258;n++)step({t:'ownership'+n})
step({t:'balance419'});step({t:'journey330',kind:'choose',day:s.day,path:'team'});op('start')
s.cash=300000000 // isolated financing fixture; not a player's balance
const id='adler_2',p=()=>s.build289.projects[id],daily=()=>M.build289Daily(s,p())
const days=n=>{for(let i=0;i<n;i++)step({t:'day'})}
op('land',{id});op('demolish61',{id});days(M.dev61Sites[id].demolitionDays)
op('design61',{id,type:'hotel',name:'RELEXIA Growth',floors:1,perFloor:4,stars:0})
reject('expand64',{id});reject('class64',{id})
for(let i=0;i<6;i++){const q=M.build289Quote(s,id,'normal','normal');op('stage',{id,contractor:'normal',material:'normal'});days(q.days)}
op('open',{id});assert.equal(daily().rooms,4)
reject('class64',{id})
const ex=M.dev64Quote(s,id,'expand'),before=s.cash
assert(ex.ready&&ex.rooms===8);op('expand64',{id});assert.equal(before-s.cash,ex.cost)
assert.equal(daily().rooms,4);assert(daily().available<4);reject('expand64',{id});reject('upgradeRoom62',{id,room:1})
days(ex.days-1);assert.equal(daily().rooms,4);days(1)
assert.equal(daily().rooms,8);assert.equal(p().custom61.floors,2);assert.equal(daily().available,8)
for(let i=1;i<=8;i++)op('upgradeRoom62',{id,room:i})
reject('class64',{id});days(3)
const q=M.dev64Quote(s,id,'class'),old=s.cash
assert(q.ready&&q.target===1);op('class64',{id});assert.equal(old-s.cash,q.cost)
assert.equal(p().custom61.stars,0);reject('class64',{id});days(q.days)
assert.equal(p().custom61.stars,1)
const copy=structuredClone(s);copy.build289.projects[id].custom61.stars=0
assert(daily().adr>M.build289Daily(copy,copy.build289.projects[id]).adr)
for(let i=1;i<=8;i++){op('upgradeRoom62',{id,room:i})}days(5)
for(let i=1;i<=8;i++){op('upgradeRoom62',{id,room:i})}days(7)
for(let target=2;target<=5;target++){
 let q=M.dev64Quote(s,id,'class')
 if(target===4){assert(!q.ready);op('service',{id,service:'restaurant'});op('service',{id,service:'pool'});reject('class64',{id});days(20)}
 if(target===5){assert(!q.ready);op('service',{id,service:'spa'});days(25)}
 q=M.dev64Quote(s,id,'class');assert(q.ready,JSON.stringify(q));op('class64',{id});days(q.days);assert.equal(p().custom61.stars,target)
}
assert(!M.dev64Quote(s,id,'class').ready);reject('class64',{id})
assert(daily().serviceGross>0)
const luxury=daily(),low=structuredClone(s);low.build289.projects[id].custom61.stars=3
assert(luxury.fixed>M.build289Daily(low,low.build289.projects[id]).fixed)
for(let i=0;i<2;i++){const q=M.dev64Quote(s,id,'expand');assert(q.ready);op('expand64',{id});days(q.days)}
assert.equal(p().custom61.floors,4);reject('expand64',{id})
console.log('PASS guesthouse to five stars, eight real room renovations per tier, commissioned services, extension costs, downtime, capacity limits and class-dependent expenses')
