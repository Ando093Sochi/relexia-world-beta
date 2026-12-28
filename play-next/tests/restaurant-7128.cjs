const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8'),a=html.indexOf('const RW39=(()=>'),b=html.indexOf('</script>',a),M=vm.runInNewContext(html.slice(a,b)+';RW39',{structuredClone,window:{},console});const test=function critical(M,assert){
 for(const hotel of ['global','lazur']){
  const log=[{t:'start330'},{t:'journey330',kind:'choose',day:1,path:'team'}];let s=M.replay(log);
  const event=(t,kind,choice)=>({t,kind,choice,day:s.day});
  const go=(t,k,c)=>{const e=event(t,k,c);s=M.step(s,e);log.push(e)};
  const bad=(t,k,c)=>assert.throws(()=>M.step(JSON.parse(JSON.stringify(s)),event(t,k,c)));
  const intro=(k,c)=>go('restaurant7128',k,c),work=(k,c)=>go('restaurant7126',k,c);
  let cash=s.cash;
  bad('restaurant7128','hotel',hotel);intro('office','enter');assert.equal(s.restaurant7128.phase,'office');bad('restaurant7128','arrive','yes');intro('hotel',hotel);assert.equal(s.restaurant7128.phase,'travel');intro('arrive','yes');assert.equal(s.restaurant7128.phase,'manager');intro('meet','yes');assert.equal(s.restaurant7126.hotel,hotel);assert.equal(s.restaurant7126.route,'waiter_alacarte');
  assert.equal(s.cash,cash);work('terms','yes');work('uniform','get');bad('restaurant7126','start','shift');intro('brief','yes');work('start','shift');
  for(let i=1;i<=7;i++){const t=M.restaurant7126View(s).task;assert.equal(t.id,'waiter_buffet-D'+i);bad('restaurant7126','close','finish');work('answer',String(t.opts.find(o=>o.correct).id));for(let j=0;j<3;j++)work('step',String(j));work('close','finish');if(i<7){assert.equal(s.cash,cash);assert.equal(s.restaurant7126.completed.length,0);assert.equal(s.restaurant7126.active.buffetIndex,i)}}
  const x=s.restaurant7126;assert.ok(x.buffetReceipt7128.pay>0);assert.equal(s.cash-cash,x.buffetReceipt7128.pay);assert.equal(x.buffetReceipt7128.cases.length,7);assert.equal(x.completed.length,0);bad('restaurant7126','start','shift');bad('restaurant7128','alacarte','yes');bad('restaurant7126','close','finish');
  const day={t:'day'};s=M.step(s,day);log.push(day);bad('restaurant7126','start','shift');intro('alacarte','yes');work('start','shift');assert.equal(M.restaurant7126View(s).task.id,'waiter_alacarte-D1');assert.equal(M.replay(log).cash,s.cash);assert.equal(JSON.stringify(M.replay(log).restaurant7126),JSON.stringify(s.restaurant7126));
 }
 return true;
};test(M,assert);console.log('PASS both hotels, office, transfer, manager, seven buffet cases, one wage, next-day à la carte and replay');
