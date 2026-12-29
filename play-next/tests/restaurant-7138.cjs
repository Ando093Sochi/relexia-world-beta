const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8'),a=html.indexOf('const RW39=(()=>'),b=html.indexOf('</script>',a),M=vm.runInNewContext(html.slice(a,b)+';RW39',{structuredClone,window:{},console});
const grade=vm.runInNewContext(html.slice(html.indexOf('function restaurant7138Grade('),html.indexOf('function restaurant7138Track('))+';restaurant7138Grade');
for(const [n,p] of [[0,5],[1,3],[2,3],[3,1],[4,1],[5,-2],[6,-2],[7,-2],[8,-5],[21,-5]])assert.equal(grade(n).rep,p);
function run(errors,legacy){
 const log=[{t:'start330'},{t:'journey330',kind:'choose',day:1,path:'team'}];let s=M.replay(log);const go=(t,k,c)=>{const e={t,kind:k,choice:c,day:s.day};s=M.step(s,e);log.push(e)};
 for(const [k,c] of [['office','enter'],['hotel','lazur'],['arrive','yes'],['meet','yes']])go('restaurant7128',k,c);
 go('restaurant7126','terms','yes');go('restaurant7126','uniform','get');go('restaurant7128','brief','yes');go('restaurant7126','start','shift');const cash=s.cash;
 let rem=errors;
 for(let i=0;i<7;i++){
  const t=M.restaurant7126View(s).task;
  if(legacy&&i===0){go('restaurant7134','answer',String(t.opts.find(o=>!o.correct).id));go('restaurant7134','continue','ack');rem--;}
  while(!s.restaurant7126.active.answered||s.restaurant7126.active.steps<3){const v=M.restaurant7126View(s).scene7137;
   if(rem>0){go('restaurant7134',v.kind,v.options.find(o=>!o.correct).id);assert.equal(s.restaurant7126.coach7134.correct,false);go('restaurant7134','continue','ack');rem--;}
   go('restaurant7134',v.kind,v.options.find(o=>o.correct).id);go('restaurant7134','continue','ack');
  }
  assert.equal(s.cash,cash);go('restaurant7126','close7138','finish');
 }
 const x=s.restaurant7126,r=x.review7138;assert.equal(r.errors,errors);assert.equal(r.tasks,7);assert.equal(r.correct,21);assert.equal(r.delta,grade(errors).rep);assert.equal(r.after,70+r.delta);assert.equal(s.restaurant7138Career.waiter.rep,r.after);assert.equal(s.cash-cash,r.pay);assert.equal(r.pay,x.buffetReceipt7128.pay);assert.equal(M.replay(log).restaurant7126.review7138.errors,errors);assert.equal(M.replay(log).cash,s.cash);
 assert.throws(()=>M.step(s,{t:'restaurant7126',kind:'close7138',choice:'finish',day:s.day}));
 go('restaurant7134','review7138','ack');assert.throws(()=>M.step(s,{t:'restaurant7134',kind:'review7138',choice:'ack',day:s.day}));
 if(errors>=8){assert.ok(r.training.length>0);while(s.restaurant7126.review7138.index<s.restaurant7126.review7138.training.length){const rr=s.restaurant7126.review7138,lesson=rr.training[rr.index],idx=rr.index;go('restaurant7134','training7138',lesson.options.find(o=>!o.correct).id);go('restaurant7134','trainingContinue7138','ack');assert.equal(s.restaurant7126.review7138.index,idx);go('restaurant7134','training7138',lesson.options.find(o=>o.correct).id);go('restaurant7134','trainingContinue7138','ack');assert.equal(s.restaurant7126.review7138.index,idx+1)}}
 assert.equal(s.cash-cash,r.pay);assert.equal(M.replay(log).restaurant7138Career.waiter.rep,r.after);
}
run(0,false);run(4,false);run(9,true);
console.log('PASS performance thresholds, legacy mistakes, full salary, review and remedial training, replay and duplicate protection');