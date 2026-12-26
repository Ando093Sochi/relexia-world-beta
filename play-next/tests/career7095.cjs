const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict')
const h=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8'),i=h.indexOf('const RW39=(()=>')
const M=vm.runInNewContext(h.slice(i,h.indexOf('</script>',i))+';RW39',{structuredClone,window:{},console})
const snippets=h.slice(h.indexOf('const hotel7078Roles='),h.indexOf('function guide706Office(){'))+h.slice(h.indexOf('function career7029ChoiceOrder('),h.indexOf('function shifts81('))+h.slice(h.indexOf('function guide7014Career(){'),h.indexOf('// Mobile personal-life workspace.'))
class Element{
 constructor(tag,cls=''){this.tag=tag;this.className=cls;this.children=[];this.dataset={};this.style={};this.attrs={};this.disabled=false;this.hidden=false;this._text='';this.classList={add:(...args)=>{for(const x of args)if(!this.classList.contains(x))this.className+=' '+x},contains:x=>this.className.split(/\s+/).includes(x),toggle:(x,v)=>{if(v===undefined)v=!this.classList.contains(x);if(v)this.classList.add(x);else this.className=this.className.split(/\s+/).filter(a=>a!==x).join(' ');return v}}}
 get textContent(){return this._text+this.children.map(c=>c.textContent).join('')}
 set textContent(s){this._text=String(s);this.children=[]}
 append(...nodes){for(const x of nodes){x.parentNode=this;this.children.push(x)}}
 prepend(x){x.parentNode=this;this.children.unshift(x)}
 replaceChildren(...nodes){this.children=[];this._text='';this.append(...nodes)}
 insertBefore(x,b){this.children=this.children.filter(c=>c!==x);x.parentNode=this;this.children.splice(this.children.indexOf(b),0,x)}
 setAttribute(k,v){this.attrs[k]=String(v)}
 matches(sel){return sel.split(',').some(t=>t.startsWith('.')?this.classList.contains(t.slice(1)):t===this.tag)}
 querySelectorAll(sel){return this.children.flatMap(c=>[...(c.matches(sel)?[c]:[]),...c.querySelectorAll(sel)])}
 querySelector(sel){return this.querySelectorAll(sel)[0]||null}
}
const fixtures=JSON.parse(fs.readFileSync(process.argv[2]))
let cases=0,locked=0,results=0
for(const [id,journal] of Object.entries(fixtures)){
 let s=M.replay(journal),original=s.cash,events=0
 const rows=new Element('main'),window={},attached=[]
 window.RWLive7042={attach:(im,key)=>{assert.equal(im.src,'art/'+key+'.webp');assert(fs.existsSync(path.join(__dirname,'../'+im.src)),im.src);attached.push(key)}}
 const env={S:()=>s,M,window,rows,el:(t,c)=>new Element(t,c),sheet:()=>rows.replaceChildren(),
  activeResume7057:()=>null,fmt:x=>String(x)+' RC',shifts81:x=>String(x),
  event:(t,kind,{choice})=>{s=M.step(s,{t,kind,choice,day:s.day});events++;return true},
  openDevelopment7048:()=>{},guide701:()=>{throw Error('Unexpected root')}
 }
 vm.createContext(env);vm.runInContext(snippets,env)
 const draw=()=>env.guide7014Career()
 const click=b=>{assert(b,'missing button '+id);for(let n=b;n;n=n.parentNode)assert(!n.hidden&&!n.disabled,'hidden/disabled '+b.textContent);b.onclick();for(let n=b.parentNode;n;n=n.parentNode)if(n.onclick&&n.tag!=='button')n.onclick()}
 const selectText=prefix=>rows.querySelectorAll('button').find(b=>b.textContent.startsWith(prefix))
 const v=()=>M.career7014View(s)
 draw();let count=0
 while(v().work.done<v().shift.plan.length){
  assert(count++<50)
  let current=window.rw7014Case
  if(v().timeline&&(current===undefined||current===null||current==='queue')){
   const b=rows.querySelector('.rw7047Item');if(!b){click(selectText('Дождаться заявки'));continue}
   click(b);current=window.rw7014Case
  }else if(!current)current=v().shift.plan.find(q=>!v().work.cases[q.id]).id
  const q=v().shift.plan.find(q=>q.id===current);assert(q)
  const im=rows.querySelector('.rw7075DailyArt')||rows.querySelector('.rw7045ManagerArt')
  assert(im&&im.src.endsWith('.webp'),id+' missing visual '+q.title)
  assert(fs.existsSync(path.join(__dirname,'../'+im.src)),im.src)
  assert(rows.querySelector('.rw7078speech'),id+' missing dialogue '+q.title)
  const route=selectText('К месту проверки');if(route)click(route)
  for(const tile of rows.querySelectorAll('.rw7045inspectTile'))click(tile)
  const good=q.choices.slice().sort((a,b)=>(b.rep-20*b.risk)-(a.rep-20*a.risk))[0]
  const opts=rows.querySelectorAll('.rw70162choice');assert.equal(opts.length,q.choices.length)
  const option=opts.find(b=>b.attrs['aria-label']===good.label)
  const old=JSON.stringify(s),before=events,anchor=rows.querySelector('.rw70162case'),isLocked=v().shift.lockedChoices
  click(option)
  if(isLocked){assert.equal(JSON.stringify(s),old);assert.equal(events,before);assert.equal(rows.querySelector('.rw70162case'),anchor);assert.equal(option.attrs['aria-pressed'],'true');click(rows.querySelector('.rw7029confirm'));locked++}
  assert.equal(v().work.cases[q.id].id,good.id)
  assert(rows.textContent.includes(good.result),id+' no answer feedback '+q.title)
  assert(rows.querySelector('.rw7078speech'),id+' no response dialogue')
  click(selectText(v().work.done===v().shift.plan.length?'К итогу':v().timeline?'К входящим делам':'Следующее задание'))
  cases++
 }
 let finish=selectText('Передать смену')||selectText('Закрыть смену')
 if(!finish){click(selectText('Итог смены'));finish=selectText('Передать смену')||selectText('Закрыть смену')}
 click(finish);assert.equal(v().phase,'result');assert(s.cash>original);results++
 assert(attached.length>=v().shift.plan.length)
 console.log('PASS rendered',id,v().shift.plan.length,'tasks',attached.length,'scene attachments')
}
console.log('PASS',Object.keys(fixtures).length,'legal role journals;',cases,'rendered choice/response cases;',locked,'draft-confirm checks without rebuild;',results,'salary screens (DOM shim; not browser layout)')
