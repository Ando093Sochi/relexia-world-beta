const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.join(__dirname,'..'),h=fs.readFileSync(path.join(root,'index.html'),'utf8'),P=require('../story-scene7066.js');
const a=h.indexOf('const RW39=(()=>'),b=h.indexOf('</script>',a),M=vm.runInNewContext(h.slice(a,b)+';RW39',{structuredClone,window:{},console});
const journal=require('../../campaign/legacy-639.json').events,n=journal.findIndex(e=>e.id==='love.trust'),prefix=journal.slice(0,n),s=M.replay(prefix);
const retired={t:'story449',kind:'choose636',day:s.day,id:'love.trust',variant:'retired7124',choice:'skip'};
const skipped=[...prefix,retired];
for(const log of [prefix,skipped]){
 const old=M.replay(log),v=M.foundationView(old).available.find(e=>e.type==='main');
 assert.equal(v.id,'love.trust');assert.equal(v.variant,'calm7123');assert.match(v.lines[0],/Редактор ищет помощника/);assert.equal(v.options.length,2);
 assert.equal(P.sceneFor(v).asset,'call7093-artem-detail.webp');
 for(const choice of ['ask','private']){
 const ev={...retired,variant:'calm7123',choice},next=M.replay([...log,ev]);assert.equal(next.cash,old.cash);assert.equal(next.foundation.done['love.trust'].choice,choice);
 assert.equal(M.foundationView(next).available.find(e=>e.type==='main').id,'love.shift');assert.throws(()=>M.step(next,ev));assert.equal(JSON.stringify(next),JSON.stringify(M.replay([...log,ev])));
 }
}
const advanced=M.replay([...skipped,journal[n+1]]);assert(!M.foundationView(advanced).available.some(e=>e.id==='love.trust'));
assert.equal(M.replay(journal).cash,require('../../campaign/legacy-639.json').cash);
console.log('PASS correct task restored for both new and 71.24 skipped journals, no duplicate choices or cash changes, advanced journals preserved');