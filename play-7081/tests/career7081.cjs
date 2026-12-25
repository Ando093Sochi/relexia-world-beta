// Pass the journals exported by office7075.cjs. Every advancement uses normal engine actions.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict')
const h=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8'),i=h.indexOf('const RW39=(()=>')
const M=vm.runInNewContext(h.slice(i,h.indexOf('</script>',i))+';RW39',{structuredClone,window:{},console})
const journal=JSON.parse(fs.readFileSync(process.argv[2]))['security-work'],snaps={}
let s=M.replay(journal),tasks=0
function send(kind,choice,t='career7014'){
 const e={t,kind,choice,day:s.day}
 s=M.step(s,e);journal.push(e)
}
function finish(){
 const view=()=>M.career7014View(s)
 let v=view(),limit=35
 while(v.work.done<v.shift.plan.length){
  assert(limit-->0)
  const slot=v.timeline?.items.filter(z=>z.available&&!z.finished).sort((a,b)=>a.due-b.due)[0]
  if(v.timeline&&!slot)send('wait7047','next')
  else {
   const q=slot?v.shift.plan.find(z=>z.id===slot.id):v.shift.plan.find(z=>!v.work.cases[z.id])
   const [best]=q.choices.slice().sort((a,b)=>(b.rep-20*b.risk)-(a.rep-20*a.risk))
   send('choose',q.id+':'+best.id);tasks++
  }
  v=view()
 }
 let old=s.cash;send('submit','finish');assert(s.cash>old)
 assert.throws(()=>M.step(structuredClone(s),{t:'career7014',kind:'submit',choice:'finish',day:s.day}))
 send('hub','hub')
}
finish()
assert.throws(()=>M.step(structuredClone(s),{t:'career7014',kind:'start',choice:'intern:manager',day:s.day}))
for(const role of ['admin','maid','houseman','tech','waiter','cook','spa','booking','marketing','purchase','accounts','legal','hr','security','manager','director','ceo']){
 const lead=['manager','director','ceo'].includes(role)
 for(let n=lead?-1:0;n<(lead&&role!=='ceo'?4:1);n++){
  let days=0
  while(!M.life7017DayAllowed(s,role)){
   assert(days++<5,'gated '+role+' '+JSON.stringify(M.career7014View(s).stats[role]))
   send('day','next','life7017')
  }
  send('start',(n<0?'intern:':'daily51:')+role)
  if(n<=0)snaps['career-'+role+(n<0?'-training':'')]=journal.slice()
  finish()
 }
 console.log(role,s.day,s.cash,tasks)
}
assert.equal(JSON.stringify(s),JSON.stringify(M.replay(journal)))
if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(snaps))
