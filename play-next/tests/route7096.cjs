const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const path=require('node:path');
const h=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8'),P=require('../story-scene7066.js');
const M=vm.runInNewContext(h.slice(h.indexOf('const RW39=(()=>'),h.indexOf('</script>',h.indexOf('const RW39=(()=>')))+';RW39',{structuredClone,window:{},console});
const journal=JSON.parse(fs.readFileSync(process.argv[2],'utf8')).snapshots.afterFinale.events;
const i=journal.findIndex(e=>e.id==='trip.start'&&e.kind==='choose636');
const events=journal.slice(0,i);let s=M.replay(events);
function send(t,kind,choice,x={}){const e={t,kind,day:s.day,...(choice!==undefined?{choice}:{}),...x};s=M.step(s,e);events.push(e)}
if(M.health7092View(s).needsCollapse)send('personal399','care7074',undefined,{id:'hotMeal'});
const cash=s.cash;
send('career7014','open','hub');
send('life7017','start','calendar');
assert.equal(M.route701(s),'career7014');
const saved=structuredClone(s.route701.career7014.stats);
send('career7014','leave','life');
assert.equal(M.route701(s),'open');assert.equal(s.cash,cash);
const a=M.foundationView(s).available.find(e=>e.id==='trip.start');
send('story449','choose636','map',{id:a.id,variant:a.variant});
assert.equal(s.foundation.done['trip.start'].choice,'map');
assert.equal(s.cash,cash);
send('career7014','open','hub');
assert.equal(JSON.stringify(s.route701.career7014.stats),JSON.stringify(saved));
assert.equal(s.foundation.done['trip.start'].choice,'map');
assert.equal(s.cash,cash);assert.equal(JSON.stringify(s),JSON.stringify(M.replay(events)));
const cost=M.life7017View(s).forecast;
const beforeDay=s.day, beforeCash=s.cash;send('career7014','leave','life');send('life7017','day','next');
assert.equal(s.day,beforeDay+1);assert.equal(s.cash,beforeCash-cost.food-cost.housing-cost.transport-cost.family);
assert.equal(s.route701.life7017.days.at(-1).paid,cost.food+cost.housing+cost.transport+cost.family);
assert.equal(JSON.stringify(s),JSON.stringify(M.replay(events)));

for(const [variant,name] of [['map','Лекси'],['max','Максим'],['friend','Артём']]){
 const receipt={id:'trip.start',variant,choice:'map',result:'сохраняем результат'};
 assert.ok(P.responseLines(receipt)[0].startsWith(name+' · '));
 assert.ok(P.responseLines(receipt).includes(receipt.result));
 assert.deepEqual(P.responseActions7095(receipt,P.responseLines(receipt)),['travel']);
}
assert.match(h,/button\.dataset\.storyDirect='travel'/);
assert.match(h,/Переезд сегодня уже был\. Следующий завтра/);
assert.match(h,/Продолжить сюжет/);
assert.match(h,/const dayEvent=\(\)=>M\.life7017View/);
const tea={id:'love.meet',variant:'date',choice:'tea',result:'Два стакана чая остывают за разговором.'};
assert.equal(P.responseSpeaker7095(P.responseLines(tea)),'marina');
assert.equal(P.sceneFor({...tea,who:'marina'}).asset,'love7099-tea.webp');
const solo={id:'love.meet',variant:'solo',choice:'call',result:'Выбрано'};
assert.equal(P.responseSpeaker7095(P.responseLines(solo)),'artem');
assert.doesNotMatch(P.sceneFor(solo).caption,/Марина/);
console.log('PASS career→story→career, preserved progress, wallet, travel replies, visible route controls');
