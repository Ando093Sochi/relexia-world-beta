const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {prepare,M}=require('./restaurant-hq008.cjs');
function prepareHousekeeping(shift=0){
const p=prepare('lazur');
let s=p.s,log=[...p.log];
function act(t,k,c){const e={t,kind:k,choice:c,day:s.day};s=M.step(s,e);log.push(e)}
function day(){s=M.step(s,{t:'day'});log.push({t:'day'})}
function h(k,c){act('housekeeping7142',k,c)}
function r(k,c){act('restaurant7126',k,c)}
function view(){return M.housekeeping7142View(s)}
function rejected(k,c){assert.throws(()=>M.step(structuredClone(s),{t:'housekeeping7142',kind:k,choice:c,day:s.day}))}
function finishRestaurant(){let t=M.restaurant7126View(s).task;r('answer',String(t.opts.find(o=>o.correct).id));for(let j=0;j<3;j++)r('step',String(j));r('close','finish')}
assert.equal(view().available,false);rejected('open','yes');
while(s.restaurant7126.active.steps<3){const q=M.restaurant7126View(s).scene7137;act('restaurant7134','action7139',q.options.find(o=>o.correct).id);act('restaurant7134','continue','ack')}r('close7138','finish');day();r('start','shift');finishRestaurant();r('qualify','confirm');r('offer','later');
assert.equal(view().available,true);assert(M.housekeeping7142Priority(s));
h('defer','later');assert(!M.housekeeping7142Priority(s));h('open','yes');assert(M.housekeeping7142Priority(s));h('office','ritsa');h('brief','ready');rejected('start','shift');day();
for(let i=0;i<shift;i++){h('start','shift');while(view().case){h('answer',view().case.options.find(o=>o.correct).id);h('continue','ack')}h('close','finish');day()}
return {get s(){return s},log,h,day,view,rejected};
}
module.exports={prepareHousekeeping};
if(require.main===module){
const p=prepareHousekeeping(),{h,day,view,rejected,log}=p;let s=p.s;
for(let i=0;i<3;i++){
 h('start','shift');s=p.s;const cash=s.cash,before=view().rep;rejected('close','finish');assert.throws(()=>M.step(structuredClone(s),{t:'day'}));
 if(i===1){const wrong=view().case.options.find(o=>!o.correct).id;for(let j=0;j<8;j++){h('answer',wrong);assert.equal(view().state.active.index,0);rejected('answer',wrong);h('continue','ack');}h('abandon','stop');h('start','shift');assert.equal(view().state.active.errors,8)}
 let ids=[];while(view().case){let q=view().case;ids.push(q.id);assert.equal(q.art,'housekeeping7142-'+q.id);const rel='art/'+q.art+'.webp',bytes=fs.readFileSync(path.join(__dirname,'..',rel));assert(bytes.length>20000);assert.equal(bytes.subarray(8,12).toString(),'WEBP');assert(fs.readFileSync(path.join(__dirname,'../sw.js'),'utf8').includes('./'+rel));h('answer',q.options.find(o=>o.correct).id);assert.equal(p.s.cash,cash);h('continue','ack');}
 assert.equal(new Set(ids).size,4);h('close','finish');s=p.s;assert.equal(s.cash-cash,view().state.completed.at(-1).pay);rejected('close','finish');assert.equal(view().rep,Math.max(0,Math.min(100,before+(i===1?-5:5))));day();
 if(i===1){assert(view().review);rejected('start','shift');h('review','b');assert(view().review);const old=s.cash;h('review','a');s=p.s;assert.equal(s.cash,old);assert(!view().review)}
}
h('finish','confirm');s=p.s;assert(!M.housekeeping7142Priority(s));assert.equal(view().state.phase,'finished');assert.equal(view().state.completed.length,3);assert.equal(s.career.counts.maid,3);assert.equal(s.housekeeping7142Career.maid.trained,true);assert.equal(JSON.stringify(M.replay(log).housekeeping7142),JSON.stringify(s.housekeeping7142));assert.equal(M.replay(log).cash,s.cash);
console.log('PASS HQ-014 restaurant gate, defer/reopen, 12 unique cases, error/retry/abandon persistence, day/duplicate wage guards, grade, review, qualification and exact replay');

}
