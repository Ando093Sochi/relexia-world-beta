const {test}=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('play/index.html','utf8');
const start=html.indexOf('const RW39=(()=>'),end=html.indexOf('</script>',start);
a.ok(start>=0&&end>start);
const M=vm.runInNewContext(html.slice(start,end)+';RW39',{structuredClone,console,window:{}});
const event=(s,kind,extra={})=>M.step(s,{t:'story449',kind,day:s.day,...extra});
const fresh=()=>{const s=M.fresh();s.journey330={path:'guest'};s.campaign79={done:true};s.cash=100000000;s.ownership258=true;return s;};
test('real game model loads both chapters and gates developer',()=>{let s=fresh();a.equal(M.story81View(s,true).choices.length,0);a.ok(M.story80View(s,true).choices.length>0);s.campaign80={done:true};a.ok(M.story81View(s,true).choices.length>0);});
test('native purchase and design drive developer progression',()=>{let s=fresh();s.campaign80={done:true};const id='adler_1';s=event(s,'start81',{id});a.equal(M.story81View(s).stage,0);s=M.step(s,{t:'build289',kind:'start',day:s.day});s=M.step(s,{t:'build289',kind:'land',day:s.day,id});a.equal(M.story81View(s).stage,1);s=M.step(s,{t:'build289',kind:'design61',day:s.day,id,type:'hotel',name:'Test Hotel',floors:1,perFloor:4,stars:3});a.equal(M.story81View(s).stage,2);s=M.step(s,{t:'build289',kind:'partner67',day:s.day,id,share:30});a.equal(M.story81View(s).stage,3);a.throws(()=>event(s,'claim81'));});
test('embedded campaign modules are identical to the standalone testable source',()=>{for(const [file,fn,next] of [['developer.cjs','createDeveloperCampaign','function createNegotiations'],['negotiations.cjs','createNegotiations','function createEmpire'],['empire.cjs','createEmpire','const story82Engine']]){const standalone=fs.readFileSync('campaign/'+file,'utf8').split("if(typeof module")[0].trim();const at=html.indexOf('function '+fn+'('),last=html.indexOf(next,at);a.equal(html.slice(at,last).trim(),standalone);}});

test('empire is locked until developer is finished; existing acquisitions do not count',()=>{let s=fresh();s.campaign80={done:true};a.equal(M.story82View(s).available,false);s.campaign81={done:true,id:'adler_1'};a.equal(M.story82View(s).available,true);s=M.step(s,{t:'network269',kind:'start',day:s.day});s=M.step(s,{t:'network269',kind:'review',day:s.day,rival:'meridian'});s=M.step(s,{t:'network269',kind:'acquire',day:s.day,rival:'meridian'});s=event(s,'start82');a.equal(M.story82View(s).stage,0);a.throws(()=>event(s,'claim82'));});
test('empire counts a paid native acquisition after accepting the chapter',()=>{let s=fresh();s.campaign81={done:true,id:'adler_1'};s=event(s,'start82');s=M.step(s,{t:'network269',kind:'start',day:s.day});s=M.step(s,{t:'network269',kind:'review',day:s.day,rival:'meridian'});s=M.step(s,{t:'network269',kind:'acquire',day:s.day,rival:'meridian'});a.equal(M.story82View(s).stage,1);a.equal(M.story82View(s).acquired.length,1);a.throws(()=>event(s,'claim82'));});

test('empire reward requires 14 consecutive profitable days, resets on losses and cannot be claimed twice',()=>{
 const {createEmpire}=require('./empire.cjs');const engine=createEmpire({contracts:s=>s.contracts,regions:id=>id==='a'?'coast':'mountain',rivals:['r'],eligibleIds:()=>['a','b','c'],clean:s=>!s.debt,exact:()=>{},auto:(s,id)=>id!=='c',rows:s=>s.rows,project:s=>s.project});
 const s={day:1,cash:2000000,journey330:{path:'guest'},campaign81:{done:true,id:'plot'},contracts:{a:{mode:'owner',start:1},b:{mode:'lease',start:1}},network269:{acquired:[]},project:{opened:1},rows:[]};engine.event(s,{kind:'start82',day:1});s.network269.acquired.push('r');s.contracts.c={mode:'manager',start:1};
 const day=net=>{s.project.last={day:s.day,net:100};s.rows=['a','b','c'].map(id=>({id,amount:net}));s.day++;engine.observe(s,{t:'day'});};
 for(let i=0;i<13;i++)day(100);a.equal(engine.view(s).ready,false);day(-1000);a.equal(engine.view(s).entry.proof.length,0);for(let i=0;i<14;i++)day(100);a.equal(engine.view(s).ready,true);s.cash=0;a.equal(engine.view(s).ready,false);s.cash=2000000;a.equal(engine.event(s,{kind:'claim82',day:s.day}).delta,100000);a.throws(()=>engine.event(s,{kind:'claim82',day:s.day}));
});

test('board requires empire, rejects unfunded plan and preserves cash when approving',()=>{
 let s=fresh();a.equal(M.story83View(s).available,false);s.campaign82={done:true};s=event(s,'start83');a.equal(M.story83View(s).stage,0);a.throws(()=>event(s,'plan83',{reserve:1000000000,investment:1,limit:1000}));const cash=s.cash;s=event(s,'plan83',{reserve:1000000,investment:100000,limit:10000});a.equal(s.cash,cash);a.equal(M.story83View(s).stage,1);a.throws(()=>event(s,'claim83'));
});
