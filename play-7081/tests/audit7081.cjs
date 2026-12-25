const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {sceneFor,themes,exact}=require('../story-scene7066.js'),root=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8')
const vm=require('node:vm');
const start=html.indexOf('const RW39=(()=>'),end=html.indexOf('</script>',start);
const instrument=html.slice(start,end).replace(" const metrics=['trust','sympathy','respect','closeness','romance','resentment'];"," globalThis.__sceneAudit=events; const metrics=['trust','sympathy','respect','closeness','romance','resentment'];");
const context={structuredClone,window:{},console};vm.runInNewContext(instrument+';RW39',context);
const dir=process.argv[2],events=context.__sceneAudit,source=(_,v)=>typeof v==='function'?v.toString():v;
const sandbox={};vm.runInNewContext(fs.readFileSync(path.join(root,'motion7066.js'),'utf8'),sandbox);
const forks=dir&&fs.existsSync(path.join(dir,'forks.json'))?JSON.parse(fs.readFileSync(path.join(dir,'forks.json'))):{};
const csv=[['Глава','ID','Тип','Событие','Участники','Вариант','Реплики или функция','Ответ','Кнопка','Результат','Стоимость','Награда','Эффекты','Условия','Иллюстрация по сценарию','Подпись','Видео по иллюстрации','Принят движком','Изменение кошелька RC','Отклонение движка']];
let variants=0,dynamic=0,files=new Set(),hit=0;
for(const e of events)for(const v of e.variants){
 variants++;
 const runtime=v.lines.some(x=>typeof x==='function');if(runtime)dynamic++;
 const text=v.lines.filter(z=>typeof z==='string').join('\n')
 const sc=sceneFor({id:e.id,title:e.title,text,phone:e.phone,who:e.people[0]});
 assert(fs.existsSync(path.join(root,'art',sc.asset)),e.id+' '+sc.asset);files.add(sc.asset);
 if(e.id==='money.start'){
  assert.equal(sc.asset,'story81-budget-'+(text.includes('Лекси · ')?'lexi':'relex')+'.webp')
  assert.equal(sc.key,'bank')
 }
 for(const o of v.options){
  let key=[e.id,v.id,o.id].join('|'),tested=forks.result?.[key]
  if(tested)hit++
  csv.push([e.chapter,e.id,e.type,e.title,e.people.join(', '),v.id,v.lines,o.id,o.label,o.result,o.cost,o.reward,o.effects,[e.when,v.when,o.when],(runtime?'Предварительно · ':'')+sc.asset,sc.caption,sandbox.RWSceneMotion7066.clipFor('art/'+sc.asset),tested?'Да':'',tested?.[1],forks.wrong?.[key]])
 }
}
const quote=v=>{let s=typeof v==='string'?v:JSON.stringify(v,source)??'';return '"'+(/^[=+@-]/.test(s)&&typeof v!=='number'?"'":'')+s.replaceAll('"','""')+'"'};
if(dir){
 fs.mkdirSync(dir,{recursive:true})
 fs.writeFileSync(path.join(dir,'events.json'),JSON.stringify(events,source,2))
 fs.writeFileSync(path.join(dir,'RELEXIA-70.81.csv'),'\uFEFF'+csv.map(r=>r.map(quote).join(';')).join('\r\n'))
}
console.log({events:events.length,variants,dynamic,options:csv.length-1,files:files.size,hit})
