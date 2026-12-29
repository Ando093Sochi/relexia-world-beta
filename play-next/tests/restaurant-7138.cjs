const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8'),a=html.indexOf('const RW39=(()=>'),b=html.indexOf('</script>',a),M=vm.runInNewContext(html.slice(a,b)+';RW39',{structuredClone,window:{},console});
function run(errors,legacy=false){
 const log=[{t:'start330'},{t:'journey330',kind:'choose',day:1,path:'team'}];let s=M.replay(log);const go=(t,k,c)=>{const e={t,kind:k,choice:c,day:s.day};s=M.step(s,e);log.push(e)};
 for(const [k,c] of [['office','enter'],['hotel','lazur'],['arrive','yes'],['meet','yes']])go('restaurant7128',k,c);
 go('restaurant7126','terms','yes');go('restaurant7126','uniform','get');go('restaurant7128','brief','yes');go('restaurant7126','start','shift');const cash=s.cash;
 let left=errors;
 for(let i=0;i<7;i++){
  const t=M.restaurant7126View(s).task;const old=legacy&&i===0;
  if(old){while(left>0){go('restaurant7134','answer',String(t.opts.find(o=>!o.correct).id));go('restaurant7134','continue','ack');left--;}go('restaurant7134','answer',String(t.opts.find(o=>o.correct).id));go('restaurant7134','continue','ack');for(let j=0;j<3;j++){go('restaurant7134','step',String(j));go('restaurant7134','continue','ack');}}
  else {for(let j=0;j<3;j++){const v=M.restaurant7126View(s).scene7137;while(left>0){go('restaurant7134',v.kind,v.options.find(o=>!o.correct).id);assert.equal(s.restaurant7126.active.errors7138,errors-left+1);go('restaurant7134','continue','ack');left--;}go('restaurant7134',v.kind,v.options.find(o=>o.correct).id);go('restaurant7134','continue','ack');}}
  go('restaurant7126','close','finish');
 }
 const r=s.restaurant7126.assessment7138;assert.equal(r.errors,errors);assert.equal(r.tasks,7);assert.equal(s.cash-cash,r.pay);const paid=s.cash;
 assert.equal(r.claimed,false);assert.equal(s.restaurant7126.professionalRep7138,undefined);assert.equal(M.replay(log).restaurant7126.assessment7138.errors,errors);
 go('restaurant7134','assessment7138','ack');const expected=errors===0?5:errors<=2?3:errors<=4?1:errors<=7?-2:-5;assert.equal(s.restaurant7126.professionalRep7138,70+expected);assert.equal(s.restaurant7126.assessment7138.applied,expected);assert.throws(()=>M.step(s,{t:'restaurant7134',kind:'assessment7138',choice:'ack',day:s.day}));
 if(errors>=8){const q=s.restaurant7126.assessment7138.review;go('restaurant7134','training7138',q.options.find(o=>!o.correct).id);go('restaurant7134','trainingAck7138','ack');assert.equal(s.restaurant7126.assessment7138.trainingDone,false);go('restaurant7134','training7138',q.options.find(o=>o.correct).id);go('restaurant7134','trainingAck7138','ack');assert.equal(s.restaurant7126.assessment7138.trainingDone,true);}
 assert.equal(s.cash,paid);const reload=M.replay(log);assert.equal(reload.cash,paid);assert.equal(reload.restaurant7126.professionalRep7138,70+expected);assert.equal(reload.restaurant7126.assessment7138.trainingDone,true);
}
for(const n of [0,1,2,3,4,5,7,8,10])run(n);run(4,true);
console.log('PASS all rating boundaries, legacy mistakes, one payout and reputation, remedial training, replay');