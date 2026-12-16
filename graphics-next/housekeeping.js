// Inserted inside the 54.9 shift view, beside the original mode. Validation,
// assignment, cost, payroll and journal remain exclusively in the old module.
if(window.RitsaNext&&!a.ready){
 add('Уборка · новая сцена Рицы',()=>{
  if(!valid()||!stockReady())return render()
  close()
  window.RitsaShiftView({
   read:state,valid,back:render,
   next(){
    for(const zone of ['entry','cart','bed','bath','floor']){
     const {key}=nextMaidAction50(M,S(),trace(),zone,slot,assigned())
     if(key)return {key,zone,label:key.startsWith('load:')?'Взять · '+M.maid440Items[key.slice(5)]:M.maid440Labels[key]}
    }
   },
   apply(key){return valid()&&stockReady()&&step(key)}
  })
 },'rw43gold',!stockReady())
}
