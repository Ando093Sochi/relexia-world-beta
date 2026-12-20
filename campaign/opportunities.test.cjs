const {test}=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const html=fs.readFileSync('play/index.html','utf8'),start=html.indexOf('const RW39=(()=>')
const M=vm.runInNewContext(html.slice(start,html.indexOf('</script>',start))+';RW39',{structuredClone,console,window:{}})
function resume(){
 const old=require('./legacy-638.json'),log=structuredClone(old.events)
 let s=M.replay(log)
 const view=()=>M.foundationView(s),scene=id=>view().available.find(e=>e.id===id)
 a.equal(s.cash,old.cash);a.equal(view().campaign.done,6)
 function act(t,kind,fields={}){
  const e=t==='day'?{t}:{t,kind,day:s.day,...fields}
  s=M.step(s,e);log.push(e)
 }
 function pick(id,choice){
  const v=scene(id)
  a.ok(v?.options.some(o=>o.id===choice),id+' / '+choice+' '+JSON.stringify(v))
  act('story449','choose636',{id,variant:v.variant,choice})
 }
 function reload(){
  const next=M.replay(JSON.parse(JSON.stringify(log)))
  a.deepEqual(next.foundation,s.foundation);a.equal(next.cash,s.cash)
  a.deepEqual(next.life349,s.life349);a.deepEqual(next.personal399,s.personal399)
  a.ok(M.story73View(next));s=next
 }
 return {get s(){return s},pick,act,scene,reload,view,day:()=>act('day'),walk:()=>act('life349','explore',{kindOf:'walk'}),ride:to=>act('life349','travel',{to,mode:'bus'})}
}
function next(g,choice,id){
 const e=g.view().available.find(e=>e.type==='main')
 a.ok(e);if(id)a.equal(e.id,id)
 g.pick(e.id,choice||e.options[0].id)
}
function seven(g,end='friend'){
 const yes=['couple','home','split'].includes(end)
 for(const c of ['share',yes?'yes':end,'pier','family',yes?'couple':end==='space'?'solo':end,null,'rest','skip',null])next(g,c)
 if(end==='home')g.act('life349','sleep')
 next(g,end==='home'?'home':'apart')
 next(g,yes?'goal':'own');next(g,end)
 a.equal(g.view().campaign.done,7);g.reload()
}
for(const end of ['couple','friend','home','solo','split','space'])test('63.8 → '+end,()=>{
 const g=resume()
 if(end==='solo')g.s.foundation.flags['marina.space']=true
 if(end==='solo'){a.equal(g.scene('love.album').options.length,1);delete g.s.foundation.flags['marina.space'];next(g);next(g,'space');next(g);next(g);next(g,'solo');for(let i=0;i<6;i++)next(g);next(g,'solo');g.reload()}
 else seven(g,end)
 a.equal(g.s.foundation.done['love.future'].choice,end)
 a.equal(!!g.s.foundation.address639,end==='home')
 if(['space','split'].includes(end))a.ok(!g.scene('extra7.help'))
})
test('actual meeting fee and duplicate rejected',()=>{
 const g=resume();next(g);next(g,'yes');const cash=g.s.cash;next(g,'tea')
 a.equal(g.s.cash,cash-320);a.throws(()=>g.act('story449','choose636',{id:'love.meet',choice:'tea',variant:'date'}));g.reload()
})
function eight(g,end='friend'){
 seven(g,end)
 for(let i=0;i<15;i++)next(g)
 a.equal(g.view().campaign.done,8);a.equal(g.s.foundation.done['self.credit'].choice,'no')
 g.reload()
}
test('independent without purchase or loan',()=>{
 const g=resume();g.s.cash=0
 a.throws(()=>g.act('life349','buyHome'));a.throws(()=>g.act('life349','sleep'))
 g.s.cash=18800;eight(g);a.equal(g.s.cash,18800)
})
test('real deposit survives restart',()=>{
 const g=resume();seven(g);next(g)
 g.act('bank279','start');g.act('bank279','deposit',{amount:10000,term:90,bank:'capital'})
 a.ok(g.scene('extra8.deposit'));g.reload();a.equal(g.s.cash,8800);a.equal(M.bank279Summary(g.s).deposits,10000)
})
test('shared payments, separate days',()=>{
 const g=resume();seven(g,'home');g.day();g.act('life349','sleep')
 a.equal(g.s.foundation.household639,1200);g.reload()
})
test('owned home, renovation lead time, furniture and travel · seeded capital',()=>{
 const g=resume();seven(g);g.s.cash=2300000
 g.act('life349','buyHome');g.act('life349','renovate639',{material:'panel'})
 const bed=()=>g.act('life349','furnish639',{material:'bed'})
 a.throws(bed);g.day();a.throws(bed);g.day();bed();a.throws(bed)
 a.equal(g.s.cash,92000);g.ride('mountain')
 a.equal(g.s.life349.repairs.adler.furnished,true)
 a.throws(()=>g.act('life349','renovate639',{material:'paint'}))
})
function start9(g,partner='no',id='ritsa',route='career'){
 for(const c of [null,null,id,route,null,null,null,null,partner])next(g,c)
}
function end9(g){
 next(g,'check','big.client')
 if(!g.scene('big.results'))g.day()
 next(g,'check','big.results')
 for(let i=0;i<5;i++)next(g)
 a.equal(g.view().campaign.done,9);a.equal(g.view().campaign.free,false)
 a.ok(g.scene('dark.news'));a.ok(!g.view().available.some(e=>e.chapter>10))
}
function serve(g){
 g.act('journey330','choose',{path:'team'})
 g.act('hire43',undefined,{role:'admin'})
 const shift=()=>g.act('shift44',undefined,{role:'admin',answers:[[1],[0,2,1]],rules:52})
 const prev=g.s.cash;shift();a.equal(g.s.cash-prev,1800);a.throws(shift)
}
for(const [id,end] of [['ritsa','split'],['don','home'],['imperial','friend']])test('1–9, career and no partnership · '+id,()=>{
 const g=resume();eight(g,end);start9(g,'no',id)
 a.ok(!g.scene('extra9.partner'));for(let i=0;i<4;i++)next(g)
 a.ok(!g.scene('big.client'));serve(g);a.equal(g.s.foundation.period639.wages,1800)
 end9(g);g.reload()
})
for(const keep of [true,false])test('promise to Denis, restart · '+keep,()=>{
 const g=resume();eight(g);start9(g,'yes');g.reload()
 if(keep)g.pick('extra9.partner','send')
 g.day();g.reload();a.equal(g.s.foundation.promises['venture.report'].status,keep?'kept':'broken')
})
for(const mode of ['owner','lease','manager'])test('hotel contract · seeded eligibility · '+mode,()=>{
 const g=resume();eight(g);start9(g,'other','ritsa','hotel');next(g)
 const s=g.s;s.city179={...M.cityState179(s),enabled:true,place:'ritsa',visits:['ritsa']};s.grace199={hotels:{ritsa:{done:['entry']}}}
 s.cash=150000000
 const q=M.econ229Quote('ritsa',mode,s)
 a.ok(q)
 g.act('econ229','sign',{id:'ritsa',mode});a.equal(g.s.cash,150000000-q.price)
 next(g,'run');next(g);next(g);g.day()
 const row=g.s.econ229.last.find(r=>r.id==='ritsa')
 a.equal(g.s.foundation.period639.net,row.amount)
 a.ok(row.gross>0);end9(g)
})
test('chapter catalogue',()=>{
 const rows=require('./foundation.cjs').foundationData({}).events
 for(const [ch,m,d] of [[7,12,20],[8,15,25],[9,20,30]]){
  const events=rows.filter(e=>e.chapter===ch)
  a.equal(events.filter(e=>e.type==='main').length,m);a.equal(events.length,m+d)
 }
})
test('last boundary, optional history and actual outing',()=>{
 const g=resume()
 const x=g.s.foundation
 x.done['friends.us']={choice:'date'};x.history.push({id:'friends.us',choice:'date'})
 x.done['test.bounds']={choice:'friend'};x.history.push({id:'test.bounds',choice:'friend'})
 delete x.trip
 a.match(g.scene('love.album').lines[0],/городе/)
 next(g);a.equal(g.scene('love.signal').variant,'quiet')
 a.ok(!g.scene('love.signal').options.some(o=>o.id==='yes'))
})
test('real trip expense and promised shift follow-up',()=>{
 const g=resume()
 for(const c of ['share','yes','pier','road','couple',null,'work','mountain'])next(g,c)
 const cash=g.s.cash;g.ride('mountain')
 a.equal(g.s.foundation.outing639.spent,cash-g.s.cash)
 g.day();a.ok(g.s.foundation.messages.some(v=>v.source==='love.schedule'));g.reload()
})
test('no prior contact or optional trip, zero cash → 9/15',()=>{
 const g=resume();g.s.cash=0
 g.s.foundation.npc.marina.memory=[];delete g.s.foundation.trip
 for(let i=0;i<27;i++)next(g)
 a.equal(g.view().campaign.done,8);a.equal(g.s.cash,0)
 start9(g);for(let i=0;i<4;i++)next(g)
 serve(g);end9(g);a.equal(g.s.cash,1800)
})
test('an active personal loan carries into the final profile',()=>{
 const g=resume();g.s.foundation.loan={from:'denis',amount:400,day:1,due:3,history:[]}
 for(let i=0;i<27;i++)next(g)
 start9(g);for(let i=0;i<4;i++)next(g)
 serve(g);end9(g)
 a.match(g.s.foundation.history.find(h=>h.id==='big.end').lines.join(' '),/не возвращено 400/)
})
test('tariff, marketing and staff use native hotel handlers',()=>{
 const g=resume();eight(g);start9(g)
 const s=g.s;s.city179={...M.cityState179(s),enabled:true,place:'ritsa',visits:['ritsa']};s.grace199={hotels:{ritsa:{done:['entry']}}};s.cash=150000000
 const run=(type,kind,fields)=>g.act(type,kind,{id:'ritsa',...fields})
 run('econ229','sign',{mode:'owner'});run('ops239','activate')
 const c=s.econ229.contracts.ritsa,before=M.econ229Daily(s,'ritsa',c)
 run('ops239','policy',{what:'price',value:110})
 run('ops239','policy',{what:'ads',value:2})
 a.notEqual(M.econ229Daily(s,'ritsa',c).amount,before.amount)
 run('hr249','activate');a.ok(c.hr249.people.length)
 const chief=c.hr249.people.find(p=>p.role===0)
 if(chief.skill<2)run('hr249','train',{n:chief.n})
 run('hr249','promote',{n:chief.n})
 a.ok(g.scene('extra9.manager'))
})
test('economic answers reflect the selected forecast and never pay for review',()=>{
 const g=resume();eight(g)
 const cash=g.s.cash;g.pick('extra8.rent','week')
 a.match(g.s.foundation.history.at(-1).result.replace(/\s/g,''),/8400RC/)
 for(const c of [null,null,'ritsa','hotel',null,null,'low','lease'])next(g,c)
 a.match(g.s.foundation.history.at(-1).result,/Аренда за год/)
 g.pick('extra9.season','summer')
 a.match(g.s.foundation.history.at(-1).result,/месяц 7/)
 a.equal(g.s.cash,cash);g.reload()
})
test('real bank debt, quote schedule and early repayment · seeded earnings',()=>{
 const g=resume();eight(g);g.act('bank279','start')
 g.s.balance419.days=Array.from({length:30},(_,i)=>({day:i+1,wages:1800,net:0}))
 const q=M.bank279Quote(g.s,'capital',360,100000)
 a.equal(q.ready,true);const start=g.s.cash
 g.act('bank279','loan',{bank:'capital',term:360,amount:100000})
 a.equal(g.s.cash,start+100000-q.fee)
 g.act('bank279','pay',{loan:1,amount:5000})
 a.equal(M.bank279Summary(g.s).debt,95000);a.ok(g.scene('extra8.pay'))
})
