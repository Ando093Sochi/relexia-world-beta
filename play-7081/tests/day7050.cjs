const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),path=require('path');
const h=fs.readFileSync(path.resolve(__dirname,'../index.html'),'utf8'),start=h.indexOf('const RW39=(()=>'),end=h.indexOf('</script>',start);
const src=h.slice(start,end).replace('return {route701,','return {career7047Timeline,career7015Pool,career7047View,career7047Extra,live7016Init,career7014Estimate,career7048Promotion,career7048View,career7048Questions,career7016RankLevel,route701,');
const M=vm.runInNewContext(src+';RW39',{structuredClone,window:{},console});
function fixture(role){
 const s=M.fresh();s.route701={messages:[],employment702:{paid:1000},office706:{paid:1000,day:1,trace:['channel:A:direct','room:A:ritsa-202','gross:A:7200','net:A:7200','payment:A:advance','advance:A:2160','terms:A:direct','confirm:A','channel:B:portal','room:B:ritsa-201','gross:B:9600','net:B:8160','payment:B:portal','advance:B:9600','terms:B:portal','confirm:B','channel:C:agency','room:C:global-205','gross:C:12600','net:C:11340','payment:C:invoice','advance:C:0','terms:C:agency','confirm:C','audit']},marketing708:{paid:1000,day:1,hotel:'ritsa',offer:'regular',allocation:{search:4000,social:2000,portal:2000}},purchase709:{paid:1000,trace:['select:linen:b','select:amenity:b','select:clean:b','defer:decor','order','claim:linen','replace:linen','accept:linen','accept:amenity','accept:clean','audit']},accounts7010:{paid:1000,trace:[]},legal7011:{paid:1000,trace:[]},career7014:{phase:'hub',stats:{[role]:{trained:true,shifts:0,daily:0,expandedDaily:0,earned:0,rep:70,cost:0,benefit:0,risk:0,lastRisk:0}},history:[],role:null,shift:null}};M.live7016Init(s);return s
}
const choose=q=>q.choices.slice().sort((a,b)=>(b.rep-b.risk*20)-(a.rep-a.risk*20))[0];

const roles=['admin','maid','houseman','tech','booking','marketing','purchase','accounts','legal','waiter','cook','hr','security','manager','director','ceo','spa'];
for(const role of roles){
 const s=fixture(role),events=[],seen=new Set();const apply=(kind,choice)=>{const e={t:'career7014',day:s.day,kind,choice};M.step(s,e);events.push(e)};
 for(let d=0;d<7;d++){
  if(d)apply('hub','hub');
  apply('start','daily50:'+role);
  const sh=s.route701.career7014.shift,t=sh.timeline7047;
  assert(t.fullDay7050);assert(sh.development7048);
  assert.equal(M.career7047View(sh).open,2);
  assert(t.tasks.at(-1).at>=360);assert(t.tasks.every(z=>z.due<=480));
  const baseIDs=new Set(M.career7015Pool(s,s.day,role).map(q=>q.id));
  for(const q of sh.plan.filter(q=>baseIDs.has(q.id))){assert(!seen.has(q.id),role+' repeat '+q.id);seen.add(q.id)}
  while(M.career7047View(sh).done<sh.plan.length){
   const v=M.career7047View(sh),open=v.items.filter(z=>z.available&&!z.finished).sort((a,b)=>a.due-b.due);
   if(v.breakAvailable){apply('wait7047','break');assert(t.break7050);assert.throws(()=>apply('wait7047','break'));continue}
   if(!open.length){apply('wait7047','next');continue}
   const q=sh.plan.find(z=>z.id===open[0].id);apply('choose',q.id+':'+choose(q).id);
  }
  const elapsed=t.elapsed,cash=s.cash;apply('submit','finish');
  assert(t.elapsed>=480);assert.equal(t.elapsed,Math.max(elapsed,480));assert.equal(s.cash,cash+sh.paid);
  assert.equal(s.route701.career7014.history.at(-1).timing.elapsed,t.elapsed);
  assert.throws(()=>apply('submit','finish'));
 }
 const replay=fixture(role);for(const e of events)M.step(replay,e);assert.equal(JSON.stringify(replay),JSON.stringify(s));
 console.log(role,seen.size+' distinct catalogue cases, 7 full shifts');
}
console.log('PASS full-day shifts, break, no catalog repetitions, journal replay, 17 professions');
if(process.argv[2]){
 const s=fixture('booking');M.step(s,{t:'career7014',day:s.day,kind:'start',choice:'daily50:booking'});
 const initial=structuredClone(s),sh=s.route701.career7014.shift;
 while(sh.timeline7047.elapsed<180){
  const v=M.career7047View(sh),open=v.items.filter(z=>z.available&&!z.finished).sort((a,b)=>a.due-b.due);
  if(!open.length){if(v.next>300){M.step(s,{t:'career7014',day:s.day,kind:'wait7047',choice:'15'});continue}M.step(s,{t:'career7014',day:s.day,kind:'wait7047',choice:'next'});continue}
  const q=sh.plan.find(z=>z.id===open[0].id);M.step(s,{t:'career7014',day:s.day,kind:'choose',choice:q.id+':'+choose(q).id})
 }
 while(!M.career7047View(sh).breakAvailable&&sh.timeline7047.elapsed<300){
  const v=M.career7047View(sh),z=v.items.find(z=>z.available&&!z.finished);if(!z)break;const q=sh.plan.find(q=>q.id===z.id);M.step(s,{t:'career7014',day:s.day,kind:'choose',choice:q.id+':'+choose(q).id})
 }
 fs.writeFileSync(process.argv[2],JSON.stringify({initial,lunch:s}));
}
