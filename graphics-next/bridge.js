// Only in the generated distribution. Read live state, invoke the existing game UI.
if(window.RitsaNext){
 const localRitsa=()=>today().region===M.network269Region('ritsa')
 const api={
  data(){
   const rooms=M.ritsaRooms251, state=S(), key=stay()?.hotel==='ritsa'?stay().room:null
   const flags=roomDoorSnapshot50(M,state,'ritsa',rooms.map(r=>r.id),key)
   const sites=Object.entries(catalog50).map(([id,h])=>{
     const reg=id==='ostrovsky'?'central':M.network269Region(id)
     return {...h,id,reg,region:M.life349Regions[reg].name,name:id==='ostrovsky'?'Островский':id==='ritsa'?'Грейс Рица':M.econ229Data[id].name}
    })
   return {sites,site:M.build289Ost(state),plan:{...plans()},rooms:rooms.map((r,i)=>({...r,...flags[i],type:M.ritsa250[r.category].name})),
    key,regionName:M.life349Regions[today().region].name,walked:state.life349?.exploreDay===state.day,available:M.journey339Rooms(state,"ritsa").length,team:state.journey330?.path==="team",load:worldLoad53(state,'ritsa','lobby'),weather:today(),night,cash:fmt(state.cash),day:state.day}
  },
  occupancy(id){return worldLoad53(S(),id,'lobby').guests},
  interact(name,id){
   if(name==='reception4'){
    if(!Object.hasOwn(catalog50,id)||id==='ostrovsky')return
    const to=M.network269Region(id)
    if(to!==today().region)return trip(to,id)
    hotel=id;go('lobby');return desk()
   }
   if(name==='visit'){
    if(!Object.hasOwn(catalog50,id))return
    const to=id==='ostrovsky'?'central':M.network269Region(id)
    return to===today().region?visit50(id):trip(to,id)
   }
   if(name==='atlas')return atlas50()
   if(name==='ride')return today().region===id?nearby():trip(id)
   if(name==='project')return today().region==='central'?visit50('ostrovsky'):trip('central','ostrovsky')
   if(name==='city')return go('street')
   if(name==='wallet')return $('purse').click()
   if(name==='map')return travel()
   if(name==='phone')return portal('home')
   const fn={desk,work,door,relax,service,business,greet,menu}[name]
   if(fn)fn(id)
  },
  locate(){if(localRitsa()&&hotel!=='ritsa'){hotel='ritsa';go('lobby')}},
  walk(){
   if(!localRitsa()||S().life349?.exploreDay===S().day)return false
   return event('life349','explore',{kindOf:'walk'})
  },
  tone:sound,icons:icon
 }
 const next=RitsaNext(api)
 function startTour(city=false){
   if(!S().journey330?.path||intro.open||!RW42.isHome())return
   if(!localRitsa()&&city!==true)return travel()
   if(extra&&extra!=='preview'){toast('Сначала заверши текущую сцену');return}
   if(city===true)return next.resortMap()
   hotel='ritsa';go('lobby');next.open()
 }
 const photo=window.RitsaPhoto(api,{map:()=>startTour(true),three:()=>startTour(false)})
 function startPhoto(){
  if(!S().journey330?.path||intro.open||!RW42.isHome())return
  if(!localRitsa())return travel()
  if(extra&&extra!=='preview'){toast('Сначала заверши текущую сцену');return}
  hotel='ritsa';go('lobby');photo.open()
 }
 const photoLaunch=add('Фото Рицы',startPhoto,'',false,trail)
 photoLaunch.id='ritsaPhotoLaunch'
 const defaultTour=()=>{if(localRitsa())new URLSearchParams(location.search).get('photo')==='1'?startPhoto():startTour(true)}
 const launch=add('Рица 3D',startTour,'',false,trail)
 launch.id='ritsaLaunch'
 const rwCoastButton=add('Сочи',()=>startTour(true),'',false,trail)
 rwCoastButton.id='coastLaunch'
 RELEXIA50.register({id:'ritsa-next',label:'Грейс Рица · прогулка 3D',open:startTour})
 intro.addEventListener('close',()=>setTimeout(defaultTour,120))
 if(S().journey330?.path&&localRitsa()&&ritsa()&&!intro.open)setTimeout(defaultTour,60)
}
