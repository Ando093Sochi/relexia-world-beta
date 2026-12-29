const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8'),a=html.indexOf('const RW39=(()=>'),b=html.indexOf('</script>',a),M=vm.runInNewContext(html.slice(a,b)+';RW39',{structuredClone,window:{},console});
function play(errors,rate=true){
 const log=[{t:'start330'},{t:'journey330',kind:'choose',day:1,path:'team'}];let s=M.replay(log);const go=(t,k,c)=>{const e={t,kind:k,choice:c,day:s.day};s=M.step(s,e);log.push(e)};
 for(const [k,c] of [['office','enter'],['hotel','lazur'],['arrive','yes'],['meet','yes']])go('restaurant7128',k,c);
 go('restaurant7126','terms','yes');go('restaurant7126','uniform','get');go('restaurant7128','brief','yes');go('restaurant7126','start','shift');const cash=s.cash;
 const view=()=>M.restaurant7126View(s),answer=(ok)=>{const q=view().scene7137;go('restaurant7134',q.kind,q.options.find(o=>o.correct===ok).id);go('restaurant7134','continue','ack')};
 for(let i=0;i<7;i++){for(let j=0;j<3;j++){if(i===0&&j===0)for(let k=0;k<errors;k++)answer(false);answer(true);}go('restaurant7126',rate?'close7138':'close','finish');}
 assert.equal(s.cash-cash,s.restaurant7126.buffetReceipt7128.pay);assert.equal(M.replay(log).cash,s.cash);
 if(!rate){assert.equal(s.restaurant7126.assessment7138,undefined);return;}
 const r=s.restaurant7126.assessment7138;assert.equal(r.errors,errors);assert.equal(r.answers,21+errors);assert.equal(r.tasks,7);assert.equal(r.rep,errors===0?5:errors<=2?3:errors<=4?1:errors<=7?-2:-5);assert.equal(r.after,70+r.rep);assert.equal(s.restaurant7138Career.waiter.rep,r.after);assert.equal(M.replay(log).restaurant7126.assessment7138.errors,errors);assert.equal(s.restaurant7126.assessments7138.length,1);assert.throws(()=>M.step(s,{t:'restaurant7126',kind:'close7138',day:s.day,choice:'finish'}));assert.equal(!!s.restaurant7126.review7138,errors>=8);
 if(errors>=8){const q=view().review7138;assert.equal(q.id,'waiter_buffet-D1');assert.equal(view().canStart,false);assert.throws(()=>M.step(s,{t:'restaurant7126',kind:'review7138',day:s.day,choice:String(q.options.find(o=>o.correct).id)}));}
}
for(const n of [0,1,2,3,4,5,7,8,12])play(n);play(8,false);console.log('PASS assessment thresholds, accumulated errors, legacy wages, replay and no double pay');