const assert=require('node:assert/strict');
const {prepare,M}=require('./restaurant-hq008.cjs');
const {prepareHousekeeping}=require('./housekeeping-hq014.cjs');
const p=prepareHousekeeping(3),log=[...p.log];let s=p.s;
const E=(kind,choice)=>({t:'houseman7144',kind,choice,day:s.day});
const act=(kind,choice)=>{const e=E(kind,choice);s=M.step(s,e);log.push(e)};
const next=()=>{s=M.step(s,{t:'day'});log.push({t:'day'})};
const reject=(kind,choice)=>assert.throws(()=>M.step(structuredClone(s),E(kind,choice)));
if(process.argv.includes('--baseline')){
 assert.equal(typeof M.houseman7144View,'undefined');
 console.log('RED: houseman continuation does not exist in 71.43');process.exit(0);
}
assert.equal(typeof M.houseman7144View,'function');
assert.equal(M.houseman7144View(s).available,false);reject('open','yes');
const finish={t:'housekeeping7142',kind:'finish',choice:'confirm',day:s.day};s=M.step(s,finish);log.push(finish);
const maid=JSON.stringify(s.housekeeping7142);const v=()=>M.houseman7144View(s);
assert(v().available);assert(M.houseman7144Priority(s));
act('defer','later');assert(!M.houseman7144Priority(s));act('open','yes');act('office','ritsa');act('brief','ready');
const ids=new Set();
for(let j=0;j<3;j++){
 // Previous journal stays untouched; refill via native care only when required.
 if(s.personal399?.energy<35||s.personal399?.food<30){
  // Use native legacy care in fixtures; avoid a synthetic unjournaled reset.
  const day=s.day;
  for(const id of ['hotMeal','nap']){for(const kind of ['care7074','care7098']){const e={t:'personal399',kind,day,id};try{const x=M.step(structuredClone(s),e);s=x;log.push(e);break}catch{}}}
 }
 if(!v().canStart)next();
 assert(v().canStart,'free day and sufficient needs required');
 act('start','shift');const cash=s.cash,before=v().rep;reject('close','finish');assert.throws(()=>M.step(structuredClone(s),{t:'day'}));
 if(j===0){const wrong=v().case.options.find(o=>!o.correct).id;act('answer',wrong);assert.equal(v().state.active.errors,1);reject('answer',wrong);act('continue','ack');assert.equal(v().state.active.index,0);assert.equal(s.cash,cash)}
 let costs=0;
 while(v().case){const q=v().case;assert(!ids.has(q.id));ids.add(q.id);const energy=s.personal399.energy;act('answer',q.options.find(o=>o.correct).id);assert.equal(s.personal399.energy,energy);act('continue','ack');assert(s.personal399.energy<energy);costs+=energy-s.personal399.energy;assert.equal(s.cash,cash);}
 assert.equal(costs,18);
 const energy=s.personal399.energy,food=s.personal399.food;
 act('close','finish');assert.equal(s.cash-cash,v().state.completed.at(-1).pay);assert.equal(s.personal399.energy,energy);assert.equal(s.personal399.food,food);reject('close','finish');assert.equal(v().rep,Math.min(100,before+(j===0?3:5)));assert.equal(JSON.stringify(s.housekeeping7142),maid);next();
}
act('finish','confirm');assert.equal(v().state.phase,'finished');assert(!M.houseman7144Priority(s));assert.equal(ids.size,12);assert.equal(s.career.counts.houseman,3);assert.equal(s.housekeeping7142Career.houseman.trained,true);assert.equal(JSON.stringify(M.replay(log)),JSON.stringify(s));
console.log('PASS houseman gate, unique cases, correct/wrong, progressive needs, single wage, preservation of maid qualification and journal replay');
