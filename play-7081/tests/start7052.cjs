const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),path=require('path');
const root=path.resolve(__dirname,'..'),h=fs.readFileSync(path.join(root,'index.html'),'utf8'),start=h.indexOf('const RW39=(()=>'),end=h.indexOf('</script>',start),M=vm.runInNewContext(h.slice(start,end)+';RW39',{structuredClone,window:{},console});
const city=require('../city7049.js');
const base=['start330','bots','expand42','skills45','estate46','market47','ops48','scope219',...Array.from({length:9},(_,i)=>'ownership'+(250+i)),'balance419'].map(t=>({t}));
for(const [travel,cost,minute] of [['walk',0,575],['bus',60,560],['taxi',350,550]]){
 const ev=[...base,{t:'mentor701',kind:'begin',choice:'employment705',day:1}],s=M.replay(ev);
 assert.equal(M.route701(s),'employment702');assert.equal(M.employment702View(s).id,'001');assert.equal(city.clock(s),540);
 const cash=s.cash;
 ev.push({t:'mentor702',kind:'001',day:1,choice:travel});
 const next=M.replay(ev);assert.equal(M.employment702View(next).id,'002');assert.equal(next.cash,cash-cost);assert.equal(city.clock(next),minute);
 const c=travel==='walk'?'learn':'tip';ev.push({t:'mentor702',kind:'002',day:1,choice:c});
 const saved=M.replay(ev);assert.equal(M.employment702View(saved).id,'004');assert.equal(saved.cash,cash-cost);assert.equal(city.clock(saved),minute+(c==='tip'?8:5));
 assert.equal(JSON.stringify(M.replay(ev)),JSON.stringify(saved));
}
const old=M.replay([...base,{t:'mentor701',kind:'begin',choice:'guest',day:1}]);assert.equal(M.route701(old),'welcome');assert.equal(M.employment702View(old),null);assert.equal(city.clock(old),540);
assert.match(h,/resort57\.launch\(\)\s*\/\/ Reopen the actual saved employment step[\s\S]{0,200}M\.employment702View\(S\(\)\)/);
console.log('PASS fresh opening, three transport choices, journal resume, timing, legacy guest journal');
