/* RELEXIA · modular wardrobe front end. All ownership, prices and payment
   validation come from the native journal model, not from this renderer. */
(function(g){
 'use strict';
 const fmt=n=>n.toLocaleString('ru-RU')+' RC', el=(tag,c,t)=>{const a=document.createElement(tag);if(c)a.className=c;if(t!=null)a.textContent=t;return a},button=(c,t,fn)=>{const b=el('button',c,t);b.type='button';b.onclick=fn;return b};
 const optional=['watch','glasses','head','chain','bracelet'], slots=['top','legs','shoes','watch','glasses','head','chain','bracelet'];
 const brandIcons={top:'Верх',legs:'Брюки',shoes:'Обувь',watch:'Часы',glasses:'Очки',head:'Головные уборы',chain:'Цепочки',bracelet:'Браслеты'};
 function actor(state,prefs,eq,M,baseOverride){
  const ageDays=Math.floor(Math.max(0,state.day-1)/365),saved=prefs?.avatar68;
  const start={sex:0,face:2,age:21,height:178,weight:60,muscle:12,skin:1,hair:0,style:1,beard:0,shoe:0,extra:0,iris:0,eyes:0,brows:0,nose:0,lips:0,moustache:0,glasses:0,freckles:1,cap:0,watch:0,dress:0,jacket:0};
  const base={...start,...saved,...baseOverride};base.age=Math.min(75,(base.age||21)+ageDays);
  const c=M.wardrobe7090Catalog,top=c[eq.top]||c['top-starter'],legs=c[eq.legs]||c['legs-starter'],shoes=c[eq.shoes]||c['shoe-starter'];
  const topStyle=top.shape,glasses=c[eq.glasses],head=c[eq.head],watch=c[eq.watch],chain=c[eq.chain],bracelet=c[eq.bracelet];
  return {...base,wardrobe7090:true,wardrobeFace7090:!base.sex&&base.age<31&&(!saved||saved.sex===0&&saved.hair===0&&saved.style===1&&saved.beard===0&&saved.skin===1&&saved.face===2),outfit:topStyle==='suit'||topStyle==='coat'?3:topStyle==='track'||topStyle==='hoodie'?2:0,
   topColor:top.color,topAccent:top.accent,topStyle,shirt:['shirt','linen'].includes(topStyle),polo:topStyle==='polo',jacket:topStyle==='jacket'||topStyle==='hoodie',dress:0,
   pantsColor:legs.color,legsAccent:legs.accent,legsStyle:legs.shape,shorts:legs.shape==='shorts',shoeColor:shoes.color,shoeStyle:shoes.shape,shoeAccent:shoes.accent,
   watch:watch?1:0,watchItem:watch||null,glasses:glasses?glasses.shape==='round'?2:glasses.accent==='#dceff3'?1:3:0,glassesItem:glasses||null,
   cap:head?1:0,headItem:head||null,chainItem:chain||null,braceletItem:bracelet||null,extra:0};
 }
 // Product illustrations are original diagrams of in-game models. The pictures
 // follow each actual item (cut/material/case/lens), rather than reusing a hero portrait.
 const svg=(item)=>{
  const c=item.color,a=item.accent,shape=item.shape;
  const fill='url(#cloth)',stroke='#34434a',line='stroke="'+stroke+'" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"';
  let v='';
  if(item.slot==='top'){
   const long=!['tee','polo','linen'].includes(shape),sleeve=long?'L17 76 32 80 38 39 38 88 102 88 102 39 108 80 123 76':'L12 42 32 51 39 38 39 88 101 88 101 38 108 51 128 42';
   v='<path d="M56 12 L42 17 '+sleeve+' L128 24 96 14 84 12 Q70 26 56 12Z" fill="'+fill+'" '+line+'/>';
   if(['shirt','linen','polo','suit','coat'].includes(shape))v+='<path d="M55 12 70 27 60 39 47 19M85 12 70 27 80 39 93 19" fill="'+a+'" '+line+'/><path d="M70 27V87" fill="none" '+line+'/>'+[42,55,68,81].map(y=>'<circle cx="73" cy="'+y+'" r="1.5" fill="'+a+'"/>').join('');
   if(shape==='suit'||shape==='coat')v+='<path d="M54 15 70 80 86 15 70 29Z" fill="#f3ede1" /><path d="M48 18 58 47 70 80 61 46 65 34 56 12M92 18 82 47 70 80 79 46 75 34 84 12" fill="'+c+'" '+line+'/><path d="M78 48h14M49 73h12m18 0h12" fill="none" '+line+'/>';
   if(shape==='hoodie')v+='<path d="M55 20Q53 3 70 3Q87 3 85 20L70 36Z" fill="'+c+'" '+line+'/><path d="M63 30v24m14-24v24M52 68q18-20 36 0v12H52Z" fill="none" '+line+'/>';
   if(shape==='track'||shape==='jacket')v+='<path d="M70 24v64M47 58l10 12m36-12-10 12" fill="none" stroke="'+a+'" stroke-width="2.4"/>';
   if(shape==='track')v+='<path d="M39 22 20 73M101 22l19 51" fill="none" stroke="'+a+'" stroke-width="2.7"/>';
  } else if(item.slot==='legs'){
   const end=shape==='shorts'?61:93;
   v='<path d="M40 11H100L105 33 93 '+end+' 74 '+end+' 70 45 66 '+end+' 47 '+end+' 35 33Z" fill="'+fill+'" '+line+'/><path d="M40 22h60M70 22v23M45 25l12 15M95 25 83 40" fill="none" '+line+'/><circle cx="73" cy="17" r="2" fill="'+a+'"/>';
   if(shape==='track'||shape==='dress')v+='<path d="M41 24 49 '+(end-2)+'M99 24 91 '+(end-2)+'" fill="none" stroke="'+a+'" stroke-width="'+(shape==='track'?3:1.6)+'"/>';
   if(shape==='cargo')v+='<rect x="41" y="46" width="18" height="19" rx="3" fill="'+c+'" '+line+'/><rect x="81" y="46" width="18" height="19" rx="3" fill="'+c+'" '+line+'/>';
  } else if(item.slot==='shoes'){
   let boot=shape==='boot',loaf=shape==='loafer',sandal=shape==='sandal';
   v='<path d="M22 '+(boot?23:43)+'Q40 52 54 39L73 56Q95 63 121 66Q132 70 127 82H16Q10 77 17 61Z" fill="'+fill+'" '+line+'/><path d="M15 75Q80 83 128 76V85Q70 91 15 85Z" fill="'+a+'" '+line+'/>';
   if(sandal)v+='<path d="M25 57 43 76M50 54 69 77M85 62 96 77" stroke="#48372c" stroke-width="6" fill="none"/>';
   else if(loaf)v+='<path d="M37 53Q53 42 69 57L88 66Q70 76 45 62Z" fill="'+c+'" '+line+'/><path d="M49 54l15 5" stroke="'+a+'" stroke-width="3"/>';
   else v+='<path d="M56 49 69 54M52 54l15 5M49 59l15 5M46 64l15 5" fill="none" stroke="'+a+'" stroke-width="2.5"/><path d="M114 72Q103 65 89 66" fill="none" '+line+'/>';
  } else if(item.slot==='watch'){
   const square=['digital','square'].includes(shape),oct=['octagon','rugged'].includes(shape),digital=shape==='digital'||shape==='rugged';
   v='<rect x="57" y="3" width="26" height="94" rx="8" fill="'+fill+'" '+line+'/>';
   for(let y=9;y<97;y+=8)v+='<path d="M59 '+y+'h22" stroke="'+(digital?'#555f65':'#edf1ef')+'" stroke-opacity=".6"/>';
   v+=square?'<rect x="43" y="26" width="54" height="48" rx="8" fill="'+c+'" '+line+'/><rect x="49" y="32" width="42" height="36" rx="5" fill="'+a+'" '+line+'/>':oct?'<path d="M50 22H90L100 32V68L90 78H50L40 68V32Z" fill="'+c+'" '+line+'/><circle cx="70" cy="50" r="23" fill="'+a+'" '+line+'/>':'<circle cx="70" cy="50" r="30" fill="'+c+'" '+line+'/><circle cx="70" cy="50" r="24" fill="'+a+'" '+line+'/>';
   v+='<rect x="99" y="45" width="5" height="10" rx="2" fill="'+c+'" '+line+'/>';
   if(digital)v+='<text x="70" y="55" font-size="12" font-family="monospace" text-anchor="middle" fill="#142d2b" font-weight="700">10:08</text>';
   else{for(let i=0;i<12;i++){const r=i*Math.PI/6;v+='<line x1="'+(70+19*Math.sin(r))+'" y1="'+(50-19*Math.cos(r))+'" x2="'+(70+22*Math.sin(r))+'" y2="'+(50-22*Math.cos(r))+'" stroke="#f6e8c1" stroke-width="1.4"/>'}v+='<path d="M70 35V50L82 57" fill="none" stroke="#e9daae" stroke-width="2.7" stroke-linecap="round"/><circle cx="70" cy="50" r="2" fill="#f7e5b3"/>';if(shape==='tourbillon')v+='<circle cx="70" cy="64" r="5" fill="none" stroke="#f4d288" stroke-width="2"/>'}
  } else if(item.slot==='glasses'){
   const round=shape==='round',aviator=shape==='aviator';
   const lens=(x)=>round?'<circle cx="'+x+'" cy="50" r="22"':aviator?'<path d="M'+(x-22)+' 34Q'+x+' 27 '+(x+22)+' 35L'+(x+12)+' 69Q'+x+' 80 '+(x-16)+' 64Z"':'<rect x="'+(x-23)+'" y="33" width="46" height="34" rx="9"';
   v='<path d="M6 39 22 35M134 39l-16-4M61 42Q70 36 79 42" stroke="'+c+'" stroke-width="4" fill="none"/>'+[37,103].map(x=>(lens(x)+' fill="'+a+'" fill-opacity=".92" stroke="'+c+'" stroke-width="4"/>')).join('')+'<path d="M23 41l18-6M89 41l18-6" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2"/>';
  } else if(item.slot==='head'){
   if(shape==='beanie')v='<path d="M31 63Q29 19 70 16Q111 19 109 63Z" fill="'+fill+'" '+line+'/><rect x="28" y="60" width="84" height="14" rx="5" fill="'+c+'" '+line+'/>';
   else if(shape==='bucket'||shape==='fedora')v='<path d="M42 25Q70 13 98 25L104 57H36Z" fill="'+fill+'" '+line+'/><ellipse cx="70" cy="62" rx="58" ry="15" fill="'+c+'" '+line+'/><path d="M35 55h70" stroke="'+a+'" stroke-width="6"/>';
   else v='<path d="M29 56Q29 18 75 18Q113 21 115 56Z" fill="'+fill+'" '+line+'/><path d="M29 56Q80 47 116 54Q138 62 125 71Q84 80 29 62Z" fill="'+c+'" '+line+'/><path d="M75 19v33" stroke="'+a+'" fill="none" stroke-width="1.5"/>';
  } else if(item.slot==='chain'){
   v='<path d="M38 10Q19 37 40 65L70 92 100 65Q121 37 102 10" fill="none" stroke="#5d5244" stroke-width="'+(shape==='thick'?10:6)+'" stroke-linecap="round"/><path d="M38 10Q19 37 40 65L70 92 100 65Q121 37 102 10" fill="none" stroke="'+c+'" stroke-width="'+(shape==='thick'?7:4)+'" stroke-linecap="round" stroke-dasharray="'+(shape==='thin'?'2 1':'4 2')+'"/><path d="M40 12Q24 38 42 62L70 88 98 62Q113 38 100 12" fill="none" stroke="'+a+'" stroke-width="1.2"/>';
  } else {
   const wide=shape==='leather'?12:shape==='bangle'?9:10;
   v='<ellipse cx="70" cy="50" rx="45" ry="29" fill="none" stroke="#3b3631" stroke-width="'+(wide+3)+'"/><ellipse cx="70" cy="50" rx="45" ry="29" fill="none" stroke="'+c+'" stroke-width="'+wide+'" '+(['beads','link'].includes(shape)?'stroke-dasharray="6 3"':'')+'/><path d="M32 37Q64 14 103 34" stroke="'+a+'" stroke-width="2.2" fill="none"/><rect x="63" y="74" width="14" height="11" rx="3" fill="'+a+'" '+line+'/>';
  }
  return '<svg viewBox="0 0 140 100" aria-hidden="true" focusable="false"><defs><linearGradient id="cloth" x1="0" x2="1" y1="0" y2="1"><stop stop-color="'+c+'"/><stop offset="1" stop-color="'+c+'" stop-opacity=".77"/></linearGradient></defs>'+v+'</svg>';
 };
 let artworkId=0;
 function product(item){const box=el('div','w7090pic');const id='w7090g'+(++artworkId);box.innerHTML=svg(item).replace(/#cloth/g,'#'+id).replace('id="cloth"','id="'+id+'"');return box}
 function renderAvatar(container,state,prefs,eq,M,overlay=false,baseOverride){
  let c=container.querySelector('canvas');if(!c){c=el('canvas','w7090canvas');container.append(c)}
  const a=actor(state,prefs,eq,M,baseOverride),x=state.personal399||{};
  c.setAttribute('aria-label','Примерка героя в выбранных вещах');
  Studio68.show(container,a,null,false,{mode:'wardrobe7090',emotion:x.food<=24||x.energy<=24?'tired':'neutral',transparent:overlay,home:0});
  return c;
 }
 function mount({rows,read,model:M,prefs,action,back,look}){
  let slot='top',onlyOwned=false,selected=M.wardrobe7090View(read()).equipped.top;
  const root=el('section','wardrobe7090');root.dataset.wardrobe7090='1';
  const bar=el('div','w7090bar'),logo=el('div','w7090brand'),sub=el('small','','ОДЕЖДА И АКСЕССУАРЫ'),balance=el('div','w7090balance');
  logo.append(sub,el('strong','','RELEXIA STYLE'));bar.append(logo,balance);
  const fitting=el('div','w7090fitting'),portrait=el('div','w7090avatar'),badge=el('span','w7090badge','ПРИМЕРОЧНАЯ'),detail=el('div','w7090detail');
  portrait.append(badge);fitting.append(portrait,detail);
  const tabs=el('div','w7090tabs');tabs.setAttribute('aria-label','Категории вещей');
  const filter=el('div','w7090filter'),count=el('strong','w7090count'),allButton=button('','Все вещи',()=>{onlyOwned=false;if(!selected)selected=items.find(i=>i.slot===slot)?.id||null;drawList();drawDetail();grid.scrollTop=0}),ownButton=button('','Мой шкаф',()=>{onlyOwned=true;const w=M.wardrobe7090View(read());selected=w.equipped[slot]||w.owned.find(id=>M.wardrobe7090Catalog[id].slot===slot)||null;drawList();drawDetail()});
  filter.append(count,allButton,ownButton);
  const grid=el('div','w7090grid'),foot=el('div','w7090footer'),notice=el('p','w7090notice','Игровые цены в RC. Рабочая форма выдаётся бесплатно.');
  foot.append(button('w7090quiet','Внешность',look),button('w7090quiet','К герою',back));root.append(bar,fitting,tabs,filter,grid,notice);rows.append(root);
  const items=Object.values(M.wardrobe7090Catalog);
  for(const key of slots){const b=button('w7090tab',brandIcons[key],()=>{slot=key;const w=M.wardrobe7090View(read());selected=w.equipped[key]||items.find(i=>i.slot===key&&(!onlyOwned||w.owned.includes(i.id)))?.id||null;drawList();drawDetail();grid.scrollTop=0});b.dataset.slot=key;tabs.append(b)}
  function scrollPos(){return rows.closest('.sheet')?.scrollTop||0}
  function restoreScroll(n){const p=rows.closest('.sheet');if(p)p.scrollTop=n}
  function zoomItem(c){const overlay=el('div','w7090loupe');overlay.setAttribute('role','dialog');overlay.setAttribute('aria-label','Рассмотреть '+c.brand+' '+c.name);overlay.append(el('strong','w7090itemname',c.brand+' '+c.name),product(c),el('span','w7090price',fmt(c.price)),button('w7090quiet','Закрыть',()=>overlay.remove()));root.append(overlay)}
  function drawDetail(){
   const s=read(),w=M.wardrobe7090View(s),c=M.wardrobe7090Catalog[selected],eq={...w.equipped};
   balance.textContent='Баланс '+fmt(s.cash);detail.replaceChildren();
   if(c){eq[c.slot]=c.id;const zoom=button('w7090zoom','',()=>zoomItem(c));zoom.setAttribute('aria-label','Увеличить '+c.brand+' '+c.name);zoom.append(product(c),el('span','w7090magnify','＋'));detail.append(zoom,el('small','w7090label',c.brand),el('strong','w7090itemname',c.name));
    const on=w.equipped[c.slot]===c.id,owned=w.owned.includes(c.id),act=owned?'equip':'buy';const q=M.wardrobe7090Quote(s,c.id,act);
    const status=el('span','w7090price',on?'На тебе':owned?'В твоём шкафу':fmt(c.price));detail.append(status);
    const btn=button('w7090buy',on?'На тебе':owned?'Надеть':'Купить и надеть · '+fmt(c.price),()=>perform(c.id,act));btn.disabled=on||!!q.reason;detail.append(btn);
    if(on&&optional.includes(c.slot))detail.append(button('w7090quiet w7090remove','Снять',()=>perform(c.id,'remove')));
    else if(!on&&q.reason)detail.append(el('small','w7090reason',q.reason));
    else if(!on)detail.append(el('small','w7090label','Примерка без списания'));
   }else detail.append(el('strong','w7090itemname','Выбери вещь'),el('small','w7090label','Образ пока не изменён.'));
   renderAvatar(portrait,s,prefs,eq,M);
  }
  function drawList(){
   const s=read(),w=M.wardrobe7090View(s),shown=items.filter(i=>i.slot===slot&&(!onlyOwned||w.owned.includes(i.id)));
   for(const b of tabs.children)b.setAttribute('aria-pressed',String(b.dataset.slot===slot));
   allButton.setAttribute('aria-pressed',String(!onlyOwned));ownButton.setAttribute('aria-pressed',String(onlyOwned));count.textContent=M.wardrobe7090Slots[slot]+' · '+shown.length;
   grid.replaceChildren();
   for(const item of shown){
    const owned=w.owned.includes(item.id),on=w.equipped[slot]===item.id;
    const b=button('w7090card','',()=>{const p=scrollPos();selected=item.id;for(const c of grid.children)c.setAttribute('aria-pressed',String(c.dataset.item===selected));drawDetail();restoreScroll(p)});
    b.dataset.item=item.id;b.setAttribute('aria-pressed',String(selected===item.id));b.setAttribute('aria-label',item.brand+' '+item.name+' · '+(on?'На тебе':owned?'В шкафу':fmt(item.price)));
    b.append(product(item),el('small','w7090label',item.brand),el('strong','',item.name),el('span','w7090cardprice',on?'✓ На тебе':owned?'В шкафу':fmt(item.price)));grid.append(b);
   }
   if(!shown.length)grid.append(el('p','w7090empty','В шкафу пока нет вещей этой категории. Открой «Все вещи».'));grid.append(foot);
  }
  function perform(id,kind){
   const q=M.wardrobe7090Quote(read(),id,kind);if(q.reason)return;
   const p=scrollPos(),listTop=grid.scrollTop;if(!action(id,kind))return;const w=M.wardrobe7090View(read());if(typeof Resort70!=='undefined')Resort70.refreshCare?.(read());
   selected=kind==='remove'?null:w.equipped[slot]||id;drawList();drawDetail();grid.scrollTop=listTop;restoreScroll(p);
  }
  drawList();drawDetail();return root;
 }
 const api={mount,actor,renderAvatar,svg};g.Wardrobe7090=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
