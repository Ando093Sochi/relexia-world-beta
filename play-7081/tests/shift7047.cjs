const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),path=require('path');
const h=fs.readFileSync(path.resolve(__dirname,'../index.html'),'utf8'),start=h.indexOf('const RW39=(()=>'),end=h.indexOf('</script>',start);
const src=h.slice(start,end).replace('return {route701,','return {career7047Timeline,career7047View,career7047Extra,live7016Init,career7014Estimate,route701,');
const M=vm.runInNewContext(src+';RW39',{structuredClone,window:{},console});
function fixture(role){
 const s=M.fresh();s.route701={messages:[],employment702:{paid:1000},office706:{paid:1000,day:1,trace:['channel:A:direct','room:A:ritsa-202','gross:A:7200','net:A:7200','payment:A:advance','advance:A:2160','terms:A:direct','confirm:A','channel:B:portal','room:B:ritsa-201','gross:B:9600','net:B:8160','payment:B:portal','advance:B:9600','terms:B:portal','confirm:B','channel:C:agency','room:C:global-205','gross:C:12600','net:C:11340','payment:C:invoice','advance:C:0','terms:C:agency','confirm:C','audit']},marketing708:{paid:1000,day:1,hotel:'ritsa',offer:'regular',allocation:{search:4000,social:2000,portal:2000}},purchase709:{paid:1000,trace:['select:linen:b','select:amenity:b','select:clean:b','defer:decor','order','claim:linen','replace:linen','accept:linen','accept:amenity','accept:clean','audit']},accounts7010:{paid:1000,trace:[]},legal7011:{paid:1000,trace:[]},career7014:{phase:'hub',stats:{[role]:{trained:true,shifts:0,daily:0,expandedDaily:0,earned:0,rep:70,cost:0,benefit:0,risk:0,lastRisk:0}},history:[],role:null,shift:null}};M.live7016Init(s);return s
}
const choose=(q)=>q.choices.slice().sort((a,b)=>(b.rep-10*b.risk)-(a.rep-10*a.risk))[0];
function run(role,wait=false,mode='daily47'){
 const s=fixture(role),events=[];const apply=(kind,choice)=>{const event={t:'career7014',day:s.day,kind,choice};M.step(s,event);events.push(event)};
 apply('start',mode+':'+role);
 const sh=s.route701.career7014.shift;
 assert(sh.plan.length>=3&&sh.plan.length<=6);
 if(mode!=='daily47'){
  assert(!sh.timeline7047);for(const q of sh.plan)apply('choose',q.id+':'+choose(q).id);apply('submit','finish');return s;
 }
 const initial=structuredClone(sh);assert.equal(M.career7047View(sh).open,2);assert.equal(M.career7047View(sh).elapsed,0);assert(sh.plan.length>=5);
 const future=sh.plan[2];assert.throws(()=>M.step(s,{t:'career7014',day:s.day,kind:'choose',choice:future.id+':'+choose(future).id}),/ещё не поступила/);
 assert.throws(()=>M.step(s,{t:'career7014',day:s.day,kind:'submit',choice:'finish'}));
 if(wait)for(let k=0;k<16;k++)apply('wait7047','15');
 while(M.career7047View(sh).done<sh.plan.length){
  const v=M.career7047View(sh),open=v.items.filter(z=>z.available&&!z.finished);
  if(!open.length){apply('wait7047','next');continue}
  const choice=open.slice().sort((a,b)=>a.due-b.due)[0],q=sh.plan.find(q=>q.id===choice.id),c=choose(q);
  const old=sh.timeline7047.elapsed;apply('choose',q.id+':'+c.id);
  assert(sh.timeline7047.elapsed>old);assert.equal(sh.timeline7047.resolved[q.id].start,old);
  assert.throws(()=>M.step(s,{t:'career7014',day:s.day,kind:'choose',choice:q.id+':'+c.id}));
 }
 let estimate=M.career7014View(s).work,timing=M.career7047View(sh);assert.equal(estimate.done,sh.plan.length);
 const oldCash=s.cash;apply('submit','finish');assert(s.route701.career7014.shift.paid>0);assert.equal(s.cash,oldCash+s.route701.career7014.shift.paid);
 assert.throws(()=>M.step(s,events.at(-1)));
 let replay=fixture(role);for(const ev of events)M.step(replay,ev);assert.equal(JSON.stringify(replay),JSON.stringify(s));
 assert.equal(s.route701.career7014.history.at(-1).timing.late,timing.late);
 if(wait){assert(timing.late>0);assert(Object.values(sh.timeline7047.resolved).some(z=>z.lateCost>0))}
 const qa=fixture(role);M.step(qa,{t:'career7014',day:qa.day,kind:'start',choice:'daily47:'+role});
 return {estimate,timing,salary:sh.paid,initial,qa};
}
const roles=['admin','maid','houseman','tech','booking','marketing','purchase','accounts','legal','waiter','cook','hr','security','manager','director','ceo','spa'];
let data={};for(const role of roles){let on=run(role),late=run(role,true);assert(late.estimate.cost>on.estimate.cost);assert(late.estimate.rep<on.estimate.rep);assert(late.salary<=on.salary);data[role]=on.qa;console.log(role,on.initial.plan.length+' tasks',on.timing.elapsed+'min',on.timing.late+' late',late.timing.late+' after waiting');}
run('booking',false,'daily45');run('maid',false,'daily17');
if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(data));
console.log('PASS 17 professions: simultaneous tasks, timed arrivals, deadlines, waiting loss, replay, one salary, legacy modes.');
