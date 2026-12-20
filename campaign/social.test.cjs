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
