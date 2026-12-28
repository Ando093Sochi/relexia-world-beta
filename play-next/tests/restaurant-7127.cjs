const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8'),a=html.indexOf('const RW39=(()=>'),b=html.indexOf('</script>',a),M=vm.runInNewContext(html.slice(a,b)+';RW39',{structuredClone,window:{},console});const test=function critical(M,assert,journal){
 const copy=s=>JSON.parse(JSON.stringify(s)),n=journal.events.findIndex(e=>e.id==='love.house'),history=journal.events.slice(0,n),later={...journal.events[n],choice:'later'};
 let s=M.replay([...history,later]);assert.equal(s.foundation.done['love.house'].choice,'later');assert.equal(M.foundationView(s).available.find(x=>x.type==='main').id,'love.budget');
 assert.equal(M.restaurant7127Priority(s),'offer');
 let oldCash=s.cash;assert.equal(M.restaurant7127Priority(s),'offer');assert.equal(s.cash,oldCash);
 const defer={t:'restaurant7127',kind:'defer',choice:'personal',day:s.day};
 let d=M.step(copy(s),defer);assert.equal(M.restaurant7127Priority(d),'');assert.equal(d.cash,oldCash);assert.equal(M.foundationView(d).available.find(x=>x.type==='main').id,'love.budget');
 assert.equal(M.restaurant7127Priority(M.replay([...history,journal.events[n]])),'');
 const join={t:'journey330',kind:'choose',day:s.day,path:'team'};
 s=M.step(s,join);assert.equal(M.restaurant7127Priority(s),'offer');
 const select={t:'restaurant7126',kind:'select',choice:'global:waiter_alacarte',day:s.day};
 s=M.step(s,select);assert.equal(M.restaurant7127Priority(s),'resume');assert.equal(s.cash,oldCash);
 assert.equal(M.restaurant7127Priority(M.replay([...history,later,join,select])),'resume');
 let declined=M.step(copy(s),{t:'restaurant7126',kind:'decline',choice:'no',day:s.day});assert.equal(M.restaurant7127Priority(declined),'');
 for(const [kind,choice] of [['terms','yes'],['uniform','get'],['start','shift']])s=M.step(s,{t:'restaurant7126',kind,choice,day:s.day});
 assert.equal(M.restaurant7127Priority(s),'resume');assert.throws(()=>M.step(copy(s),defer));
 assert.equal(M.replay(journal.events).cash,journal.cash);
 return true;
};test(M,assert,require('../../campaign/legacy-639.json'));console.log('PASS postponed cohabitation, persistent restaurant priority, optional deferral and legacy replay');
