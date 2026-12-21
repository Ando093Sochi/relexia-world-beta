const fs=require('node:fs'),path=require('node:path')
process.chdir(__dirname)
const read=f=>fs.readFileSync(f,'utf8'),html=read('../play/index.html'),start=html.indexOf('const RW39=(()=>')
const core=html.slice(start,html.indexOf('</script>',start)),seed=require('../campaign/legacy-637.json').events.slice(0,19)
if(start<0||seed.at(-1).path!=='guest')throw Error('Check source and startup')
fs.writeFileSync('core.js',core+'\nconst initialEvents='+JSON.stringify(seed)+';\n')
fs.writeFileSync("journal.js","const archiveLog="+JSON.stringify(require("../campaign/legacy-652.json").events)+";")
if(process.argv[2]){
const target=path.resolve(process.argv[2])
fs.mkdirSync(target,{recursive:true})
const data=f=>'data:image/webp;base64,'+fs.readFileSync(f).toString('base64')
const game=read('index.html').replace('<script src="avatar.js"></script>','<script src="../play/babylon.js"></script><script src="avatar.js"></script>').replace(/<link rel="stylesheet" href="(.+?)">/g,(_,p)=>'<style>'+read(p)+'</style>').replace(/<script src="(.+?)"><\/script>/g,(_,p)=>'<script>'+read(p).replace(/<\/script/gi,'<\\/script')+'</script>').replaceAll(/(?:\.\.\/play\/|art\/)[\w/-]+\.webp/g,p=>fs.existsSync(p)?data(p):p)
for(const [i,n] of ['LIFE','PREMIUM','HYBRID'].entries())fs.writeFileSync(target+'/RELEXIA-'+n+'.html',game.replace('data-mode="C"','data-mode="'+'ABC'[i]+'"'))
}
