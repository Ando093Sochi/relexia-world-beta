const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),h=fs.readFileSync(path.join(root,'index.html'),'utf8'),model=h.indexOf('const RW39=(()=>');
const M=vm.runInNewContext(h.slice(model,h.indexOf('</script>',model))+';RW39',{structuredClone,console,window:{}});
const catalog=vm.runInNewContext(fs.readFileSync(path.join(root,'hotels.js'),'utf8')+';window.RW50Hotels',{window:{}});
const state={region:'adler'};let calls=[];
const ctx={M,catalog50:catalog,today:()=>state,ost:{pics:{front:['ost-overview'],pent:['ost-terrace'],golf:['ost-golf']}},sheet:(...a)=>calls.push(['sheet',...a]),add:(title,fn)=>{const b={};calls.push(['button',title,fn,b]);return b},enter:k=>calls.push(['enter',k]),leave:()=>calls.push(['leave']),visit50:k=>calls.push(['legacy',k]),trip:(r,k)=>calls.push(['travel',r,k]),para:x=>calls.push(['para',x]),art:p=>JSON.stringify(p),glyph:()=>'',primary:'primary',hotelDirectory:(items,choose)=>calls.push(['directory',items,choose])};
const a=h.indexOf('const sites=',h.indexOf('const label={front:')),b=h.indexOf('const viewRooms=',a),d=h.indexOf('function destination7056('),e=h.indexOf('// A forecast',d);
const six=h.indexOf('const six=',h.indexOf('const label={front:')),sixEnd=h.indexOf('\n',six);const src=h.slice(six,sixEnd)+'\n'+h.slice(a,b)+h.slice(d,e)+';({sites,officialTours7034,destination7056,allDestinations,region})';
const result=vm.runInNewContext(src,ctx);
assert.equal(Object.keys(catalog).length,19);assert.equal(Object.keys(result.sites).length,17);
const testFile=p=>{const data=fs.readFileSync(path.join(root,p));assert(data.length>1000,p);assert.equal(data.toString('ascii',0,4),'RIFF',p);assert.equal(data.toString('ascii',8,12),'WEBP',p)};
let assets=0;for(const [k,v] of Object.entries(result.officialTours7034))for(const [z,[p]] of Object.entries(v.scenes)){assert(p.startsWith('art/game-tours/'));testFile(p);assets++}
for(const p of ['photos/front.webp','photos/ritsa7040-hall.webp','photos/ritsa7040-corridor.webp','photos/ritsa7040-standard.webp','photos/ritsa7040-pc.webp','photos/ritsa7040-deluxe.webp','photos/ritsa7040-mansard.webp','art/global.webp','art/guests.webp','art/suite.webp','art/bay.webp','art/lazur.webp','art/ost-overview.webp','art/ost-terrace.webp','art/ost-golf.webp'])testFile(p);
for(const k of Object.keys(catalog)){
 const r=result.region(k);state.region=r;calls=[];result.destination7056(k);
 assert.deepEqual(calls,result.sites[k]?[['enter',k]]:[['leave'],['legacy',k]]);
 state.region=r==='adler'?'mountain':'adler';calls=[];result.destination7056(k);
 assert.equal(calls[0][0],'sheet');
 const peek=calls.find(x=>x[0]==='button'&&x[1]==='Посмотреть бесплатно'),travel=calls.find(x=>x[0]==='button'&&x[1].startsWith('Поехать · '));
 assert.equal(!!peek,!!result.sites[k]);assert(travel);
 assert(!calls.some(x=>['travel','enter','legacy'].includes(x[0])));
 if(peek){peek[2]();assert.deepEqual(calls.at(-1),['enter',k]);}
 travel[2]();assert.deepEqual(calls.at(-1),['travel',r,k]);
}
state.region='adler';calls=[];result.allDestinations();const list=calls.find(c=>c[0]==='directory')[1];assert.equal(list.length,19);assert.equal(list.filter(x=>x.local).length,5);
console.log('PASS: 19 destinations local/remote, explicit paid route, 17 illustrated/project destinations, 2 previous 3D destinations, '+assets+' game-tour assets, approved Ritsa assets');
