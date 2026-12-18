// Panoramic route selector. Coordinates are compositional, not GPS fixes.
const atlas=document.createElement('section')
atlas.id='rnAtlas';atlas.hidden=true;atlas.setAttribute('aria-label','Большой Сочи')
ui.append(atlas)
let onMap=false,canResume=false
const sigil='<svg viewBox="0 0 100 30" fill="currentColor"><path d="M3 26Q25 23 43 7Q48 3 52 5L64 14L67 10L78 11L80 20Q66 19 50 11L33 19L48 16Q70 24 97 26Q79 29 49 21Q14 29 3 26Z"/></svg>'
const mapArt={
 shore:'M3 17q2 3 5 0t5 0t5 0t4 0M3 21h18M6 13a6 6 0 0 1 12 0M12 2v2M4 5l2 2M20 5l-2 2M2 12h1m18 0h1',
 port:'M4 20h16M2 17h20M6 17V9h12v8M4 9l8-5 8 5H4ZM12 4V1M10 12v4M14 12v4',
 build:'M2 6h20L9 2 2 6zm5 0v15m4-15v15M4 21h10M7 9l4 4-4 4 4 4M19 6v7a2 2 0 1 1-2 2',
 hotel:'M2 21h20M4 20V8h4V3h8v5h4v12M8 20v-4h8v4M8 12h1m3 0h1m3 0h1M11 7h2',
 peak:'M1 20L11 3l5 8 2-3 5 12ZM7 10l3 2 2-2 3 2',
 location:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 back:'M5 5l14 14m0-14L5 19'
}
const pic=k=>mapArt[k]?glyph(mapArt[k]):api.icons(k)
const tag=(parent,kind,cls,html='')=>{let el=document.createElement(kind);el.className=cls;el.innerHTML=html;parent.append(el);return el}
function hideAtlas(){
 onMap=false;atlas.hidden=true;ui.classList.remove('inAtlas')
}
function returnAtlas(){
 hideAtlas()
 if(canResume&&loaded){drawing=true;stamp=0;size();canvas.focus()}
 else leave()
}
function resortMap(){
 if(shift||talking||opening||loading)return
 canResume=drawing&&!ui.hidden
 data=api.data();drawing=false;reset();cancelRoute()
 onMap=true;ui.hidden=false;ui.classList.add('inAtlas');window.RitsaActive=true
 atlas.hidden=false;atlas.replaceChildren()
 const bar=tag(atlas,'div','coastBar')
 tag(bar,'div','coastRegion',pic('location')+'<span>'+data.regionName+'<small>День '+data.day+' · '+(data.night?'Вечер':data.weather.weatherName)+'</small></span>')
 tag(bar,'div','coastBrand',sigil+'RELEXIA<span>WORLD</span>')
 const wallet=tag(bar,'button','coastWallet',data.cash);wallet.onclick=()=>core('wallet')
 const back=tag(bar,'button','coastBack',pic('back'));back.setAttribute('aria-label','Закрыть карту');back.onclick=returnAtlas
 function pin(id,label,fn,sub=''){
  const b=tag(atlas,'button','coastPin rwPin-'+id,pic(id)+'<span>'+label+(sub?'<small>'+sub+'</small>':'')+'</span>')
  b.onclick=fn
 }
 function local(place){
  if(data.weather.region!=='adler')return core('ride','adler')
  api.locate();hideAtlas();room=null;level=1;tour=false;returnSpot=null
  zone=place;x=place==='bay'?1.5:9.6;z=place==='bay'?-8:-8.5
  tilt=place==='bay'?.048:-.19;zoom=place==='bay'?4.16:4.65;yaw=face=place==='bay'?-.32:.265
  open()
 }
 pin('peak','Красная Поляна',()=>chooseBuilding('imperial'))
 pin('port','Сочи',()=>chooseBuilding('nairi'))
 pin('build','Островский',()=>chooseBuilding('ostrovsky'),'Проект · 3D')
 pin('shore','Набережная',()=>local('bay'),'Адлер · 3D')
 pin('hotel','Грейс Рица',()=>local('street'),'Корпус № 2 · 3D')
 const abroad=tag(atlas,'div','rwAbroad')
 const more=tag(abroad,'button','',pic('location')+'Другие курорты')
 more.setAttribute('aria-expanded','false')
 more.onclick=()=>{
  const expanded=more.getAttribute('aria-expanded')!=='true'
  more.setAttribute('aria-expanded',String(expanded))
  more.innerHTML=expanded?pic('back'):pic('location')+'Другие курорты'
  more.setAttribute('aria-label',expanded?'Свернуть курорты':'Другие курорты')
  for(const item of Array.from(abroad.children).slice(1))item.hidden=!expanded
 }
 for(const [name,id] of [['Абхазия','don'],['Небуг','nebug'],['Ереван','forum']]){const item=tag(abroad,'button','',name);item.hidden=true;item.onclick=()=>chooseBuilding(id)}
 const dock=tag(atlas,'div','coastDock')
 for(const [id,title,k] of [['map','Поездки','map'],['bed','19 объектов','atlas'],['jobs','Смена','work'],['phone','Телефон','phone'],['firm','Бизнес','business']]){
  tag(dock,'button','',pic(id)+'<span>'+title+'</span>').onclick=()=>k==='atlas'?chooseBuilding('ritsa'):core(k)
 }
 const faces=tag(atlas,'div','coastFaces')
 for(const [id,name] of [['Lexi','Лекси'],['Relex','Релекс']]){
  const faceBtn=tag(faces,'button',id,'<i></i><span>'+name+'</span>')
  faceBtn.title='Встретиться в холле · '+name
  faceBtn.onclick=async()=>{
   if(data.weather.region!=='adler')return core('ride','adler')
   api.locate();hideAtlas();tour=false;room=null;level=1;returnSpot=null;heroKind='Host'
   zone='lobby';x=11.18;z=.42;face=yaw=1.06;zoom=2.55;tilt=.095
   await open();if(drawing&&zone==='lobby')meet(id==='Lexi'?'desk':'wave')
  }
 }
 if(canResume)tag(atlas,'button','coastResume','Продолжить прогулку').onclick=returnAtlas
 back.focus({preventScroll:true})
}
