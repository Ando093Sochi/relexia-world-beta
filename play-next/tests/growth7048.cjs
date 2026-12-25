const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),path=require('path');
const h=fs.readFileSync(path.resolve(__dirname,'../index.html'),'utf8'),start=h.indexOf('const RW39=(()=>'),end=h.indexOf('</script>',start);
const src=h.slice(start,end).replace('return {route701,','return {career7047Timeline,career7047View,career7047Extra,live7016Init,career7014Estimate,career7048Promotion,career7048View,career7048Questions,career7016RankLevel,route701,');
const M=vm.runInNewContext(src+';RW39',{structuredClone,window:{},console});
function fixture(role){
 const s=M.fresh();s.route701={messages:[],employment702:{paid:1000},office706:{paid:1000,day:1,trace:['channel:A:direct','room:A:ritsa-202','gross:A:7200','net:A:7200','payment:A:advance','advance:A:2160','terms:A:direct','confirm:A','channel:B:portal','room:B:ritsa-201','gross:B:9600','net:B:8160','payment:B:portal','advance:B:9600','terms:B:portal','confirm:B','channel:C:agency','room:C:global-205','gross:C:12600','net:C:11340','payment:C:invoice','advance:C:0','terms:C:agency','confirm:C','audit']},marketing708:{paid:1000,day:1,hotel:'ritsa',offer:'regular',allocation:{search:4000,social:2000,portal:2000}},purchase709:{paid:1000,trace:['select:linen:b','select:amenity:b','select:clean:b','defer:decor','order','claim:linen','replace:linen','accept:linen','accept:amenity','accept:clean','audit']},accounts7010:{paid:1000,trace:[]},legal7011:{paid:1000,trace:[]},career7014:{phase:'hub',stats:{[role]:{trained:true,shifts:0,daily:0,expandedDaily:0,earned:0,rep:70,cost:0,benefit:0,risk:0,lastRisk:0}},history:[],role:null,shift:null}};M.live7016Init(s);return s
}
const choose=q=>q.choices.slice().sort((a,b)=>(b.rep-b.risk*20)-(a.rep-a.risk*20))[0];
function fixtureEvents(role){
 const s=fixture(role),events=[];const apply=(kind,choice)=>{const event={t:'career7014',day:s.day,kind,choice};M.step(s,event);events.push(event)};
 const shift=(mode='daily48',bad=false)=>{
  apply('start',mode+':'+role);const sh=s.route701.career7014.shift;
  while(M.career7047View(sh).done<sh.plan.length){const v=M.career7047View(sh),open=v.items.filter(z=>z.available&&!z.finished).sort((a,b)=>a.due-b.due);
   if(!open.length){apply('wait7047','next');continue}
   const q=sh.plan.find(q=>q.id===open[0].id),c=bad?(q.choices.find(c=>c.rep<0&&c.risk>0)||q.choices[0]):choose(q);apply('choose',q.id+':'+c.id);
  }
  apply('submit','finish');return sh;
 };
 const dev=()=>M.career7048View(s),promo=()=>M.career7048Promotion(s,role),hub=()=>apply('hub','hub');
 return {s,events,apply,shift,dev,promo,hub}
}
const roles=['admin','maid','houseman','tech','booking','marketing','purchase','accounts','legal','waiter','cook','hr','security','manager','director','ceo','spa'];
for(const role of roles){
 const f=fixtureEvents(role);const sh=f.shift();assert(sh.developmentGain.points>0);assert(f.dev().roles[role].points===sh.developmentGain.points);assert.equal(M.career7016RankLevel(f.s,role),0);assert.equal(f.promo().ready,false);assert(M.career7048Questions(f.s,role,1).length===3);
}
function campaign(role,failFirst=false){
 const f=fixtureEvents(role);let pointGain=0;
 for(let n=0;n<3;n++){if(n)f.hub();let sh=f.shift();pointGain+=sh.developmentGain.points}
 assert.equal(f.dev().roles[role].points,pointGain);assert.equal(M.career7016RankLevel(f.s,role),0,'no automatic promotion');
 assert(f.promo().ready,JSON.stringify(f.promo()));const candidate=structuredClone(f.s),cash=f.s.cash,oldPay=M.career7014View(f.s).stats[role].pay;
 function interview(fail){
  f.apply('develop7048','start:'+role);const it=f.dev().interview;
  assert.throws(()=>M.step(f.s,{t:'career7014',day:f.s.day,kind:'develop7048',choice:'answer:'+it.questions[1].id+':'+it.questions[1].choices[0].id}));
  for(const q of it.questions){const c=fail?q.choices.find(x=>x.rep<0||x.risk>0):q.choices.find(x=>x.rep>0&&x.risk===0);assert(c);f.apply('develop7048','answer:'+q.id+':'+c.id)}
  assert.equal(f.dev().interview.status,fail?'failed':'passed');assert.equal(f.s.cash,fail?cash:f.s.cash);
  assert.throws(()=>M.step(f.s,{t:'career7014',day:f.s.day,kind:'develop7048',choice:'start:'+role}));
 }
 if(failFirst){interview(true);assert.equal(M.career7016RankLevel(f.s,role),0);f.hub();f.shift();assert(f.promo().ready)}
 const priorCash=f.s.cash;interview(false);assert.equal(f.s.cash,priorCash);assert.equal(M.career7016RankLevel(f.s,role),1);
 assert(M.career7014View(f.s).stats[role].pay>=oldPay+200);
 const promoted=structuredClone(f.s);
 f.hub();const senior=f.shift();assert(senior.plan.some(q=>q.title.startsWith('Контроль команды:'))||senior.plan.length===6);assert(senior.bonus>=200);
 let replay=fixture(role);for(const ev of f.events)M.step(replay,ev);assert.equal(JSON.stringify(replay),JSON.stringify(f.s));
 return {candidate,promoted,final:f.s};
}
const maid=campaign('maid',true),booking=campaign('booking'),manager=campaign('manager');
const top=fixtureEvents('booking');for(let i=0;i<8;i++){if(i)top.hub();top.shift();if(i===2){top.apply('develop7048','start:booking');for(const q of top.dev().interview.questions)top.apply('develop7048','answer:'+q.id+':'+q.choices.find(c=>c.rep>0&&c.risk===0).id)}}
assert.equal(M.career7016RankLevel(top.s,'booking'),1);assert(top.promo().ready);top.apply('develop7048','start:booking');for(const q of top.dev().interview.questions)top.apply('develop7048','answer:'+q.id+':'+q.choices.find(c=>c.rep>0&&c.risk===0).id);assert.equal(M.career7016RankLevel(top.s,'booking'),2);assert(top.promo().max);
const prior=fixtureEvents('maid');for(let i=0;i<3;i++){if(i)prior.hub();prior.shift('daily47')}const oldGrade=M.career7016RankLevel(prior.s,'maid'),oldWallet=prior.s.cash;prior.apply('develop7048','open');assert.equal(M.career7016RankLevel(prior.s,'maid'),oldGrade);assert.equal(prior.s.cash,oldWallet);assert(prior.dev().roles.maid.points>0);
const low=fixtureEvents('maid');const poor=low.shift('daily48',true);assert(poor.developmentGain.points<booking.final.route701.career7014.shift.developmentGain.points);assert.equal(low.promo().ready,false);
if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify({booking:booking.candidate,maid:maid.candidate,manager:manager.candidate,promoted:booking.promoted}));
console.log('PASS all 16 skill ledgers, evidence-based prerequisite, failed/retried interview, promotion/pay, senior responsibility and exact replay.');
