const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const html=fs.readFileSync('play/index.html','utf8'),start=html.indexOf('const RW39=(()=>')
const M=vm.runInNewContext(html.slice(start,html.indexOf('</script>',start))+';RW39',{window:{},structuredClone,console})
let s=M.fresh()
const step=e=>{s=M.step(s,e)},op=(kind,params={})=>step({t:'build289',kind,day:s.day,...params})
const reject=(kind,params={})=>assert.throws(()=>M.step(structClone(),{t:'build289',kind,day:s.day,...params}))
const structClone=()=>structuredClone(s),days=n=>{for(let i=0;i<n;i++)step({t:'day'})}
step({t:'start330'});step({t:'scope219'});for(let n=250;n<=258;n++)step({t:'ownership'+n})
step({t:'balance419'});step({t:'journey330',kind:'choose',day:s.day,path:'team'});op('start')
s.cash=300000000 // isolated financing fixture; never a player save
const id='adler_1',p=()=>s.build289.projects[id],pool=()=>s.build289.npcCash
reject('partner67',{id,share:30});op('land',{id})
op('design61',{id,type:'hotel',name:'RELEXIA Partner',floors:2,perFloor:6,stars:3})
const q=M.dev67Quote(s,id,30),cash=s.cash,npc=pool()
assert(q.ready&&q.commitment>0)
reject('partner67',{id,share:100});op('partner67',{id,share:30})
assert.equal(s.cash,cash);assert.equal(pool(),npc-q.commitment)
reject('partner67',{id,share:49})
let paid=0,own=0
for(let i=0;i<6;i++){
 const stage=M.build289Quote(s,id,'normal','normal'),before=s.cash
 assert(stage.ready&&stage.partnerPay>0)
 assert.equal(stage.ownPay+stage.partnerPay,stage.price)
 if(i===0){const copy=structuredClone(s);copy.cash=stage.ownPay-1;assert(!M.build289Quote(copy,id,'normal','normal').ready);copy.cash++;assert(M.build289Quote(copy,id,'normal','normal').ready)}
 op('stage',{id,contractor:'normal',material:'normal'})
 assert.equal(before-s.cash,stage.ownPay)
 paid+=stage.partnerPay;own+=stage.ownPay
 assert.equal(p().partner67.paid,paid)
 days(stage.days)
}
assert(paid<=q.commitment);assert.equal(p().spent,M.dev61Sites[id].land+paid+own)
const leftover=p().partner67.remaining,beforeOpen=pool()
op('open',{id});assert.equal(pool(),beforeOpen+leftover);assert.equal(p().partner67.remaining,0)
const copy=structuredClone(s);delete copy.build289.projects[id].partner67
const gross=M.build289Daily(copy,copy.build289.projects[id]),split=M.build289Daily(s,p())
assert.equal(split.partnerProfit,Math.floor(Math.max(0,gross.net)*.30))
assert.equal(split.net+split.partnerProfit,gross.net)
const income=pool(),prior=s.cash
days(1);assert.equal(pool()-income,p().last.partnerProfit)
assert.equal(p().earned,p().last.net)
assert.equal(s.cash-prior,p().last.net)
assert.equal(p().partner67.distributed,p().last.partnerProfit)
assert(M.build289Value(s)<M.build289Value(copy))
console.log('PASS project-restricted investor escrow, contribution limits, exact stage co-pay, unused funds returned, profit split and ownership valuation',JSON.stringify({commitment:q.commitment,paid,own,profit:p().last.net,partner:p().last.partnerProfit}))
