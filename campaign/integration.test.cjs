const {test}=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('play/index.html','utf8');
const start=html.indexOf('const RW39=(()=>'),end=html.indexOf('</script>',start);
a.ok(start>=0&&end>start);
const M=vm.runInNewContext(html.slice(start,end)+';RW39',{structuredClone,console,window:{}});
const event=(s,kind,extra={})=>M.step(s,{t:'story449',kind,day:s.day,...extra});
const fresh=()=>{const s=M.fresh();s.journey330={path:'guest'};s.campaign79={done:true};s.cash=100000000;s.ownership258=true;return s;};
test('real game model loads both chapters and gates developer',()=>{let s=fresh();a.equal(M.story81View(s,true).choices.length,0);a.ok(M.story80View(s,true).choices.length>0);s.campaign80={done:true};a.ok(M.story81View(s,true).choices.length>0);});
test('native purchase and design drive developer progression',()=>{let s=fresh();s.campaign80={done:true};const id='adler_1';s=event(s,'start81',{id});a.equal(M.story81View(s).stage,0);s=M.step(s,{t:'build289',kind:'start',day:s.day});s=M.step(s,{t:'build289',kind:'land',day:s.day,id});a.equal(M.story81View(s).stage,1);s=M.step(s,{t:'build289',kind:'design61',day:s.day,id,type:'hotel',name:'Test Hotel',floors:1,perFloor:4,stars:3});a.equal(M.story81View(s).stage,2);s=M.step(s,{t:'build289',kind:'partner67',day:s.day,id,share:30});a.equal(M.story81View(s).stage,3);a.throws(()=>event(s,'claim81'));});
test('embedded campaign modules are identical to the standalone testable source',()=>{for(const [file,fn,next] of [['developer.cjs','createDeveloperCampaign','function createNegotiations'],['negotiations.cjs','createNegotiations','function createEmpire'],['empire.cjs','createEmpire','function createBoard'],['board.cjs','createBoard','function createFinale'],['finale.cjs','createFinale','const story84Engine']]){const standalone=fs.readFileSync('campaign/'+file,'utf8').split("if(typeof module")[0].trim();const at=html.indexOf('function '+fn+'('),last=html.indexOf(next,at);a.equal(html.slice(at,last).trim(),standalone);}});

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

test('native bank deposit executes approved investment without fake cash or reward',()=>{let s=fresh();s.campaign82={done:true};s=event(s,'start83');s=event(s,'plan83',{reserve:1000000,investment:100000,limit:20000});s=M.step(s,{t:'bank279',kind:'start',day:s.day});const cash=s.cash;s=M.step(s,{t:'bank279',kind:'deposit',bank:'capital',term:90,amount:100000,day:s.day});a.equal(s.cash,cash-100000);a.equal(M.story83View(s).invested,100000);a.equal(M.story83View(s).stage,2);a.throws(()=>event(s,'claim83'));});
test('board requires compliant budgets, real closed reports and seven consecutive positive days',()=>{const {createBoard}=require('./board.cjs');const engine=createBoard({clean:s=>!s.debt,exact:()=>{},contracts:s=>s.contracts,manager:(s,id)=>s.managers[id],deposits:s=>s.deposits,books:s=>s.books,project:s=>s.project});const s={day:1,cash:2000000,journey330:{path:'guest'},campaign82:{done:true,projectId:'plot'},contracts:{a:{mode:'owner'},b:{mode:'lease'}},managers:{a:{auto:true,budget:10000},b:{auto:true,budget:10000}},deposits:[],books:[],project:{opened:1}};engine.event(s,{kind:'start83',day:1});engine.event(s,{kind:'plan83',day:1,reserve:1000000,investment:100000,limit:20000});s.deposits.push({id:1,start:1,end:91,amount:100000});s.cash-=100000;const close=net=>{s.books.push({day:s.day,settled:net,rows:[{id:'a'},{id:'b'}]});s.project.last={day:s.day,net:100};s.day++;engine.observe(s,{t:'day'})};for(let i=0;i<6;i++)close(100);a.equal(engine.view(s).ready,false);s.managers.b.budget=11000;close(100);a.equal(engine.view(s).entry.proof.length,0);s.managers.b.budget=10000;for(let i=0;i<7;i++)close(100);a.equal(engine.view(s).ready,true);a.equal(engine.event(s,{kind:'claim83',day:s.day}).delta,150000);a.throws(()=>engine.event(s,{kind:'claim83',day:s.day}));});

test('finale is locked before the board and starts without changing player cash',()=>{
 let s=fresh();a.equal(M.story84View(s).available,false);s.campaign83={done:true,projectId:'adler_1',plan:{reserve:1000000}};const cash=s.cash;s=event(s,'start84');a.equal(s.cash,cash);a.equal(M.story84View(s).entry.proof.length,0);a.throws(()=>event(s,'claim84'));
});
test('finale audits 30 distinct days, tolerates seasonal losses but rejects debt, missing reports and double reward',()=>{
 const {createFinale}=require('./finale.cjs');
 const engine=createFinale({clean:s=>!s.debt,exact:()=>{},contracts:s=>s.contracts,region:id=>id==='a'?'coast':'mountain',auto:(s,id)=>id!=='c',books:s=>s.books,project:s=>s.project,capital:s=>({net:s.cash+5000000})});
 const s={day:1,cash:2000000,journey330:{path:'guest'},campaign83:{done:true,projectId:'plot',plan:{reserve:1000000}},contracts:{a:{mode:'owner'},b:{mode:'lease'},c:{mode:'manager'}},books:[],project:{opened:1}};
 engine.event(s,{kind:'start84',day:1});
 const close=(net=100,missing=false)=>{if(!missing)s.books.push({day:s.day,settled:net,rows:['a','b','c'].map(id=>({id}))});s.project.last={day:s.day,net:100};s.day++;engine.observe(s,{t:'day'});};
 for(let i=0;i<10;i++)close();s.debt=true;close();a.equal(engine.view(s).entry.proof.length,0);s.debt=false;close();close(100,true);a.equal(engine.view(s).entry.proof.length,0);
 for(let i=0;i<29;i++)close(i<5?-150:100);a.equal(engine.view(s).ready,false);close();a.equal(engine.view(s).ready,true);a.equal(engine.view(s).profitable,25);s.cash=999999;a.equal(engine.view(s).ready,false);s.cash=2000000;
 const r=engine.event(s,{kind:'claim84',day:s.day});a.equal(r.delta,250000);a.equal(engine.view(s).entry.done,true);a.throws(()=>engine.event(s,{kind:'claim84',day:s.day}));a.throws(()=>engine.event(s,{kind:'abandon84',day:s.day}));
});

test('campaign hub counts twelve main chapters independently of mentor tasks and the optional hotel story',()=>{
 const at=html.indexOf('function campaignHub(){'),last=html.indexOf('function campaignTrack(',at);
 a.ok(at>=0&&last>at);
 const state={campaign73:{done:true},campaign74:{done:false},campaign72:{done:true}};
 const titles=[],labels=[],notes=[],routes=[];
 const context={S:()=>state,M:{story449Tracks:{career:{},service:{},business:{}},story449View:()=>({stage:0,steps:[['Задание']],done:false})},sheet:(...p)=>titles.push(p),add:(label,action)=>{labels.push(label);routes.push(action);},para:(label)=>notes.push(label),primary:'primary'};
 for(const name of ['story72Continue','story72Home','story73Home','story74Home','story75Home','story76Home','story77Home','story78Home','story79Home','story80Home','story81Home','story82Home','story83Home','story84Home','campaignRoad','saga60','progress450Board','tasks'])context[name]=()=>name;
 vm.runInNewContext(html.slice(at,last)+';campaignHub()',context);
 a.equal(titles[0][1],'1 / 12 основных глав');
 a.ok(labels.includes('✓ Новая жизнь'));
 a.ok(labels.includes('→ Первое предприятие'));
 a.equal(routes[0](),'story74Home');
 a.ok(notes.includes('Истории наставников: 0 / 3 этапов'));
 for(let i=73;i<=84;i++)state['campaign'+i]={done:true};
 titles.length=labels.length=notes.length=routes.length=0;
 vm.runInNewContext(html.slice(at,last)+';campaignHub()',context);
 a.equal(titles[0][1],'12 / 12 основных глав · Кампания завершена');
 a.ok(labels.includes('Открыть итоги кампании'));
 a.equal(routes[0](),'story84Home');
});

test('business hub offers direct daily controls and retains investment routes without changing game state',()=>{
 const at=html.indexOf('function businessHub(){'),last=html.indexOf('// All amounts come',at);
 a.ok(at>=0&&last>at);
 const state={cash:125000,day:8,contracts:{a:{mode:'lease',start:1,term:20},b:{mode:'units',start:1},c:{mode:'owner',start:1,term:2}},firms:[{active:true},{active:false}]};
 const before=JSON.stringify(state),titles=[],notes=[],buttons=[];
 const root={append(){}},el=()=>({dataset:{},style:{},append(){}});
 const context={S:()=>state,M:{econ229State:s=>({contracts:s.contracts}),biz379State:s=>({firms:s.firms})},fmt:n=>n+' RC',sheet:(...p)=>titles.push(p),para:t=>notes.push(t),rows:root,el,primary:'primary',add:(label,action,cls,disabled,target)=>buttons.push({label,action,top:!target})};
 for(const n of ['dev61Hub','hotelPortfolio','firmPortfolio','firmCompare','property','money','capitalBoard','dev69Network','seasonalLeaseBoard','investmentBoard','network547Board','enter','accounting549Board','allDestinations','people','progress450Board','campaignHub','endDay','story72Continue'])context[n]=()=>n;
 vm.runInNewContext(html.slice(at,last)+';businessHub()',context);
 const top=buttons.filter(b=>b.top);
 for(const [label,route] of [['Штаб и сеть отелей','network547Board'],['Бухгалтерия сети','accounting549Board'],['Капитал и обязательства','capitalBoard'],['Мои предприятия','firmPortfolio'],['Текущая глава','story72Continue'],['Завершить игровые сутки','endDay']]){
  const b=top.find(b=>b.label===label);a.ok(b,label);a.equal(b.action(),route);
 }
 a.ok(notes.some(t=>t.includes('Договоров: 2')&&t.includes('Предприятий работают: 1 / 2')));
 a.ok(buttons.some(b=>b.label==='Купить землю'&&b.action()==='dev61Hub'));
 a.ok(buttons.some(b=>b.label==='Недвижимость и инвестиции'));
 a.equal(JSON.stringify(state),before);
});

test('owner alerts prioritize outages, debt and operating losses; ignore seasonal closure and unit occupancy',()=>{
 const at=html.indexOf('function network547Alerts('),end=html.indexOf('function network548Board(',at);
 a.ok(at>=0&&end>at,'owner alert model must be present');
 const {alerts}=vm.runInNewContext(html.slice(at,end)+';({alerts:network547Alerts})');
 const common={whole:true,open:true,amount:2000,debt:0,outage:false,pending:0,dirty:0,leader:1,auto:true,rooms:20,sold:15};
 const rows=[
  {...common,id:'healthy',name:'Healthy'},
  {...common,id:'low',name:'Low',sold:4},
  {...common,id:'loss',name:'Loss',amount:-100},
  {...common,id:'debt',name:'Debt',debt:200},
  {...common,id:'outage',name:'Outage',outage:true,debt:10,dirty:3},
  {...common,id:'closed',name:'Closed',open:false,sold:0,leader:null,auto:false},
  {...common,id:'units',name:'Units',whole:false,sold:0,leader:null,auto:false},
  {...common,id:'staff',name:'Staff',leader:null,auto:false,pending:3,dirty:2}
 ];
 const before=JSON.stringify(rows),q=alerts(rows);
 a.equal(q.map(r=>r.id).join(','),'outage,debt,loss,staff,low');
 a.equal(q[0].reasons.map(r=>r.code).join(','),'outage,debt,dirty');
 a.equal(q[3].reasons.map(r=>r.code).join(','),'leader,queue,dirty');
 a.equal(q[4].reasons[0].code,'occupancy');
 a.equal(JSON.stringify(rows),before);
 a.equal(alerts([{...common,id:'closedDebt',open:false,debt:100}]).length,1);
});

test('owner finance preview separates receipts, payments and independent debt settlement without double counting',()=>{
 const at=html.indexOf('function network629Finance('),end=html.indexOf('function network548Board(',at);
 a.ok(at>=0&&end>at,'owner finance preview must be present');
 const {finance}=vm.runInNewContext(html.slice(at,end)+';({finance:network629Finance})');
 const q={rows:[{projectedCash:3000},{projectedCash:-700},{projectedCash:0}],debt:1200,remainingBudget:500,services:900,spent:100};
 const before=JSON.stringify(q),r=finance(1000,q);
 a.equal(r.receipts,3000);a.equal(r.payments,700);a.equal(r.net,2300);a.equal(r.projectedBalance,3300);
 a.equal(r.debtShortfall,200);a.equal(r.budgetAvailable,500);
 a.equal(JSON.stringify(q),before);
 const low=finance(100,{rows:[{projectedCash:-500}],debt:0,remainingBudget:200});
 a.equal(low.projectedBalance,-400);a.equal(low.projectedShortfall,400);a.equal(low.budgetAvailable,100);
 const empty=finance(1000,{rows:[],debt:0,remainingBudget:0});a.equal(empty.projectedBalance,1000);a.equal(empty.receipts,0);
});

test('hotel efficiency ranks comparable operating hotels by daily result per available room and uses weighted occupancy',()=>{
 const at=html.indexOf('function network630Performance('),end=html.indexOf('function network548Board(',at);
 a.ok(at>=0&&end>at,'hotel efficiency model must be present');
 const {performance}=vm.runInNewContext(html.slice(at,end)+';({performance:network630Performance})');
 const rows=[
 {id:'large',name:'Large',whole:true,open:true,rooms:100,sold:90,gross:30000,opex:25000,amount:5000},
 {id:'small',name:'Small',whole:true,open:true,rooms:10,sold:2,gross:5000,opex:4000,amount:1000},
 {id:'loss',name:'Loss',whole:true,open:true,rooms:20,sold:10,gross:1000,opex:2000,amount:-1000},
 {id:'closed',name:'Closed',whole:true,open:false,rooms:40,sold:0,gross:0,opex:1000,amount:-1000},
 {id:'unit',name:'Unit',whole:false,open:true,rooms:2,sold:2,gross:10000,opex:0,amount:10000},
 {id:'unknown',name:'Unknown',whole:true,open:true,rooms:null,sold:null,gross:0,opex:0,amount:0}
 ];
 const before=JSON.stringify(rows),q=performance(rows);
 a.equal(q.rows.map(r=>r.id).join(','),'small,large,loss');
 a.equal(q.rooms,130);a.equal(q.sold,102);a.equal(q.occupancy,102/130*100);
 a.equal(q.amount,5000);a.equal(q.rows[0].perRoom,100);a.equal(q.rows[2].perRoom,-50);
 a.equal(q.closed,1);a.equal(q.other,1);a.equal(q.unknown,1);
 a.equal(JSON.stringify(rows),before);
 a.equal(performance([]).occupancy,null);
});

test('main story has twelve distinct narrative openings and earned endings; prior choices affect dialogue without changing saves',()=>{
 const at=html.indexOf('function story631Dialogue('),end=html.indexOf('function story631Render(',at);
 a.ok(at>=0&&end>at,'narrative scenes must exist');
 const {dialogue}=vm.runInNewContext(html.slice(at,end)+';({dialogue:story631Dialogue})');
 const openings=[],endings=[];
 for(let id=73;id<=84;id++){
  const s={};const before=JSON.stringify(s),intro=dialogue(s,id,'opening');
  a.ok(intro.length>=2,id+' opening');a.equal(dialogue(s,id,'ending').length,0);
  a.equal(JSON.stringify(s),before);
  s['campaign'+id]={done:true};const ending=dialogue(s,id,'ending');
  a.ok(ending.length>=2,id+' ending');openings.push(intro.join(' '));endings.push(ending.join(' '));
 }
 a.equal(new Set(openings).size,12);a.equal(new Set(endings).size,12);
 const service={campaign73:{choice:'service',done:true}},sales={campaign73:{choice:'business',done:true}};
 a.notEqual(dialogue(service,74,'opening').join(' '),dialogue(sales,74,'opening').join(' '));
 const price={campaign75:{choice:'price',done:false}},staff={campaign75:{choice:'staff',done:false}};
 a.notEqual(dialogue(price,75,'choice').join(' '),dialogue(staff,75,'choice').join(' '));
 a.equal(dialogue({},76,'choice').length,0);
 a.notEqual(dialogue({campaign76:{choice:'fast'}},76,'choice').join(' '),dialogue({campaign76:{choice:'slow'}},76,'choice').join(' '));
 const state={campaign76:{choice:'fast',done:true}};const before=JSON.stringify(state);dialogue(state,76,'ending');a.equal(JSON.stringify(state),before);
 const k=html.indexOf('function story79Home(){'),last=html.indexOf('\nfunction ',k+1);
 a.ok(html.slice(k,last).includes("add('Большие переговоры',story80Home,primary)"));
});

test('personal storyline saves choices, unlocks episodes chronologically and remembers trust without changing cash or day',()=>{
 let s=fresh();const cash=s.cash,day=s.day,choose=(state,id,choice)=>M.step(state,{t:'story449',kind:'personal632',day:state.day,id,choice});
 let q=M.personal632View(s);a.equal(q.total,6);a.equal(q.current.id,'arrival');a.equal(q.done,0);a.equal(q.trust,0);
 a.throws(()=>choose(s,'promise','keep'));a.throws(()=>choose(s,'arrival','invalid'));
 const copy=JSON.stringify(s);M.personal632View(s);a.equal(JSON.stringify(s),copy);
 s=choose(s,'arrival','help');a.equal(M.personal632View(s).trust,2);a.equal(M.personal632View(s).done,1);
 a.throws(()=>choose(s,'arrival','help'));
 a.equal(M.personal632View(s).current,null);
 s.campaign73={done:true};let v=M.personal632View(s);a.equal(v.current.id,'promise');a.ok(v.current.scene.includes('помог'));
 let alternate=fresh();alternate=choose(alternate,'arrival','leave');alternate.campaign73={done:true};a.notEqual(M.personal632View(alternate).current.scene,v.current.scene);
 s=choose(s,'promise','keep');s.campaign75={done:true};s=choose(s,'rumor','ask');s.campaign76={done:true};s=choose(s,'mountains','go');s.campaign79={done:true};s=choose(s,'letter','listen');s.campaign84={done:true};s=choose(s,'home','friends');
 q=M.personal632View(s);a.equal(q.done,6);a.equal(q.current,null);a.equal(q.trust,12);a.equal(q.ending,'friends');a.equal(q.history.length,6);a.equal(s.cash,cash);a.equal(s.day,day);
 a.throws(()=>choose(s,'home','friends'));
 a.equal(M.personal632View(JSON.parse(JSON.stringify(s))).ending,'friends');
});

test('personal story distinguishes reconciliation from a solitary ending',()=>{
 const state=()=>({campaign84:{done:true},personal632:{arrival:{choice:'leave',day:1},promise:{choice:'cancel',day:2},rumor:{choice:'accuse',day:3},mountains:{choice:'stay',day:4},letter:{choice:'ignore',day:5},home:{choice:'friends',day:6}}});
 const s=state();a.equal(M.personal632View(s).ending,'rebuild');s.personal632.home.choice='alone';a.equal(M.personal632View(s).ending,'alone');a.equal(M.personal632View(s).done,6);
});

test('regional adventures use native travel, preserve choices and unlock consequences without artificial money rewards',()=>{
 let s=fresh();const day=s.day,cash=s.cash,choose=(state,id,choice)=>M.step(state,{t:'story449',kind:'adventure633',day:state.day,id,choice});
 let q=M.adventure633View(s);a.equal(q.total,5);a.equal(q.current.id,'invitation');a.equal(q.current.ready,true);
 const before=JSON.stringify(s);M.adventure633View(s);a.equal(JSON.stringify(s),before);
 a.throws(()=>choose(s,'trail','share'));a.throws(()=>choose(s,'invitation','fake'));
 s=choose(s,'invitation','join');a.equal(s.cash,cash);a.equal(s.day,day);a.equal(M.adventure633View(s).friend,2);
 a.throws(()=>choose(s,'invitation','join'));q=M.adventure633View(s);a.equal(q.current.id,'trail');a.equal(q.current.region,'mountain');a.equal(q.current.ready,false);
 a.throws(()=>choose(s,'trail','share'));
 const cost=M.life349Travel(s,'mountain','bus').cost;
 s=M.step(s,{t:'life349',kind:'travel',day:s.day,to:'mountain',mode:'bus'});
 a.equal(s.cash,cash-cost);a.equal(M.adventure633View(s).current.ready,true);
 s=choose(s,'trail','share');a.equal(s.cash,cash-cost);
 a.equal(M.adventure633View(s).current.region,'central');
 a.equal(M.adventure633View(s).current.travel.ready,false);
 for(const [region,id,choice] of [['central','rival','fair'],['gagra','message','trust'],['adler','return','together']]){
  s.day++;s=M.step(s,{t:'life349',kind:'travel',day:s.day,to:region,mode:'bus'});s=choose(s,id,choice);
 }
 q=M.adventure633View(s);a.equal(q.done,5);a.equal(q.current,null);a.equal(q.ending,'team');a.equal(q.history.length,5);
 a.equal(M.adventure633View(JSON.parse(JSON.stringify(s))).ending,'team');
 let alt=fresh();alt=choose(alt,'invitation','solo');a.notEqual(M.adventure633View(alt).current.scene,M.adventure633View(choose(fresh(),'invitation','join')).current.scene);
});

test('daily life encounters follow the game calendar and location and cannot be answered twice across regions',()=>{
 let s=fresh();const choose=(state,id,choice,day=state.day)=>M.step(state,{t:'story449',kind:'daily634',day,id,choice});
 let q=M.daily634View(s);a.equal(q.current.id,'festival');a.equal(q.current.region,'adler');a.ok(q.current.scene.includes('Новогодние каникулы'));
 const before=JSON.stringify(s);a.equal(JSON.stringify(M.daily634View(s)),JSON.stringify(q));a.equal(JSON.stringify(s),before);
 a.throws(()=>choose(s,q.current.id,'invalid'));a.throws(()=>choose(s,q.current.id,'join',s.day-1));
 const cash=s.cash;s=choose(s,q.current.id,'join');q=M.daily634View(s);a.equal(q.current,null);a.equal(q.history.length,1);a.equal(q.connections,2);a.equal(s.cash,cash);
 a.throws(()=>choose(s,'festival','join'));s=M.step(s,{t:'life349',kind:'travel',day:s.day,to:'mountain',mode:'bus'});a.equal(M.daily634View(s).current,null);
 s.day=20;q=M.daily634View(s);a.equal(q.current.region,'mountain');a.equal(q.current.id,'mountain');
 const local=structuredClone(s);local.life349.region='central';a.notEqual(M.daily634View(local).current.id,q.current.id);
 s=choose(s,'mountain','help');a.equal(M.daily634View(s).history.length,2);
 s.day=21;q=M.daily634View(s);a.ok(q.current);a.notEqual(q.current.id,'mountain','avoid immediately repeating encounter');
 a.equal(M.daily634View(JSON.parse(JSON.stringify(s))).connections,4);
});


test('daily life remembers named regional acquaintances, migrates old saves and offers actual reunions',()=>{
 let s=fresh();const choose=(state,q,id)=>M.step(state,{t:'story449',kind:'daily634',day:state.day,id:q.current.id,choice:id});
 let q=M.daily634View(s);a.equal(q.current.id,'festival');const cash=s.cash;s=choose(s,q,'join');q=M.daily634View(s);
 a.equal(q.contacts.length,1);const name=q.contacts[0].name;a.equal(q.contacts[0].region,'adler');a.equal(q.contacts[0].trust,2);a.equal(q.current,null);
 a.throws(()=>choose(s,{current:{id:'festival'}},'join'));
 const saved=JSON.parse(JSON.stringify(s));a.equal(M.daily634View(saved).contacts[0].name,name);
 const legacy=JSON.parse(JSON.stringify(s));delete legacy.daily634.contacts;a.equal(M.daily634View(legacy).contacts[0].name,name);
 let re=null;for(let day=20;day<80;day++){s.day=day;const v=M.daily634View(s);if(v.current?.id==='reunion'){re=v;break}}
 a.ok(re);a.ok(re.current.scene.includes(name));s=choose(s,re,'talk');a.equal(M.daily634View(s).contacts[0].trust,4);a.equal(s.cash,cash);
 s.day+=3;s=M.step(s,{t:'life349',kind:'travel',day:s.day,to:'mountain',mode:'bus'});a.equal(M.daily634View(s).contacts[0].region,'adler');a.notEqual(M.daily634View(s).current?.id,'reunion');
});

test('story smartphone invitations are persistent, unlock from actual episodes and accept only one valid response',()=>{
 let s=fresh();const cash=s.cash,day=s.day,reply=(state,id,choice)=>M.step(state,{t:'story449',kind:'message635',day:state.day,id,choice});
 let q=M.story635Inbox(s);a.equal(q.length,1);a.equal(q[0].id,'artem_invite');a.equal(q[0].read,false);
 a.ok(M.phone389Inbox(s).some(m=>m.id==='story-artem_invite'));
 a.throws(()=>reply(s,'marina_followup','warm'));a.throws(()=>reply(s,'artem_invite','fake'));
 s=reply(s,'artem_invite','accept');a.equal(s.adventure633.invitation.choice,'join');
 a.equal(M.story635Inbox(s).find(m=>m.id==='artem_invite').read,true);
 a.throws(()=>reply(s,'artem_invite','accept'));
 s=M.step(s,{t:'story449',kind:'personal632',day:s.day,id:'arrival',choice:'help'});
 q=M.story635Inbox(s);a.ok(q.some(m=>m.id==='marina_followup'&&!m.read));
 s=reply(s,'marina_followup','warm');a.equal(s.cash,cash);a.equal(s.day,day);
 a.equal(M.story635Inbox(s).find(m=>m.id==='marina_followup').reply,'warm');
 a.ok(M.story635Inbox(s).find(m=>m.id==='marina_followup').response);
 const copy=JSON.stringify(s);M.story635Inbox(s);a.equal(JSON.stringify(s),copy);
 s.day++;a.equal(M.story635Inbox(s).find(m=>m.id==='marina_followup').read,true);
 a.equal(M.story635Inbox(JSON.parse(JSON.stringify(s))).find(m=>m.id==='marina_followup').reply,'warm');
});

test('smartphone replies change later story dialogue without requiring a second save',()=>{
 let s=fresh();s=M.step(s,{t:'story449',kind:'personal632',day:s.day,id:'arrival',choice:'help'});
 let warm=M.step(structuredClone(s),{t:'story449',kind:'message635',day:s.day,id:'marina_followup',choice:'warm'});
 let later=M.step(s,{t:'story449',kind:'message635',day:s.day,id:'marina_followup',choice:'later'});
 warm.campaign73={done:true};later.campaign73={done:true};
 a.ok(M.personal632View(warm).current.scene.includes('тёплый ответ'));
 a.ok(M.personal632View(later).current.scene.includes('отложить встречу'));
});

test('shared scene remembers all three characters and gives different outcomes for the same choice',()=>{
 const pick=(s,kind,id,choice)=>M.step(s,{t:'story449',kind,day:s.day,id,choice});
 const travel=(s,to)=>{s.day++;return M.step(s,{t:'life349',kind:'travel',day:s.day,to,mode:'bus'})};
 const path=good=>{
  let s=fresh();a.equal(M.story636View(s).ready,false);a.throws(()=>pick(s,'meeting636','meeting','listen'));
  s=pick(s,'personal632','arrival',good?'help':'leave');
  s=pick(s,'message635','marina_followup',good?'warm':'later');
  s=pick(s,'message635','artem_invite',good?'accept':'solo');
  s=travel(s,'mountain');s=pick(s,'adventure633','trail',good?'share':'separate');
  s=pick(s,'message635','denis_trail',good?'meet':'later');
  s=travel(s,'central');s=pick(s,'adventure633','rival',good?'fair':'challenge');
  s=travel(s,'gagra');s=pick(s,'adventure633','message',good?'trust':'refuse');
  s=travel(s,'adler');s=pick(s,'adventure633','return',good?'together':'alone');return s;
 };
 let good=path(true),bad=path(false);
 const before=JSON.stringify(good),v=M.story636View(good),other=M.story636View(bad);
 a.equal(v.ready,true);a.equal(v.current.dialogue.length,3);a.notEqual(v.current.dialogue.join(' '),other.current.dialogue.join(' '));a.equal(JSON.stringify(good),before);
 a.throws(()=>pick(good,'meeting636','meeting','invalid'));
 a.throws(()=>M.step(good,{t:'story449',kind:'meeting636',day:good.day-1,id:'meeting',choice:'listen'}));
 const cash=good.cash,day=good.day;
 const leave=pick(structuredClone(good),'meeting636','meeting','leave');a.equal(M.story636View(leave).history.outcome,'alone');
 const press=pick(structuredClone(good),'meeting636','meeting','press');a.equal(M.story636View(press).history.outcome,'fragile');
 const away=travel(structuredClone(good),'central');a.equal(M.story636View(away).ready,false);a.throws(()=>pick(away,'meeting636','meeting','listen'));
 good=pick(good,'meeting636','meeting','listen');bad=pick(bad,'meeting636','meeting','listen');
 a.equal(M.story636View(good).history.outcome,'together');a.equal(M.story636View(bad).history.outcome,'split');
 a.equal(good.cash,cash);a.equal(good.day,day);a.equal(good.story635.marina_followup.choice,'warm');a.equal(good.personal632.arrival.choice,'help');
 a.throws(()=>pick(good,'meeting636','meeting','listen'));a.equal(M.story636View(JSON.parse(JSON.stringify(good))).history.outcome,'together');
});
test('legacy saves can use new meeting with no smartphone or acquaintance keys; views never modify state',()=>{
 let s=fresh();s.personal632={arrival:{choice:'help',day:1}};s.adventure633={invitation:{choice:'join',day:1},trail:{choice:'share',day:2},rival:{choice:'fair',day:3},message:{choice:'trust',day:4},return:{choice:'together',day:5}};
 const before=JSON.stringify(s);a.equal(M.story636View(s).ready,true);a.equal(JSON.stringify(s),before);
 s=M.step(s,{t:'story449',kind:'meeting636',day:s.day,id:'meeting',choice:'listen'});a.equal(M.story636View(s).history.outcome,'together');a.equal(s.story635,undefined);
});
