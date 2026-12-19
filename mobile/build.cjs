const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict')
const compose=require('./compose.js')
const [src='v50',dist='dist-mobile']=process.argv.slice(2)
const read=p=>fs.readFileSync(p,'utf8')
const sha=s=>crypto.createHash('sha256').update(s).digest('hex')
const files={index:read(path.join(src,'index.html'))}
for(const [k,file] of Object.entries({app:'resort.js',project:'ostrovsky.js',css:'resort.css',glyphs:'icons.js',game:'game.css'}))files[k]=read(path.join(__dirname,file))
const originalIndex=files.index
const proof=JSON.parse(read(path.join(__dirname,'story-proof.json')))
assert.equal(originalIndex.split(proof.before).length,2,'Story proof patch anchor changed')
files.index=originalIndex.replace(proof.before,()=>proof.after)
const campaign=read(path.join(__dirname,'campaign60-core.js'))
for(const [before,after] of [
 ['function story449Event(s,e){',campaign+'\nfunction story449Event(s,e){if(["start60","abandon60","claim60"].includes(e.kind))return story60Event(s,e);'],
 ["if(story449Depth===1&&e.t!=='story449')story449Observe(out,e);","if(story449Depth===1&&e.t!=='story449'){story449Observe(out,e);story60Observe(out,e);}"],
 ['return {accounting549Period,','return {story60View,story60Episodes,accounting549Period,']
]){
 assert.equal(files.index.split(before).length,2,'Campaign patch anchor changed')
 files.index=files.index.replace(before,()=>after)
}
for(const [before,after] of JSON.parse(read(path.join(__dirname,'dev61-patches.json')))){
 assert.equal(files.index.split(before).length,2,'Developer patch anchor changed')
 files.index=files.index.replace(before,()=>after)
}
const built=compose(files)
function hashCore(s){
 const i=s.indexOf('const RW39=(()=>')
 assert.ok(i>=0)
 return sha(s.slice(i,s.indexOf('</script>',i)))
}
assert.equal(hashCore(originalIndex),'7bcdb25ff4aad42450ea1815dc4e4c68c0159cb19d5d0ec411be8dd59a92a635')
const hash=hashCore(files.index)
assert.equal(hashCore(built),hash)
assert.notEqual(path.resolve(src),path.resolve(dist))
assert(!fs.existsSync(dist)||fs.existsSync(path.join(dist,'mobile-release.json')),'Use empty output path')
fs.cpSync(src,dist,{recursive:true})
fs.cpSync(path.join(__dirname,'art'),path.join(dist,'art'),{recursive:true})
const write=(k,content)=>fs.writeFileSync(path.join(dist,k),content)
write('index.html',built)
const manifest=JSON.parse(read(path.join(src,'manifest.webmanifest')))
write('manifest.webmanifest',JSON.stringify({...manifest,name:'RELEXIA WORLD · Большой Сочи',short_name:'RELEXIA',theme_color:'#071c33'}))
write('mobile-release.json',JSON.stringify({basedOn:'56.0',variant:'61.4-mobile',economy:hash}))
const cache=sha(built+read(path.join(__dirname,'sw.js'))+read(path.join(dist,'manifest.webmanifest'))+fs.readdirSync(path.join(dist,'art')).map(k=>sha(fs.readFileSync(path.join(dist,'art',k)))).join('')).slice(0,14)
const assets=['./',...fs.readdirSync(dist,{recursive:true}).filter(k=>k!=='sw.js'&&fs.statSync(path.join(dist,k)).isFile()).map(k=>'./'+k)]
write('sw.js',read(path.join(__dirname,'sw.js')).replace('@@HASH@@',cache).replace('@@ASSETS@@',JSON.stringify(assets)))
console.log('Baseline core verified; exact additive story-proof patch:',hash)
