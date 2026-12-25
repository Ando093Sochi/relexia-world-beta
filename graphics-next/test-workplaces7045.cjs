const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const html=fs.readFileSync(require('path').join(__dirname,'../play-next/index.html'),'utf8');const modelStart=html.indexOf('const RW39=(()=>'),modelEnd=html.indexOf('</script>',modelStart);const M=vm.runInNewContext(html.slice(modelStart,modelEnd)+';RW39',{structuredClone,window:{},console});
let s=M.fresh(),events=[];
const e=(t,kind,choice)=>{const ev=kind===undefined?{t}:{t,kind,day:s.day,choice};s=M.step(s,ev);events.push(ev)};
for(const t of ['start330','bots','expand42','skills45','estate46','market47','ops48','scope219',...Array.from({length:9},(_,i)=>'ownership'+(250+i)),'balance419'])e(t);
e('mentor701','begin','employment705');const g=c=>e('mentor702',M.employment702View(s).id,c);
g('bus');g('learn');g({name:'Тест',surname:'Герой',patronymic:'',experience:'none',role:'maid'});g('interview:check');g('accept');g('train-employer');g('schedule');g('rent');g('rest');g('start');
for(let i=0;i<3;i++){const r=M.maid705View(s,M.employment702View(s)).rooms[i].plan;const act=k=>g(i+':'+k);for(const k of ['inspect',r.checkout?'report':'protect','trash',...(r.full?['strip']:[]),'surfaces','bathroom'])act(k);if(r.full){for(const k of ['sheet','duvet','pillow'])for(let j=0;j<r.need[k];j++)act('load:'+k);act('bed')}for(const k of ['bath','face','mat'])for(let j=0;j<r.need[k];j++)act('load:'+k);act('towels');act('floor');act('supplies');act('check');}
g('audit');g('submit');e('office706','open','office');assert.equal(M.office706View(s).phase,'arrival');
e('office706','arrive','tour');for(let d of M.office706View(s).departments)e('office706','visit',d.id);e('office706','start','desk');
const lead=M.office706View(s).work.plan.leads[0];s=M.step(s,{t:'office706',kind:'action',day:s.day,choice:'channel:'+lead.id+':'+lead.source});
const office=M.office706View(s);
const rooms=office.work.plan.rooms.filter(r=>r.hotel===lead.hotel),goodRoom=rooms.find(r=>r.category===lead.category&&r.capacity>=lead.places&&!office.work.reservations.some(z=>z.room===r.id&&z.from<lead.to&&lead.from<z.to));
const accepted=rooms.map(r=>M.step(s,{t:'office706',kind:'action',day:s.day,choice:'room:'+lead.id+':'+r.id}));assert(accepted.some(x=>M.office706View(x).work.records[lead.id].stage==='room'));assert(accepted.some(x=>M.office706View(x).mistakes>office.mistakes));
const purchaseModel=M.purchase709View; s.route701.purchase709={phase:'plan',trace:[],paid:0,feedback:'',mistakes:0};
const purchase=purchaseModel(s);s.route701.purchase709={phase:'receiving',trace:['select:linen:b','select:amenity:b','select:clean:b','defer:decor','order'],paid:0,feedback:'',mistakes:0};const receiving=purchaseModel(s);
const extract=(x,next)=>html.slice(html.indexOf('function '+x+'('),html.indexOf('function '+next+'('));
const code=[extract('activeResume7057','storyHint'),extract('guide706Office','guide708Marketing'),extract('guide709Purchase','guide7010Accounts'),extract('career7029ChoiceOrder','openCareer7014'),extract('guide7014Career','guide7017Life')].join('\n');

class E{
constructor(t,c=''){this.tagName=t;this.cls=new Set(c.split(/\s+/).filter(Boolean));this.children=[];this.dataset={};this.style={setProperty(){}};this.attrs={};this._text='';this.disabled=false;this.hidden=false;this.classList={add:(...c)=>c.forEach(x=>this.cls.add(x)),toggle:(c,b)=>b?this.cls.add(c):this.cls.delete(c),contains:c=>this.cls.has(c)}}
set textContent(t){this._text=String(t);this.children=[]}get textContent(){return this._text+this.children.map(e=>e.textContent).join(' ')}
append(...a){this.children.push(...a)}prepend(...a){this.children.unshift(...a)}replaceChildren(...a){this.children=a;this._text=''}
insertBefore(e,anchor){this.children.splice(Math.max(0,this.children.indexOf(anchor)),0,e)}setAttribute(k,v){this.attrs[k]=String(v)}
match(sel){return sel[0]==='.'?this.cls.has(sel.slice(1)):sel===this.tagName||sel.split('.').length===2&&sel.split('.')[0]===this.tagName&&this.cls.has(sel.split('.')[1])}
querySelectorAll(sel){const a=[];for(const e of this.children){if(e.match(sel))a.push(e);a.push(...e.querySelectorAll(sel))}return a}querySelector(sel){return this.querySelectorAll(sel)[0]||null}click(){if(!this.disabled)this.onclick?.()}
}
const rows=new E('main'),calls=[],win={},day=s.day,cash=s.cash;const manager={phase:'work',roles:{manager:{name:'Управляющий',art:'x.webp',hero:'admin'}},shift:{id:'manager',day,mode:'daily',lockedChoices:true,plan:[{id:'x',icon:'x.webp',title:'Проверка',person:'Техник',short:'Нет воды',facts:[['Резерв','2 часа'],['Заезды','5']],choices:[{id:'good',label:'Ремонт'},{id:'bad',label:'Ничего'}]}]},stats:{manager:{pay:3000}},work:{done:0,cases:{}}};
let purchaseV=purchase;
const ctx={window:win,rows,el:(t,c)=>new E(t,c),sheet:()=>rows.replaceChildren(),fmt:n=>n+' RC',S:()=>({day,cash}),M:{office706View:()=>office,office706Channels:{direct:'Прямая',portal:'Портал',agency:'Агент'},purchase709View:()=>purchaseV,career7014View:()=>manager,life7017View:()=>null},event:(t,kind,p)=>{calls.push([t,kind,p.choice]);return true},guide701:()=>{},keepSheet7043:f=>f(),console};
vm.createContext(ctx);vm.runInContext(code,ctx);
let find=text=>rows.querySelectorAll('button').find(e=>e.textContent===text||e.attrs['aria-label']===text);
ctx.guide706Office();const confirm=find('Забронировать выбранный номер');assert(confirm.disabled);const cell=rows.querySelector('.rw7045cell');assert(cell);cell.click();assert(!confirm.disabled);assert.equal(calls.length,0);confirm.click();assert.match(calls.at(-1)[2],/^room:A:/);
ctx.guide709Purchase();const quote=find('Согласовать и добавить в заказ');assert(quote.disabled);rows.querySelectorAll('button.rw7091vendor')[1].click();assert(!quote.disabled);quote.click();assert.equal(calls.at(-1)[2],'select:linen:b');
purchaseV=receiving;win.rw709Case='linen';ctx.guide709Purchase();assert(find('Подписать накладную').disabled);find('Пересчитать товар').click();assert(!find('Подписать накладную').disabled);assert.match(rows.querySelector('.rw7091receive').textContent,/8 компл/);assert(rows.querySelector('.rw7091receive').classList.contains('mismatch'));find('Оформить акт расхождений').click();assert.equal(calls.at(-1)[2],'claim:linen');
ctx.guide7014Career();assert(rows.querySelector('.rw7045managerActions').hidden);rows.querySelectorAll('.rw7045inspectTile')[0].click();assert(rows.querySelector('.rw7045managerActions').hidden);rows.querySelectorAll('.rw7045inspectTile')[1].click();assert(!rows.querySelector('.rw7045managerActions').hidden);find('Ничего').click();assert(!rows.querySelector('.rw7045managerActions').hidden);find('Выполнить решение').click();assert.equal(calls.at(-1)[2],'x:bad');
console.log('WORKPLACE DOM mock: booking selection/confirm; quotes; delivery mismatch action; manager inspect/decision; all passed');
