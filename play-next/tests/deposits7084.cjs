const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8'),start=html.indexOf('const RW39=(()=>'),end=html.indexOf('</script>',start);
const model=html.slice(start,end).replace('return {route701,health7092View','return {bank279Close,route701,health7092View');
const M=vm.runInNewContext(model+';RW39',{structuredClone,window:{},console});
const journal=JSON.parse(fs.readFileSync(process.argv[2])).snapshots.afterFinale.events;
const cut=journal.findIndex(e=>e.id==='money.path'),s=M.replay(journal.slice(0,cut));
const act=(s,kind,fields={})=>M.step(structuredClone(s),{t:'bank279',kind,day:s.day,...fields});
const events=journal.slice(0,cut);
const base=s.bank279?s:act(s,'start');if(!s.bank279)events.push({t:'bank279',kind:'start',day:s.day});
const wallet=base.cash,open=(product,term,bank='capital')=>act(base,'deposit',{product,term,bank,amount:10000});
const flex=open('flex',0);assert.equal(flex.cash,wallet-10000);const fd=flex.bank279.deposits.at(-1);assert.equal(fd.rate,10);assert.equal(fd.end,null);
assert.equal(act(flex,'withdraw',{deposit:fd.id}).cash,wallet);
const elapsed=structuredClone(flex);elapsed.day+=365;assert.equal(M.bank279Close(elapsed,0),0);assert.equal(elapsed.bank279.deposits.length,1);assert.equal(act(elapsed,'withdraw',{deposit:fd.id}).cash,wallet+1000);
for(const term of [90,180,365]){
 const fixed=open('fixed',term,'coast'),d=fixed.bank279.deposits.at(-1);assert.equal(d.rate,20);assert.equal(d.end,base.day+term);assert.equal(fixed.cash,wallet-10000);assert.throws(()=>act(fixed,'withdraw',{deposit:d.id}),/Срочный вклад/);
 const early=structuredClone(fixed);early.day=d.end-2;assert.equal(M.bank279Close(early,0),0);assert.equal(early.bank279.deposits.length,1);assert.throws(()=>act(early,'withdraw',{deposit:d.id}),/Срочный вклад/);
 early.day++;assert.equal(M.bank279Close(early,0),10000+Math.floor(10000*20*term/36500));assert.equal(early.bank279.deposits.length,0);assert.equal(M.bank279Close(early,0),0);
 const restored=M.replay([...events,{t:'bank279',kind:'deposit',product:'fixed',term,bank:'coast',amount:10000,day:base.day}]);assert.equal(restored.bank279.deposits.at(-1).product,'fixed');assert.equal(restored.cash,fixed.cash);
}
assert.throws(()=>open('fixed',0),/Вклад недоступен/);assert.throws(()=>open('flex',90),/Вклад недоступен/);assert.throws(()=>open('unknown',90),/Вклад недоступен/);
const restored=M.replay([...events,{t:'bank279',kind:'deposit',product:'flex',term:0,bank:'capital',amount:10000,day:base.day}]);assert.equal(restored.bank279.deposits.at(-1).end,null);assert.equal(restored.cash,flex.cash);
assert.equal(M.route701(restored),M.route701(base));
console.log('PASS 10% flexible interest and anytime withdrawal, 20% locked for all three terms, maturity exactly once, validation, replay, unchanged route');
