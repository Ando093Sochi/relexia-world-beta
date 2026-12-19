const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const scope='https://example.test/play/',handlers={},entries=new Map(),deleted=[]
let calls=0,network='new release',claimed=false
const old={ok:true,version:'installed release'},response=version=>({ok:true,version,clone(){return response(version)}})
const storage={match:async req=>entries.get(req.url),put:async(req,res)=>entries.set(req.url,res)}
const source=fs.readFileSync(__dirname+'/sw.js','utf8').replace('@@HASH@@','test').replace('@@ASSETS@@',JSON.stringify(['./','./index.html','./art/global.webp']))
const prefix='rw-graphics-mobile57-'+scope+'-'
vm.runInNewContext(source,{URL,self:{registration:{scope},addEventListener:(name,fn)=>handlers[name]=fn,clients:{claim:async()=>{claimed=true}}},caches:{open:async()=>storage,keys:async()=>[prefix+'old',prefix+'test','unrelated'],delete:async key=>deleted.push(key)},fetch:async()=>{calls++;if(network===null)throw Error('offline');return response(network)}})
const read=(path,mode='navigate')=>{let result;handlers.fetch({request:{method:'GET',url:new URL(path,scope).href,mode,headers:{has:()=>false}},respondWith:p=>result=p});return result}
;(async()=>{
 entries.set(scope,old)
 assert.equal((await read('./')).version,old.version,'Installed HTML must not mix with a newer server release')
 assert.equal(calls,0,'Navigation uses the current worker cache')
 network=null
 assert.equal((await read('./')).version,old.version,'Offline navigation keeps installed release')
 network='art';assert.equal((await read('./art/global.webp','cors')).version,'art')
 network=null;assert.equal((await read('./art/global.webp','cors')).version,'art')
 let active;handlers.activate({waitUntil:p=>active=p});await active
 assert.deepEqual(deleted,[prefix+'old']);assert(claimed)
 console.log('PASS worker version isolation, offline navigation, asset fallback and scoped cleanup')
})().catch(e=>{console.error(e);process.exitCode=1})
