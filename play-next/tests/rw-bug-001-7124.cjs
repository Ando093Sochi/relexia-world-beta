const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.join(__dirname,'..'),h=fs.readFileSync(path.join(root,'index.html'),'utf8'),P=require('../story-scene7066.js');
const a=h.indexOf('const RW39=(()=>'),b=h.indexOf('</script>',a),M=vm.runInNewContext(h.slice(a,b)+';RW39',{structuredClone,window:{},console});
const journal=require('../../campaign/legacy-639.json').events,n=journal.findIndex(e=>e.id==='love.trust'),prefix=journal.slice(0,n);
assert(n>0);const s=M.replay(prefix),e=M.foundationView(s).available.find(e=>e.id==='love.trust');
assert.equal(e.variant,'retired7124');assert.equal(e.lines.length,0);assert.equal(e.options.length,1);assert.equal(e.options[0].id,'skip');
const event={t:'story449',kind:'choose636',day:s.day,id:e.id,variant:e.variant,choice:'skip'};
const cash=s.cash,npc=JSON.stringify(s.foundation.npc),t=M.step(s,event);
assert.equal(t.cash,cash);assert.equal(JSON.stringify(t.foundation.npc),npc);assert.equal(t.foundation.done['love.trust'].variant,'retired7124');
assert.equal(M.foundationView(t).available.find(e=>e.type==='main'&&!e.id.startsWith('pier.')).id,'love.shift');assert(!M.foundationView(t).available.some(e=>e.id==='love.trust'));assert.throws(()=>M.step(t,event));assert.equal(JSON.stringify(t),JSON.stringify(M.replay([...prefix,event])));
for(const variant of ['calm','calm7123'])for(const choice of ['ask','private']){const old=M.replay([...prefix,{...event,variant,choice}]);assert.equal(old.foundation.done['love.trust'].variant,variant);assert.equal(old.cash,cash);assert(!M.foundationView(old).available.some(e=>e.id==='love.trust'))}
assert.equal(M.replay(journal).cash,require('../../campaign/legacy-639.json').cash);
console.log('PASS RW-BUG-001: remove non-mechanical scene, proceed to native next task, unchanged cash and relationships, legacy journal replay');