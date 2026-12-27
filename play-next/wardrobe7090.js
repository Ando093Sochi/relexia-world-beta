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
 const ART='art/wardrobe7091/', sprites={"tops":{"top-shirt":[0,0],"top-starter":[1,0],"top-tee":[2,0],"top-tee-white":[3,0],"top-polo":[4,0],"top-beach":[5,0],"top-sport":[6,0],"top-hoodie":[0,1],"top-blue-shirt":[1,1],"top-denim":[2,1],"top-blazer":[3,1],"top-hugo-suit":[4,1],"top-coat":[5,1]},"legs":{"legs-starter":[0,0],"legs-jeans":[1,0],"legs-black":[2,0],"legs-sport":[3,0],"legs-shorts":[4,0],"legs-chino":[0,1],"legs-formal":[1,1],"legs-cargo":[2,1],"legs-hugo":[3,1]},"shoes":{"shoe-starter":[0,0],"shoe-white":[1,0],"shoe-black":[2,0],"shoe-sport":[3,0],"shoe-sandal":[4,0],"shoe-loafer":[0,1],"shoe-formal":[1,1],"shoe-boots":[2,1],"shoe-hugo":[3,1]},"products":{"top-shirt":[0,0],"top-starter":[1,0],"top-tee":[2,0],"top-tee-white":[3,0],"top-polo":[4,0],"top-beach":[5,0],"top-sport":[6,0],"top-hoodie":[7,0],"top-blue-shirt":[8,0],"top-denim":[9,0],"top-blazer":[0,1],"top-hugo-suit":[1,1],"top-coat":[2,1],"legs-starter":[3,1],"legs-jeans":[4,1],"legs-black":[5,1],"legs-sport":[6,1],"legs-shorts":[7,1],"legs-chino":[8,1],"legs-formal":[9,1],"legs-cargo":[0,2],"legs-hugo":[1,2],"shoe-starter":[2,2],"shoe-white":[3,2],"shoe-black":[4,2],"shoe-sport":[5,2],"shoe-sandal":[6,2],"shoe-loafer":[7,2],"shoe-formal":[8,2],"shoe-boots":[9,2],"shoe-hugo":[0,3],"watch-casio":[1,3],"watch-premier":[2,3],"watch-gshock":[3,3],"watch-seiko":[4,3],"watch-tissot":[5,3],"watch-longines":[6,3],"watch-cartier":[7,3],"watch-cartier-santos":[8,3],"watch-rolex":[9,3],"watch-rolex-diver":[0,4],"watch-ap":[1,4],"watch-vacheron":[2,4],"watch-patek":[3,4],"watch-imperial":[4,4],"glasses-clear":[5,4],"glasses-sun":[6,4],"glasses-round":[7,4],"glasses-hugo":[8,4],"glasses-hugo-metal":[9,4],"glasses-ray":[0,5],"glasses-cartier":[1,5],"glasses-cartier-light":[2,5],"head-cap":[3,5],"head-cap-white":[4,5],"head-beanie":[5,5],"head-bucket":[6,5],"head-hugo":[7,5],"head-fedora":[8,5],"chain-silver":[9,5],"chain-steel":[0,6],"chain-gold":[1,6],"chain-cartier":[2,6],"chain-platinum":[3,6],"bracelet-leather":[4,6],"bracelet-beads":[5,6],"bracelet-steel":[6,6],"bracelet-hugo":[7,6],"bracelet-gold":[8,6],"bracelet-cartier":[9,6]}};
 const loaded={};
 function asset(name){if(!loaded[name])loaded[name]=new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=ART+name+'.webp'});return loaded[name]}
 function product(item){const box=el('div','w7090pic'),p=sprites.products[item.id];if(p){box.style.backgroundImage='url('+ART+'products.webp)';box.style.backgroundSize='1000% 700%';box.style.backgroundPosition=(p[0]/9*100)+'% '+(p[1]/6*100)+'%';box.dataset.art='7091'}else box.innerHTML=svg(item);return box}
 const renderToken=new WeakMap();
 function drawPart(g,im,type,id,h,y,dh=h,sourceH=h){const [x,row]=sprites[type][id];g.drawImage(im,x*256,row*h,256,sourceH,0,y,256,dh)}
 function adorn(g,a){
  const line=(color,width,fn)=>{g.beginPath();fn();g.lineWidth=width;g.strokeStyle=color;g.lineCap='round';g.lineJoin='round';g.stroke()};
  const fill=(color,fn)=>{g.beginPath();fn();g.fillStyle=color;g.fill()};
  const metal=(x,y,w,h,c,accent)=>{const q=g.createLinearGradient(x,y,x+w,y+h);q.addColorStop(0,c);q.addColorStop(.38,accent);q.addColorStop(.55,c);q.addColorStop(.84,accent);q.addColorStop(1,c);return q};
  if(a.chainItem){const i=a.chainItem;line('#221d1d99',i.shape==='thick'?4.5:2.5,()=>{g.moveTo(106,132);g.bezierCurveTo(104,153,119,166,128,169);g.bezierCurveTo(143,161,151,145,151,132)});line(metal(102,131,50,36,i.color,i.accent),i.shape==='thick'?3.4:1.9,()=>{g.moveTo(106,132);g.bezierCurveTo(104,153,119,166,128,169);g.bezierCurveTo(143,161,151,145,151,132)})}
  if(a.watchItem){const i=a.watchItem,c=i.color;g.save();g.translate(223,377);g.rotate(-.08);fill(metal(-9,-5,18,11,c,'#d7d9d4'),()=>g.roundRect(-11,-5,22,10,3));fill(metal(-7,-8,14,16,c,'#f1e8cd'),()=>['digital','square'].includes(i.shape)?g.roundRect(-7,-8,14,16,2):g.ellipse(0,0,8,7.5,0,0,Math.PI*2));fill(i.accent,()=>['digital','square'].includes(i.shape)?g.roundRect(-5,-6,10,12,1):g.ellipse(0,0,5.9,5.9,0,0,Math.PI*2));if(!['digital','rugged'].includes(i.shape))line('#f0e2ba',.9,()=>{g.moveTo(0,-4);g.lineTo(0,0);g.lineTo(3,2)});g.restore()}
  if(a.braceletItem){const i=a.braceletItem;line(metal(24,375,20,5,i.color,i.accent),4,()=>{g.moveTo(24,376);g.quadraticCurveTo(34,379,45,375)})}
  if(a.glassesItem){const i=a.glassesItem;for(const x of [115,142]){g.beginPath();if(i.shape==='round')g.ellipse(x,64,12,10,0,0,Math.PI*2);else g.roundRect(x-13,55,26,17,5);g.fillStyle=i.accent;g.globalAlpha=['#dceff3','#d3ebed','#bfd8df'].includes(i.accent)?.22:.8;g.fill();g.globalAlpha=1;g.lineWidth=2;g.strokeStyle=metal(x-12,55,24,17,i.color,'#c3c4c6');g.stroke();line('#f8f6df77',1.3,()=>{g.moveTo(x-9,58);g.lineTo(x+2,57)})}line(i.color,2,()=>{g.moveTo(127,61);g.quadraticCurveTo(129,58,131,61)})}
  if(a.headItem){const i=a.headItem,c=i.color,grad=g.createLinearGradient(94,16,159,55);grad.addColorStop(0,c);grad.addColorStop(.55,i.accent);grad.addColorStop(1,c);const cap=i.shape==='cap',beanie=i.shape==='beanie';fill(grad,()=>{g.moveTo(89,48);g.quadraticCurveTo(85,8,128,8);g.quadraticCurveTo(166,8,168,48);g.closePath()});fill(c,()=>{if(cap){g.moveTo(88,44);g.quadraticCurveTo(128,33,168,44);g.quadraticCurveTo(171,57,128,57);g.quadraticCurveTo(86,55,88,44)}else if(beanie)g.roundRect(88,39,81,12,3);else g.ellipse(128,49,49,9,0,0,Math.PI*2)});line(i.accent,1,()=>{g.moveTo(128,13);g.lineTo(128,40)})}
 }
 function rasterAvatar(c,a,eq){
  const token={};renderToken.set(c,token);c.width=256;c.height=768;c.classList.add('w7091real');
  Promise.all(['tops','legs','shoes'].map(asset)).then(([tops,legs,shoes])=>{if(renderToken.get(c)!==token||!c.isConnected)return;const g=c.getContext('2d');g.clearRect(0,0,256,768);const lower=eq.legs||'legs-starter',foot=eq.shoes||'shoe-starter';
   drawPart(g,legs,'legs',lower,403,353,foot==='shoe-starter'?415:337,foot==='shoe-starter'?403:327);
   if(foot!=='shoe-starter')drawPart(g,shoes,'shoes',foot,80,688);
   drawPart(g,tops,'tops',eq.top||'top-starter',520,0);adorn(g,a);c.dataset.ready='true';
  }).catch(()=>{if(renderToken.get(c)!==token||!c.isConnected)return;c.classList.remove('w7091real');Studio68.show(c.parentElement,a,null,false,{mode:'wardrobe7090',transparent:true,home:0})});
 }

 function renderAvatar(container,state,prefs,eq,M,overlay=false,baseOverride){
  let c=container.querySelector('canvas');if(!c){c=el('canvas','w7090canvas');container.append(c)}
  const a=actor(state,prefs,eq,M,baseOverride),x=state.personal399||{};
  c.setAttribute('aria-label','Примерка героя в выбранных вещах');
  if(a.wardrobeFace7090&&a.weight<=78&&sprites.tops[eq.top]&&sprites.legs[eq.legs]&&sprites.shoes[eq.shoes]){rasterAvatar(c,a,eq)}else{renderToken.delete(c);c.classList.remove('w7091real');Studio68.show(container,a,null,false,{mode:'wardrobe7090',emotion:x.food<=24||x.energy<=24?'tired':'neutral',transparent:overlay,home:0})}
  return c;
 }
 function mount({rows,read,model:M,prefs,action,back,look}){
  let slot='top',onlyOwned=false,selected=M.wardrobe7090View(read()).equipped.top;
  const root=el('section','wardrobe7090');root.dataset.wardrobe7090='1';
  const bar=el('div','w7090bar'),logo=el('div','w7090brand'),sub=el('small','','МАГАЗИН • СОЧИ'),balance=el('div','w7090balance');
  logo.append(sub,el('strong','','RELEXIA STYLE'));bar.append(logo,balance);
  const fitting=el('div','w7090fitting'),portrait=el('div','w7090avatar'),badge=el('span','w7090badge','В полный рост ⤢'),detail=el('div','w7090detail');
  portrait.append(badge);portrait.setAttribute('role','button');portrait.setAttribute('aria-label','Увеличить примерку героя');portrait.tabIndex=0;portrait.onclick=zoomHero;portrait.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();zoomHero()}};fitting.append(bar,portrait,detail);
  const tabs=el('div','w7090tabs');tabs.setAttribute('aria-label','Категории вещей');
  const filter=el('div','w7090filter'),count=el('strong','w7090count'),allButton=button('','Все вещи',()=>{onlyOwned=false;if(!selected)selected=items.find(i=>i.slot===slot)?.id||null;drawList();drawDetail();grid.scrollLeft=0}),ownButton=button('','Мой шкаф',()=>{onlyOwned=true;const w=M.wardrobe7090View(read());selected=w.equipped[slot]||w.owned.find(id=>M.wardrobe7090Catalog[id].slot===slot)||null;drawList();drawDetail()});
  filter.append(count,allButton,ownButton);
  const grid=el('div','w7090grid'),foot=el('div','w7090footer'),notice=el('p','w7090notice','Игровые цены в RC. Рабочая форма выдаётся бесплатно.');
  foot.append(button('w7090quiet','Внешность',look),button('w7090quiet','К герою',back));root.append(fitting,tabs,filter,grid);rows.append(root);
  const items=Object.values(M.wardrobe7090Catalog);
  for(const key of slots){const b=button('w7090tab',brandIcons[key],()=>{slot=key;const w=M.wardrobe7090View(read());selected=w.equipped[key]||items.find(i=>i.slot===key&&(!onlyOwned||w.owned.includes(i.id)))?.id||null;drawList();drawDetail();grid.scrollLeft=0});b.dataset.slot=key;tabs.append(b)}
  function scrollPos(){return rows.closest('.sheet')?.scrollTop||0}
  function restoreScroll(n){const p=rows.closest('.sheet');if(p)p.scrollTop=n}
  function zoomHero(){const s=read(),w=M.wardrobe7090View(s),c=M.wardrobe7090Catalog[selected],eq={...w.equipped};if(c)eq[c.slot]=c.id;const overlay=el('div','w7090loupe w7091heroLoupe');overlay.setAttribute('role','dialog');overlay.setAttribute('aria-label','Алексей · примерка');const stage=el('div','w7090avatar');overlay.append(el('strong','w7090itemname','Алексей · примерка'),stage,button('w7090quiet','Закрыть',()=>overlay.remove()));root.append(overlay);renderAvatar(stage,s,prefs,eq,M,true)}
  function zoomItem(c){const overlay=el('div','w7090loupe');overlay.setAttribute('role','dialog');overlay.setAttribute('aria-label','Рассмотреть '+c.brand+' '+c.name);overlay.append(el('strong','w7090itemname',c.brand+' '+c.name),product(c),el('span','w7090price',fmt(c.price)),button('w7090quiet','Закрыть',()=>overlay.remove()));root.append(overlay)}
  function drawDetail(){
   const s=read(),w=M.wardrobe7090View(s),c=M.wardrobe7090Catalog[selected],eq={...w.equipped};
   balance.textContent='Баланс '+fmt(s.cash);detail.replaceChildren();
   if(c){eq[c.slot]=c.id;const zoom=button('w7090zoom','',()=>zoomItem(c));zoom.setAttribute('aria-label','Увеличить '+c.brand+' '+c.name);zoom.append(product(c),el('span','w7090magnify','＋'));detail.append(zoom,el('small','w7090label',c.brand),el('strong','w7090itemname',c.name));
    const on=w.equipped[c.slot]===c.id,owned=w.owned.includes(c.id),act=owned?'equip':'buy';const q=M.wardrobe7090Quote(s,c.id,act);
    const status=el('span','w7090price',on?'На тебе':owned?'В твоём шкафу':fmt(c.price));detail.append(status);
    const btn=button('w7090buy',on?'На тебе':owned?'Надеть':'Купить и надеть · '+fmt(c.price),()=>act==='buy'?confirmPurchase(c):perform(c.id,act));btn.disabled=on||!!q.reason;detail.append(btn);
    if(on&&optional.includes(c.slot))detail.append(button('w7090quiet w7090remove','Снять',()=>perform(c.id,'remove')));
    else if(!on&&q.reason)detail.append(el('small','w7090reason',q.reason));
    else if(!on)detail.append(el('small','w7090label','Примерка бесплатно'));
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
  function confirmPurchase(c){
   const current=read(),q=M.wardrobe7090Quote(current,c.id,'buy');if(q.reason)return;
   const overlay=el('div','w7090loupe');overlay.setAttribute('role','dialog');overlay.setAttribute('aria-label','Покупка · '+c.name);
   overlay.append(el('strong','w7090itemname',c.brand+' '+c.name),product(c),el('span','w7090price',fmt(q.cost)),el('p','w7090label','После покупки останется '+fmt(current.cash-q.cost)));
   const yes=button('w7090buy','Подтвердить за '+fmt(q.cost),()=>{if(yes.disabled)return;yes.disabled=true;const fresh=M.wardrobe7090Quote(read(),c.id,'buy');if(fresh.reason||fresh.cost!==q.cost){overlay.remove();drawList();drawDetail();return}overlay.remove();perform(c.id,'buy')});
   overlay.append(yes,button('w7090quiet','Отмена',()=>overlay.remove()));root.append(overlay);
  }
  function perform(id,kind){
   const q=M.wardrobe7090Quote(read(),id,kind);if(q.reason)return;
   const p=scrollPos(),listTop=grid.scrollLeft;if(!action(id,kind))return;const w=M.wardrobe7090View(read());if(typeof Resort70!=='undefined')Resort70.refreshCare?.(read());
   selected=kind==='remove'?null:w.equipped[slot]||id;drawList();drawDetail();grid.scrollLeft=listTop;restoreScroll(p);
  }
  drawList();drawDetail();return root;
 }
 const api={mount,actor,renderAvatar,svg};g.Wardrobe7090=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
