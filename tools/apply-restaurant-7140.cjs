const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.join(__dirname,'../play-next'),read=n=>fs.readFileSync(path.join(root,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(root,n),s);
function replace(s,from,to){assert.equal(s.split(from).length,2,'Non-unique or missing: '+from.slice(0,120));return s.replace(from,to)}
const html0=read('index.html'),sw0=read('sw.js'),release=JSON.parse(read('mobile-release.json')),grid0=read('tests/choice-grid-7121.cjs');
assert.equal(release.uiVersion,'71.39');
const names=Array.from({length:8},(_,i)=>'restaurant7139-lazur-alacarte-d'+(i+1));
const oldmap=html0.match(/function restaurant7135Scene[^\n]+/)[0],newmap=replace(oldmap,"if(hotel==='lazur'&&/^waiter_buffet","if(hotel==='lazur'&&/^waiter_alacarte-D[1-8]$/.test(id))return 'restaurant7139-lazur-alacarte-d'+id.slice(-1);if(hotel==='lazur'&&/^waiter_buffet");
const from="else if(x.hotel==='lazur'){const im=el('img','rw7128art');im.src='art/restaurant7130-lazur-manager.webp';im.alt='Управляющий Лазури';root.append(im)}";
let html=replace(html0,oldmap,newmap);html=replace(html,from,"else if(x.hotel==='lazur'&&x.completed.at(-1)?.id?.startsWith('waiter_alacarte-'))restaurant7134Demo(root,{id:'waiter_alacarte-D8',title:'Управляющий подводит итоги смены'},null,x.hotel);"+from);
html=replace(html,"if(x.review7138&&!x.active){const q=v.review7138;n('h2','Дополнительная стажировка');","if(x.review7138&&!x.active){const q=v.review7138;restaurant7134Demo(root,q,null,x.hotel);n('h2','Дополнительная стажировка');");
html=html.replaceAll('71.39','71.40').replaceAll('7139-alacarte-feedback','7140-alacarte-art');
const sw=replace(sw0,'const assets=[','const assets=['+names.map(n=>JSON.stringify('./art/'+n+'.webp')).join(',')+',').replaceAll('7139-alacarte-feedback','7140-alacarte-art');
const model=s=>s.slice(s.indexOf('const RW39=(()=>'),s.indexOf('</script>',s.indexOf('const RW39=(()=>')));
assert.equal(model(html),model(html0),'gameplay model must remain byte-identical');
release.uiVersion='71.40';release.variant=release.variant.replace('7139-alacarte-feedback','7140-alacarte-art');release.title='71.40 · À la carte: рабочие сцены';
write('index.html',html);write('sw.js',sw);write('mobile-release.json',JSON.stringify(release));write('tests/choice-grid-7121.cjs',grid0.replaceAll('71.39','71.40').replaceAll('7139-alacarte-feedback','7140-alacarte-art'));
console.log('PASS model unchanged');
