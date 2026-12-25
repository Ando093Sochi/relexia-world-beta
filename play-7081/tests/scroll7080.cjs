const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../inside68.js'),'utf8'),index=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const document={activeElement:null};
const scroll=vm.runInNewContext(src.slice(src.indexOf('const workScroll7080='),src.indexOf('function menu({panel,rows,S,M,fmt,close})'))+'\nworkScroll7080',{document,getComputedStyle:()=>({overflowY:'auto'})});
const panel={scrollTop:0,isConnected:true},sheet={scrollTop:430,scrollHeight:1500,clientHeight:800,parentElement:panel,isConnected:true},rows={scrollTop:0,parentElement:sheet,isConnected:true,querySelector:()=>area};
let area;
function task(dataset,buttons=[],className=''){return {dataset,classList:{contains:c=>c===className},contains:b=>buttons.includes(b),querySelectorAll:()=>buttons}}
function btn(id,y){return {dataset:{scrollKey:id},textContent:'+',getAttribute:()=>null,getBoundingClientRect:()=>({top:y-sheet.scrollTop}),focus:()=>{document.activeElement=this}}}
for(const role of ['booking','marketing','purchase','accounts','legal','hr','security','admin','maid','waiter','cook','spa','tech','houseman','director','manager'])assert.notEqual(scroll.key(task({office706:role,phase:'work'})),'');
for(const phase of ['hub','life','arrival','result','finished','tour'])assert.equal(scroll.key(task({office706:'marketing',phase})),'');
assert.equal(scroll.key(task({office706:'daily',phase:'work'},[],'rw7017')),'');
assert.notEqual(scroll.key(task({employment:'022'})),'');assert.notEqual(scroll.key(task({employment:'022-work-maid'})),'');
assert.equal(scroll.key(task({employment:'021'})),'');
const b=btn('budget:plus',850);area=task({office706:'marketing',phase:'budget'},[b]);document.activeElement=b;
const saved=scroll.capture(rows,sheet,panel,{area,button:b});assert.equal(saved.anchor.y,420);
sheet.scrollTop=0;const same=btn('budget:plus',900);area=task({office706:'marketing',phase:'budget'},[same]);assert.equal(scroll.restore(saved,rows),true);assert.equal(sheet.scrollTop,480);assert.equal(same.getBoundingClientRect().top,420);
sheet.scrollTop=0;area=task({office706:'marketing',phase:'budget'},[]);assert.equal(scroll.restore(saved,rows),true);assert.equal(sheet.scrollTop,430);
sheet.scrollTop=0;area=task({office706:'marketing',phase:'result'},[]);assert.equal(scroll.restore(saved,rows),false);assert.equal(sheet.scrollTop,0);
area=task({office706:'daily',phase:'work',scrollPane:'queue'},[]);const queue=scroll.capture(rows,sheet,panel,null);area=task({office706:'daily',phase:'work',scrollPane:'case'},[]);assert.equal(scroll.restore(queue,rows),false);
assert.match(src,/workScroll7080\.restore\(hold,rows,true\)/);assert.match(src,/return !!hold/);assert.match(index,/retainedWork=interface68\.begin\(title\)/);assert.doesNotMatch(index,/keepSheet7043/);
console.log('70.80 common work scroll: role keys, stable anchor, fallback and fresh task reset OK');
