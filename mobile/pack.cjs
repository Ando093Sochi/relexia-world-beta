// Downloadable build for Chrome / Samsung Internet without a web server.
// The 3D assets are embedded but only turned into Blob URLs on demand.
const fs=require('node:fs'),path=require('node:path')
const [dir='dist-mobile',output='RELEXIA-Ostrovsky-57.2.1.html']=process.argv.slice(2)
const read=k=>fs.readFileSync(path.join(dir,k))
let html=read('index.html').toString()
const assets={}
for(const key of fs.readdirSync(dir,{recursive:true})){
 if(!/\.(?:glb|webp|jpg|png)$/.test(key)&&!['babylon.js','resort.js','loaders.js'].includes(key))continue
 if(/^art\/(?:heads|people|cars|coast)681\.webp$/.test(key)&&fs.existsSync(path.join(dir,'art/riviera682.webp')))continue
 assets[key]=read(key).toString('base64')
}
// The interactive atlas is a separate document. Keep it in its own iframe,
// with the same window and origin checks used by the network build.
let atlas=''
if(fs.existsSync(path.join(dir,'map.html'))){
 // In a local file the browser serializes the origin of the srcdoc frame
 // as "null" or "file://". Keep the strict source-window checks both ways.
 const target="(window.origin==='null'||window.origin==='file://')?'*':window.origin"
 const mismatch="(e.origin!==window.origin&&!(['null','file://'].includes(window.origin)&&['null','file://'].includes(e.origin)))"
 atlas=read('map.html').toString()
  .replace('<script src="map-data.js"></script>',()=>'<script>'+read('map-data.js')+'<'+ '/script>')
  .replaceAll(',location.origin)',','+target+')')
  .replaceAll('e.origin!==location.origin',mismatch)
 html=html.replace("if(!atlasFrame.getAttribute('src'))atlasFrame.src='map.html'","if(!atlasFrame.srcdoc)atlasFrame.srcdoc=window.rwPackedAtlas()")
   .replace('state:atlasState()},location.origin)','state:atlasState()},'+target+')')
   .replace('e.source!==atlasFrame.contentWindow||e.origin!==location.origin','e.source!==atlasFrame.contentWindow||'+mismatch)
   .replace("picture.style.background='url(photos/'+(e.id==='dark.audit'?'hall':'front')+'.webp) center/cover'", "picture.style.background='var(--offline-photos-'+(e.id==='dark.audit'?'hall':'front')+'-webp) center/cover'")
   .replace("picture.style.background='url(photos/'+(room?'standard':'front')+'.webp) center/cover'", "picture.style.background='var(--offline-photos-'+(room?'standard':'front')+'-webp) center/cover'")
}
function install(packed,atlas){
 const urls={},types={glb:'model/gltf-binary',jpg:'image/jpeg',webp:'image/webp',png:'image/png',js:'application/javascript'}
 function local(url){
  if(typeof url!=='string'||/^(data:|blob:)/.test(url))return url
  const rel=url.split(/[?#]/)[0].split('/'),key=rel.slice(-2).join('/')
  const k=Object.hasOwn(packed,key)?key:rel.at(-1)
  if(!Object.hasOwn(packed,k))return url
  if(!urls[k]){
   const str=atob(packed[k]),arr=new Uint8Array(str.length)
   for(let i=0;i<str.length;i++)arr[i]=str.charCodeAt(i)
   const blob=new Blob([arr],{type:types[k.split('.').at(-1)]})
   urls[k]=URL.createObjectURL(blob)
   packed[k]=null
  }
  return urls[k]
 }
 if(atlas)window.rwPackedAtlas=()=>atlas.replace(/map-media\/[\w.-]+\.webp/g,local)
 const fetchOnline=window.fetch
 window.fetch=(url,opt)=>fetchOnline.call(window,local(url),opt)
 const open=XMLHttpRequest.prototype.open
 XMLHttpRequest.prototype.open=function(method,url,...rest){return open.call(this,method,local(url),...rest)}
 for(const proto of [HTMLImageElement.prototype,HTMLScriptElement.prototype]){
  const attr=Object.getOwnPropertyDescriptor(proto,'src')
  Object.defineProperty(proto,'src',{...attr,set(url){attr.set.call(this,local(url))}})
 }
 for(const name of Object.keys(packed)){
  if(!/\.(webp|jpg|png)$/.test(name)||name.startsWith('map-media/'))continue
  document.documentElement.style.setProperty('--offline-'+name.replace(/[^\w-]/g,'-'),'url('+local(name)+')')
 }
}
html=html.replace(/<link rel="(manifest|icon)"[^>]+>/g,'')
 .replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,name)=>'<style>'+read(name)+'</style>')
 .replace(/url\(['"]?([\w./-]+\.(?:webp|jpg|png))['"]?\)/g,(_,key)=>{
  if(!(key in assets))throw Error(key)
  return 'var(--offline-'+key.replace(/[^\w-]/g,'-')+')'
 })
 .replace(/<script src="([^"]+\.js)"><\/script>/g,(_,key)=>'<script>'+read(key).toString().replace(/<\/script/gi,'<\\/script')+'\n</script>')
 .replace('<head>',()=>'<head><meta charset="utf-8"><script>('+install.toString()+')('+JSON.stringify(assets)+','+JSON.stringify(atlas).replaceAll('<','\\u003c')+')</script>')
 .replace('</body>',()=>'<template id="asset-credits">'+read('CREDIT.md')+'</template></body>')
fs.writeFileSync(output,html)
console.log(output,fs.statSync(output).size,'bytes')
