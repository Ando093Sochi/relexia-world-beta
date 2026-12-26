const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),vm=require('vm');
const root=path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8'),sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
const C=require('../confirm7095.js'),start=html.indexOf('const RW39=(()=>'),end=html.indexOf('</script>',start),M=vm.runInNewContext(html.slice(start,end)+';RW39',{structuredClone,window:{},console});
const regions=Object.entries(M.life349Regions);
assert.equal(regions.length,10);
for(const [id,r] of regions){const asset=C.art(r.spot,{kind:'walk',region:id});assert.equal(asset,C.path(id));assert.equal(C.art(r.name,{kind:'travel',region:id}),asset);assert(fs.existsSync(path.join(root,asset)));assert.equal(C.art(r.spot),asset);assert(sw.includes('./'+asset));const clip=asset.replace('art/','art/live7042/').replace('.webp','.mp4');assert(fs.existsSync(path.join(root,clip)));assert(sw.includes('./'+clip));}
assert.equal(C.art('Горная тропа'),'art/route7095-mountain.webp');assert.equal(C.art('Незнакомый текст'),null);assert.equal(C.art('Внести платёж'),'art/p70-bank.webp');assert.equal(C.art('Гостеприимство'),'art/office7044-welcome.webp');
assert.equal(C.art('Горная тропа',{kind:'walk',region:'mountain',art:'https://example.com/false.webp'}),C.path('mountain'));
assert(html.includes('rw7095Confirm'));assert(html.includes("action:cost?'Оплатить экскурсию"));assert(html.includes("location:dest&&M.econ229Data"));assert(!fs.readFileSync(path.join(root,'inside68.js'),'utf8').includes('const cover=art(match(title,24))'));
console.log('PASS 10 regions, all route assets and loops, explicit contextual photos, unknown cover never faked, real action wiring');
