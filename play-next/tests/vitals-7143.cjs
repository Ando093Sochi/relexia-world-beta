// RW-BUG-LIFE-001: confirmed current release paths, migration-safe future journal events.
const assert=require('node:assert/strict');
const {prepare,M}=require('./restaurant-hq008.cjs');
const {prepareHousekeeping}=require('./housekeeping-hq014.cjs');
const baseline=process.argv.includes('--baseline');
const stats=s=>[s.personal399.energy,s.personal399.food,s.personal399.mood,s.personal399.shifts];
function fill(s){s.personal399??={energy:80,food:75,mood:80,skills:{service:0,technical:0,business:0},day:0,used:[],history:[],spent:0,shifts:0,bonus:0,rested:0,meals:0,sport:0,days:0};Object.assign(s.personal399,{energy:90,food:90,mood:90});return s}
function check(s,t,legacy,role,final=true){
 const before=fill(structuredClone(s)),prev=stats(before),old={t,kind:legacy,day:before.day,choice:'finish'},next={...old,kind:'close7143'};
 const historic=M.step(structuredClone(before),old);
 assert.deepEqual(stats(historic),prev,'legacy close does not drain; historical journal must remain unchanged');
 if(baseline){assert.throws(()=>M.step(structuredClone(before),next));return;}
 const result=M.step(structuredClone(before),next);
 assert.deepEqual(stats(result),final?[72,80,87,prev[3]+1]:prev);
 const withoutVitals=x=>{const c=structuredClone(x);delete c.personal399;return JSON.stringify(c)};
 assert.equal(withoutVitals(result),withoutVitals(historic),'wages, reputation, career and task progress unchanged');
 if(final){assert.equal(result.career.counts[role],(before.career.counts[role]||0)+1);assert.throws(()=>M.step(structuredClone(result),next));}
 if(final){const low=structuredClone(before);Object.assign(low.personal399,{food:5,energy:5,mood:2});const out=M.step(low,next);assert.deepEqual(stats(out).slice(0,3),[0,0,0]);assert(M.health7092View(out).needsCollapse);}
}
for(const hotel of ['global','lazur']){
 const p=prepare(hotel);
 while(p.s.restaurant7126.active.steps<3){const q=p.view().scene7137;p.coach('action7139',q.options.find(o=>o.correct).id);p.coach('continue','ack');}
 check(p.s,'restaurant7126','close7138','waiter');
 if(!baseline){const e={t:'restaurant7126',kind:'close7143',day:p.s.day,choice:'finish'};const x=M.step(structuredClone(p.s),e),y=M.replay([...p.log,e]);assert.equal(JSON.stringify(x),JSON.stringify(y));}
}
const h=prepareHousekeeping();h.h('start','shift');
while(h.view().case){h.h('answer',h.view().case.options.find(o=>o.correct).id);h.h('continue','ack');}
check(h.s,'housekeeping7142','close','maid');
if(!baseline){const e={t:'housekeeping7142',kind:'close7143',day:h.s.day,choice:'finish'};assert.equal(JSON.stringify(M.step(structuredClone(h.s),e)),JSON.stringify(M.replay([...h.log,e])));}
let s=M.replay([{t:'start330'},{t:'journey330',kind:'choose',day:1,path:'team'}]);
const go=(t,k,c)=>{s=M.step(s,{t,kind:k,choice:c,day:s.day})};
for(const [k,c] of [['office','enter'],['hotel','lazur'],['arrive','yes'],['meet','yes']])go('restaurant7128',k,c);
go('restaurant7126','terms','yes');go('restaurant7126','uniform','get');go('restaurant7128','brief','yes');go('restaurant7126','start','shift');
for(let i=0;i<7;i++){
 for(let j=0;j<3;j++){const q=M.restaurant7126View(s).scene7137;go('restaurant7134',q.kind,q.options.find(o=>o.correct).id);go('restaurant7134','continue','ack');}
 check(s,'restaurant7126','close7138','waiter',i===6);go('restaurant7126','close7138','finish');
}
console.log(baseline?'RED: legacy restaurant/housekeeping paid shifts omit vitals; new versioned close absent.':'PASS new restaurant (both hotels), housekeeping and buffet only final paid close; exact legacy replay, no duplicate, low vitals and unchanged wages.');
