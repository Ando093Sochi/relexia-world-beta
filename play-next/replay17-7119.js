/* Opt-in replay of the exact screen photographed by the player. No reset on ordinary launch. */
(function(g){
 'use strict';
 function checkpoint(events){
  if(!Array.isArray(events))throw Error('Журнал недоступен');
  const i=events.findLastIndex(e=>e.t==='story449'&&e.kind==='choose636'&&e.id==='test.result');
  if(i<0)throw Error('В сохранении нет завершённого задания №17.');
  return {events:events.slice(0,i),removed:events.length-i};
 }
 if(typeof module!=='undefined')module.exports={checkpoint};
 if(!g.document)return;
 document.addEventListener('DOMContentLoaded',()=>{
  const url=new URL(location.href);
  if(url.searchParams.get('replay17')!=='1')return;
  try{
   if(typeof RW54==='undefined'||typeof RW39==='undefined'||typeof RW72==='undefined')throw Error('Игра не загрузилась');
   if(RW72.health().blocked||g.RW40Recovery?.blocked())throw Error('Конфликт сохранений. Закрой другие вкладки игры.');
   const old=RW54.snapshot(),cut=checkpoint(old.parts.portfolio.events),target=RW39.replay(cut.events);
   if(!RW39.foundationView(target).available.some(e=>e.id==='test.result'))throw Error('Точка задания не подтверждена.');
   if(!confirm('Вернуться к заданию №17? День '+target.day+', кошелёк '+target.cash.toLocaleString('ru-RU')+' RC. Будут отменены '+cut.removed+' последующих действий, включая расходы и покупки после этой точки. Более ранний прогресс сохранится.'))return;
   const key='rw7119-before-replay17',backup=JSON.stringify(old);
   if(localStorage.getItem(key)!==null)throw Error('Резервная копия уже существует. Повторный откат заблокирован.');
   localStorage.setItem(key,backup);
   if(localStorage.getItem(key)!==backup)throw Error('Резервная копия не подтверждена.');
   const a=document.createElement('a'),blob=URL.createObjectURL(new Blob([backup],{type:'application/json'}));a.href=blob;a.download='RELEXIA-before-task17.json';a.click();setTimeout(()=>URL.revokeObjectURL(blob),1000);
   const next={...old,parts:{...old.parts,portfolio:{version:1,events:cut.events}}};
   RW54.prepare(next);
   try{
    RW54.restore(next);
    if(!RW72.flush(true)||g.RW109Bridge.read().cash!==target.cash)throw Error('Откат не сохранён');
   }catch(e){RW54.restore(old);RW72.flush(true);throw e}
   localStorage.removeItem('rw7065-pending-reply');
   const seen=JSON.parse(localStorage.getItem('rw7065-seen-replies')||'[]');
   if(Array.isArray(seen))localStorage.setItem('rw7065-seen-replies',JSON.stringify(seen.filter(x=>typeof x==='string'&&!/^test\.result\||^test\.road\||^trip\./.test(x))));
   url.searchParams.delete('replay17');location.replace(url.href);
  }catch(e){alert('Откат не завершён: '+e.message+'\nНе очищай данные браузера.');}
 });
})(typeof window==='undefined'?globalThis:window);
