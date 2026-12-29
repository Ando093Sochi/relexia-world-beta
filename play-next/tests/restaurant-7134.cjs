const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8'),a=html.indexOf('const RW39=(()=>'),b=html.indexOf('</script>',a),M=vm.runInNewContext(html.slice(a,b)+';RW39',{structuredClone,window:{},console});(function critical(M,assert,checkpoint,legacy){
 const cat=M.restaurant7134Catalog();assert.equal(cat.length,49);assert.equal(new Set(cat.map(t=>t.title)).size,49);assert.ok(cat.every(t=>t.reason.length>30&&t.title.length>15&&t.speaker));
 const log=[{t:'start330'},{t:'journey330',kind:'choose',day:1,path:'team'}];let s=M.replay(log),before=s.cash;const go=(t,k,c)=>{const e={t,kind:k,choice:c,day:s.day};s=M.step(s,e);log.push(e)};
 for(const [k,c] of [['office','enter'],['hotel','lazur'],['arrive','yes'],['meet','yes']])go('restaurant7128',k,c);
 go('restaurant7126','terms','yes');go('restaurant7126','uniform','get');go('restaurant7128','brief','yes');go('restaurant7126','start','shift');
 assert.ok(M.restaurant7126View(s).task.title.includes('завтраку'));
 for(let i=0;i<7;i++){
  const t=M.restaurant7126View(s).task,wrong=t.opts.find(o=>!o.correct),right=t.opts.find(o=>o.correct);
  go('restaurant7134','answer',String(wrong.id));assert.equal(s.restaurant7126.coach7134.correct,false);assert.equal(s.restaurant7126.coach7134.solution,right.label);assert.ok(s.restaurant7126.coach7134.reason.length>30);assert.equal(s.restaurant7126.active.answered,false);assert.equal(s.cash,before);
  assert.equal(M.replay(log).restaurant7126.coach7134.selected,wrong.label);
  go('restaurant7134','continue','ack');assert.equal(s.restaurant7126.active.answered,false);
  go('restaurant7134','answer',String(right.id));assert.equal(s.restaurant7126.coach7134.correct,true);go('restaurant7134','continue','ack');assert.equal(s.restaurant7126.active.answered,true);
  go('restaurant7134','step','1');assert.equal(s.restaurant7126.coach7134.correct,false);go('restaurant7134','continue','ack');assert.equal(s.restaurant7126.active.steps,0);
  for(let j=0;j<3;j++){go('restaurant7134','step',String(j));go('restaurant7134','continue','ack')}
  go('restaurant7126','close','finish');if(i<6)assert.equal(s.cash,before);
 }
 assert.equal(s.cash-before,s.restaurant7126.buffetReceipt7128.pay);
 const cut=checkpoint(log);assert.equal(cut.events.length,2);const target=M.replay(cut.events);assert.equal(target.cash,before);assert.equal(target.restaurant7126,undefined);
 let replayed=M.replay([...cut.events,{t:'restaurant7134',kind:'invite',choice:'office',day:target.day}]);assert.equal(M.restaurant7127Priority(replayed),'offer');replayed=M.step(replayed,{t:'restaurant7128',kind:'office',choice:'enter',day:target.day});assert.equal(replayed.restaurant7128.phase,'office');
 assert.equal(M.replay(log).cash,s.cash);assert.equal(M.replay(legacy.events).cash,legacy.cash);
})(M,assert,require('../replay-restaurant-7134.js').checkpoint,require('../../campaign/legacy-639.json'));console.log('PASS 49 titles, explanations, seven wrong answers and retry, sequence errors, one wage, safe checkpoint and old save');