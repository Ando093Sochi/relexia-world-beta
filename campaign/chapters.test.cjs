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
function shift(g,id='admin',season=false){
 const r=M.careerRole(id),s=g.s
 if(s.career.role!==id)g.act({t:'hire43',role:id})
 let bonus=0
 if(season){
  const q=M.seasonWork53Quote(s,'ritsa',id)
  a.ok(q);bonus=q.bonus;g.op('seasonWork53','accept',{id:q.id,role:id})
 }
 const pay=M.careerPay(s,r)+bonus,cash=s.cash
 const answers=M.workGame44(s,r)[2].map((x,i)=>M.order52(s,r,i)||x[3])
 const e={t:'shift44',role:id,rules:52,answers}
 g.act(e);a.equal(g.s.cash,cash+pay);a.equal(g.s.foundation.triggered.lastShift.amount,pay)
 a.throws(()=>M.step(structuredClone(g.s),e));a.equal(g.s.cash,cash+pay)
}
function career(g){
 g.second();g.pick('money.start','job');g.op('journey330','choose',{path:'team'})
 g.pick('money.interview','refused');a.equal(g.s.foundation.flags.refused,true)
}
test('interview rejection, real seasonal shift, no duplicate salary, growth, end of chapter 3',()=>{
 const g=game(),{pick,day}=g;career(g)
 g.act({t:'hire43',role:'admin'});pick('money.shift','practice')
 a.throws(()=>M.step(structuredClone(g.s),{t:'shift44',role:'admin',answers:[],rules:52}))
 a.ok(!g.scene('money.receipt'))
 const energy=g.s.personal399.energy
 shift(g,'admin',true);a.ok(g.s.personal399.energy<energy)
 const money=g.s.cash;pick('money.receipt','hold');a.equal(g.s.cash,money);g.reload()
 pick('money.growth','shift');day();pick('money.clash','work');shift(g);day()
 a.ok(g.s.foundation.flags.covered);pick('money.after','extra')
 a.equal(M.storyFinance637(g.s).qualified,false);shift(g);a.equal(M.storyFinance637(g.s).qualified,true)
 pick('money.promotion','lead');pick('money.audit','review');pick('money.path','job');g.reload()
 a.equal(g.view().campaign.done,3);a.equal(g.view().campaign.free,false);a.equal(g.view().campaign.total,15)
 a.ok(g.scene('sea.off'));a.ok(!g.view().available.some(e=>e.chapter>4));a.ok(M.story73View(g.s))
})
test('capital path with a native bank deposit, no hiring',()=>{
 const g=game();g.second();g.pick('money.start','own');g.day()
 g.op('bank279','start');g.op('bank279','deposit',{amount:10000,term:90,bank:'capital'})
 a.equal(g.s.cash,8800);a.equal(M.bank279Summary(g.s).deposits,10000)
 g.pick('money.audit','reserve');g.pick('money.path','free');g.reload()
 a.equal(g.view().campaign.done,3);a.equal(g.s.career.role,null)
})
test('empty wallet: no fake stay or capital path, free recovery and successful gig',()=>{
 const g=game();g.s.cash=0
 a.throws(()=>M.step(structuredClone(g.s),{t:'life349',kind:'sleep',day:1}))
 g.op('journey330','choose',{path:'team'})
 const pay=M.careerPay(g.s,M.careerRole('admin'))
 g.act({t:'hire43',role:'admin'});g.act({t:'shift44',role:'admin',rules:52,answers:[[1],[0,2,1]]})
 a.equal(g.s.cash,pay);g.second();a.ok(!g.scene('money.start').options.some(o=>o.id==='own'))
 g.pick('money.start','gig');const m=M.journey339Mission(g.s)
 g.op('journey339','mission',{index:m.index,answer:(m.ok+1)%m.options.length})
 a.ok(!g.scene('money.receipt'));g.day()
 const now=g.s.cash;g.op('journey339','mission',{index:m.index,answer:m.ok});a.equal(g.s.cash,now+m.pay)
 g.pick('money.receipt','hold');g.pick('money.audit','review');g.pick('money.path','self')
 a.equal(g.s.cash,now+m.pay);a.equal(g.view().campaign.done,3)
})
test('missed cover changes work trust once across replay',()=>{
 const g=game();career(g);shift(g);g.pick('money.receipt','rest');g.day()
 const trust=g.s.foundation.npc.sergey.trust;g.pick('money.clash','work');g.day();g.day();g.reload()
 a.equal(g.s.foundation.npc.sergey.trust,trust-2)
})
test('a shift despite a promised meeting costs trust and preserves the actual payment',()=>{
 const g=game(),{pick,day}=g;g.first();pick('friends.sea','yes');pick('friends.road','no');day();day();pick('friends.circle','open')
 pick('money.start','job');g.op('journey330','choose',{path:'team'});shift(g,'waiter');pick('money.receipt','hold');day()
 const trust=g.s.foundation.npc.artem.trust
 pick('money.clash','meet');shift(g,'cook');day();a.equal(g.s.foundation.npc.artem.trust,trust-2)
 a.equal(g.scene('money.after').variant,'late');g.reload()
})
for(const id of ['admin','maid','waiter','cook','tech','houseman','manager'])test('native shift · '+id,()=>{
 const g=game();g.second();g.pick('money.start','job');g.op('journey330','choose',{path:'team'})
 if(id==='manager'){
  a.ok(!g.scene('money.interview').options.some(o=>o.id==='lead'))
  g.op('personal399','study',{id:'business'})
  a.ok(g.scene('money.lessons'));g.pick('money.interview','lead')
 }else g.pick('money.interview','learn')
 shift(g,id);a.equal(g.scene('money.receipt').variant,'pay');g.reload()
})
test('real hotel and restaurant with no repeated spend',()=>{
 const g=game(),{op,pick}=g
 pick('life.arrival','build')
 const room=M.journey339Rooms(g.s,'global')[0],rate=M.journey339Quote(g.s,'global',room)
 op('journey339','roomStay',{hotel:'global',room});pick('life.keys','quiet')
 op('life349','explore',{kindOf:'walk'});pick('life.city','service')
 a.ok(!g.scene('life.table'));op('journey339','service',{service:'restaurant'})
 a.ok(g.scene('life.table'));pick('life.table','watch');g.reload()
 a.equal(g.s.cash,20000-rate-M.journey339Services.restaurant.price)
})
test('moving an appointment cannot be repeated, date cannot be kept remotely',()=>{
 const g=game(),{op,pick,day}=g;g.first(true);pick('friends.sea','later');pick('friends.road','route')
 day();pick('friends.invite','yes');pick('friends.deadline','move');day()
 a.ok(!g.scene('friends.deadline'));a.deepEqual(Array.from(g.scene('friends.notice').options,o=>o.id),['warn']);a.ok(!g.scene('friends.meet'));day()
 op('life349','travel',{to:'central',mode:'bus'})
 a.ok(!g.scene('friends.meet').options.some(o=>o.id==='keep'));pick('friends.meet','warn');g.reload()
})


test('campaign polish · acquainted Marina can use the live calendar during chapter 2',()=>{
 const g=game()
 a.ok(!M.socialMenu(g.s).some(r=>r.id==='start'))
 g.first(true)
 a.ok(!g.s.foundation.done['money.start'])
 a.ok(M.socialMenu(g.s).some(r=>r.id==='start'&&r.enabled))
 const cash=g.s.cash
 g.op('story449','social65',{id:'start'})
 const l=g.s.foundation.live65
 a.equal(l.early,true)
 a.equal(l.npc648.forecast.length,7)
 a.ok(M.socialMenu(g.s).some(r=>r.id==='call.marina'&&r.enabled))
 a.ok(!M.socialMenu(g.s).some(r=>r.id==='call.artem'||r.id==='referral'))
 g.op('story449','social65',{id:'call.marina'})
 a.throws(()=>g.op('story449','social65',{id:'call.marina'}))
 g.op('life349','explore',{kindOf:'walk'})
 g.day()
 a.equal(l.npc648.days,1)
 a.ok(l.people.marina.memories.some(m=>m.text==='Время на отдых'))
 a.equal(g.s.cash,cash)
 g.reload()
})
test('campaign polish · no contacts or unsolicited news before actual acquaintance; optional start and transition',()=>{
 const g=game()
 g.first()
 a.ok(!g.s.foundation.live65)
 g.op('story449','social65',{id:'start'})
 a.ok(M.socialMenu(g.s).some(r=>r.id==='meet'))
 a.ok(!M.socialMenu(g.s).some(r=>r.id.startsWith('call.')))
 const before=g.s.foundation.messages.filter(m=>m.source?.startsWith('news65.')).length
 for(let i=0;i<8;i++)g.day()
 a.equal(g.s.foundation.messages.filter(m=>m.source?.startsWith('news65.')).length,before)
 g.pick('friends.sea','no');g.pick('friends.road','no');g.day();g.day();g.pick('friends.birthday','no');g.pick('friends.circle','solo')
 a.equal(g.view().campaign.done,2)
 const days=g.s.foundation.live65.npc648.days
 g.pick('money.start','job')
 a.ok(!M.socialMenu(g.s).some(r=>r.id==='start'||r.id==='meet'))
 g.day()
 a.equal(g.s.foundation.live65.npc648.days,days+1)
 g.reload()
})
