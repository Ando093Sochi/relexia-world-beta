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
