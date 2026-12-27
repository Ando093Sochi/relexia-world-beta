const fs=require('node:fs'),assert=require('node:assert/strict');
const root='play-next/';
function edit(name,fn){const file=root+name,s=fs.readFileSync(file,'utf8'),next=fn(s);assert.notEqual(s,next,name);fs.writeFileSync(file,next);}
function replace(s,old,next){assert(s.includes(old),old);return s.replaceAll(old,next);}
edit('index.html',s=>replace(replace(replace(s,'71.20','71.21'),'resort70.css?v=7120','resort70.css?v=7121'),'inside68.js?v=7120-sequence','inside68.js?v=7121-choice-grid').replace("navigator.serviceWorker.register('./sw.js',{scope:'./'})","navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'})"));
edit('sw.js',s=>replace(replace(replace(s,'65.9-social-r4-resort7120-choice-grid','65.9-social-r4-resort7121-choice-grid'),'resort70.css?v=7120','resort70.css?v=7121'),'inside68.js?v=7120-sequence','inside68.js?v=7121-choice-grid'));
edit('mobile-release.json',s=>{const m=JSON.parse(s);m.uiVersion='71.21';m.variant='65.9-social-r4-resort7121-choice-grid';m.title='71.21 · Крупные карточки ответов';return JSON.stringify(m)+'\n'});
edit('inside68.js',s=>replace(s,'answers.forEach((b,i)=>choices.append(reply(b,i+direct.length)))','answers.forEach((b,i)=>choices.append(reply(b,i+direct.length)))\n if(choices.children.length>=2)choices.classList.add("rw7121Choices");'));
edit('resort70.css',s=>replace(s,'.q69-body:not(.rw7118close)>.q69-choices:has(>button.q69-choice.u-card:nth-child(2)):not(:has(>:not(button.q69-choice.u-card)))','.q69-body:not(.rw7118close)>.q69-choices.rw7121Choices'));
edit('tests/frame7067.cjs',s=>replace(s,"uiVersion==='71.20'","uiVersion==='71.21'"));
