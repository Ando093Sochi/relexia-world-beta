// Test the campaign projection against the unmodified economic core.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const core=fs.readFileSync('v50/index.html','utf8'),start=core.indexOf('const RW39=(()=>')
const M=vm.runInNewContext(core.slice(start,core.indexOf('</script>',start))+';RW39',{window:{},structuredClone,console})
const app=fs.readFileSync('mobile/resort.js','utf8')
const a=app.indexOf('// CAMPAIGN ROAD MODEL START'),b=app.indexOf('// CAMPAIGN ROAD MODEL END')
assert(a>=0&&b>a,'Campaign road is present')
const road=vm.runInNewContext(app.slice(a,b)+';campaignRoadState')
const s=M.fresh()
const check=()=>road(s,M)
const before=JSON.stringify(s)
assert.equal(check().completed,0)
assert.equal(check().next,'travel')
assert.equal(JSON.stringify(s),before)
s.story449={travel:{stage:3},career:{stage:4},business:{stage:3}}
s.personal399={skills:{service:1,business:0,technical:0}}
s.biz379={firms:[{type:'clean',active:true,earned:1,days:1,invested:160000}]}
s.econ229={contracts:{ritsa:{mode:'owner',start:1,term:0,earned:1000},global:{mode:'lease',start:1,term:365,earned:1000}},debt:0}
s.ownership258=true
s.project258=[{id:'OS-001',cost:8125000,day:1}]
s.build289={projects:{},ost:{start:1,earned:0,last:null}}
s.day=180
assert.equal(check().completed,7)
assert.equal(check().next,'opening')
s.day=181
assert.equal(check().completed,7,'Opening alone does not count as income')
s.day=182;s.build289.ost.earned=100;s.build289.ost.last={day:181,income:100}
assert.equal(check().completed,8)
assert.equal(check().done,true)
s.econ229.debt=100
assert.equal(check().done,false,'Operating debt blocks the finale')
s.econ229.debt=0
s.project258[0].managed289=false
assert.equal(check().done,false,'No currently managed project lot')
s.project258[0].managed289=true
s.econ229.contracts.global.term=10
assert.equal(check().next,'network')
s.econ229.contracts.global.term=365
s.biz379.firms[0].active=false
assert.equal(check().next,'enterprise')
console.log('Campaign: 8 chapters, no mutation, opening/income boundary, debt, managed lots, expired contracts and inactive enterprise OK')

const ta=app.indexOf('// TIME ADVANCE MODEL START'),tb=app.indexOf('// TIME ADVANCE MODEL END')
assert(ta>=0&&tb>ta)
const tempo=vm.runInNewContext(app.slice(ta,tb)+';({calendarAdvanceBlock,seasonLeaseOptions})')
const clean=M.fresh()
assert.equal(tempo.calendarAdvanceBlock(clean,M),'')
const prior=JSON.stringify(clean),options=tempo.seasonLeaseOptions(clean,M,90)
assert(options.length>0)
assert(options.every(q=>q.annual>0))
assert(options.every((q,i)=>!i||options[i-1].recommended<=q.recommended))
assert.equal(JSON.stringify(clean),prior)
clean.cash=0
assert(tempo.calendarAdvanceBlock(clean,M))
console.log('Calendar and seasonal options read-only checks OK')
