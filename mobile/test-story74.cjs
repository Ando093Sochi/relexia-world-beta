const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(process.env.RW_HTML||'play/index.html','utf8'),i=html.indexOf('const RW39=(()=>');
const M=vm.runInNewContext(html.slice(i,html.indexOf('</script>',i))+';RW39',{window:{},structuredClone,console});
assert.equal(typeof M.story74View,'function','The First Enterprise story must exist');
function play(type,strategy){let s=M.fresh(),events=[],lowest=s.cash;const step=e=>{s=M.step(s,e);events.push(e);lowest=Math.min(lowest,s.cash);assert(s.cash>=0)},op=(t,kind,v={})=>step({t,kind,day:s.day,...v}),v=()=>M.story74View(s),day=()=>step({t:'day'}),fail=(kind,extra={})=>assert.throws(()=>M.step(structuredClone(s),{t:'story449',kind,day:s.day,...extra}));
 step({t:'start330'});step({t:'scope219'});for(let n=250;n<=258;n++)step({t:'ownership'+n});step({t:'balance419'});op('journey330','choose',{path:'team'});step({t:'season53',day:s.day});op('life349','start');op('world359','start');
 const role='manager';step({t:'hire43',role});const work=()=>{const r=M.careerRole(role);step({t:'shift44',role,answers:M.workGame44(s,r)[2].map((x,i)=>M.order52(s,r,i)||x[3]),rules:52})};
 assert.equal(s.cash,20000);assert.equal(v().entry,null);fail('claim74');fail('start74',{type:'bad',n:0});op('story449','start74',{type,n:0});assert.equal(v().stage,0);assert.equal(s.cash,20000);fail('start74',{type,n:0});fail('claim74');fail('keep74');
 // No funds are injected; wage work funds the enterprise and its reserve.
 for(let j=0;j<200&&v().stage===0;j++){work();if(v().stage===0)day()}
 assert.equal(v().stage,1);if(type==='shop'&&strategy==='price'){for(const [flag,t] of [['bots','bots'],['expanded','expand42'],['skills45','skills45'],['estate46','estate46'],['market47','market47'],['ops48','ops48']])if(!s[flag])step({t});fs.mkdirSync('shots',{recursive:true});fs.writeFileSync('shots/story74-ready.json',JSON.stringify({events,day:s.day,cash:s.cash}));}op('biz379','start');const before=s.cash;op('biz379','open',{type});assert.equal(before-s.cash,M.biz379Types[type].entry);assert.equal(v().stage,2);const n=v().entry.n;assert(n>0);fail('claim74');
 // First sale counts only from a completed business day.
 day();assert.equal(v().stage,3);assert(v().entry.clients>0);const first=v().entry.clients;
 // Set a viable tariff before accepting marketing/contract; price is an alternative strategy.
 if(strategy==='price'){op('biz379','price',{n,rate:120});assert.equal(v().entry.strategy,'price')}
 else {op('biz379',strategy==='ads'?'campaign':'contract',{n});assert.equal(v().entry.strategy,strategy);op('biz379','price',{n,rate:120})}
 assert.equal(v().stage,4);assert.equal(v().entry.profitDays,0);fail('claim74');
 for(let j=0;j<400&&v().stage<5;j++){work();day()}
 assert.equal(v().stage,5,'Profit goal must be attainable');assert(v().ready);assert(v().entry.clients>=first);assert(v().entry.profitDays>=7);assert(v().entry.net>=v().entry.cost);const cash=s.cash;op('story449','claim74');assert.equal(s.cash-cash,v().reward);assert(v().entry.done);fail('claim74');fail('start74',{type,n:0});
 const replay=M.replay(JSON.parse(JSON.stringify(events)));assert.equal(replay.cash,s.cash);assert.equal(JSON.stringify(replay.campaign74),JSON.stringify(s.campaign74));return {type,strategy,day:s.day,cash:s.cash,clients:v().entry.clients,net:v().entry.net,profitDays:v().entry.profitDays,lowest};}
console.log('PASS First Enterprise, native startup reserve, actual customers, three sales strategies, profit accounting, one-time reward and replay',JSON.stringify([play('shop','price'),play('clean','contract'),play('shop','ads')]));
