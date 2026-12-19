// Downloadable build for Chrome / Samsung Internet without a web server.
// The 3D assets are embedded but only turned into Blob URLs on demand.
const fs=require('node:fs'),path=require('node:path')
const [dir='dist-mobile',output='RELEXIA-Ostrovsky-57.2.1.html']=process.argv.slice(2)
const read=k=>fs.readFileSync(path.join(dir,k))
let html=read('index.html').toString()
const assets={}
for(const key of fs.readdirSync(dir,{recursive:true})){
 if(!/\.(?:glb|webp|jpg|png)$/.test(key)&&!['babylon.js','resort.js','loaders.js'].includes(key))continue
 if(key.startsWith('map-media/'))continue
 assets[key]=read(key).toString('base64')
}
function install(packed){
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
 const fetchOnline=window.fetch
 window.fetch=(url,opt)=>fetchOnline.call(window,local(url),opt)
 const open=XMLHttpRequest.prototype.open
 XMLHttpRequest.prototype.open=function(method,url,...rest){return open.call(this,method,local(url),...rest)}
 for(const proto of [HTMLImageElement.prototype,HTMLScriptElement.prototype]){
  const attr=Object.getOwnPropertyDescriptor(proto,'src')
  Object.defineProperty(proto,'src',{...attr,set(url){attr.set.call(this,local(url))}})
 }
 for(const name of Object.keys(packed)){
  if(!/\.(webp|jpg|png)$/.test(name))continue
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
 .replace('<head>',()=>'<head><meta charset="utf-8"><script>('+install.toString()+')('+JSON.stringify(assets)+')</script>')
 .replace('</body>',()=>'<template id="asset-credits">'+read('CREDIT.md')+'</template></body>')
fs.writeFileSync(output,html)
console.log(output,fs.statSync(output).size,'bytes')
