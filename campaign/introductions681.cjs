// Follow the same first-day choices in fresh and migrated games.
module.exports=async page=>page.evaluate(()=>{
 for(const id of ['life.arrival','sleep','life.keys','explore','life.city','life.lens']){
  const s=RELEXIA50.snapshot()
  const scene=RW39.foundationView(s).available.find(e=>e.id===id)
  const event=scene?{t:'story449',kind:'choose636',id,variant:scene.variant,choice:scene.options[0].id,day:s.day}:
   {t:'life349',kind:id,day:s.day,...(id==='explore'?{kindOf:'walk'}:{})}
  if(!RELEXIA50.dispatch(event))throw Error('Introduction failed at '+id)
 }
})
