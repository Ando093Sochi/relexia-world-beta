/* RELEXIA 70.46: accessible, optional feedback. Routes to the existing game audio;
   it does not synthesize new audio or alter game journals. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.RWFeedback7046=api;
})(typeof window==='object'?window:globalThis,function(){
 'use strict';
 const STORAGE='rw7046-feedback';
 const patterns={tap:12,good:[18,45,28],bad:[35,45,35],pay:[18,35,18,35,42]};
 const sounds={tap:'pick',good:'good',bad:'bad',pay:'buy'};
 const priority={tap:0,good:1,pay:2,bad:3};
 const routeKeys=['employment702','office706','marketing708','purchase709','accounts7010','legal7011'];
 const safe=(fn,fallback)=>{try{return fn()}catch(_){return fallback}};
 function capture(s,e){
  const r=s.route701||{},errors=routeKeys.reduce((sum,k)=>sum+(r[k]?.mistakes||0)+(r[k]?.interviewMistakes||0),0);
  const x=r.employment702||{},answers={...x.answers},c=typeof e.choice==='string'?e.choice:'';
  const sh=r.career7014?.shift;
  const [caseId,choiceId]=c.split(':');
  const option=e.t==='career7014'&&e.kind==='choose'?sh?.plan?.find(q=>q.id===caseId)?.choices?.find(q=>q.id===choiceId):null;
  return {cash:s.cash,errors,answers,option:option&&{rep:option.rep,risk:option.risk},
   feedback:Object.fromEntries(routeKeys.map(k=>[k,r[k]?.feedback||''])),careerRisk:sh?.trace&&Object.keys(sh.trace).length};
 }
 function outcome(before,s,e,ok,model){
  if(!ok)return 'bad';
  const after=capture(s,e),r=s.route701||{};
  if(after.errors>before.errors)return 'bad';
  for(const [k,value] of Object.entries(after.answers)){
   if(typeof value==='boolean'&&before.answers[k]!==value)return value?'good':'bad';
  }
  if(before.option){const timing=r.career7014?.shift?.timeline7047?.resolved?.[e.choice.split(':')[0]];if(timing?.late||before.option.rep<0||before.option.risk>0)return 'bad';return before.option.rep>0?'good':'tap'}
  if(e.t==='life7017'&&e.kind==='colleague7045')return e.choice.endsWith('|dismiss')?'bad':e.choice.endsWith('|team')?'good':'tap';
  if(e.t==='marketing708'&&e.kind==='review')return e.choice==='profit'?'good':'bad';
  if(e.t==='legal7011'&&e.kind==='action'&&/^choose:/.test(e.choice)){
   const id=e.choice.split(':')[1];const effect=safe(()=>model.legal7011View(s).work.outcomes[id],null);
   if(effect)return effect.rep<0?'bad':effect.rep>0?'good':'tap';
  }
  for(const k of routeKeys){let msg=after.feedback[k];if(msg&&msg!==before.feedback[k]){
   if(/^(ошибк|проверь|неверн|нельзя|недостаточ)/iu.test(msg))return 'bad';
   if(/^верно/iu.test(msg))return 'good';
  }}
  if(after.cash>before.cash)return 'pay';
  if(e.kind==='submit'||e.choice==='audit')return 'good';
  return 'tap';
 }
 function create({audio,storage,doc,nav,readEffects,writeEffects,enqueue=queueMicrotask}){
  let stored=safe(()=>JSON.parse(storage.getItem(STORAGE)),null);
  let haptic=stored?.haptic!==false, activated=false,ticket=null,context='hotel';
  const hasVibration=typeof nav?.vibrate==='function';
  function persist(){safe(()=>storage.setItem(STORAGE,JSON.stringify({haptic})))}
  function activate(){
   if(activated)return;activated=true;
   // Respect any audio configuration previously saved by the player.
   if(!safe(()=>storage.getItem('rw70-audio'),null))safe(()=>audio.set('ambience',true));
   safe(()=>audio.scene(context));safe(()=>audio.unlock()?.catch?.(()=>{}));
  }
  function play(kind,{vibrate=true}={}){
   if(doc.hidden)return;
   if(readEffects()&&audio.snapshot().effectsVolume>0)safe(()=>audio.effect(sounds[kind]||sounds.tap));
   if(vibrate&&haptic&&hasVibration)safe(()=>nav.vibrate(patterns[kind]||patterns.tap));
  }
  function emit(kind='tap'){
   if(ticket){if(!ticket.kind||priority[kind]>priority[ticket.kind])ticket.kind=kind;return}
   if(activated)play(kind);
  }
  function click(e){
   if(!e.isTrusted)return;
   const path=e.composedPath?.()||[e.target];
   const button=path.find(n=>n?.matches?.('button, [role="button"], summary'));
   if(!button||button.disabled||button.getAttribute?.('aria-disabled')==='true')return;
   activate();
   const t={kind:null,silent:button.hasAttribute?.('data-feedback-silent')};ticket=t;
   enqueue(()=>{if(ticket===t)ticket=null;if(t.kind)play(t.kind);else if(!t.silent)play('tap')});
  }
  function onVisibility(){if(doc.hidden&&hasVibration)safe(()=>nav.vibrate(0))}
  function scene(next){
   const target=next==='coast'?'coast':'hotel';
   const changed=target!==context;context=target;
   if(activated&&(changed||safe(()=>audio.status().scene,context)!==context))safe(()=>audio.scene(context));
  }
  function set(key,value){
   if(key==='haptic'){haptic=!!value;persist();if(!haptic&&hasVibration)safe(()=>nav.vibrate(0));return}
   if(key==='effects'){writeEffects(!!value);return}
   safe(()=>audio.set(key,value));if(value===true)activate();
  }
  function settings(){return {...audio.snapshot(),effects:readEffects(),haptic,hasVibration}}
  doc.addEventListener('click',click,true);doc.addEventListener('visibilitychange',onVisibility);
  return {activate,emit,scene,set,settings,step:()=>{if(activated&&!doc.hidden&&readEffects()&&audio.snapshot().effectsVolume>0)safe(()=>audio.effect('step'))},test:()=>{activate();emit('good')},dispose:()=>{doc.removeEventListener('click',click,true);doc.removeEventListener('visibilitychange',onVisibility);onVisibility()}};
 }
 return {create,capture,outcome,patterns};
});
