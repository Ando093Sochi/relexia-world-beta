// Run from the repository root: node graphics-next/test-photo.cjs
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const read=p=>fs.readFileSync(path.join(__dirname,p),'utf8')
function check(source,assets,portfolio){
 const assert=(ok,msg)=>{if(!ok)throw new Error(msg)}
 const cut=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i);assert(i>=0&&j>i,'Missing production section: '+a);return s.slice(i,j)}
 const helper=cut(source,'function ritsaPhotoReady(){','function windowPanel(');
 const run=new Function('photo','gallery',`
 const calls=[],placed=[],hinges=new Map(),world=[],bank=new Map(photo===true?[['hotel_ritsa_photo',1],['ritsa_photo_door',1]]:photo==='partial'?[['hotel_ritsa_photo',1]]:[]);
 const data={sites:[{id:'ritsa'}]},P=Math.PI
 const placeGLB=(key,x,y,z)=>{const p={key,x,y,z};calls.push(['model',key,x,y,z]);placed.push(p);return p}
 const box=()=>{},pavedWalk=()=>{},avenue=()=>{},plane=()=>{},light=()=>{},cyl=()=>{},label=()=>calls.push(['sign']),shadow=()=>{},hinge=(name,x,z,start)=>hinges.set(name,{legacy:true}),mark=(x,z,title,act,range)=>calls.push(['mark',x,z,title,act,range]),unlock=(name,fn)=>fn(),change=(...args)=>calls.push(['change',...args]);
 `+helper+`
 street();const marker=calls.find(c=>c[0]==='mark');marker[4]();return {calls,placed,door:hinges.get('entry')}`)
 for(const variant of [true,false,'partial'])for(const isGallery of [true,false]){
  const o=run(variant,isGallery),models=o.calls.filter(c=>c[0]==='model').map(c=>c[1]),m=o.calls.find(c=>c[0]==='mark')
  if(variant===true){assert(models.join(',')==='hotel_ritsa_photo,ritsa_photo_door','Photo model and independently animated door');assert(o.placed.length===1&&o.door.key==='ritsa_photo_door','Door lifecycle owned by hinge');assert(!o.calls.some(c=>c[0]==='sign'),'Do not overlay invented signage')}
  else {assert(models.join(',')==='hotel_ritsa'&&o.door.legacy,'Legacy fallback');}
  assert(m[1]===12.18&&m[2]===-.9&&m[5]===2.1,'Keep route target');assert(JSON.stringify(o.calls.at(-1))===JSON.stringify(['change','lobby',11.18,.42,1.06]),'Keep transition')
 }
 assert(assets.includes("file==='ritsa-photo'"),'CPU textures');assert(assets.includes("fetchPack('ritsa-photo').catch"),'Optional pack loading')
 assert(portfolio.includes('ritsaPhotoReady()'),'Photo gallery framing')
 return 'PASS: six street/gallery variants, same lobby route, hinge cleanup, fallback, CPU textures and photo gallery'
}
console.log(check(read('next.js'),read('assets.js'),read('portfolio.js')))
const b=fs.readFileSync(path.join(__dirname,'assets','ritsa-photo.glb'))
assert.equal(b.subarray(0,4).toString(),'glTF');assert.equal(b.readUInt32LE(4),2);assert.equal(b.readUInt32LE(8),b.length)
assert.equal(crypto.createHash('sha256').update(b).digest('hex'),'0d9f1dbc5b89967fd0667f4ad9761e86870d87dc7386dfbcbe88addc2758a6e7')
const n=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+n).toString())
assert.equal(j.images.length,2);assert(j.images.every(i=>i.mimeType==='image/jpeg'&&i.name))
assert(j.materials.every(m=>m.name))
const names=j.nodes.map(n=>n.name)
assert(names.includes('ritsa_photo_door'));assert(names.filter(n=>/^hotel_ritsa_photo_primitive\d+$/.test(n)).length>=14)
assert(b.length<500000)
console.log('PASS: photo asset integrity, embedded JPEG, named CPU materials and door mesh')
