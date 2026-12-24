const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(process.argv[2]||'play-next/index.html','utf8');
let src=html.split('<script>const RW39=')[1].split('})();\nif(typeof module')[0];
const ctx={structuredClone,window:{},console};
vm.runInNewContext('const RW39='+src.replace('return {route701,','return {career7045Followup,live7016Init,live7016Act,career7016Apply,career7016Case,route701,')+'})(); globalThis.M=RW39;',ctx);
const M=ctx.M;
function fixture(){const s=M.fresh();s.route701={employment702:{paid:1000},office706:{paid:1000},career7014:{phase:'hub',stats:{},history:[],role:null,shift:null}};M.live7016Init(s);return s}
const find=(s,role,match)=>M.career7015Pool(s,1,role).find(q=>match.test(q.title)&&q.choices.some(c=>c.rep<0&&c.risk>0));
function run(bad,legacy=false){
 const s=fixture(),wallet=s.cash,w=M.career7016World(s);
 for(const [id,match] of [['booking',/двой|номер|заезд/i],['maid',/бель|полотен|пододеял/i]]){
  const row=find(s,id,match);assert(row,'actual task not found '+id);
  const choice=row.choices.find(c=>bad?c.rep<0&&c.risk>0:c.rep>0&&c.risk===0);assert(choice);
  const sh={id,day:s.day,followups7045:!legacy,plan:[row],trace:{[row.id]:choice.id}};
  M.career7016Apply(s,sh);M.career7016Apply(s,sh);assert.equal(w.incidents.filter(e=>e.origin?.role===id).length,bad&&!legacy?1:0);
 }
 assert.equal(s.cash,wallet);
 if(!bad||legacy){assert.equal(w.incidents.length,0);return s}
 assert.equal(w.incidents.length,2);
 for(const e of w.incidents){
  let next=M.career7016IncidentInfo(e).role;
  assert.equal(next,'admin'===next?'admin':'maid');
  assert(!M.career7016Pending({...s,day:e.ready-1},next).some(z=>z.id===e.id));
  s.day=e.ready;
  const c=M.career7016Case(s,e,next);assert(c.facts.some(f=>f[0]==='Причина'));
  M.live7016Act(w,e,s.day,'wait','Игрок');assert.equal(e.stage,0);assert(e.loss>0);
  const events=[];
  while(e.status==='open'){
   s.day=e.ready;next=M.career7016IncidentInfo(e).role;events.push(next);
   assert(M.career7016Pending(s,next).some(z=>z.id===e.id));
   if(e.type==='linen7045')assert.equal(e.roomReadiness,'blocked');
   const before=w.spent;
   M.live7016Act(w,e,s.day,'solve','Игрок');
   if(next==='purchase'){assert.equal(w.spent,before);assert(e.invoice>0)}
   if(next==='accounts'){assert.equal(e.invoice,0);assert(e.paidInvoice>0)}
  }
  assert.equal(events.join(','),e.type==='booking7045'?'admin,manager,booking':'maid,manager,purchase,accounts,maid');
  if(e.type==='linen7045')assert.equal(e.roomReadiness,'ready');
  assert.throws(()=>M.live7016Act(w,e,s.day,'solve','Игрок'));
 }
 assert.equal(w.resolved,2);assert.equal(w.spent,10000);assert.equal(w.loss,1500);assert.equal(s.cash,wallet);
 return s
}
const snapshot=s=>JSON.stringify(s);
assert.equal(snapshot(run(true)),snapshot(run(true)));run(false);run(true,true);
console.log('PASS actual source case choice, good/bad/legacy, incident idempotence, next-day visibility, role chain, waiting loss, linen readiness, invoice once, close idempotence, deterministic replay of fixture, player wallet unchanged');

function journalShift(mode,bad){
 const s=fixture();s.route701.messages=[];const journal=[];
 const apply=(kind,choice)=>{const event={t:'career7014',day:s.day,kind,choice};journal.push(event);M.step(s,event)};
 apply('start',mode+':booking');const sh=s.route701.career7014.shift;
 for(const row of sh.plan){const chosen=bad?(row.choices.find(c=>c.rep<0&&c.risk>0)||row.choices[0]):row.choices.find(c=>c.rep>0&&c.risk===0)||row.choices[0];apply('choose',row.id+':'+chosen.id)}
 apply('submit','finish');const result=s.route701.career7014.shift;
 assert(result.paid>0);assert.equal(s.cash,20000+result.paid);
 assert.throws(()=>M.step(s,journal.at(-1)));
 const replay=fixture();replay.route701.messages=[];for(const event of journal)M.step(replay,event);
 assert.equal(snapshot(s),snapshot(replay));
 assert.equal(!!result.followups,bad&&mode==='daily45');
}
journalShift('daily45',true);journalShift('daily45',false);journalShift('daily17',true);
console.log('PASS actual career7014 journal start/choose/submit/replay, old mode, locked submit and wallet reconciliation');
