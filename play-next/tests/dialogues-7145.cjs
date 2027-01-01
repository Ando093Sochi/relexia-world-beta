const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
const body=html.slice(html.indexOf('function careerOffer7145('),html.indexOf('function housekeeping7142Board('));
function el(tag,cls){return {tag,cls,children:[],append(a){a.parent=this;this.children.push(a)},remove(){this.parent.children=this.parent.children.filter(x=>x!==this)}}}
const context={el};vm.runInNewContext(body,context);
const root=el('section',''),calls=[];
const n=(tag,text,cls)=>{let a=el(tag,cls);a.textContent=text;root.append(a);return a};
const b=(label,fn,cls,p)=>{let a=el('button',cls);a.label=label;a.click=fn;p.append(a);return a};
context.careerOffer7145(root,n,b,{prompt:'Хочешь попробовать?',salary:'За смену 800 RC.',accept:()=>calls.push('accept'),defer:()=>calls.push('defer')});
const [prompt,grid]=root.children;assert.equal(prompt.cls,'rwTaskPrompt');assert.match(grid.cls,/rw7132Answers/);
assert.deepEqual(grid.children.map(x=>x.label),['Да, давай попробуем!','Какая зарплата?','Пока не готов']);
grid.children[1].click();assert.equal(prompt.textContent,'За смену 800 RC.');assert.equal(grid.children.length,2);assert.deepEqual(calls,[]);
grid.children[0].click();grid.children[1].click();assert.deepEqual(calls,['accept','defer']);
const house=html.slice(html.indexOf('function houseman7144Board('),html.indexOf('let restaurant7126Card='));
assert(!/Начать ежедневную карьеру|Начать стажировку|пилот карьеры|тест механики|кадров утверждены/.test(house));
assert.match(house,/go\(fresh\?'pilotOpen':'open','yes'\)/);
assert.match(house,/if\(!p\?\.trained\)return/);assert.match(house,/Моё развитие и цели/);
assert.match(house,/a\.hidden=true;a\.dataset\.artPending=key/);
console.log('PASS natural dialogue, three answers, salary without journal mutation, one career entry, legacy resume, delayed optional goals, no dev text');
