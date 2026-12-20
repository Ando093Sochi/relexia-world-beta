const {test}=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const html=fs.readFileSync('play/index.html','utf8'),start=html.indexOf('const RW39=(()=>')
const M=vm.runInNewContext(html.slice(start,html.indexOf('</script>',start))+';RW39',{structuredClone,console,window:{}})
function game(old=false){
 const journal=require('./legacy-635.json').events.slice(0,old?undefined:-2)
 let s=M.replay(journal)
 const view=()=>M.foundationView(s)
 const act=e=>{s=M.step(s,e);journal.push(e)}
 const op=(t,kind,args={})=>act({t,kind,day:s.day,...args})
 const scene=id=>view().available.find(e=>e.id===id)
 const pick=(id,choice)=>{const v=scene(id);a.ok(v,'Missing '+id+' on '+s.day);op('story449','choose636',{id,variant:v.variant,choice})}
 const day=()=>act({t:'day'})
 const first=(social=false)=>{
  pick('life.arrival','new');op('life349','sleep');pick('life.keys','walk')
  op('life349','explore',{kindOf:'walk'});pick('life.city','sea');pick('life.day','city')
  if(social&&!old)op('story449','personal632',{id:'arrival',choice:'help'})
  else {op('personal399','start');op('personal399','activity',{id:'rest'})}
  day();pick('life.plan',social?'people':'wait');a.equal(view().campaign.done,1)
 }
 const second=()=>{
  first();pick('friends.sea','no');pick('friends.road','no');day();day();pick('friends.birthday','no');pick('friends.circle','solo')
  a.equal(view().campaign.done,2)
 }
 return {get s(){return s},act,op,pick,scene,view,day,first,second,reload(){
  const next=M.replay(JSON.parse(JSON.stringify(journal)));a.deepEqual(next.foundation,s.foundation);a.equal(next.cash,s.cash);s=next
 }}
}
test('independent life without meeting anyone, refusals and reload',()=>{
 const g=game();g.second();a.equal(g.s.cash,18800);a.equal(g.s.personal632,undefined);a.equal(g.s.foundation.npc.marina.romance,0);g.reload()
})
test('old contact, current phone, bus, trail, conflict, Anna, party and Krasnaya Polyana',()=>{
 const g=game(true),{pick,op,day}=g;g.first(true)
 a.throws(()=>op('story449','personal632',{id:'arrival',choice:'help'}))
 pick('friends.sea','yes');pick('friends.table','listen');pick('friends.anna','cinema')
 op('story449','message635',{id:'artem_invite',choice:'solo'})
 a.equal(g.scene('friends.road').variant,'planned');pick('friends.road','route')
 op('life349','travel',{to:'mountain',mode:'bus'});op('story449','adventure633',{id:'trail',choice:'share'})
 pick('friends.david','hike');pick('friends.max','fish');pick('friends.debate','both')
 day();op('life349','travel',{to:'central',mode:'bus'});pick('friends.show','back')
 day();op('life349','travel',{to:'adler',mode:'bus'});pick('friends.birthday','party');pick('friends.sergey','ask');g.reload()
})
for(const route of ['no','warn','move','keep','break'])test('Marina · '+route,()=>{
 const g=game(),{pick,day}=g;g.first(true);pick('friends.sea','yes');pick('friends.table','story');pick('friends.road','no')
 day();pick('friends.invite',route==='no'?'no':'yes')
 if(['warn','move'].includes(route))pick('friends.deadline',route)
 day()
 if(route==='move')day()
 if(['keep','move'].includes(route))pick('friends.meet','keep')
 if(route==='break'){
  day();const old=g.s.foundation.npc.marina.trust
  pick('friends.sorry','sorry');day();pick('friends.frames','help');pick('friends.repair','call')
  a.ok(g.s.foundation.npc.marina.trust>old)
 }
 a.equal(g.s.foundation.promises['friends.gallery']?.status,({no:undefined,warn:'cancelled',break:'broken'})[route]??(route==='no'?undefined:'kept'))
 pick('friends.us','friend');a.equal(g.s.foundation.npc.marina.romance,0);g.reload()
})
test('birthday gift costs exactly once and only on the calendar day',()=>{
 const g=game();g.first();g.pick('friends.sea','later');g.pick('friends.road','no');g.day();a.ok(!g.scene('friends.birthday'));g.day()
 const before=g.s.cash;g.pick('friends.birthday','gift');a.equal(g.s.cash,before-350)
 a.throws(()=>g.op('story449','choose636',{id:'friends.birthday',variant:'normal',choice:'gift'}));g.reload()
})
