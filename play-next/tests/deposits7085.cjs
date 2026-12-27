const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8'),start=html.indexOf('const RW39=(()=>'),end=html.indexOf('</script>',start);
const model=html.slice(start,end).replace('return {route701,health7092View','return {bank279Close,route701,health7092View');
const M=vm.runInNewContext(model+';RW39',{structuredClone,window:{},console});
const journal=JSON.parse(fs.readFileSync(process.argv[2])).snapshots.afterFinale.events;
const cut=journal.findIndex(e=>e.id==='money.path'),s=M.replay(journal.slice(0,cut));
const act=(s,kind,fields={})=>M.step(structuredClone(s),{t:'bank279',kind,day:s.day,...fields});
const events=journal.slice(0,cut),base=s.bank279?s:act(s,'start');if(!s.bank279)events.push({t:'bank279',kind:'start',day:s.day});
const wallet=base.cash,principal=10000,open=(product,term,bank='capital')=>act(base,'deposit',{product,term,bank,amount:principal,plan:'7085'});
const income=(rate,days)=>Math.floor(principal*rate*days/36500),tax=n=>Math.round(n*22/100);
const flex=open('flex',0);assert.equal(flex.cash,wallet-principal);const fd=flex.bank279.deposits.at(-1);assert.equal(fd.rate,10);assert.equal(fd.taxRate,22);assert.equal(fd.end,null);
const elapsed=structuredClone(flex);elapsed.day+=365;assert.equal(M.bank279Close(elapsed,0),0);assert.equal(act(elapsed,'withdraw',{deposit:fd.id}).cash,wallet+780);assert.equal(act(flex,'withdraw',{deposit:fd.id}).cash,wallet);
for(const [term,rate] of [[90,13],[180,16],[270,19],[365,22]]){
 const fixed=open('fixed',term,'coast'),d=fixed.bank279.deposits.at(-1);assert.equal(d.rate,rate);assert.equal(d.taxRate,22);assert.equal(d.end,base.day+term);assert.equal(fixed.cash,wallet-principal);assert.throws(()=>act(fixed,'withdraw',{deposit:d.id}),/Срочный вклад/);
 const early=structuredClone(fixed);early.day=d.end-2;assert.equal(M.bank279Close(early,0),0);assert.throws(()=>act(early,'withdraw',{deposit:d.id}),/Срочный вклад/);
 early.day++;const gross=income(rate,term),withholding=tax(gross);assert.equal(M.bank279Close(early,0),principal+gross-withholding);assert.equal(early.bank279.deposits.length,0);assert.equal(M.bank279Close(early,0),0);
 assert.match(early.bank279.history.at(-1).desc,new RegExp('налог '+withholding));
 const restored=M.replay([...events,{t:'bank279',kind:'deposit',product:'fixed',term,bank:'coast',amount:principal,plan:'7085',day:base.day}]);assert.equal(restored.bank279.deposits.at(-1).rate,rate);assert.equal(restored.bank279.deposits.at(-1).taxRate,22);assert.equal(restored.cash,fixed.cash);
}
assert.throws(()=>open('fixed',0),/Вклад недоступен/);assert.throws(()=>open('flex',90),/Вклад недоступен/);assert.throws(()=>act(base,'deposit',{product:'fixed',term:270,bank:'capital',amount:principal,plan:'unknown'}),/Вклад недоступен/);
const old=act(base,'deposit',{product:'fixed',term:90,bank:'capital',amount:principal});assert.equal(old.bank279.deposits.at(-1).rate,20);assert.equal(old.bank279.deposits.at(-1).taxRate,undefined);old.day+=89;assert.equal(M.bank279Close(old,0),principal+income(20,90));
console.log('PASS 4 new fixed rates, 10% flexible, 22% on interest only, maturity, history, replay and historical contracts unchanged');
