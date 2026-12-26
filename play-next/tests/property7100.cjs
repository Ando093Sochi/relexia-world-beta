const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8'),start=src.indexOf('const RW39=(()=>'),end=src.indexOf('</script>',start),M=vm.runInNewContext(src.slice(start,end)+';RW39',{structuredClone,window:{},console});
const get=vm.runInNewContext(src.slice(src.indexOf('function property7100Unit('),src.indexOf('function property7100List('))+';property7100Unit',{M,structuredClone,Story69:{business:s=>M.route701(s)==='open'},fmt:String});
const s=M.replay(JSON.parse(fs.readFileSync(process.argv[2])).snapshots.afterFinale.events),before=JSON.stringify(s),counts={ritsa:27,global:110,lazur:54,cruise:94,ostrovsky:86};let n=0;
for(const [id,count] of Object.entries(counts)){
 const catalog=M.registry252Catalog(id);assert.equal(catalog.length,count);assert.equal(new Set(catalog.map(x=>x.id)).size,count);n+=count;
 if(id==='ritsa')continue;
 for(const row of catalog){const v=get(s,id,row.id);assert.equal(v.r.id,row.id);assert.equal(v.price,id==='ostrovsky'?M.project258Price:M.sales257Quote(s,id,row.id).price);assert(v.reason);assert.equal(v.action.room,row.id);assert.equal(v.action.day,s.day);assert.equal(v.action.t,id==='ostrovsky'?'project258':'econ229');}
}
assert.equal(n,371);assert.equal(JSON.stringify(s),before);assert.match(src,/selectedFloor=\[0,1,2,3,4,5\].includes\(selectedFloor\)/);assert.match(src,/id==='ritsa'\?\(\)=>property7095Ritsa\(\):/);assert.match(src,/filtered.slice\(page\*12,page\*12\+12\)/);assert.match(src,/Обязательный запас .* остаётся в кошельке/);assert.match(src,/полный номерной фонд/);
const css=fs.readFileSync(path.join(__dirname,'../resort70.css'),'utf8');assert.match(css,/\.rw7100fullPhoto[^}]+object-fit\s*:\s*contain/);
console.log('PASS 371 catalog entries, 344 native quote/status checks without journal mutation, floor navigation, approved art ratio and lease wording');
