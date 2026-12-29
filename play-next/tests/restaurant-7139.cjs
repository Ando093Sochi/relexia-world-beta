const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8'),a=html.indexOf('const RW39=(()=>'),b=html.indexOf('</script>',a),M=vm.runInNewContext(html.slice(a,b)+';RW39',{structuredClone,window:{},console});
for(const hotel of ['lazur','global']){
 const log=[{t:'start330'},{t:'journey330',kind:'choose',day:1,path:'team'}];let s=M.replay(log);
 const go=(t,k,c)=>{const e={t,kind:k,choice:c,day:s.day};s=M.step(s,e);log.push(e)};
 const work=(k,c)=>go('restaurant7126',k,c),coach=(k,c)=>go('restaurant7134',k,c),view=()=>M.restaurant7126View(s);
 const day=()=>{const e={t:'day'};s=M.step(s,e);log.push(e)};
 const rep=()=>s.route701?.career7014?.stats?.waiter?.rep??s.restaurant7138Career?.waiter?.rep??70;
 const clamp=n=>Math.max(0,Math.min(100,n));
 for(const [k,c] of [['office','enter'],['hotel',hotel],['arrive','yes'],['meet','yes']])go('restaurant7128',k,c);
 work('terms','yes');work('uniform','get');go('restaurant7128','brief','yes');work('start','shift');
 for(let i=0;i<7;i++){const t=view().task;work('answer',String(t.opts.find(o=>o.correct).id));for(let j=0;j<3;j++)work('step',String(j));work('close','finish')}
 day();go('restaurant7128','alacarte','yes');
 function choose(scene,correct,expected){
  const before=rep(),steps=s.restaurant7126.active?.steps,cash=s.cash;
  const option=scene.options.find(o=>o.correct===correct);
  coach(scene.kind,option.id);
  const f=s.restaurant7126.coach7134;assert.equal(f.correct,correct);
  assert.equal(rep(),clamp(before+expected));assert.equal(f.rep7139.delta,rep()-before);
  assert.equal(s.cash,cash);
  assert.throws(()=>M.step(structuredClone(s),{t:'restaurant7134',kind:scene.kind,choice:option.id,day:s.day}));
  assert.equal(M.replay(log).restaurant7126.coach7134.rep7139.after,rep());
  coach('continue','ack');if(!correct&&steps!==undefined){assert.equal(s.restaurant7126.active.steps,steps);assert.equal(view().scene7137.prompt,scene.prompt)}
 }
 for(let i=1;i<=7;i++){
  if(i===3){
   for(const d of view().dishes){work('study',d.id);const c=d.options[hotel].findIndex(o=>o.correct);coach('menuAnswer7139',d.id+':'+c);assert.equal(s.restaurant7126.coach7134.correct,true);coach('continue','ack');work('record',d.id)}
   work('examStart','start');let q=view().examQuestion,before=rep();
   coach('examAnswer7139',q.id+'|'+q.options.find(o=>!o.correct).id);assert.equal(rep(),clamp(before-1));coach('continue','ack');assert.equal(s.restaurant7126.exam.status,'failed');
   work('examRetry','retry');
   for(let j=0;j<4;j++){q=view().examQuestion;coach('examAnswer7139',q.id+'|'+q.options.find(o=>o.correct).id);coach('continue','ack')}
   assert.equal(s.restaurant7126.exam.status,'passed');
  }
  work('start','shift');const initial=view().scene7137;
  assert.equal(initial?.kind,'decision7139','à la carte must have a real branching scene');
  assert.equal(view().task.id,'waiter_alacarte-D'+i);
  const startRep=rep(),before=s.cash;
  if(i===1){
   choose(initial,false,-2);
   const attempts=s.restaurant7126.active.errors7138;work('abandon','stop');work('start','shift');
   assert.equal(s.restaurant7126.active.errors7138,attempts);
  }
  choose(initial,true,1);
  assert.equal(s.restaurant7126.active.steps,1);
  for(let j=1;j<=2;j++){
   const scene=view().scene7137;assert.equal(scene.kind,'action7139');assert.equal(scene.options.length,3);assert.equal(scene.options.filter(o=>o.correct).length,1);assert.notEqual(scene.prompt,initial.prompt);
   if(i===2&&j===1)choose(scene,false,-1);
   choose(scene,true,1);
  }
  assert.equal(view().scene7137.kind,'done');assert.equal(s.cash,before);
  const wage=s.restaurant7126.active.wage,answerChange=rep()-startRep;
  work('close7138','finish');assert.equal(s.cash-before,wage);
  assert.equal(s.restaurant7126.assessment7138.errors,i<=2?1:0);
  assert.equal(s.restaurant7126.assessment7138.answerChange7139,answerChange);
  assert.equal(M.replay(log).cash,s.cash);
  assert.deepEqual(JSON.parse(JSON.stringify(M.replay(log).restaurant7126)),JSON.parse(JSON.stringify(s.restaurant7126)));
  if(i<7)day();
 }
 assert.equal(s.restaurant7126.completed.length,7);
 console.log('PASS 71.39 seven à la carte shifts, retries, immediate reputation, menu, exam, abandonment, replay and pay: '+hotel);
}
