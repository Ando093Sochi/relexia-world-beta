const assert=require('node:assert/strict');
const {prepareHousekeeping}=require('./housekeeping-hq014.cjs');
const {M}=require('./restaurant-hq008.cjs');
const p=prepareHousekeeping(3),log=[...p.log];let s=p.s;
const send=e=>{s=M.step(s,e);log.push(e)};
const act=(t,kind,choice)=>send({t,kind,choice,day:s.day});
const H=(k,c)=>act('houseman7144',k,c),L=(k,c)=>act('leisure7146',k,c);
const v=()=>M.leisure7146View(s);
const reject=(k,c)=>{const copy=structuredClone(s);assert.throws(()=>M.step(copy,{t:'leisure7146',kind:k,choice:c,day:s.day}));assert.equal(JSON.stringify(copy),JSON.stringify(s))};
assert.equal(v().weeks.flat().length,21);
assert.equal(v().weeks[0].map(d=>d.label).join(','),'Пн,Вт,Ср,Чт,Пт,Сб,Вс');
assert.equal(v().weeks.flat().filter(d=>d.kind==='off').length,6);
assert.equal(v().weeks.flat().find(d=>d.active).day,s.day);
assert.equal(v().time,'08:00');reject('act','bar');
act('housekeeping7142','finish','confirm');H('pilotOpen','yes');H('office','ritsa');H('brief','ready');H('start','shift');
for(const time of ['08:00','10:30','13:00','15:30']){assert.equal(v().time,time);assert.equal(v().available,false);reject('act','walk');H('answer',M.houseman7144View(s).case.options.find(o=>o.correct).id);H('continue','ack')}
assert.equal(v().time,'18:00');H('close','finish');assert(v().available);assert.equal(v().time,'18:00');
const wallet=s.cash; L('act','walk');assert.equal(v().time,'19:30');assert.equal(s.cash,wallet);reject('act','walk');L('act','bar');assert.equal(v().time,'22:30');assert.equal(s.cash,wallet-650);reject('act','bar');reject('game','start');
const normal=structuredClone(s);normal.leisure7146.late=false;const baseline=M.step(normal,{t:'day'});send({t:'day'});assert(v().penalty);for(const [key,pen] of [['energy',25],['food',8],['mood',12]])assert.equal(s.personal399[key],Math.max(0,baseline.personal399[key]-pen));assert(!s.leisure7146.late);
while(!v().off)send({t:'day'});assert(v().available);assert.equal(v().time,'09:00');assert(v().gameAllowed);L('game','start');assert.throws(()=>M.step(structuredClone(s),{t:'houseman7144',kind:'start',choice:'shift',day:s.day}));
const tiles=[...v().mini.tiles];let first=0,other=tiles.findIndex(x=>x!==tiles[first]);L('pick',String(first));L('pick',String(other));assert(v().mini.miss);reject('pick','2');L('cover','ok');
for(const color of [0,1,2]){const pair=tiles.map((x,i)=>x===color?i:-1).filter(i=>i>=0);L('pick',String(pair[0]));L('pick',String(pair[1]));}
assert.equal(v().mini,null);assert.equal(v().time,'10:00');assert.equal(v().activities.filter(a=>a.id==='memory').length,1);reject('game','start');
if(v().options.find(a=>a.id==='meet')?.allowed){L('act','meet');assert(s.leisure7146.companion.met);reject('act','date')}
assert.equal(JSON.stringify(M.replay(log)),JSON.stringify(s));
console.log('PASS 21 calendar days, 5/2, four timed tasks, optional evening, single cost, overnight effects, weekend memory, invalid events and exact replay');
