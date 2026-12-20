const {test}=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const html=fs.readFileSync('play/index.html','utf8'),start=html.indexOf('const RW39=(()=>')
const M=vm.runInNewContext(html.slice(start,html.indexOf('</script>',start))+';RW39',{structuredClone,console,window:{}})
function resume(){
 const old=require('./legacy-637.json'),log=structuredClone(old.events)
 let s=M.replay(log)
 const view=()=>M.foundationView(s),scene=id=>view().available.find(e=>e.id===id)
 a.equal(s.cash,old.cash);a.equal(view().campaign.done,3)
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
function chapter4(g){
 g.pick('sea.off','rest');g.pick('sea.balance','rest');g.pick('sea.future','solo')
 a.equal(g.view().campaign.done,4)
}
test('63.7 journal, real activity and refusal',()=>{
 const g=resume();g.pick('sea.off','walk');a.ok(!g.scene('sea.balance'))
 g.pick('sea.invite','no');g.walk();a.ok(!g.scene('sea.date'))
 g.pick('sea.pier','idea');g.pick('sea.balance','friend');g.pick('sea.future','go');g.reload()
})
for(const route of ['friend','date'])test('seafront · '+route,()=>{
 const g=resume();g.pick('sea.off','friends');g.pick('sea.invite','move')
 g.walk();a.ok(!g.scene('sea.date'));g.day();g.walk()
 g.pick('sea.date',route);a.equal(g.s.foundation.npc.marina.romance,route==='date'?2:0)
 const c=g.s.cash;g.pick('sea.lux','box');a.equal(g.s.cash,c-2400)
 a.throws(()=>g.act('story449','choose636',{id:'sea.lux',variant:'base',choice:'box'}));g.reload()
})
test('real pool, no duplicate charge',()=>{
 const g=resume();g.pick('sea.off','walk')
 g.act('journey339','roomStay',{hotel:'global',room:M.journey339Rooms(g.s,'global')[0]})
 const cash=g.s.cash;g.act('journey339','service',{service:'pool'});g.pick('sea.beach','float')
 a.equal(g.s.cash,cash-350);g.reload()
})
function help(g){
 chapter4(g);g.pick('test.alarm','hear');g.pick('test.story','sum')
}
for(const [id,n] of [['no',0],['time',0],['all',1200],['part',400]])test('loan · '+id,()=>{
 const g=resume();help(g);const cash=g.s.cash;g.pick('test.loan',id)
 a.equal(g.s.cash,cash-n);a.ok(!g.scene('test.return'));g.day();g.reload();g.day()
 if(n){
  a.equal(g.s.foundation.loan.due,g.s.day)
  const v=g.scene('test.return').variant;g.pick('test.return','receive')
  a.deepEqual(Array.from(g.s.foundation.loan.history,h=>h.delta),[-n,n])
  a.throws(()=>g.act('story449','choose636',{id:'test.return',variant:v,choice:'receive'}))
 }else a.ok(!g.scene('test.return'))
 a.equal(g.s.cash,cash);g.reload()
})
for(const id of ['help','break','warn','move'])test('guest list · '+id,()=>{
 const g=resume();help(g);g.pick('test.promise','yes')
 if(id==='help')g.walk()
 if(id!=='break')g.pick('test.timing',id)
 g.day();g.day()
 if(id==='move'){g.walk();g.pick('test.extra','help')}
 a.equal(g.s.foundation.promises['test.list'].status,({break:'broken',warn:'cancelled'})[id]||'kept')
 a.ok(g.scene('test.word'));g.reload()
})
function chapter5(g,mode='alone'){
 chapter4(g);g.pick('test.alarm','no')
 if(mode==='sergey')g.act('journey330','choose',{path:'team'})
 g.pick('test.slot',mode);a.ok(!g.scene('test.result'))
 if(mode==='sergey'){
  g.act('hire43',undefined,{role:'admin'})
  g.act('shift44',undefined,{role:'admin',answers:[[1],[0,2,1]],rules:52})
 }else if(mode!=='alone')g.walk()
 g.day();a.equal(g.scene('test.result').variant,({sergey:'work',marina:'date',artem:'walk',plan:'walk',alone:'warn'})[mode])
 a.equal(g.s.foundation.messages.filter(m=>m.source==='test.calendar').length,3)
 g.pick('test.result',mode==='artem'||mode==='plan'?'look':'read')
 g.pick('test.road','solo');a.equal(g.view().campaign.done,5)
}
for(const mode of ['sergey','artem','marina','plan','alone'])test('same-day clash · '+mode,()=>{
 const g=resume();chapter5(g,mode);g.reload()
})
test('missed date needs a new action to earn trust',()=>{
 const g=resume();chapter4(g);g.pick('test.alarm','no');g.pick('test.slot','marina');g.day()
 a.equal(g.scene('test.result').variant,'miss');g.pick('test.result','read')
 a.ok(!g.scene('test.repair').options.some(o=>o.id==='marina'));g.walk();g.pick('test.repair','marina');g.reload()
})
test('two private calls unlock consent and proof copy with real cost',()=>{
 const g=resume();help(g);g.pick('test.dispute','listen');g.pick('test.side.artem','ask')
 a.ok(!g.scene('test.deal').options.some(o=>o.id==='both'));g.pick('test.side.denis','ask')
 g.pick('test.deal','both');const cash=g.s.cash;g.pick('test.risk','print');a.equal(g.s.cash,cash-900);g.reload()
})
function finish(g){
 const log=g.s.foundation.trip
 g.pick('trip.home',g.s.life349.region==='adler'?'home':'stay')
 g.pick('trip.end',g.scene('trip.end').options[0].id)
 a.equal(g.view().campaign.done,6);a.equal(g.view().campaign.total,15)
 a.equal(g.view().campaign.free,false);a.ok(g.scene('love.album'));a.ok(!g.view().available.some(e=>e.chapter>7))
 a.equal(log.expenses.reduce((n,r)=>n+r.amount,0),log.total)
 g.reload()
}
for(const who of ['solo','artem'])test('1–6 · bus, mountains, Gagra, room, restaurant and return · '+who,()=>{
 const g=resume();chapter5(g,'artem')
 const {pick,day,ride,act,walk,scene}=g,cash=g.s.cash
 pick('trip.start','map');pick('trip.group',who);pick('trip.car','bus');pick('trip.budget','direct')
 a.ok(!scene('trip.david'));ride('mountain');pick('trip.depart','here')
 a.equal(M.life349Travel(g.s,'adler','bus').ready,false)
 walk();pick('trip.hike','low');pick('trip.david','tea')
 if(who==='artem'){pick('trip.help','help');pick('trip.photo','share')}else{a.ok(!scene('trip.help'));pick('trip.photo','keep')}
 pick('trip.cost','strap');pick('trip.south',who==='solo'?'solo':'group')
 day();ride('gagra');pick('trip.ab','arrive');pick('trip.return',scene('trip.return').options[0].id)
 const room=M.journey339Rooms(g.s,'don')[0],rate=M.journey339Quote(g.s,'don',room)
 a.ok(rate>0);act('journey339','roomStay',{room,hotel:'don'})
 pick('trip.hotel','stay');act('journey339','service',{service:'restaurant'});pick('trip.see','taste');pick('trip.business','compare')
 a.throws(()=>act('journey339','service',{service:'restaurant'}))
 g.reload();day();ride('adler')
 a.equal(g.s.foundation.trip.total,cash-g.s.cash)
 a.equal(g.s.foundation.trip.total,285+300+M.life349Travel({...g.s,life349:{...g.s.life349,region:'mountain',tripDay:0}},'gagra','bus').cost+rate+1200+255)
 finish(g);a.equal(g.s.foundation.npc.artem.memory.some(m=>m.id==='trip.home'),who==='artem')
 const total=g.s.foundation.trip.total;day();ride('central');a.equal(g.s.foundation.trip.total,total);g.reload()
})
test('no money, no car, no partner, no travel, no lock',()=>{
 const g=resume();chapter5(g);g.s.cash=0
 g.pick('trip.start','map');a.ok(!g.scene('trip.car').options.some(o=>o.id==='car'))
 a.throws(()=>g.ride('mountain'));g.pick('trip.depart','skip');g.pick('trip.south','solo');g.pick('trip.ab','skip')
 g.pick('trip.home','home');g.pick('trip.end','solo');a.equal(g.view().campaign.done,6)
 a.equal(g.s.cash,0);a.equal(g.s.foundation.trip.total,0)
})
test('stay home, no invented visit, reload and continue free play',()=>{
 const g=resume();chapter5(g);g.pick('trip.start','stay');g.pick('trip.depart','skip');g.pick('trip.south','later');g.pick('trip.ab','skip')
 a.ok(!g.scene('trip.hotel'));finish(g);g.day();g.walk();g.reload()
})
test('a walk before a bus ride cannot stand in for a mountain hike',()=>{
 const g=resume();chapter5(g);g.pick('trip.start','map');g.walk();g.ride('mountain')
 a.ok(!g.scene('trip.hike'));g.day();g.walk();a.ok(g.scene('trip.hike'));g.reload()
})
test('new appointment after a compromise, no borrowed activity from yesterday',()=>{
 const g=resume();chapter5(g,'plan')
 a.ok(!g.scene('test.raincheck').options.some(o=>o.id==='marina'))
 g.walk();g.pick('test.raincheck','marina');g.reload()
})
test('night in Sochi consumes ticket once, energy and next morning message',()=>{
 const g=resume(),{pick}=g;pick('sea.off','friends');g.walk();pick('sea.pier','idea')
 pick('sea.company','kristina');a.ok(!g.scene('sea.night').options.some(o=>o.id==='show'))
 g.ride('central')
 a.ok(!g.scene('sea.night').options.some(o=>o.id==='show'))
 g.act('personal399','activity',{id:'meal'})
 const cash=g.s.cash,energy=g.s.personal399.energy
 pick('sea.night','show');a.equal(g.s.cash,cash-600);a.ok(g.s.personal399.energy<energy)
 g.day();a.equal(g.s.foundation.messages.filter(m=>m.source==='sea.night').length,1);g.reload()
})
test('low balance has a free answer in the loan and resort menus',()=>{
 const g=resume();help(g);g.s.cash=100
 a.deepEqual(Array.from(g.scene('test.loan').options,o=>o.id),['time','no'])
 a.deepEqual(Array.from(g.scene('sea.lux').options,o=>o.id),['save'])
 a.throws(()=>g.act('story449','choose636',{id:'test.loan',choice:'part',variant:g.scene('test.loan').variant}))
 a.equal(g.s.cash,100);a.ok(!g.s.foundation.loan)
})
test('rest, transfer, double booking and duplicate receipts remain gated',()=>{
 const g=resume();chapter5(g);g.pick('trip.start','map');g.ride('mountain')
 const cash=g.s.cash,room=M.journey339Rooms(g.s,'imperial')[0]
 if(room&&M.journey339Quote(g.s,'imperial',room)>cash)a.throws(()=>g.act('journey339','roomStay',{room,hotel:'imperial'}))
 g.act('life349','sleep');a.equal(g.s.cash,cash-1200)
 a.throws(()=>g.act('life349','sleep'));a.throws(()=>g.ride('central'));g.reload()
})
test('romance, agreed space and no unsolicited Marina response',()=>{
 const g=resume();g.pick('sea.off','walk');g.pick('sea.invite','yes');g.walk();g.pick('sea.date','date')
 g.pick('sea.balance','love');g.pick('sea.future','solo');g.pick('test.alarm','no')
 g.pick('test.bounds','space');a.ok(!g.scene('test.slot').options.some(o=>o.id==='marina'))
 g.pick('test.slot','alone');g.day()
 a.ok(!g.s.foundation.messages.some(m=>m.source==='test.calendar'&&m.from==='marina'));g.reload()
})
test('story catalogue, version and PWA cache',()=>{
 const {events}=require('./foundation.cjs').foundationData({})
 const rows=events.filter(e=>e.chapter>=4&&e.chapter<=6)
 a.equal(rows.length,65);a.equal(rows.filter(e=>e.type==='main').length,13)
 a.equal(rows.reduce((n,e)=>n+e.variants.length,0),142);a.ok(rows.every(e=>e.chapter<=6))
 const release=require('../play/mobile-release.json')
 a.equal(release.version,'65.7');a.ok(release.variant.startsWith(release.version+'-'));a.ok(fs.readFileSync('play/sw.js','utf8').includes(release.variant))
})
