// 70.49 — illustrative life on the unchanged approved city artwork.
// It is a read-only view of the game clock, weather and hotel load; no wallet or save writes.
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.City7049=api})(globalThis,function(){
 'use strict';
 const path={
  roadDown:'M 249 263 C 232 283 216 301 219 321 S 251 350 276 360 Q 294 369 287 390 C 267 411 233 423 223 444 Q 211 466 241 483 L 313 510 Q 344 521 375 542',
  roadUp:'M 378 538 Q 344 517 314 505 L 244 478 Q 220 464 228 447 C 240 424 272 410 292 391 Q 300 367 280 355 C 254 344 226 334 224 320 S 239 282 254 265',
  lowerDown:'M 450 674 Q 410 684 389 701 T 373 735 Q 384 760 449 778',
  lowerUp:'M 450 772 Q 390 757 379 735 T 393 706 Q 414 687 450 680',
  walkDown:'M 89 597 Q 99 632 126 652 T 185 692 Q 233 719 278 739 T 353 780',
  walkUp:'M 351 786 Q 313 758 277 746 T 181 699 Q 142 678 121 657 T 83 599',
  sea:'M -20 610 Q 13 624 31 635 T 73 674 Q 97 692 140 720 T 190 770'
 };
 function clockBase(s){
  const c=s.route701?.career7014, z=s.route701?.life7017?.social, v=z?.visit7024;
  const shift=c?.shift;
  // Active and just-paid shifts use their actual journal clock, not a stale morning or an old visit.
  if(['work','result'].includes(c?.phase)&&shift?.day===s.day&&Number.isFinite(shift.timeline7047?.elapsed))return Math.min(1439,540+shift.timeline7047.elapsed);
  if(v?.day===s.day&&Number.isFinite(v.minute))return Math.min(1439,v.minute);
  const employment=s.route701?.employment702;
  if(s.day===1&&employment&&!employment.finished&&['001','002','004'].includes(employment.id))return Math.min(1439,540+(employment.intro?.elapsed??(employment.id==='001'?0:employment.id==='002'?35:40)));
  // Reserving today's catalog room is a payment, not a time skip to bedtime.
  const daily=s.life349?.routine7061;
  const activeShift=c?.phase==='work'||['office706','marketing708','purchase709','accounts7010','legal7011'].some(k=>['work','analysis','budget','results','plan','receiving','action','audit'].includes(s.route701?.[k]?.phase));
  if(daily?.day===s.day&&!activeShift&&Number.isFinite(daily.minute)&&(['return','dinner','evening','bed'].includes(daily.stage)||!(s.career?.day===s.day&&s.career.shifts>0)&&!c?.history?.some(h=>h.day===s.day&&h.pay>0)))return Math.min(1439,daily.minute);
  const lastShift=c?.history?.findLast?.(h=>h.day===s.day&&h.pay>0&&Number.isFinite(h.timing?.elapsed));
  if(lastShift&&z?.outing?.day!==s.day)return Math.min(1439,540+lastShift.timing.elapsed);
  const catalogStay=s.life349?.stay7060?.day===s.day;
  if(s.life349?.homeDay===s.day&&!catalogStay||s.journey330?.lastStay?.day===s.day||z?.outing?.day===s.day&&z.outing.finished)return 22*60;
  if(z?.outing?.day===s.day)return [600,900,1260][z.outing.period]??600;
  if(s.career?.day===s.day&&s.career.shifts>0||c?.history?.some(h=>h.day===s.day&&h.pay>0))return 18*60;
  return 9*60;
 }
 function clock(s){const base=clockBase(s),d=s.personal399?.care7074,r=s.life349?.routine7061,lost=s.health7092?.day===s.day?s.health7092.lost||0:0;const shift=s.route701?.career7014?.shift,live=shift?.day===s.day&&Number.isFinite(shift.timeline7047?.elapsed)&&['work','result'].includes(s.route701.career7014.phase);const travel=s.life349?.travel7106;return Math.min(1439,base+lost+(!live&&d?.day===s.day&&r?.day!==s.day?d.earlyMins||0:0)+(!live&&travel?.day===s.day?travel.minutes||0:0))}
 const time=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
 function profile(s,t={},quality='auto',load=[]){
  const minute=clock(s),night=minute>=20*60||minute<6*60,peak=minute>=7*60&&minute<10*60||minute>=17*60&&minute<20*60;
  const wet=['rain','storm','snow'].includes(t.weather),summer=[6,7,8,9].includes(t.cal?.month);
  const level=quality==='low'?0:1, cars=night?2:peak?5:3, people=wet?2:night?2:summer?6:4;
  let available=0,occupied=0;
  for(const l of load){if(l?.open&&l.capacity>0){available+=l.capacity;occupied+=Math.max(0,Math.min(l.capacity,l.occupied||0))}}
  return {minute,label:time(minute),night,peak,wet,vehicles:level?cars:Math.min(2,cars),pedestrians:level?people:Math.min(2,people),boats:!night&&!wet&&level?1:0,caption:night?'Вечерний город':peak?'Часы пик':wet?'Дождливый день':'Курортный день',occupancy:available?Math.round(occupied*100/available):null};
 }
 const colors=['#e6b043','#f8f2df','#6a8398','#5d9cbd','#be6d55','#e5f3e8'];
 function vehicle(i,night){return '<ellipse cx="1" cy="2" rx="9" ry="4.8" fill="#04121f" opacity=".46"/><rect x="-9" y="-4.2" width="18" height="8.4" rx="2.8" fill="'+colors[i%colors.length]+'" stroke="#182c37" stroke-width=".7"/><rect x="-4" y="-3.4" width="8" height="6.8" rx="1.4" fill="#314d61"/><path d="M 0 -3.1 V 3.1" stroke="#95bcc9" stroke-width=".7"/><path d="M 7 -3 v 2 M 7 1 v 2" stroke="'+(night?'#fff3a1':'#fff5d2')+'" stroke-width="1.3"/><path d="M -7 -3 v 2 M -7 1 v 2" stroke="#ae3039" stroke-width="1.1"/>'}
 function walker(i){return '<ellipse cy="1" rx="2.3" ry="1.1" opacity=".45" fill="#1a282e"/><path d="M -1 0 L -1.2 3 M 1 0 L 1.2 3" stroke="#1b2c3a" stroke-width="1.1"/><rect x="-1.7" y="-4" rx="1" width="3.4" height="4.8" fill="'+colors[i%colors.length]+'"/><circle cy="-5.1" r="1.3" fill="#f1ba8e"/>';}
 const boat='<path d="M -14 0 Q -1 3 13 0 Q -1 -3 -14 0" fill="#e0f8ff" opacity=".45"/><path d="M -7 -3 L 6 -3 L 10 0 L 6 3 L -7 3 Z" fill="#fff3db" stroke="#3b5b69" stroke-width=".6"/><rect x="-3" y="-2" width="6" height="4" rx="1" fill="#315d76"/>';
 function actor(route,art,dur,offset,rotate='auto',reduced=false){
  // Native SVG animation: no per-frame JS, no separate timer, no pointer interception.
  if(reduced){const m=route.match(/^M (-?\d+) (-?\d+)/);return '<g transform="translate('+m[1]+' '+m[2]+')">'+art+'</g>';}
  return '<g><animateMotion path="'+route+'" dur="'+dur+'s" begin="-'+offset+'s" repeatCount="indefinite" rotate="'+rotate+'"/>'+art+'</g>';
 }
 function markup(p,reduced=false){
  const carRoutes=[path.roadDown,path.roadUp,path.lowerDown,path.lowerUp,path.roadDown,path.roadUp];
  const vehicles=Array.from({length:p.vehicles},(_,i)=>actor(carRoutes[i],vehicle(i,p.night),i<2?17:13,2+5*i,'auto',reduced)).join('');
  const walkers=Array.from({length:p.pedestrians},(_,i)=>actor(i%2?path.walkUp:path.walkDown,walker(i),35+i*2,3+i*6,'0',reduced)).join('');
  const ships=p.boats?actor(path.sea,boat,33,12,'auto',reduced):'';
  return '<svg class="city7049motion" viewBox="0 0 451 800" preserveAspectRatio="none" aria-hidden="true" focusable="false">'+(p.night?'<rect width="451" height="800" fill="#071a38" opacity=".32"/>':'')+ships+vehicles+walkers+'</svg>';
 }
 function css(){return '.city7049motion{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:hidden}.city7049badge{position:absolute;top:48px;left:50%;translate:-50% 0;max-width:94%;white-space:nowrap;pointer-events:none;display:flex;align-items:center;gap:5px;padding:5px 8px;background:#071c2ae8;border:1px solid #f5d18566;color:#fff5df;border-radius:20px;font:bold 11px/1.15 Arial;box-shadow:0 2px 8px #0005}.city7049badge i{width:7px;height:7px;background:#7ce0b5;border-radius:50%;flex:none}.city7049badge.night i{background:#e5c986}.city7049badge span{color:#e8ce91}@media(max-width:350px){.city7049badge{font-size:10px;gap:3px}}';}
 function badge(p){return '<div class="city7049badge'+(p.night?' night':'')+'" role="status" aria-label="Игровое время '+p.label+'; '+p.caption+'"><i></i>'+p.label+' · '+p.caption+(p.occupancy===null?'':' <span>· Загрузка '+p.occupancy+'%</span>')+'</div>'}
 return {clock,profile,markup,css,badge,path};
});
