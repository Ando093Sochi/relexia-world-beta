/* Opt-in rollback to the first restaurant event; backup before restoring. */
(function(g){
 'use strict';
 function checkpoint(events){
  if(!Array.isArray(events))throw Error('Журнал недоступен');
  const i=events.findIndex(e=>e.t==='restaurant7128'&&e.kind==='office'||e.t==='restaurant7126'&&e.kind==='select'||e.t==='restaurant7134'&&e.kind==='invite');
  if(i<0)throw Error('Ресторанная стажировка ещё не начата.');
  return {events:events.slice(0,i),removed:events.length-i};
 }
 if(typeof module!=='undefined')module.exports={checkpoint};
 if(!g.document)return;
 document.addEventListener('DOMContentLoaded',()=>{
  const url=new URL(location.href);if(url.searchParams.get('replayRestaurant')!=='1')return;
  try{
   if(typeof RW54==='undefined'||typeof RW39==='undefined'||typeof RW72==='undefined')throw Error('Игра не загрузилась');
   if(RW72.health().blocked||g.RW40Recovery?.blocked())throw Error('Конфликт сохранений. Закрой другие вкладки игры.');
   const old=RW54.snapshot(),cut=checkpoint(old.parts.portfolio.events),target=RW39.replay(cut.events);
   const invitation={t:'restaurant7134',kind:'invite',choice:'office',day:target.day};
   const events=[...cut.events,invitation],nextState=RW39.replay(events);
   if(RW39.restaurant7127Priority(nextState)!=='offer'||nextState.cash!==target.cash)throw Error('Контрольная точка недоступна.');
   if(!confirm('Начать ресторан заново? Возврат на день '+target.day+', кошелёк '+target.cash.toLocaleString('ru-RU')+' RC. Отменятся '+cut.removed+' последующих действий, включая расходы, покупки и зарплаты после этой точки. Более ранний прогресс останется. Перед откатом создаётся резервная копия.')){url.searchParams.delete('replayRestaurant');history.replaceState(null,'',url.href);return}
   const backup=JSON.stringify(old),key='rw7134-before-restaurant-'+Date.now();localStorage.setItem(key,backup);
   if(localStorage.getItem(key)!==backup)throw Error('Резервная копия не подтверждена.');
   const a=document.createElement('a'),blob=URL.createObjectURL(new Blob([backup],{type:'application/json'}));a.href=blob;a.download='RELEXIA-before-restaurant.json';a.click();setTimeout(()=>URL.revokeObjectURL(blob),1000);
   const next={...old,parts:{...old.parts,portfolio:{version:1,events}}};RW54.prepare(next);
   try{RW54.restore(next);if(!RW72.flush(true)||g.RW109Bridge.read().cash!==target.cash||RW39.restaurant7127Priority(g.RW109Bridge.read())!=='offer')throw Error('Откат не сохранён')}catch(e){RW54.restore(old);RW72.flush(true);throw e}
   localStorage.removeItem('rw7065-pending-reply');url.searchParams.delete('replayRestaurant');location.replace(url.href);
  }catch(e){alert('Откат не выполнен: '+e.message+'\nНе очищай данные браузера.');url.searchParams.delete('replayRestaurant');history.replaceState(null,'',url.href)}
 });
})(typeof window==='undefined'?globalThis:window);
