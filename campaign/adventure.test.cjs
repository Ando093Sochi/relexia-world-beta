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
