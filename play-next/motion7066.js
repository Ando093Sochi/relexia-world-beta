/* RELEXIA WORLD · shared scene motion.  Actual silent local character loops
 * are separate from ambient lighting/movement of still artwork.  Nothing here
 * touches game state, dialogue timing, layout, button positions or saved games. */
(function(global){
'use strict';
const clips=Object.freeze({'call7120':'call7120','diary7120':'diary7120','sms7120':'sms7120','mobile7120':'mobile7120','office7075-directors':'office7075-directors','story81-sunset':'story81-sunset','story81-route':'story81-route','story81-cafe':'story81-cafe','social7103-cinema':'social7103-cinema','social7103-kitchen':'social7103-kitchen','story81-frames':'story81-frames','story81-road':'story81-road','story81-bills':'story81-bills','pier7102-group':'pier7102-group','love7099-mountain':'love7099-mountain','love7099-tea':'love7099-tea','story81-desk-lexi':'story81-desk-lexi','story81-desk-relex':'story81-desk-relex','story81-denis':'story81-denis','story81-artem':'story81-artem','story81-marina':'story81-marina','slot7094-group':'slot7094-group','call7093-artem-alarm':'call7093-artem-alarm','call7093-artem-detail':'call7093-artem-detail','call7093-artem-later':'call7093-artem-later','call7093-denis-alarm':'call7093-denis-alarm','call7093-denis-detail':'call7093-denis-detail','call7093-denis-later':'call7093-denis-later',
 'story81-budget-relex':'story81-budget-relex','story81-budget-lexi':'story81-budget-lexi',
 'olga7072':'olga7072','friends7072':'friends7072','sofia7072':'sofia7072','sketch7072':'sketch7072',
 'p70-mentors7040':'motion7066-mentors','p70-phone':'motion7066-phone','day7071-lexi':'day7071-lexi','day7071-relex':'day7071-relex',
 'p70-service':'motion7066-service','p70-date':'motion7066-date',
 'marina7070-intro':'marina7070-intro','marina7070-help':'marina7070-help','marina7070-leave':'marina7070-leave',
 'p70-marina':'motion7066-marina','lid7026-talk':'motion7066-lidia-talk',
 'lid7026-order':'motion7066-lidia-order','lid7026-walk':'motion7066-lidia-walk',
 'week7018-park':'motion7066-park','week7018-nightsea':'motion7066-nightsea',
 'week7018-cafe':'motion7066-cafe','week7018-bar':'motion7066-bar','room68':'motion7066-room',
 'office706-accounts':'motion7066-accounts','office706-directors':'motion7066-directors',
 'p70-garden':'motion7066-garden','coast':'motion7066-coast','ost-overview':'motion7066-ost','imperial-front':'motion7066-imperial',
 'e702-020':'motion7066-housing','p70-arrival':'motion7066-arrival','p70-interview':'motion7066-interview'
});
const groups=Object.freeze({
 character:'.rw7063sceneArt,.rw7025photo,.rw7027image,.rw703sceneart,.rw703smallart,.rw702scene > .rw702art,.rw7018scene,.rw70162casePic,.rw70162caseHero,.rw704hero,.p70portrait > .p70img,.p70biz > .p70img',
 workplace:'.rw704location,.rw7044Office > img,.rw70162scene > img',
 scenery:'.rw7063stage.q69-photo > [role=img],.rw7063stage.q69-photo > img,.rw7060photo,.rw7061motor,.rw7061art,.rw7019appointment > img,.p70land > .p70scene,.p70rent > .p70img,.p70preview > .p70img,.rw7024scene > img,.rw7017panel > .rw7018scene,.rw703stage > img,.rw703frame > img'
});
const selectors=Object.values(groups).join(',');
const excluded='button, .rw702plan, [role=button], .rw702cards, .rw7020homeCard';
const nativeParents='.rw7063stage,.rw7025frame,.rw7027stage,.rw703frame,.rw703stage,.p70biz';
const reused=Object.freeze({'office7044-welcome':'office7044-welcome','office7044-desk':'office7044-desk','office7045-purchase':'office7045-purchase','hotel7045-manager':'hotel7045-manager','p70-lens7065':'lens7065'});
function clipFor(src){const key=String(src||'').split(/[?#]/)[0].split('/').pop().replace(/\.webp$/i,'');return clips[key]||reused[key]||null}
function typeFor(el){if(el.closest(excluded))return null;if(el.matches(groups.character))return 'character';if(el.matches(groups.workplace))return 'workplace';if(el.matches(groups.scenery))return 'scenery';return null}
global.RWSceneMotion7066=Object.freeze({clipFor,typeFor,groups,clips});
if(!global.document||!global.IntersectionObserver||!global.MutationObserver||!global.matchMedia)return;
const doc=global.document,pref=global.matchMedia('(prefers-reduced-motion: reduce)');
let pending=false, root=null,watch=null,shadowWatch=null,observedShadow=null;
const active=new Map();let attemptedNative=new WeakMap();
function nativeCovered(el){const parent=el.parentElement;return !!(global.RWLive7042?.current?.()?.img===el||parent?.querySelector(':scope > .rwLive7042Canvas'))}
function sync(entry){
 const {el,animation}=entry;
 if(!animation)return;
 const on=entry.visible&&!doc.hidden&&!pref.matches&&!nativeCovered(el);
 if(on&&animation.playState!=='running')animation.play();
 else if(!on&&animation.playState!=='paused')animation.pause();
}
function cancel(entry){entry.animation?.cancel();intersection.unobserve(entry.el);entry.el.removeAttribute('data-rw-motion');active.delete(entry.el)}
function makeAnimation(el,type){
 if(typeof el.animate!=='function')return null;
 const css=global.getComputedStyle(el);
 const opacity=Math.max(.92,Number(css.opacity)||1);
 // Do not transform/crop approved artwork, thumbnails, sprite sheets or plans.
 // Only modest luminance/opacity drift; character loops use localized native video.
 // Individual CSS translate composes with the game's pre-existing transform.
 const shift=type==='character'&&(el.classList.contains('rw704hero')||el.classList.contains('rw70162caseHero'))?'0 -1px':'0 0';
 const frames=type==='scenery'?[{opacity,filter:'brightness(1)'},{opacity:opacity*.98,filter:'brightness(1.045)'},{opacity,filter:'brightness(1)'}]:[{opacity,translate:'0 0'},{opacity:opacity*.965,translate:shift},{opacity,translate:'0 0'}];
 try{const a=el.animate(frames,{duration:type==='workplace'?5600:type==='character'?4100:7200,iterations:Infinity,easing:'ease-in-out'});a.pause();return a}catch{return null}
}
function syncAll(){for(const a of active.values())sync(a)}
const intersection=new global.IntersectionObserver(entries=>{
 for(const x of entries){const a=active.get(x.target);if(a){a.visible=x.isIntersecting&&x.intersectionRatio>=.05;sync(a)}}
 if(!pref.matches)selectNative();
},{threshold:[0,.05]});
function register(el,explicit){
 if(active.has(el))return;
 const type=explicit||typeFor(el);if(!type)return;
 const entry={el,type,visible:false,animation:makeAnimation(el,type)};
 if(!entry.animation)return;
 el.dataset.rwMotion='ambient';active.set(el,entry);intersection.observe(el);
}
function selectNative(){
 if(doc.hidden||pref.matches||global.RWLive7042?.current?.())return;
 for(const {el,visible} of active.values()){
  if(!visible||!el.matches('img')||!el.parentElement?.matches(nativeParents))continue;
  const key=clipFor(el.getAttribute('src'));if(!key||attemptedNative.get(el)===key)continue;
  attemptedNative.set(el,key);
  el.parentElement.classList.add('rwMotion7066Native');
  global.RWLive7042?.attach(el,key);syncAll();break;
 }
}
function refresh(){
 pending=false;
 if(!root){start();return}
 for(const a of active.values())if(!a.el.isConnected||(!a.el.matches(selectors)&&!a.el.closest('#stage')))cancel(a);
 if(pref.matches){for(const a of active.values())cancel(a);return}
 // One renderer transaction -> one scan, even if a dialogue creates dozens of nodes.
 for(const el of root.querySelectorAll(selectors))register(el);
 // Greater Sochi hotel tours use an isolated Shadow DOM; only the full-scale
 // scene, never the thumbnail rail, is eligible for ambient motion.
 const shadow=doc.getElementById('rwResort')?.shadowRoot;
 if(shadow&&shadow!==observedShadow){
  shadowWatch?.disconnect();observedShadow=shadow;
  shadowWatch=new global.MutationObserver(schedule);
  shadowWatch.observe(shadow,{childList:true,subtree:true,attributes:true,attributeFilter:['src','hidden']});
 }
 if(shadow){
  // Known visual artwork containers; avoid labels, navigation, controls and room plans.
  for(const el of shadow.querySelectorAll('.hotelView #stage > .backdrop > .art,.hotelView #stage > .backdrop > .photo')){
   if(!el.closest('button,.thumbs,.rail,.caption,.map,.plan'))register(el,'scenery');
  }
 }
 selectNative();syncAll();
}
function schedule(){if(!pending){pending=true;global.requestAnimationFrame(refresh)}}
function start(){
 if(root)return;
 root=doc.getElementById('isle');if(!root)return;
 watch=new global.MutationObserver(schedule);
 watch.observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['src','hidden']});
 schedule();
}
doc.addEventListener('visibilitychange',()=>{syncAll();if(!doc.hidden)schedule()});
pref.addEventListener?.('change',()=>{attemptedNative=new WeakMap();if(pref.matches){for(const a of active.values())cancel(a)}else schedule()});
if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',start,{once:true});else start();
})(typeof window==='undefined'?globalThis:window);
