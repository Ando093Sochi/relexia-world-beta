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
function seven(g,end='solo'){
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
