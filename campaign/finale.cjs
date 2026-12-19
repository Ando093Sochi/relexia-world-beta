function createFinale({clean,exact,contracts,region,auto,books,project,capital}){
 const reward=250000,days=30,minProfitable=20;
 function facts(s,x){
  const hotels=Object.entries(contracts(s)).filter(([id,c])=>['owner','lease','manager'].includes(c.mode)&&(!c.term||s.day<c.start+c.term)).map(([id,c])=>({id,mode:c.mode,region:region(id),auto:['owner','lease'].includes(c.mode)&&auto(s,id)}));
  const p=project(s,x.projectId),regions=new Set(hotels.map(h=>h.region).filter(Boolean)).size,delegated=hotels.filter(h=>h.auto).length,ownOpen=!!p&&p.opened!==null&&p.opened!==undefined;
  const stable=clean(s)&&s.cash>=x.reserve&&hotels.length>=3&&regions>=2&&delegated>=2&&ownOpen;
  return {hotels,regions,delegated,ownOpen,stable,p};
 }
 function view(s){
  const x=s.campaign84,available=!!s.journey330?.path&&!!s.campaign83?.done;
  if(!x)return {entry:null,available,reward,days,minProfitable};
  const f=facts(s,x),net=x.proof.reduce((n,r)=>n+r.net,0),profitable=x.proof.filter(r=>r.net>0).length;
  const ready=!x.done&&f.stable&&x.proof.length===days&&x.proof.at(-1)?.day===s.day-1&&profitable>=minProfitable&&net>0;
  return {entry:{...x,proof:x.proof.map(r=>({...r})),result:x.result?{...x.result}:null},available,reward,days,minProfitable,ready,net,profitable,hotels:f.hotels,regions:f.regions,delegated:f.delegated,ownOpen:f.ownOpen,stable:f.stable,capital:capital(s).net};
 }
 function observe(s,e){
  const x=s.campaign84;if(!x||x.done||e.t!=='day')return;
  const day=s.day-1;if(day<=x.lastDay)return;
  const consecutive=x.lastDay===day-1;x.lastDay=day;
  const f=facts(s,x),b=books(s).at(-1),p=f.p?.last;
  const valid=f.stable&&b?.day===day&&Array.isArray(b.rows)&&f.hotels.every(h=>b.rows.some(r=>r.id===h.id))&&Number.isSafeInteger(b.settled)&&p?.day===day&&Number.isSafeInteger(p.net)&&Number.isSafeInteger(b.settled+p.net);
  if(!valid){x.proof=[];return;}if(!consecutive)x.proof=[];
  x.proof.push({day,settled:b.settled,development:p.net,net:b.settled+p.net});
  x.proof=x.proof.slice(-days);
 }
 function event(s,e){
  if(!s.journey330?.path||e.day!==s.day)throw Error('История недоступна');exact(e,'t,kind,day');
  const x=s.campaign84;
  if(e.kind==='start84'){
   if(x||!s.campaign83?.done)throw Error('Заверши Совет директоров');
   const board=s.campaign83,reserve=Math.max(1000000,board.plan?.reserve||0);
   s.campaign84={start:s.day,projectId:board.projectId||s.campaign81?.id,reserve,initialCapital:capital(s).net,lastDay:s.day-1,proof:[],done:false,paid:0,result:null};
   return {delta:0,desc:'История · Наследие RELEXIA'};
  }
  if(!x||x.done)throw Error('Нет действующей истории');
  if(e.kind==='abandon84'){delete s.campaign84;return {delta:0,desc:'История прекращена; активы и настройки сохранены'};}
  const v=view(s);if(e.kind!=='claim84'||!v.ready)throw Error('Финальный аудит не пройден');
  x.done=true;x.paid=reward;x.finished=s.day;x.result={first:x.proof[0].day,last:x.proof.at(-1).day,net:v.net,profitable:v.profitable,hotels:v.hotels.length,regions:v.regions,delegated:v.delegated,capital:capital(s).net,reserve:s.cash};
  return {delta:reward,desc:'Наследие RELEXIA · финальная награда'};
 }
 return {view,observe,event};
}
if(typeof module!=='undefined')module.exports={createFinale};
