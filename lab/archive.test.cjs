const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
process.chdir(__dirname)
const A=vm.runInNewContext(['core.js','journal.js','archive.js'].map(x=>fs.readFileSync(x,'utf8')).join('\n')+';Archive',{window:{},console,structuredClone})
assert.equal(A.get().length,15)
let count=0
for(const [chapter,scenes] of A.get().entries()){
 assert.ok(scenes.length)
 for(const x of scenes){
  let r=A.run(x.idx)
  assert.equal(r.q.chapter,chapter+1)
  assert.equal(r.q.options.length,r.options.length)
  for(const opt of r.options){assert.ok(opt.label);assert.ok(opt.text);count++}
 }
}
console.log('PASS',A.get().length,'chapters',A.get().flat().length,'scenes',count,'choices')
