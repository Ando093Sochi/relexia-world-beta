const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(process.env.RW_HTML||'play/index.html','utf8'),i=html.indexOf('const RW39=(()=>');
const M=vm.runInNewContext(html.slice(i,html.indexOf('</script>',i))+';RW39',{window:{},structuredClone,console});
assert.equal(typeof M.story75View,'function','Competition story is available');
function play(choice){let s=M.fresh(),events=[];const step=e=>{s=M.step(s,e);events.push(e);assert(s.cash>=0)},op=(t,kind,v={})=>step({t,kind,day:s.day,...v}),v=()=>M.story75View(s),day=()=>step({t:'day'}),fail=(kind,extra={})=>assert.throws(()=>M.step(structuredClone(s),{t:'story449',kind,day:s.day,...extra}));
 step({t:'start330'});step({t:'scope219'});for(let n=250;n<=258;n++)step({t:'ownership'+n});step({t:'balance419'});op('journey330','choose',{path:'team'});step({t:'season53',day:s.day});op('life349','start');op('world359','start');step({t:'hire43',role:'manager'});
 const work=()=>{const r=M.careerRole('manager');step({t:'shift44',role:r.id,answers:M.workGame44(s,r)[2].map((x,i)=>M.order52(s,r,i)||x[3]),rules:52})};
 assert.equal(s.cash,20000);fail('claim75');fail('start75',{n:1});
 for(let j=0;j<180&&s.cash<300000;j++){work();day()}assert(s.cash>=300000);op('biz379','start');op('biz379','open',{type:'clean'});const n=s.biz379.firms[0].n;op('biz379','price',{n,rate:120});
 const q=()=>M.biz379Daily(s,s.biz379.firms[0]),base=q(),cash=s.cash;op('story449','start75',{n});assert.equal(s.cash,cash);assert.equal(v().stage,0);assert(q().retail<base.retail);assert.equal(q().competition,72);fail('respond75',{choice});fail('claim75');day();assert.equal(v().stage,1);assert.equal(v().entry.days,0);
 if(choice==='staff'){for(const [flag,t] of [['bots','bots'],['expanded','expand42'],['skills45','skills45'],['estate46','estate46'],['market47','market47'],['ops48','ops48']])if(!s[flag])step({t});fs.mkdirSync('shots',{recursive:true});fs.writeFileSync('shots/story75-response.json',JSON.stringify({events,day:s.day,cash:s.cash,n}));}
 if(choice==='price'){op('biz379','price',{n,rate:100});}
 else if(choice==='ads'){op('biz379','campaign',{n});assert.equal(v().entry.cost,12000)}
 else {const before=s.cash;op('story449','hire75',{n});assert.equal(before-s.cash,3000);assert.equal(q().staff,450);assert.equal(v().entry.cost,3000);fail('hire75',{n})}
 op('story449','respond75',{choice});assert.equal(v().stage,2);fail('claim75');
 for(let j=0;j<400&&!v().ready;j++){work();if(choice==='ads'&&s.biz379.firms[0].adsEnd<=s.day)op('biz379','campaign',{n});day()}
 assert(v().ready,JSON.stringify(v()));const cashBefore=s.cash;op('story449','claim75');assert.equal(s.cash-cashBefore,9000);assert(v().entry.done);fail('claim75');fail('start75',{n});assert.equal(q().competition,100);
 if(choice==='staff'){assert.equal(q().staff,450);op('story449','dismiss75',{n});assert.equal(q().staff,0);fail('dismiss75',{n})}
 const replay=M.replay(JSON.parse(JSON.stringify(events)));assert.equal(replay.cash,s.cash);assert.equal(JSON.stringify(replay.campaign75),JSON.stringify(s.campaign75));assert.equal(JSON.stringify(replay.biz379),JSON.stringify(s.biz379));return {choice,day:s.day,cash:s.cash,days:v().entry.days,profit:v().entry.net-v().entry.cost};}
console.log('PASS Competition, three responses, actual demand loss, payroll, profit proof, one-time reward and replay',JSON.stringify(['price','ads','staff'].map(play)));
