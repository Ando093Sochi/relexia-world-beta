// One template for the static branch preview and the downloadable build.
// Refuse to assemble over a different release if a bridge hook moved.
function composeMobile(files, preview=false) {
 let s=files.index
 function patch(a,b){
  if(s.split(a).length!==2)throw new Error('v56 bridge mismatch: '+a.slice(0,55))
  s=s.replace(a,()=>b)
 }
 const app=files.app.replace('/* OSTROVSKY */',()=>files.project).replace('/* GLYPHS */',()=>files.glyphs)
    .replace("'<style>/* RESORT_CSS */</style>",()=>JSON.stringify('<style>'+files.css+'</style>')+"+'")
 const art=Object.fromEntries(['coast','ost-overview','ost-wings','ost-amen','ost-terrace','ost-golf','ost-map','global','guests','suite','bay','lazur','paraiso','cruise','heads'].map(n=>[n,(preview?'../mobile/':'')+'art/'+n+'.webp']))
 for(const k of ['front','hall','corridor','mansard','standard','pc','deluxe'])art[k]='photos/'+k+'.webp'
 const vars=Object.entries(art).map(([k,url])=>'--rw57-'+k+':url('+url+')').join(';')
 patch('<title>RELEXIA WORLD · 54.9</title>',(preview?'<base href="../v50/">':'')+'<title>RELEXIA WORLD · Большой Сочи</title><style>:root{'+vars+'}</style>')
 // The old engine already has a lazy loader. Keep it off the initial mobile route.
 patch('<script src="babylon.js"></script><script src="loaders.js"></script><script src="resort.js"></script>','')
 patch('const next=RitsaNext(api)',`
 let legacyView
 const legacyView57=()=>legacyView||(legacyView=RitsaNext(api))
 const next={
   open(){if(!window.BABYLON&&!loading)load50();return legacyView57().open()},
   resortMap(){if(!window.BABYLON&&!loading)load50();return legacyView57().resortMap()}
 }`)
 patch("function portal(tab,target=hotel){close();RW42.leave();","function portal(tab,target=hotel){close();if(['registry','hotel','live','scene','guest','bank229','build'].includes(tab)&&!document.getElementById('rwResort')?.hidden)document.body.classList.add('rw57ledger');RW42.leave();")
 patch("add('Подойти к лестнице',()=>{close();$('spots').querySelector('[data-spot=stairs]').click()},'rw43gold')","if(window.RWGuest57?.canOpen(hotel))add('Открыть свой номер',()=>window.RWGuest57.open(hotel,room),'rw43gold');else add('Подойти к лестнице',()=>{close();$('spots').querySelector('[data-spot=stairs]').click()},'rw43gold')")
 patch("add('Пройти на этаж '+roomFloor(),()=>go('hall',roomFloor()),'rw43gold')","if(window.RWGuest57?.canOpen(hotel))add('Открыть свой номер',()=>window.RWGuest57.open(hotel,p),'rw43gold');else add('Пройти на этаж '+roomFloor(),()=>go('hall',roomFloor()),'rw43gold')")
 patch("add('Работа на стойке',work);add('Бизнес и недвижимость',business)","add('Работа на стойке',work);add('Бизнес и недвижимость',business);window.RWGuest57?.decorateDesk(hotel,available.length)")
 patch("add('Выбрать другой номер',desk)","add('Выбрать другой номер',desk);window.RWGuest57?.keyCard(hotel,room,q,false)")
 patch("if(window.RWGuest57?.canOpen(hotel))add('Открыть свой номер',()=>window.RWGuest57.open(hotel,room)","window.RWGuest57?.keyCard(hotel,room,q,true);if(window.RWGuest57?.canOpen(hotel))add('Открыть свой номер',()=>window.RWGuest57.open(hotel,room)")
 patch('АДЛЕР　✦　ГРЕЙС РИЦА　·　3D','БОЛЬШОЙ СОЧИ')
 patch(' const defaultTour=()=>{if(localRitsa())',app+'\n const classicTour=()=>{if(localRitsa())')
 patch("const rwCoastButton=add('Карта курортов',()=>startTour(true)","const rwCoastButton=add('Карта курортов',defaultTour")
 patch("intro.addEventListener('close',()=>setTimeout(defaultTour,120))","intro.addEventListener('close',defaultTour)")
 patch("if(S().journey330?.path&&localRitsa()&&ritsa()&&!intro.open)setTimeout(defaultTour,60)","if(S().journey330?.path&&!intro.open)defaultTour()")
 patch("function visit50(id){if(id==='ostrovsky')","function visit50(id){if(window.RWVisit57?.(id))return;if(id==='ostrovsky')")
 patch(" const launch=add('Рица 3D'", " window.RWVisit57=resort57.visit;window.RWGuest57=resort57.room\n const launch=add('Рица 3D'")
 patch("if('serviceWorker' in navigator&&location.protocol==='https:')",preview?'if(false)':"if('serviceWorker' in navigator&&isSecureContext&&location.protocol!=='file:')")
 patch('</body>\n</html>','<style>'+files.game+'</style></body>\n</html>')
 return s
}
if(typeof module!=='undefined')module.exports=composeMobile
