const fs=require('node:fs')
const file='play/mobile-release.json'
const release=require('../'+file)
const version=process.argv[2]
if(!/^65\.[2-9]$/.test(version))throw Error('Use node campaign/release.cjs 65.x')
function replace(file,from,to){
 const text=fs.readFileSync(file,'utf8')
 if(text.split(from).length!==2)throw Error('Ambiguous version in '+file)
 fs.writeFileSync(file,text.replace(from,to))
}
const variant=version+'-social-r'+(process.argv[3]||1)
replace('play/sw.js',"'"+release.variant+"'","'"+variant+"'")
replace('campaign/adventure.test.cjs',"release.version,'"+release.version+"'","release.version,'"+version+"'")
Object.assign(release,{version,variant,title:version+' «Живые персонажи» (кандидат)'})
require('./embed-foundation.cjs')
const page='play/index.html'
const html=fs.readFileSync(page,'utf8').replace(/(RELEXIA WORLD|ОДИНОЧНАЯ ИГРА) · 65\.\d/g,'$1 · '+version)
fs.writeFileSync(page,html)
const start=html.indexOf('const RW39=(()=>')
const core=html.slice(start,html.indexOf('</script>',start))
release.economy=require('node:crypto').createHash('sha256').update(core).digest('hex')
fs.writeFileSync(file,JSON.stringify(release)+'\n')
