const {test}=require('node:test')
const a=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const html=fs.readFileSync('play/index.html','utf8'),start=html.indexOf('const RW39=(()=>')
const M=vm.runInNewContext(html.slice(start,html.indexOf('</script>',start))+';RW39',{structuredClone,console,window:{}})
function play(save=require('./legacy-652.json')){
 const events=structuredClone(save.events)
 const s=M.replay(events),x=s.foundation
 a.equal(s.cash,save.cash)
 function act(t,kind,fields={}){
  const e=t==='day'?{t}:{t,day:s.day,...(kind?{kind}:{}),...fields}
  M.step(s,e);events.push(e)
 }
 const social=id=>act('story449','social65',{id})
 const has=id=>M.socialMenu(s).some(r=>r.id===id&&r.enabled)
 const scene=id=>M.foundationView(s).available.find(v=>v.id===id)
 const pick=(id,choice)=>act('story449','choose636',{id,variant:scene(id).variant,choice})
 const reload=()=>{const r=M.replay(JSON.parse(JSON.stringify(events)));a.deepEqual(r.foundation,s.foundation);a.equal(r.cash,s.cash)}
 const day=()=>act('day'),walk=()=>act('life349','explore',{kindOf:'walk'})
 const gig=()=>{const m=M.journey339Mission(s);act('journey339','mission',{index:m.index,answer:m.ok})}
 return {s,x,events,act,social,has,scene,pick,reload,day,walk,gig}
}
test('65.3 · frozen 65.2 journal, no implicit opt-in and no effect from reading',()=>{
 const g=play(),snap=structuredClone(g.x)
 a.equal(g.x.outlook643.ending,'newlife');a.ok(g.has('start'));a.ok(!g.x.live65)
 a.equal(JSON.stringify(snap),JSON.stringify(g.x))
 a.throws(()=>g.social('call.marina'));g.reload()
})
test('65.3 · individual reactions, initiative, memory, repeat protection',()=>{
 const g=play(),cash=g.s.cash
 g.social('start');a.throws(()=>g.social('start'))
 g.social('call.artem');a.throws(()=>g.social('call.artem'))
 g.day();g.walk();g.day()
 const p=g.x.live65.people
 a.equal(Object.keys(p).length,8)
 a.ok(p.artem.mood>p.sergey.mood);a.equal(p.sergey.memories.at(-1).text,'Время на отдых')
 a.equal(g.s.cash,cash);g.reload()
})
test('65.4 · one rolling agenda, work, changed plans, progress and unsolicited letters',()=>{
 const g=play(require('./legacy-639.json'))
 g.social('start')
 const l=g.x.live65,n=l.npc648
 a.equal(n.forecast.length,7)
 for(let i=0;i<60;i++)g.day()
 a.equal(n.history.length,14);a.equal(n.days,60)
 a.ok(n.history.flatMap(d=>d.people).some(r=>r.plan.includes('смена по просьбе')))
 a.ok(Object.values(l.people).some(p=>p.achieved))
 a.ok(g.x.messages.some(m=>m.source.startsWith('news65.')))
 g.reload()
})
function joinCircle(g){
 g.social('start');g.pick('extra13.socialcircle','enable')
 return g.x.stage13.social651
}
function offer(g){
 for(let n=0;n<18&&!g.scene('extra13.groupinvite');n++)g.day()
 a.ok(g.scene('extra13.groupinvite')?.phone)
 return g.x.stage13.social651.invite
}
test('65.5 · actual walk, hotel restaurant, bus and tour with only native charges',()=>{
 const g=play(),q=joinCircle(g),start=g.s.cash
 let charges=0
 for(const kind of ['walk','restaurant','travel','tour']){
  const i=offer(g);a.equal(i.kind,kind)
  g.pick('extra13.groupinvite','accept')
  while(g.s.day<i.target)g.day()
  a.ok(g.x.stage13.npc648.forecast[0].people.some(p=>p.status==='booked'))
  const from=g.s.cash
  if(kind==='walk')g.walk()
  if(kind==='restaurant'){
   const hotel='global',room=M.journey339Rooms(g.s,hotel)[0]
   g.act('journey339','roomStay',{hotel,room})
   g.act('journey339','service',{service:'restaurant'})
  }
  if(kind==='travel')g.act('life349','travel',{to:i.region,mode:'bus'})
  if(kind==='tour')g.act('life349','explore',{kindOf:'tour'})
  charges+=from-g.s.cash
  g.day();a.equal(i.status,'kept',JSON.stringify(i));a.ok(i.receipt)
  a.equal(g.s.cash,start-charges)
 }
 a.equal(q.groupTotals.kept,4);a.ok(Object.keys(g.x.live65.circles).length>1)
 g.reload()
})
test('65.5 · a walk cannot stand in for restaurant service',()=>{
 const g=play(),q=joinCircle(g)
 offer(g);g.pick('extra13.groupinvite','decline')
 const i=offer(g);g.pick('extra13.groupinvite','accept')
 while(g.s.day<i.target)g.day()
 g.walk();g.day();a.equal(i.status,'missed');a.equal(q.groupTotals.broken,1)
 g.day();a.equal(q.groupTotals.broken,1);g.reload()
})
test('65.7 · witness provenance, no idle gossip, no second penalty for a missed meeting',()=>{
 const g=play(),q=joinCircle(g),l=g.x.live65
 for(let n=0;n<16;n++)g.day()
 a.ok(!l.news?.length)
 g.gig();g.day()
 a.equal(l.news.length,1);a.equal(l.news[0].source,'sergey')
 const before=q.reputation.score
 const i=offer(g);g.pick('extra13.groupinvite','accept')
 while(g.s.day<=i.target)g.day()
 a.equal(q.reputation.score,before-2);a.equal(l.news.at(-1).source,i.people[0])
 const size=l.news.length;g.day();a.equal(l.news.length,size);a.equal(q.reputation.score,before-2)
 g.reload()
})
test('65.7 · established friendship carries sourced impressions once, recovery remains possible',()=>{
 const g=play(),q=joinCircle(g),l=g.x.live65
 for(let i=0;i<60;i++)g.day()
 for(let n=0;n<6;n++){
  const i=offer(g)
  g.pick('extra13.groupinvite','accept')
  while(g.s.day<=i.target)g.day()
 }
 const heard=l.news.filter(m=>m.recipient)
 a.ok(heard.length>0,JSON.stringify(l.news))
 for(const m of heard){a.ok(m.credibility>=2);a.notEqual(m.source,m.recipient)}
 a.ok(q.reputation.score>=-20);a.equal(g.x.outlook643.ending,'newlife')
 g.reload()
})
function paidShift(g,role=g.s.career.role){
 const r=M.careerRole(role)
 const answers=M.workGame44(g.s,r)[2].map((q,i)=>M.order52(g.s,r,i)||q[3])
 g.act('shift44',null,{role,answers,rules:52})
}
test('65.8 · referral is not employment, two shifts complete a project, owner requires scout and tender',()=>{
 const g=play(),cash=g.s.cash
 g.social('start');g.social('referral')
 const b=g.x.live65.business
 a.notEqual(g.s.career.role,b.role);a.equal(g.s.cash,cash)
 g.social('project')
 g.act('hire43',null,{role:b.role})
 g.day();paidShift(g);g.social('network')
 a.ok(!b.pitch);a.ok(!g.has('pitch.paraiso'));a.equal(b.projects,0)
 g.day();paidShift(g)
 a.equal(b.projects,1);a.equal(b.trust,3)
 const earned=g.s.cash;g.act('network269','start')
 a.ok(!g.has('pitch.paraiso'))
 g.act('network269','scout',{region:'adler'})
 const id='paraiso',read=(mode,plan)=>M.network269Quote(g.s,id,mode,plan)
 const {preferredMode:mode,preferred:plan}=read('manager','service')
 const q=read(mode,plan)
 g.social('pitch.'+id);a.equal(read(mode,plan).score,q.score+3)
 a.equal(read(mode,plan==='service'?'cost':'service').backing,0)
 a.equal(read(mode,plan).price,q.price)
 a.throws(()=>g.act('network269','bid',{id,mode,plan}))
 a.ok(!g.s.econ229?.contracts[id]);a.ok(g.s.cash<earned)
 for(let n=0;n<5;n++)g.day()
 a.ok(!b.pitch);a.equal(read(mode,plan).backing,0);g.reload()
})
test('65.8 · overdue project reduces trust once, no fine, independent work stays available',()=>{
 const g=play(),cash=g.s.cash
 g.social('start');g.social('referral');g.social('project')
 for(let n=0;n<8;n++)g.day()
 const b=g.x.live65.business
 a.equal(b.trust,-1);a.equal(b.last.success,false);a.equal(g.s.cash,cash)
 a.ok(g.has('project'));paidShift(g);a.ok(g.s.cash>cash);g.reload()
})
test('65.9 · 30 / 90 / 365 / 1000 days, rolling histories, save growth and replay',()=>{
 const g=play(),q=joinCircle(g),l=g.x.live65,cash=g.s.cash,day=g.s.day
 const start=performance.now(),metrics=[]
 let invitations=0
 for(let n=1;n<=1000;n++){
  if(q.invite?.status==='offered'){
   g.pick('extra13.groupinvite','decline')
   invitations++
  }
  if(q.conflict?.status==='open')g.pick('extra13.groupconflict','space')
  g.day()
  if(![30,90,365,1000].includes(n))continue
  const save=JSON.stringify({version:1,events:g.events})
  const bytes=Buffer.byteLength(save),sample=performance.now()
  g.reload()
  const replay=Math.round(performance.now()-sample)
  metrics.push({days:n,operations:g.events.length,bytes,replayMs:replay,messages:g.x.messages.length,invitations})
  a.equal(g.s.day,day+n);a.equal(q.days,n);a.equal(g.s.cash,cash)
  a.equal(g.x.stage13.npc648.history.length,14)
  a.ok(q.history.length<=24);a.ok(g.x.messages.length<130)
  a.ok(Object.values(l.people).every(p=>p.memories.length<=6))
  a.ok(g.events.length<n*2+350);a.ok(bytes<150000)
  a.ok(M.foundationView(g.s).campaign.free)
 }
 a.ok(invitations>40&&invitations<250)
 console.log('LONG_RUN',JSON.stringify(metrics),'elapsedMs',Math.round(performance.now()-start))
 if(process.env.SELF_QA_FIXTURE){
  fs.writeFileSync(process.env.SELF_QA_FIXTURE+'-long.json',JSON.stringify({version:1,events:g.events}))
  fs.writeFileSync(process.env.SELF_QA_FIXTURE+'-metrics.json',JSON.stringify(metrics,null,2))
 }
})
test('65.9 · zero cash, no business, no partner, quiet free play and booked plans',()=>{
 const g=play();g.s.cash=0
 const q=joinCircle(g)
 for(let i=0;i<90;i++)g.day()
 a.equal(g.s.cash,0);a.equal(q.days,90)
 a.equal(g.x.family642.status,'independent');a.ok(!g.x.family642.person)
 a.ok(!g.has('groceries')&&!g.has('estate')&&!g.has('date.walk'))
 a.equal(Object.keys(M.econ229State(g.s).contracts).length,0)
 g.gig();a.ok(g.s.cash>0)
})
test('65.9 · UI version, actual RW39 bytes, service worker and install metadata agree',()=>{
 const release=require('../play/mobile-release.json')
 a.equal(release.economy,require('node:crypto').createHash('sha256').update(html.slice(start,html.indexOf('</script>',start))).digest('hex'))
 a.ok(html.includes('ОДИНОЧНАЯ ИГРА · '+release.version))
 a.equal(html.split('RELEXIA WORLD · '+release.version).length,3)
 a.ok(fs.readFileSync('play/sw.js','utf8').includes("cache=prefix+'"+release.variant+"'"))
})
test('65.9 · 96 authored letters in 12 themes, no copied replies, narratives or charges',()=>{
 const g=play(),q=joinCircle(g),cash=g.s.cash
 // Meet the remaining acquaintances by accepting actual group walks.
 for(let n=0;n<36&&Object.values(g.x.npc).some(p=>!p.memory.length);n++){
  const i=offer(g)
  g.pick('extra13.groupinvite',i.kind==='walk'?'accept':'decline')
  if(i.status==='accepted'){while(g.s.day<i.target)g.day();g.walk();g.day()}
 }
 g.social('letters')
 const h=g.x.live65.letters
 const seen=new Set(),answers=new Set()
 g.social('lettersToggle');g.day();a.ok(!h.seen.length);g.social('lettersToggle')
 for(let n=0;n<96;n++){
  for(let wait=0;wait<5&&h.active==null;wait++)g.day()
  a.ok(h.active!=null,'missing #'+n)
  const id=h.active
  const menu=M.socialMenu(g.s)
  seen.add(menu.find(r=>r.id==='letter.'+id).note)
  g.social('reply.'+id);answers.add(h.reply)
  a.throws(()=>g.social('reply.'+id))
 }
 a.equal(new Set(h.seen).size,96);a.equal(seen.size,96);a.equal(answers.size,96)
 a.equal(g.s.cash,cash);g.reload()
})
test('65.9 · chapter 7 requires consent and an actual date for the new route',()=>{
 const g=play(require('./legacy-638.json'))
 g.social('start');g.pick('love.album','share');g.pick('love.signal','yes')
 g.pick('love.meet','pier');g.pick('love.values','family')
 const accepts=()=>g.scene('love.status').options.some(o=>o.id==='couple')
 a.ok(!accepts());g.social('date.walk')
 while(g.s.day<g.x.live65.date.target)g.day()
 g.walk();g.day();a.ok(accepts())
 g.pick('love.status','couple');g.reload()
})
test('65.9 · repeated shifts after the finale affect invitations, recovery preserves the chapter report',()=>{
 const g=play(),snap=JSON.stringify(g.x.outlook641)
 g.social('start')
 for(let n=0;n<9;n++){g.day();paidShift(g)}
 g.day();a.ok(g.x.live65.pressure)
 for(let n=0;n<7;n++){g.walk();g.day()}
 a.ok(!g.x.live65.pressure)
 a.equal(JSON.stringify(g.x.outlook641),snap);g.reload()
})


test('66.0 · Anna dates, distinct days, real actions, exclusive relationship and replay',()=>{
 const g=play(require('./legacy-639.json')),cash=g.s.cash
 g.social('start');a.ok(g.has('romance.anna'));a.ok(!g.has('romance.kristina'))
 g.social('romance.anna');const p=g.x.live65.alt660
 a.equal(p.status,'dating');a.ok(!g.has('alt.couple'))
 for(let i=0;i<2;i++){
  while(!g.has('alt.walk'))g.day()
  g.social('alt.walk');a.ok(!g.has('alt.couple'))
  while(g.s.day<p.date.target)g.day()
  g.walk();g.day();a.equal(p.dates,i+1)
 }
 a.ok(g.has('alt.couple'));g.social('alt.couple')
 a.equal(p.status,'couple');a.equal(p.who,'anna')
 a.ok(!g.has('romance.kristina')&&!g.has('date.walk'))
 a.equal(g.s.cash,cash);g.reload()
})
test('66.0 · missed date, no automatic success, reconciliation, advance cancellation',()=>{
 const g=play(require('./legacy-639.json')),cash=g.s.cash
 g.social('start');g.social('romance.anna');const p=g.x.live65.alt660
 g.social('alt.walk');g.social('alt.cancel');a.equal(p.dates,0);a.ok(!p.tension)
 while(!g.has('alt.walk'))g.day()
 g.social('alt.walk');while(g.s.day<=p.date?.target&&p.date)g.day()
 a.ok(p.tension);a.equal(p.dates,0);a.ok(!g.has('alt.couple'))
 g.social('alt.listen')
 while(!g.has('alt.walk'))g.day()
 g.social('alt.walk');while(g.s.day<p.date.target)g.day();g.walk();g.day()
 a.equal(p.dates,1);a.ok(!p.tension)
 a.equal(g.s.cash,cash);g.reload()
})
test('66.0 · alternative family uses actual partner, separate wallet, marriage and breakup',()=>{
 const g=play();g.social('start');g.social('romance.anna')
 const p=g.x.live65.alt660,f=g.x.family642
 for(let n=0;n<2;n++){
  while(!g.has('alt.walk'))g.day()
  g.social('alt.walk');while(g.s.day<p.date.target)g.day();g.walk();g.day()
 }
 g.social('alt.couple');a.equal(f.partnerId,'anna');a.equal(f.status,'partner')
 g.social('alt.propose');a.ok(!g.has('alt.marry'));g.day();g.social('alt.marry');a.equal(f.status,'married')
 for(let n=0;n<10;n++)g.day()
 a.ok(f.partnerWallet.balance>=150);g.social('alt.budget')
 const cash=g.s.cash,w=f.partnerWallet.balance;g.social('groceries');a.equal(g.s.cash,cash-150);a.equal(f.partnerWallet.balance,w-150)
 a.throws(()=>g.social('groceries'))
 g.social('alt.breakAsk');g.social('alt.break')
 a.equal(f.status,'independent');a.equal(p.status,'separated');a.equal(f.partnerWallet.balance,w-150)
 a.equal(g.s.cash,cash-150);g.reload()
})
