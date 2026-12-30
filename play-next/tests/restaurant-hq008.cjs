const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8'),a=html.indexOf('const RW39=(()=>'),b=html.indexOf('</script>',a),M=vm.runInNewContext(html.slice(a,b)+';RW39',{structuredClone,window:{},console});
const label='Уточнить состав блюда и риск попадания аллергена',explanation=/общую посуду|общей посуд[ыу]/;
function prepare(hotel){
 let log=[{t:'start330'},{t:'journey330',kind:'choose',day:1,path:'team'}],s=M.replay(log);
 const go=(t,k,c)=>{const e={t,kind:k,choice:c,day:s.day};s=M.step(s,e);log.push(e)};
 const native=(k,c)=>go('restaurant7126',k,c),coach=(k,c)=>go('restaurant7134',k,c),view=()=>M.restaurant7126View(s);
 native('select',hotel+':waiter_alacarte');native('terms','yes');native('uniform','get');
 for(let i=0;i<5;i++){
  if(i===2){for(const d of view().dishes){native('study',d.id);native('menuAnswer',d.id+':'+d.options[hotel].findIndex(o=>o.correct));native('record',d.id)}native('examStart','start');for(let j=0;j<4;j++){let q=view().examQuestion;if(q.id==='milk'){assert.equal(q.options.find(o=>o.correct).label,label);assert.match(q.feedback,explanation);}native('examAnswer',q.id+'|'+q.options.find(o=>o.correct).id)}}
  native('start','shift');const t=view().task;native('answer',String(t.opts.find(o=>o.correct).id));for(let j=0;j<3;j++)native('step',String(j));native('close','finish');s=M.step(s,{t:'day'});log.push({t:'day'});
 }
 native('start','shift');assert.equal(view().task.id,'waiter_alacarte-D6');
 coach('decision7139',view().scene7137.options.find(o=>o.correct).id);coach('continue','ack');
 return {M,get s(){return s},log,native,coach,view};
}
function verify(hotel){
 let p=prepare(hotel);let q=p.view().scene7137;assert.equal(q.kind,'action7137');assert.equal(q.options.find(o=>o.correct).label,label);assert.match(q.reason,explanation);assert.match(q.positive,explanation);
 let cash=p.s.cash,rep=p.s.restaurant7138Career.waiter.rep,old=p.s.restaurant7126.active.steps;
 for(const wrong of q.options.filter(o=>!o.correct)){
  p.coach('action7139',wrong.id);assert.equal(p.s.restaurant7138Career.waiter.rep,rep-2);rep-=2;
  assert.equal(p.s.restaurant7126.active.steps,old);assert.equal(p.s.cash,cash);assert.match(p.s.restaurant7126.coach7134.reason,explanation);
  assert.throws(()=>M.step(structuredClone(p.s),{t:'restaurant7134',kind:'action7139',choice:wrong.id,day:p.s.day}));
  assert.equal(M.replay(p.log).restaurant7138Career.waiter.rep,rep);
  p.coach('continue','ack');assert.equal(p.view().scene7137.prompt,q.prompt);
 }
 p.coach('action7139',q.options.find(o=>o.correct).id);assert.equal(p.s.restaurant7138Career.waiter.rep,rep+1);assert.match(p.s.restaurant7126.coach7134.positive,explanation);p.coach('continue','ack');
 assert.equal(p.s.restaurant7126.active.steps,old+1);
 p.coach('action7139',p.view().scene7137.options.find(o=>o.correct).id);p.coach('continue','ack');assert.equal(p.s.cash,cash);
 p.native('close7138','finish');assert.equal(p.s.cash-cash,p.s.restaurant7126.completed.at(-1).pay);assert.throws(()=>M.step(structuredClone(p.s),{t:'restaurant7126',kind:'close7138',choice:'finish',day:p.s.day}));
 assert.equal(JSON.stringify(M.replay(p.log).restaurant7126),JSON.stringify(p.s.restaurant7126));assert.equal(M.replay(p.log).cash,p.s.cash);
 console.log('PASS HQ-008 clarity, both wrong answers, reputation, replay and single wage:',hotel);
}
module.exports={prepare,M};if(require.main===module)for(const h of ['global','lazur'])verify(h);
