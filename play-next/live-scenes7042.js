(function(){
'use strict';
// Local silent motion loops, decoded by the browser (no third-party services).
// Original image remains in-flow for layout, accessibility and a no-motion fallback.
const available=new Set(['call7120','diary7120','sms7120','mobile7120','evening7118-mountain','nikita7117','nikita7117-pov','office7075-directors','story81-sunset','story81-route','story81-cafe','social7103-cinema','social7103-kitchen','story81-frames','story81-road','story81-bills','pier7102-group','love7099-mountain','love7099-tea','story81-desk-lexi','story81-desk-relex','story81-denis','story81-artem','story81-marina','hotel7097-maid-linen','hotel7097-maid-cart','hotel7097-tech-boiler','hotel7097-tech-tv','hotel7097-houseman-cart','hotel7097-waiter-stock','hotel7097-cook-stock','hotel7097-spa-linen','e702-shirt7095-hall','e702-shirt7095-office','route7095-mountain','route7095-city','route7095-coast','route7095-nature','slot7094-group','call7093-artem-alarm','call7093-artem-detail','call7093-artem-later','call7093-denis-alarm','call7093-denis-detail','call7093-denis-later','office7075-mentor7092-booking','office7075-mentor7092-marketing','office7075-mentor7092-purchase','office7075-mentor7092-finance','morning7089-door','morning7089-window','morning7089-desk','morning7087-bus','morning7087-market','story81-budget-lexi','story81-budget-relex',"hotel7078-maid","hotel7078-houseman","hotel7078-tech","hotel7078-waiter","hotel7078-cook","hotel7078-spa","office7075-marketing", "office7075-accounts", "office7075-legal", "office7075-directors", "office7075-direct", "office7075-portal", "office7075-agency", "office7075-result", "office7075-hr", "office7075-security",'care7074-canteen','care7074-cafe','care7074-home','care7074-bench','care7074-relax','care7074-sleep','desk7073-family','desk7073-family-key','desk7073-handover','desk7073-phone','desk7073-ask','desk7073-check','desk7073-wrong','desk7073-ok','olga7072','friends7072','sofia7072','sketch7072','e702-002','e702-003','e702-005','e702-008','e702-010','live7042-maid','office7044-welcome','office7044-desk','office7045-purchase','hotel7045-manager','lens7064','lens7065','motion7066-mentors','motion7066-phone','day7071-lexi','day7071-relex','motion7066-service','motion7066-date','motion7066-lidia-talk','motion7066-lidia-order','motion7066-lidia-walk','motion7066-marina','marina7070-intro','marina7070-help','marina7070-leave','motion7066-park','motion7066-nightsea','motion7066-cafe','motion7066-bar','motion7066-room','motion7066-accounts','motion7066-directors','motion7066-garden','motion7066-coast','motion7066-ost','motion7066-imperial','motion7066-housing','motion7066-arrival','motion7066-interview']);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let active=null;
function attach(img,key){
 if(!img||!available.has(key)||reduced.matches)return;
 if(active)active.destroy();
 let disposed=false,video,resize,intersection,mutation,visible=true;
 const state={img,key,destroy(){
  if(disposed)return;disposed=true;resize?.disconnect();intersection?.disconnect();mutation?.disconnect();
  document.removeEventListener('visibilitychange',sync);document.removeEventListener('pointerdown',sync);reduced.removeEventListener?.('change',preference);
  if(video){video.pause();video.removeAttribute('src');video.load();video.remove()}if(active===state)active=null
 }};
 active=state;
 function preference(){if(reduced.matches)state.destroy()}
 function sync(){if(disposed||!video)return;if(!visible||document.hidden)video.pause();else if(!video.ended||video.loop)video.play().catch(()=>{/* Muted autoplay can be temporarily blocked by the browser. The poster stays visible. */})}
 function begin(){if(disposed||!img.isConnected||!img.naturalWidth){state.destroy();return}
  const parent=img.parentElement;video=document.createElement('video');video.className='rwLive7042Canvas';video.dataset.liveScene=key;video.setAttribute('aria-hidden','true');
  video.muted=true;video.defaultMuted=true;video.playsInline=true;video.autoplay=true;video.loop=true;if(key==='marina7070-help'||key==='marina7070-leave'||key==='desk7073-wrong'||key==='desk7073-ok'||key==='desk7073-family-key'||key==='desk7073-phone')video.loop=false;video.preload='metadata';video.src='art/live7042/'+key+'.mp4';video.poster=img.src;
  const align=()=>{const box=img.getBoundingClientRect(),p=parent.getBoundingClientRect(),css=getComputedStyle(img);Object.assign(video.style,{left:(box.left-p.left-parent.clientLeft)+'px',top:(box.top-p.top-parent.clientTop)+'px',width:box.width+'px',height:box.height+'px',objectFit:css.objectFit,objectPosition:css.objectPosition,borderRadius:css.borderRadius})};
  parent.insertBefore(video,img.nextSibling);align();
  resize=new ResizeObserver(align);resize.observe(img);
  intersection=new IntersectionObserver(e=>{visible=!!e[0]?.isIntersecting;sync()},{threshold:0.05});intersection.observe(video);
  mutation=new MutationObserver(()=>{if(!video.isConnected)state.destroy()});mutation.observe(document.body,{childList:true,subtree:true});
  document.addEventListener('visibilitychange',sync);document.addEventListener('pointerdown',sync,{passive:true});reduced.addEventListener?.('change',preference);
  video.addEventListener('error',()=>state.destroy(),{once:true});sync();
 }
 if(img.complete&&img.naturalWidth)requestAnimationFrame(begin);else {img.addEventListener('load',begin,{once:true});img.addEventListener('error',()=>state.destroy(),{once:true})}
}
window.RWLive7042=Object.freeze({attach, current:()=>active?.img?.isConnected?{img:active.img,key:active.key}:null});
})();
