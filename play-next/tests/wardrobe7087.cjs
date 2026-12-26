const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const h=fs.readFileSync(path.resolve(__dirname,'../index.html'),'utf8'),start=h.indexOf('const RW39=(()=>'),end=h.indexOf('</script>',start),M=vm.runInNewContext(h.slice(start,end)+';RW39',{structuredClone,window:{},console});
const base=['start330','bots','expand42','skills45','estate46','market47','ops48','scope219',...Array.from({length:9},(_,i)=>'ownership'+(250+i)),'balance419'].map(t=>({t}));
const begin={t:'mentor701',kind:'begin',day:1,choice:'employment705'},arrive={t:'mentor702',kind:'001',day:1,choice:'walk'},meet={t:'mentor702',kind:'002',day:1,choice:'earn'};
const j=[...base,begin,arrive],initial=M.replay(j);
const outfit=s=>M.life349State(s).outfit;
assert.equal(outfit(initial),'basic');assert.deepEqual(Array.from(M.life349State(initial).clothes),['basic']);assert.match(M.life349Clothes.basic.name,/спортивный/);
const buy={t:'life349',kind:'clothes',day:1,id:'shirt'},s=M.step(structuredClone(initial),buy);
assert.equal(initial.cash-s.cash,600);assert.equal(outfit(s),'shirt');assert.deepEqual(Array.from(s.life349.clothes),['basic','shirt']);
assert.equal(M.employment702View(s).id,'002');assert.throws(()=>M.step(structuredClone(s),buy));
assert.throws(()=>M.step(structuredClone(initial),{...buy,id:'formal'}));
assert.throws(()=>M.step({...structuredClone(initial),cash:599},buy));
const basicAgain={...buy,id:'basic'},again=M.step(structuredClone(s),basicAgain);assert.equal(again.cash,s.cash);assert.equal(outfit(again),'basic');
const worn=M.step(again,buy);assert.equal(worn.cash,s.cash);assert.equal(outfit(worn),'shirt');
assert.equal(JSON.stringify(worn),JSON.stringify(M.replay([...j,buy,basicAgain,buy])));
const next=M.step(structuredClone(s),meet);assert.equal(M.employment702View(next).id,'004');assert.equal(outfit(next),'shirt');
const legacy=M.replay([...j,meet]);assert.equal(outfit(legacy),'basic');assert.equal(legacy.cash,initial.cash);
// Use native legal fixture for first paid shift and later day; no synthetic cash or unlocks.
const file=process.argv[2];if(file){const journal=JSON.parse(fs.readFileSync(file,'utf8')).snapshots.afterFinale.events;
 let prefix=[],st=M.fresh();
 for(const e of journal){st=M.step(st,e);prefix.push(e);if(M.route701(st)==='experience')break}
 assert(st.career.shifts>0);const purchase={...buy,day:st.day};const prior=st.cash;
 st=M.step(st,purchase);prefix.push(purchase);assert.equal(st.cash,prior-600);assert.equal(outfit(st),'shirt');
 const d=st.day;st=M.step(st,{t:'day'});prefix.push({t:'day'});assert.equal(st.day,d+1);assert.equal(outfit(st),'shirt');assert.equal(JSON.stringify(st),JSON.stringify(M.replay(prefix)));
}
console.log('PASS: starter-only wardrobe, real early shirt purchase, no double charge, affordability, gated other purchases, continued interview and deterministic legacy replay.');
