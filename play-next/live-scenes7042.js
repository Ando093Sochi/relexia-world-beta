(function(){
'use strict';
// Local silent motion loops, decoded by the browser (no third-party services).
// Original image remains in-flow for layout, accessibility and a no-motion fallback.
const available=new Set(['e702-002','e702-003','e702-005','e702-008','e702-010','live7042-maid','office7044-welcome','office7044-desk','office7045-purchase','hotel7045-manager','lens7064','lens7065','motion7066-mentors','motion7066-phone','motion7066-service','motion7066-date','motion7066-lidia-talk','motion7066-lidia-order','motion7066-lidia-walk','motion7066-marina','motion7066-park','motion7066-nightsea','motion7066-cafe','motion7066-bar','motion7066-room','motion7066-accounts','motion7066-directors','motion7066-garden','motion7066-coast','motion7066-ost','motion7066-imperial','motion7066-housing','motion7066-arrival','motion7066-interview']);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let active=null;
function attach(img,key){
 if(!img||!available.has(key)||reduced.matches)return;
 if(active)active.destroy();
 let disposed=false,video,control,resize,intersection,mutation,visible=true,paused=false;
 const state={img,key,destroy(){
  if(disposed)return;disposed=true;resize?.disconnect();intersection?.disconnect();mutation?.disconnect();
  document.removeEventListener('visibilitychange',sync);reduced.removeEventListener?.('change',preference);
  if(video){video.pause();video.removeAttribute('src');video.load();video.remove()}control?.remove();if(active===state)active=null
 }};
 active=state;
 function preference(){if(reduced.matches)state.destroy()}
 function sync(){if(disposed||!video)return;if(paused||!visible||document.hidden)video.pause();else video.play().catch(()=>{if(!disposed&&control){control.textContent='▶';control.setAttribute('aria-label','Включить анимацию');paused=true;control.setAttribute('aria-pressed','true')}})}
 function begin(){if(disposed||!img.isConnected||!img.naturalWidth){state.destroy();return}
  const parent=img.parentElement;video=document.createElement('video');video.className='rwLive7042Canvas';video.dataset.liveScene=key;video.setAttribute('aria-hidden','true');
  video.muted=true;video.defaultMuted=true;video.playsInline=true;video.loop=true;video.preload='metadata';video.src='art/live7042/'+key+'.mp4';video.poster=img.src;
  const align=()=>{const box=img.getBoundingClientRect(),p=parent.getBoundingClientRect(),css=getComputedStyle(img);Object.assign(video.style,{left:(box.left-p.left-parent.clientLeft)+'px',top:(box.top-p.top-parent.clientTop)+'px',width:box.width+'px',height:box.height+'px',objectFit:css.objectFit,objectPosition:css.objectPosition,borderRadius:css.borderRadius})};
  parent.insertBefore(video,img.nextSibling);align();
  control=document.createElement('button');control.className='rwLive7042Toggle';control.type='button';control.textContent='Ⅱ';control.setAttribute('aria-label','Приостановить анимацию');control.setAttribute('aria-pressed','false');
  control.onclick=()=>{paused=!paused;control.textContent=paused?'▶':'Ⅱ';control.setAttribute('aria-pressed',String(paused));control.setAttribute('aria-label',paused?'Продолжить анимацию':'Приостановить анимацию');sync()};parent.append(control);
  resize=new ResizeObserver(align);resize.observe(img);
  intersection=new IntersectionObserver(e=>{visible=!!e[0]?.isIntersecting;sync()},{threshold:0.05});intersection.observe(video);
  mutation=new MutationObserver(()=>{if(!video.isConnected)state.destroy()});mutation.observe(document.body,{childList:true,subtree:true});
  document.addEventListener('visibilitychange',sync);reduced.addEventListener?.('change',preference);
  video.addEventListener('error',()=>state.destroy(),{once:true});sync();
 }
 if(img.complete&&img.naturalWidth)requestAnimationFrame(begin);else {img.addEventListener('load',begin,{once:true});img.addEventListener('error',()=>state.destroy(),{once:true})}
}
window.RWLive7042=Object.freeze({attach, current:()=>active?.img?.isConnected?{img:active.img,key:active.key}:null});
})();
