/* RELEXIA 70.88: guard text contrast on rendered panels, including the phone
 * and open Shadow DOM navigation. This is presentation only; no game actions,
 * player state, layout dimensions, storage or animations are modified.
 * Solid and gradient backgrounds are evaluated conservatively, not guessed
 * through photos. Corrected inline colors are restored before re-evaluation. */
(function(g){
 'use strict';
 const dark=[20,56,78,1],light=[255,250,236,1],black=[0,0,0,1],white=[255,255,255,1],clear=[0,0,0,0];
 function parse(value){
  if(typeof value!=='string')return null;let s=value.trim().toLowerCase();
  if(s==='transparent')return clear.slice();
  if(/^#[0-9a-f]{3,8}$/.test(s)){
   let h=s.slice(1);if(h.length===3||h.length===4)h=[...h].map(c=>c+c).join('');if(h.length!==6&&h.length!==8)return null;
   return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16),h.length===8?parseInt(h.slice(6,8),16)/255:1];
  }
  let m=s.match(/^rgba?\((.*)\)$/);if(!m)return null;
  let v=m[1].trim().split(/[,\s/]+/).filter(Boolean);if(v.length<3||v.length>4)return null;
  const n=v.slice(0,3).map(x=>x.endsWith('%')?parseFloat(x)*2.55:Number(x));const a=v[3]===undefined?1:v[3].endsWith('%')?parseFloat(v[3])/100:Number(v[3]);if(![...n,a].every(Number.isFinite))return null;
  return [...n.map(x=>Math.max(0,Math.min(255,x))),Math.max(0,Math.min(1,a))];
 }
 function blend(top,bottom){const a=top[3]+bottom[3]*(1-top[3]);if(a===0)return clear.slice();return [0,1,2].map(i=>(top[i]*top[3]+bottom[i]*bottom[3]*(1-top[3]))/a).concat(a)}
 function luminance(c){return c.slice(0,3).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((n,v,i)=>n+v*[.2126,.7152,.0722][i],0)}
 function ratio(a,b){let x=luminance(blend([...a.slice(0,3),a[3]??1],[...b.slice(0,3),1])),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
 function choose(fg,bgs,minimum=4.5){
  if(!fg||fg[3]<.07||!bgs?.length||bgs.some(b=>!b||b[3]<.98))return null;
  const score=c=>Math.min(...bgs.map(b=>ratio(c,b)));
  if(score(fg)>=minimum)return null;
  const best=[dark,light,black,white].filter(c=>score(c)>=minimum).sort((a,b)=>{const aTheme=a===dark||a===light,bTheme=b===dark||b===light;return Number(bTheme)-Number(aTheme)||score(b)-score(a)})[0];
  return best?best.slice():null;
 }
 function contextBackgrounds(el,style,parent){
  let layers=[clear.slice()];
  for(let n=el;n;n=parent(n)){
   const cs=style(n),color=parse(cs.backgroundColor),bg=cs.backgroundImage||'none';
   if(bg!=='none'){
    const stops=(bg.match(/rgba?\([^)]*\)/g)||[]).map(parse).filter(Boolean);
    if(!/gradient\(/.test(bg)||/url\(/.test(bg)||stops.length<2){
     // An uncovered photograph may be either light or dark. We never
     // guess which from a color token; only a solid/sufficient overlay wins.
     return layers.flatMap(t=>[blend(t,black),blend(t,white)]);
    }
    const next=layers.flatMap(t=>stops.map(stop=>blend(t,stop)));
    layers=next.length<=32?next:next.slice(0,32);
   }
   if(color&&color[3]>0)layers=layers.map(t=>blend(t,color));
   if(layers.every(t=>t[3]>=.999))return layers;
  }
  return layers.map(t=>blend(t,white));
 }
 const api={parse,blend,ratio,choose,contextBackgrounds};
 if(typeof module==='object'&&module.exports)module.exports=api;
 g.RWContrast7088=Object.freeze(api);
 if(!g.document||!g.MutationObserver||!g.getComputedStyle)return;
 const doc=g.document,fixes=new Map(),shadows=new Map();
 let scheduled=false,last=0;
 const selectors='#isle,#rwResort,#rw389dialog,#rw330dialog,#rw229main,#rw330,#rw93dialog,#rw39,#rw119main,#rw199main,#rw179main,dialog[open]';
 const parent=el=>el.parentElement||el.getRootNode()?.host||null;
 const rgb=c=>'rgb('+c.slice(0,3).map(Math.round).join(', ')+')';
 function restore(){
  for(const [el,saved] of fixes){
   if(el.isConnected&&el.style.getPropertyValue('color')===saved.applied){
    if(saved.color)el.style.setProperty('color',saved.color,saved.priority);else el.style.removeProperty('color');
   }
   if(el.isConnected)el.removeAttribute('data-rw-contrast');
  }
  fixes.clear();
 }
 function checkVisible(el,cs){
  if(!el.getClientRects().length||cs.visibility!=='visible'||cs.display==='none'||Number(cs.opacity)<.08)return false;
  const b=el.getBoundingClientRect();
  return b.width>0&&b.height>0&&b.bottom>=0&&b.right>=0&&b.top<=g.innerHeight+400&&b.left<=g.innerWidth+30;
 }
 function scan(){
  scheduled=false;last=performance.now();
  if(doc.hidden)return;
  restore();
  const roots=new Set(doc.querySelectorAll(selectors));
  if(doc.body.classList.contains('rw57ledger'))for(const main of doc.querySelectorAll('main'))roots.add(main);
  // Navigation and game map use independent shadow roots. Observe those
  // only while their host exists, to avoid accumulating detached observers.
  for(const [host,observer] of shadows)if(!host.isConnected){observer.disconnect();shadows.delete(host)}
  for(const host of doc.querySelectorAll('#rwResort,.p70chrome'))if(host.shadowRoot){
   roots.add(host.shadowRoot);
   if(!shadows.has(host)){const o=new MutationObserver(schedule);o.observe(host.shadowRoot,{subtree:true,childList:true,attributes:true,attributeFilter:['class','hidden','open','aria-expanded']});shadows.set(host,o)}
  }
  const styles=new WeakMap(),style=e=>{let c=styles.get(e);if(!c){c=g.getComputedStyle(e);styles.set(e,c)}return c};
  const seen=new Set(),pending=[],measured=[];
  for(const root of roots){
   if(root.nodeType===1&&!root.getClientRects().length)continue;
   const walker=doc.createTreeWalker(root,NodeFilter.SHOW_TEXT);let text;
   while(text=walker.nextNode()){
    if(!text.nodeValue?.trim())continue;
    const el=text.parentElement;if(!el||seen.has(el)||!el.style||el.namespaceURI!=='http://www.w3.org/1999/xhtml'||/^(SCRIPT|STYLE|OPTION|TEXTAREA|NOSCRIPT)$/.test(el.tagName))continue;
    seen.add(el);const cs=style(el);if(!checkVisible(el,cs))continue;
    const fg=parse(cs.color);if(!fg)continue;
    const bg=contextBackgrounds(el,style,parent),c=choose(fg,bg);
    measured.push([el,bg]);if(c)pending.push([el,c]);
   }
   // Text input values and placeholders inherit the control foreground.
   for(const el of root.querySelectorAll('input:not([type=hidden]),textarea,select')){
    if(seen.has(el)||!el.style)continue;seen.add(el);const cs=style(el);if(!checkVisible(el,cs))continue;
    const bg=contextBackgrounds(el,style,parent),c=choose(parse(cs.color),bg);measured.push([el,bg]);if(c)pending.push([el,c])
   }
  }
  // Apply after all measurements, so a parent's altered inheritance cannot
  // contaminate the current scan. Existing adequate colors remain unchanged.
  function apply(el,c){
   const saved={color:el.style.getPropertyValue('color'),priority:el.style.getPropertyPriority('color')};
   el.style.setProperty('color',rgb(c),'important');saved.applied=el.style.getPropertyValue('color');fixes.set(el,saved);el.setAttribute('data-rw-contrast','corrected');
  }
  for(const [el,c] of pending)apply(el,c);
  // A corrected ancestor can change inherited foreground on a differently
  // colored nested card. Recheck only those children, not the entire DOM.
  for(const [el,bg] of measured){
   if(fixes.has(el))continue;let inherited=false;
   for(let p=parent(el);p;p=parent(p)){if(fixes.has(p)){inherited=true;break}}
   if(inherited){const c=choose(parse(g.getComputedStyle(el).color),bg);if(c)apply(el,c)}
  }
 }
 function schedule(){
  if(scheduled||doc.hidden)return;scheduled=true;
  const delay=Math.max(0,180-(performance.now()-last));
  g.setTimeout(()=>g.requestAnimationFrame(scan),delay);
 }
 function start(){
  const o=new MutationObserver(schedule);o.observe(doc.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class','hidden','open','aria-expanded']});
  doc.addEventListener('scroll',schedule,{capture:true,passive:true});doc.addEventListener('change',schedule,true);g.addEventListener('resize',schedule,{passive:true});doc.addEventListener('visibilitychange',schedule);
  schedule();
 }
 if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',start,{once:true});else start();
})(typeof window==='undefined'?globalThis:window);
