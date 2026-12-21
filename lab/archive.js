// All choices in each scene run on an isolated copy of the original journal.
const Archive=(()=>{
 let cache
 const M=RW39
 function impact(before,after){
 let a=M.foundationView(before),b=M.foundationView(after),out=[],d=after.cash-before.cash
 if(d)out.push((d>0?'+':'')+d.toLocaleString('ru-RU')+' RC')
 for(const [k,t] of Object.entries({trust:'доверие',sympathy:'симпатия',respect:'уважение',closeness:'близость',romance:'романтика',resentment:'обида'})){
 for(const [who,npc] of Object.entries(b.npc)){
 let diff=npc[k]-(a.npc[who]?.[k]||0)
 if(diff)out.push(b.profiles[who].name+' · '+t+' '+(diff>0?'+':'')+diff)
 }}
 for(const [id,p] of Object.entries(b.promises))if(!a.promises[id])out.push('Обещание · '+p.title)
 if(b.campaign.done>a.campaign.done)out.push('Глава пройдена')
 return out.join(' · ')
 }
 function get(){
 if(cache)return cache
 cache=Array.from({length:15},()=>[])
 let s=M.replay([])
 for(const [idx,e] of archiveLog.entries()){
 if(e.kind==='choose636'){
 let q=M.foundationView(s).available.find(a=>a.id===e.id)
 if(q?.chapter)cache[q.chapter-1].push({idx,name:q.title})
 }
 s=M.step(s,e)
 }
 return cache
 }
 function run(index){
 let s=M.replay(archiveLog.slice(0,index)),event=archiveLog[index]
 let q=M.foundationView(s).available.find(e=>e.id===event.id)
 return {q,day:s.day,cash:s.cash,options:q.options.map(o=>{
 let copy=M.step(structuredClone(s),{...event,choice:o.id}),v=M.foundationView(copy)
 return {...o,effect:impact(s,copy),text:v.history.find(x=>x.id===q.id).result}
 })}
 }
 return {get,run,impact}
})()
