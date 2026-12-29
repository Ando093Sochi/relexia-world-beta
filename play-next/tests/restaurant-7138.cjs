const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8'),a=html.indexOf('const RW39=(()=>'),b=html.indexOf('</script>',a),M=vm.runInNewContext(html.slice(a,b)+';RW39',{structuredClone,window:{},console});

function run(errors,old=false){
 const log=[{t:'start330'},{t:'journey330',kind:'choose',day:1,path:'team'}];let s=M.replay(log);const go=(t,k,c)=>{const e={t,kind:k,choice:c,day:s.day};s=M.step(s,e);log.push(e)};
 for(const [k,c] of [['office','enter'],['hotel','lazur'],['arrive','yes'],['meet','yes']])go('restaurant7128',k,c);
 go('restaurant7126','terms','yes');go('restaurant7126','uniform','get');go('restaurant7128','brief','yes');go('restaurant7126','start','shift');const cash=s.cash,wage=s.restaurant7126.active.wage;
 const view=()=>M.restaurant7126View(s);
 function choose(scene,correct){const o=scene.options.find(o=>o.correct===correct);go('restaurant7134',scene.kind,o.id);go('restaurant7134','continue','ack');}
 for(let i=0;i<7;i++){
  const initial=view().scene7137;
  if(i===0)for(let j=0;j<errors;j++)choose(initial,false);
  choose(initial,true);for(let j=1;j<=2;j++)choose(view().scene7137,true);
  assert.equal(s.cash,cash);
  if(i===3){const reload=M.replay(log);assert.equal(reload.restaurant7126.quality7138.errors,errors);}
  go('restaurant7126',old?'close':'close7138','finish');
 }
 assert.equal(s.cash-cash,wage);assert.equal(M.replay(log).cash,s.cash);
 if(old){assert.equal(s.restaurant7126.lastRating7138,undefined);return;}
 const r=s.restaurant7126.lastRating7138;assert.equal(r.errors,errors);assert.equal(r.tasks,7);assert.equal(r.pay,wage);assert.equal(s.restaurantCareer7138.waiter.rep,70+r.repDelta);assert.equal(r.attempts,21+errors);
 assert.throws(()=>M.step(structuredClone(s),{t:'restaurant7126',kind:'close7138',choice:'finish',day:s.day}));
 assert.equal(M.replay(log).restaurant7126.lastRating7138.errors,errors);
 if(errors>=8){const review=s.restaurant7126.review7138;assert.ok(review.questions.length);assert.equal(review.index,0);go('restaurant7134','review7138','0|'+review.questions[0].options.findIndex(o=>!o.correct));assert.equal(s.restaurant7126.review7138.index,0);assert.ok(s.restaurant7126.review7138.feedback);for(let i=0;i<review.questions.length;i++){go('restaurant7134','review7138',i+'|'+review.questions[i].options.findIndex(o=>o.correct));}assert.equal(s.restaurant7126.review7138.index,review.questions.length);assert.equal(s.cash-cash,wage);}
 return r.repDelta;
}
assert.deepEqual([0,1,2,3,4,5,7,8].map(n=>run(n)),[5,3,3,1,1,-2,-2,-5]);run(8,true);console.log('PASS assessment thresholds, legacy saves, exactly one wage and review');
