const assert=require('node:assert/strict');
const {prepareHousekeeping}=require('./housekeeping-hq014.cjs');
const {M}=require('./restaurant-hq008.cjs');
const p=prepareHousekeeping(3),log=[...p.log];let s=p.s;
const send=e=>{s=M.step(s,e);log.push(e)};
const act=(kind,choice)=>send({t:'houseman7144',kind,choice,day:s.day});
const reject=(kind,choice)=>assert.throws(()=>M.step(structuredClone(s),{t:'houseman7144',kind,choice,day:s.day}));
const v=()=>M.houseman7144View(s);
send({t:'housekeeping7142',kind:'finish',choice:'confirm',day:s.day});
const maid=JSON.stringify(s.housekeeping7142);
act('pilotOpen','yes');act('office','ritsa');act('brief','ready');act('goal','home');assert.equal(v().pilot.selected,'home');reject('goal','invalid');
const ids=new Set(),paid=[];
function refill(){
 for(const id of ['hotMeal','nap'])for(const kind of ['care7074','care7098']){
  const e={t:'personal399',kind,day:s.day,id};
  try{const x=M.step(structuredClone(s),e);s=x;log.push(e);break}catch{}
 }
}
for(let j=0;j<8;j++){
 refill();
 if(!v().canStart){send({t:'day'});refill()}
 assert(v().canStart,'free day and sufficient needs '+j+' '+JSON.stringify(s.personal399));
 const quote=v().quote,cash=s.cash,before=v().rep;
 act('start','shift');reject('start','shift');reject('close','finish');reject('goal','car');
 if(j===0){assert.equal(s.houseman7144.active.training,true);assert(quote>=800&&quote<1600)}else assert.equal(s.houseman7144.active.training,false);
 if(j===1){const wrong=v().case.options.find(o=>!o.correct).id;act('answer',wrong);reject('answer',wrong);act('continue','ack');assert.equal(v().state.active.errors,1);act('abandon','stop');act('start','shift');assert.equal(v().state.active.errors,1);}
 const idsToday=[];
 while(v().case){const q=v().case;idsToday.push(q.id);if(j<7){assert(!ids.has(q.id),q.id);ids.add(q.id)}const energy=s.personal399.energy;
 for(const wrong of q.options.filter(o=>!o.correct)){const old=s.houseman7144.active;
  const trial=M.step(structuredClone(s),{t:'houseman7144',kind:'answer',choice:wrong.id,day:s.day});
  assert.equal(trial.houseman7144.active.errors,old.errors+1);assert.equal(trial.houseman7144.active.feedback.correct,false);
  const retry=M.step(trial,{t:'houseman7144',kind:'continue',choice:'ack',day:s.day});
  assert.equal(retry.houseman7144.active.index,old.index);assert.equal(retry.cash,s.cash);assert.equal(retry.personal399.energy,energy);
 }
 const exhausted=structuredClone(s);exhausted.personal399.energy=0;assert.throws(()=>M.step(exhausted,{t:'houseman7144',kind:'answer',choice:'a',day:s.day}));

 // both wrong choices exercised during first shift's first situation; still qualify.
 if(j===0&&idsToday.length===1){for(const wrong of q.options.filter(o=>!o.correct)){act('answer',wrong.id);act('continue','ack')}}
 act('answer',q.options.find(o=>o.correct).id);assert.equal(s.personal399.energy,energy);act('continue','ack');assert(s.personal399.energy<energy);assert.equal(s.cash,cash);if(j===2&&idsToday.length===1){const beforePause=s.personal399.energy;act('abandon','stop');act('start','shift');assert.equal(v().state.active.index,1);assert.equal(s.personal399.energy,beforePause)}}
 assert.equal(new Set(idsToday).size,4);
 const energy=s.personal399.energy;
 act('close','finish');const last=s.houseman7144.completed.at(-1);paid.push(last.pay);
 assert.equal(s.cash-cash,last.pay);assert.equal(last.pay,quote+(j===5?Math.floor(quote/10):0));assert.equal(s.personal399.energy,energy);
 reject('close','finish');reject('start','shift');assert.equal(v().rep,Math.min(100,before+(j<2?3:5)));
 assert.equal(v().pilot.rivals.length,3);assert.equal(v().pilot.earned,paid.reduce((a,b)=>a+b,0));
 assert.equal(v().pilot.trained,true);assert(v().pilot.daily);const d=v().pilot.daily,option=d.choices[0],wallet=s.cash;
 act('dailyChoice',option[0]);assert.equal(s.cash,wallet-option[2]);reject('dailyChoice',option[0]);assert(!v().pilot.daily);
 assert.equal(v().pilot.goal.find(z=>z.id==='home').remaining,Math.max(0,v().pilot.goal.find(z=>z.id==='home').target-s.cash));
 assert.equal(JSON.stringify(s.housekeeping7142),maid);assert.equal(JSON.stringify(M.replay(log)),JSON.stringify(s));
 send({t:'day'});
}
assert.equal(ids.size,28);assert.equal(v().pilot.rank,2);assert.equal(s.housekeeping7142Career.houseman.daily,7);assert.equal(s.houseman7144.completed.length,8);
console.log('PASS pilot: 28 unique cases, eight shifts, one training, native career promotion, rival scores, four native-price goals, five event types, one payment/event, errors and replay');
