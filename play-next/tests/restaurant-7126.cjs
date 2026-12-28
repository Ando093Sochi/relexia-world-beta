
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8'),a=html.indexOf('const RW39=(()=>'),b=html.indexOf('</script>',a),M=vm.runInNewContext(html.slice(a,b)+';RW39',{structuredClone,window:{},console});
const old=require('../../campaign/legacy-639.json');assert.equal(M.replay(old.events).cash,old.cash);
const base=[{t:'start330'},{t:'journey330',kind:'choose',day:1,path:'team'}];
for(const [hotel,route] of [['global','waiter_alacarte'],['global','waiter_buffet'],['global','cook'],['lazur','waiter_alacarte']]){
 let s=M.replay(base),log=base.slice();
 const ev=(kind,choice)=>({t:'restaurant7126',kind,choice,day:s.day});
 const go=(kind,choice)=>{const e=ev(kind,choice);s=M.step(s,e);log.push(e)};
 const bad=(kind,choice)=>assert.throws(()=>M.step(structuredClone(s),ev(kind,choice)));
 assert.ok(M.restaurant7126View(s).available);bad('select','lazur:waiter_buffet');bad('select','global:bartender');
 go('select',hotel+':'+route);go('terms','yes');go('uniform','get');bad('examStart','start');
 for(let day=0;day<7;day++){
  if(day===2){bad('start','shift');for(const d of M.restaurant7126View(s).dishes){go('study',d.id);go('menuAnswer',d.id+':'+d.options[hotel].findIndex(o=>o.correct));go('record',d.id)}go('examStart','start');let q=M.restaurant7126View(s).examQuestion;go('examAnswer',q.id+'|'+q.options.find(o=>!o.correct).id);assert.equal(s.restaurant7126.exam.status,'failed');bad('start','shift');go('examRetry','retry');for(let i=0;i<4;i++){q=M.restaurant7126View(s).examQuestion;go('examAnswer',q.id+'|'+q.options.find(o=>o.correct).id)}assert.equal(s.restaurant7126.exam.status,'passed')}
  const quote=M.restaurant7126View(s).quote,before=s.cash;
  go('start','shift');const t=M.restaurant7126View(s).task;bad('close','finish');assert.throws(()=>M.step(structuredClone(s),{t:'day'}));bad('answer',String(t.opts.find(o=>!o.correct).id));go('answer',String(t.opts.find(o=>o.correct).id));bad('step','1');for(let i=0;i<3;i++)go('step',String(i));assert.equal(s.cash,before);go('close','finish');assert.equal(s.cash-before,quote);bad('close','finish');bad('start','shift');assert.equal(s.restaurant7126.completed.length,day+1);assert.equal(JSON.stringify(M.replay(log).restaurant7126),JSON.stringify(s.restaurant7126));
  if(day<6){const e={t:'day'};s=M.step(s,e);log.push(e)}
 }
 go('qualify','confirm');go('offer','employed');assert.equal(s.restaurant7126.qualified,true);assert.equal(new Set(s.restaurant7126.completed.map(x=>x.day)).size,7);assert.equal(M.replay(log).cash,s.cash);
 console.log('PASS native 7 shifts, exam, pay, replay, '+hotel+' '+route);
}
