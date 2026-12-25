/* Native end-to-end progression. No money or progression injected into state.
 * Use --fixture /path.json (or a positional path) to save journals for browser QA. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const path=require('node:path'),os=require('node:os'),cp=require('node:child_process');
const root=path.join(__dirname,'../..'),html=fs.readFileSync(path.join(root,'play-next/index.html'),'utf8');
const start=html.indexOf('const RW39=(()=>'),end=html.indexOf('</script>',start);
const M=vm.runInNewContext(html.slice(start,end)+';RW39',{structuredClone,window:{},console});
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'rw7066-')),prefix=path.join(temp,'legacy'),intro=path.join(temp,'intro.json');
try {
 cp.execFileSync(process.execPath,['--test','--test-name-pattern=15 · independent complete campaign','campaign/recovery.test.cjs'],{cwd:root,env:{...process.env,SELF_QA_FIXTURE:prefix}});
 cp.execFileSync(process.execPath,[path.join(__dirname,'story7065.cjs'),intro],{cwd:root});
 const legacy=JSON.parse(fs.readFileSync(prefix+'-final.json','utf8')).events;
 const legacyState=M.replay(legacy);
 assert.deepEqual(JSON.parse(JSON.stringify(M.foundationView(legacyState).campaign)),{done:15,total:15,free:true});
 const events=JSON.parse(fs.readFileSync(intro,'utf8')).after;
 let s=M.replay(events);
 const snapshots={}, chapters=[], seen=new Set(), totals={events:0,main:0,side:0};
 let prev=0;
 function snap(label){snapshots[label]={events:structuredClone(events),day:s.day,cash:s.cash,route:M.route701(s),campaign:JSON.parse(JSON.stringify(M.foundationView(s).campaign)),next:M.foundationView(s).available.find(x=>x.type==='main')?.id||null};}
 function send(e){
  const copy=structuredClone(s),oldCash=s.cash;
  s=M.step(copy,structuredClone(e));events.push(e);totals.events++;
  assert(Number.isSafeInteger(s.cash)&&s.cash>=0,'valid wallet after '+JSON.stringify(e));
  const n=M.foundationView(s).campaign.done;
  assert(n>=prev&&n<=prev+1,'chapter progression must be monotonic');
  if(n>prev){prev=n;chapters.push(n);snap('end'+n);}
  if(e.t==='shift44')assert(s.cash>oldCash,'paid shift');
 }
 const op=(t,kind,x={})=>send({t,kind,day:s.day,...x});
 function choose(id,choice){
  const scene=M.foundationView(s).available.find(x=>x.id===id);
  assert(scene,'not available: '+id+' / day '+s.day+' / route '+M.route701(s));
  assert(scene.options.some(x=>x.id===choice),'not offered: '+id+' / '+choice);
  seen.add(id);totals[scene.type==='main'?'main':'side']++;
  op('story449','choose636',{id,variant:scene.variant,choice});
  assert.equal(s.foundation.done[id].choice,choice);
 }
 const day=()=>send({t:'day'});
 function shift(role){
  if(s.career.role!==role)send({t:'hire43',role});
  const r=M.careerRole(role);
  send({t:'shift44',role,rules:52,answers:M.workGame44(s,r)[2].map((x,i)=>M.order52(s,r,i)||x[3])});
 }
 assert.equal(M.route701(s),'life.day');assert(s.route701.employment702.finished);assert(s.route701.employment702.paid>0);
 assert.equal(s.route701.office706.phase,'finished');assert(s.route701.office706.paid>0);
 snap('afterEmploymentAndBooking');
 choose('life.day','go');op('story449','personal632',{id:'arrival',choice:'help'});
 day();choose('life.plan','career');
 op('mentor701','sofia',{choice:'help'});choose('friends.sea','yes');
 op('mentor701','denis',{choice:'share'});choose('friends.road','route');
 day();day();choose('friends.circle','solo');choose('money.start','job');
 day();shift('admin');choose('money.receipt','hold');choose('money.audit','review');choose('money.path','job');
 assert.equal(M.route701(s),'experience');
 for(let i=1;i<8;i++){day();shift('admin');}
 assert.equal(s.career.counts.admin,8);assert.equal(M.route701(s),'lead');
 day();const paid=M.step(structuredClone(s),{t:'personal399',kind:'study',day:s.day,id:'business'});assert.equal(paid.cash,s.cash-600,'legacy paid training preserved');const beforeCourse=s.cash;op('personal399','studyEmployer',{id:'business'});assert.equal(s.cash,beforeCourse,'mandatory employer training is free');op('mentor701','promotion',{choice:'accept'});
 day();shift('manager');
 assert.equal(M.route701(s),'open');snap('start4');
 const start4=legacy.findIndex(x=>x.id==='sea.off');assert(start4>0);
 // Use prior verified decisions and re-evaluate native variants, fares, mission answers and shift answers
 // from the actual current date and profile. Never copy old state, balances, access or career.
 for(const old of legacy.slice(start4)){
  if(old.t==='story449'&&old.kind==='choose636'){
   if(old.id==='heritage.path')snap('start15');
   if(old.id==='heritage.choice')snap('beforeFinalChoice');
   if(old.id==='heritage.end')snap('beforeFinale');
   choose(old.id,old.choice);
  } else if(old.t==='journey339'&&old.kind==='mission'){
   const mission=M.journey339Mission(s);assert(mission.ready);
   op(old.t,old.kind,{index:mission.index,answer:mission.ok});
  } else if(old.t==='journey330'&&old.kind==='choose'&&s.journey330.path===old.path)continue;
  else if(old.t==='hire43'){if(s.career.role!==old.role)send(old);}
  else if(old.t==='shift44')shift(old.role);
  else send({...old,...(old.day?{day:s.day}:{})});
 }
 assert.deepEqual(chapters,Array.from({length:15},(_,i)=>i+1));
 assert.equal(s.foundation.outlook643.ending,'newlife');
 assert.equal(M.foundationView(s).campaign.free,true);snap('afterFinale');
 assert.equal(JSON.stringify(s),JSON.stringify(M.replay(events)));
 for(const [label,snapshot] of Object.entries(snapshots)){
  const replay=M.replay(snapshot.events);
  assert.equal(replay.cash,snapshot.cash,label);
  assert.equal(M.foundationView(replay).campaign.done,snapshot.campaign.done,label);
  assert.equal(M.route701(replay),snapshot.route,label);
 }
 const out={base:'70.65',legacy:{events:legacy.length,day:legacyState.day,cash:legacyState.cash,campaign:JSON.parse(JSON.stringify(M.foundationView(legacyState).campaign))},modern:{events:events.length,day:s.day,cash:s.cash,campaign:JSON.parse(JSON.stringify(M.foundationView(s).campaign)),ending:s.foundation.outlook643.ending,chapters,chosenMainAfterIntro:totals.main,chosenSideAfterIntro:totals.side,uniqueAfterIntro:seen.size,initialSceneHistory:JSON.parse(JSON.stringify(M.replay(JSON.parse(fs.readFileSync(intro,'utf8')).after).foundation.history)).length},snapshots};
 const filename=process.argv[2]==='--fixture'?process.argv[3]:process.argv[2];
 if(filename)fs.writeFileSync(filename,JSON.stringify(out));
 console.log('PASS native legacy and modern complete campaign; '+JSON.stringify({...out, snapshots:Object.keys(snapshots)}));
}finally{fs.rmSync(temp,{recursive:true,force:true});}
