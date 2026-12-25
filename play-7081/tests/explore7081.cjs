// Run after campaign7066.cjs. Walk legal events and fork player choices on copies only.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8'),start=html.indexOf('const RW39=(()=>')
const M=vm.runInNewContext(html.slice(start,html.indexOf('</script>',start))+';RW39',{structuredClone,console,window:{}})
const root=process.argv[3]||'.',journal=JSON.parse(fs.readFileSync(process.argv[2])).snapshots.afterFinale.events
let result={},wrong={},first={},i=0
function tryScene(s,e,n,depth){
 if(!e)return
 const key=[e.id,e.variant].join('|')
 for(const o of e.options){
  let k=key+'|'+o.id
  if(result[k])continue
  let t={t:'story449',kind:'choose636',day:s.day,id:e.id,variant:e.variant,choice:o.id,...(['gen.travel','heritage.travel'].includes(e.id)?{strict65:true}:{})}
  let next
  try{next=M.step(structuredClone(s),t)}catch(err){wrong[k]=err.message;continue}
  if(next.foundation.done[e.id]?.choice!==o.id)throw Error(k)
  delete wrong[k];result[k]=[n,next.cash-s.cash,depth]
  if(!depth)first[key]=n
  if(depth<4&&i++<2500)for(let child of M.foundationView(next).available)if(!first[child.id+'|'+child.variant])tryScene(next,child,n,depth+1)
 }
}
let s=M.fresh()
for(const [n,e] of journal.entries()){
 if(n>0&&s.route701&&['story449','day','mentor701','shift44','life349'].includes(e.t)){
  for(const z of M.foundationView(s).available)tryScene(s,z,n,0)
 }
 s=M.step(s,e)
}
fs.writeFileSync(path.join(root,'forks.json'),JSON.stringify({result,wrong,first}))
console.log(Object.keys(result).length,Object.keys(wrong).length,Object.keys(first).length,M.foundationView(s).campaign)
