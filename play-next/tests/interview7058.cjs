const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const h=fs.readFileSync(require('path').resolve(__dirname,'../index.html'),'utf8'),start=h.indexOf('const RW39=(()=>'),end=h.indexOf('</script>',start),M=vm.runInNewContext(h.slice(start,end)+';RW39',{structuredClone,window:{},console});
const base=['start330','bots','expand42','skills45','estate46','market47','ops48','scope219',...Array.from({length:9},(_,i)=>'ownership'+(250+i)),'balance419'].map(t=>({t}));
for(const role of ['admin','maid','houseman','tech'])for(const choice of ['interview:check','interview:guess']){
 const log=[...base,{t:'mentor701',kind:'begin',choice:'employment705',day:1},...[[ '001','walk'],['002','earn'],['004',{name:'Андраник',surname:'Соколов',patronymic:'',role,experience:'none'}]].map(([kind,choice])=>({t:'mentor702',day:1,kind,choice}))];
 const before=M.replay(log);assert.equal(M.employment702View(before).id,'005');let state=before,opened=0,events=0;
 const ctx={M,S:()=>state,event:(t,kind,v)=>{events++;state=M.step(structuredClone(state),{t,kind,day:1,...v});return true},guide701:()=>opened++,toast:()=>{}};
 const fn=vm.runInNewContext(h.slice(h.indexOf('function employment7058Act('),h.indexOf('function guide702()'))+';employment7058Act',ctx);
 assert.equal(fn('005',choice),true);assert.equal(M.employment702View(state).id,'012');assert.equal(state.cash,before.cash);assert.equal(state.route701.employment702.intro.coaching,choice==='interview:guess');
 // Clicking a stale old question must redraw and must not append a second answer.
 assert.equal(fn('005',choice),false);assert.equal(events,1);assert.equal(opened,2);
 const restored=M.replay([...log,{t:'mentor702',kind:'005',day:1,choice}]);assert.equal(JSON.stringify(restored),JSON.stringify(state));
}
const code=h.slice(h.indexOf('let lastActionError7058='),h.indexOf('function card()',h.indexOf('let lastActionError7058=')));
let state={log:[],cash:20000},events=[],failure=true,renderFails=false,message='';
const ctx={state,events,RW39:{health7092View:()=>({needsCollapse:false,collapsed:false})},apply71:(s,history,e)=>{if(failure)throw Error('Сначала выполни задание трудоустройства');return {...s,log:[],step:1}},persist:()=>{},render:()=>{if(renderFails)throw Error('Render error')},msg:t=>message=t,console:{warn:()=>{}}};vm.createContext(ctx);vm.runInContext(code,ctx);
assert.equal(ctx.perform({t:'mentor702',kind:'005'}),false);assert.equal(events.length,0);assert.match(vm.runInContext('lastActionError7058',ctx),/трудоустройства/);
failure=false;renderFails=true;assert.equal(ctx.perform({t:'mentor702',kind:'005'}),true);assert.equal(events.length,1);assert.equal(ctx.state.step,1);assert.match(message,/Действие принято/);
console.log('PASS employment 4 professions × 2 answers, replay, stale button, real rejection and render failure after commit');
