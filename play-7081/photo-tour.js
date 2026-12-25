// Photo pilot: original archive photos, live room registry, no 3D scene allocation.
window.RitsaPhoto=function(api,actions){
 const el=document.createElement('section')
 el.id='rwPhotoTour';el.hidden=true;el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Грейс Рица · фототур')
 document.body.append(el)
 let current='front',floor=1,selected=null,side=false,plan=false
 const node=(t,cls,txt)=>{const n=document.createElement(t);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n}
 const button=(txt,fn,cls='')=>{let b=node('button',cls,txt);b.type='button';b.onclick=fn;return b}
 const names={standard:'Стандарт без балкона',pc:'Стандарт ПК',deluxe:'Делюкс',mansard:'Мансарда'}
 const sizes={front:[675,1200],side:[675,1200],hall:[900,1200],corridor:[554,1200],floor1:[1500,536],floor2:[1500,605],floor3:[1500,510],floor4:[1500,524],floor5:[1500,545],standard:[270,201],pc:[270,201],deluxe:[270,201],mansard:[270,201]}
 function close(){el.hidden=true;el.replaceChildren();window.RitsaActive=false}
 function action(k,id){close();api.interact(k,id)}
 function go(s){current=s;plan=false;render()}
 function selectFloor(n){floor=n;selected=null;go('floor')}
 function render(){
  const data=api.data(),list=data.rooms.filter(r=>r.floor===floor),r=data.rooms.find(x=>x.id===selected)
  if(current==='room'&&!r){current='floor';selected=null}
  const title=current==='front'?'Фасад':current==='hall'?'Холл · первый этаж':current==='floor'?'Этаж '+floor:r.id+' · '+names[r.category]
  let key=current==='front'?(side?'side':'front'):current==='hall'?'hall':current==='floor'?(floor===3&&!plan?'corridor':floor===1&&!plan?'hall':'floor'+floor):r.category
  const isPlan=key.startsWith('floor')
  el.dataset.scene=current;el.dataset.floor=String(floor)
  el.replaceChildren()
  const header=node('header','ptHeader'),brand=node('div','ptBrand')
  brand.append(node('span','','RELEXIA WORLD'),node('small','','ГРЕЙС РИЦА · ФОТОРЕЖИМ'))
  header.append(brand,button(data.cash,()=>action('wallet'),'ptCash'),button('×',close,'ptClose'))
  header.lastChild.setAttribute('aria-label','Закрыть фототур')
  const main=node('main','ptMain'),stage=node('div','ptStage'),figure=node('figure','ptFigure')
  const dims=sizes[key];figure.style.setProperty('--ratio',String(dims[0]/dims[1]));figure.style.aspectRatio=dims.join(' / ')
  const img=node('img');img.src='photos/'+key+'.webp';img.alt=isPlan?'Подлинный поэтажный план, этаж '+floor:current==='room'?'Архивная фотография категории '+names[r.category]:title;img.width=dims[0];img.height=dims[1];img.decoding='async'
  const missing=node('p','ptMissing','Фото не загрузилось. Навигация доступна.');missing.hidden=true
  img.onerror=()=>{img.hidden=true;missing.hidden=false}
  figure.append(img,missing)
  function spot(txt,x,y,fn){const b=button(txt,fn,'ptSpot');b.style.left=x+'%';b.style.top=y+'%';figure.append(b)}
  if(current==='front'&&!side)spot('Войти',50,76,()=>go('hall'))
  if(current==='hall')spot('К этажам',52,48,()=>selectFloor(1))
  stage.append(figure)
  const panel=node('aside','ptPanel'),eyebrow=node('div','ptEyebrow',isPlan?'ПОДЛИННЫЙ ПЛАН':'РЕАЛЬНАЯ ФОТОГРАФИЯ'),h=node('h1','',title)
  panel.append(eyebrow,h)
  const note= current==='room'?'Архивное фото категории, не подтверждённый снимок именно этого номера.':isPlan?'Фотографии этого коридора пока нет. Показан план этажа.':current==='hall'?'Настоящий холл первого этажа.':current==='floor'?'Настоящий '+(floor===3?'коридор третьего этажа.':'холл первого этажа.'):'Настоящее здание · корпус № 2.'
  panel.append(node('p','ptNote',note))
  const nav=node('div','ptActions')
  if(current==='front'){
   nav.append(button('Войти в гостиницу',()=>go('hall'),'ptPrimary'),button(side?'Вид спереди':'Другой ракурс',()=>{side=!side;render()}))
  }else if(current==='hall'){
   nav.append(button('Выбрать этаж',()=>selectFloor(1),'ptPrimary'),button('Бронирование и услуги',()=>action('desk')),button('Рабочая смена',()=>action('work')),button('На улицу',()=>go('front')))
  }else if(current==='floor'){
   const floors=node('div','ptFloors')
   for(let i=1;i<=5;i++){let b=button(String(i),()=>selectFloor(i));b.setAttribute('aria-label','Этаж '+i);b.setAttribute('aria-pressed',String(i===floor));floors.append(b)}
   panel.append(floors)
   const grid=node('div','ptRooms')
   for(const room of list){
    const b=button('',()=>{selected=room.id;go('room')},'ptRoom')
    b.append(node('strong','',room.id),node('small','',names[room.category]),node('small','',room.label||''));grid.append(b)
   }
   panel.append(grid)
   if(floor===1||floor===3)nav.append(button(plan?'Показать фото':'Показать план',()=>{plan=!plan;render()}))
   nav.append(button('В холл',()=>go('hall')))
  }else if(r){
   panel.append(node('div','ptRoomInfo',r.area.toLocaleString('ru-RU')+' м² · '+(r.label||'')+(r.mine?' · твой ключ':'')))
   nav.append(button(r.mine?'Открыть свой номер':'Доступ и бронирование',()=>action('door',r.id),'ptPrimary'))
   if(r.mine)nav.append(button('Услуги в номере',()=>action('service')))
   nav.append(button('Назад на этаж',()=>selectFloor(r.floor)))
  }
  panel.append(nav)
  const bottom=node('div','ptBottom')
  bottom.append(button('Карта',()=>{close();actions.map()}),button('Режим 3D',()=>{close();actions.three()}),button('В игру',close))
  panel.append(bottom);main.append(stage,panel);el.append(header,main)
 }
 document.addEventListener('keydown',e=>{if(!el.hidden&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close()}},true)
 return {open(){current='front';floor=1;selected=null;side=false;plan=false;el.hidden=false;window.RitsaActive=true;render()},close}
}
