const fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto'),assert=require('node:assert/strict')
const src=fs.readFileSync('mobile/resort.js','utf8'),a=src.indexOf('// DEV71 ART START'),b=src.indexOf('// DEV71 ART END')
assert(a>=0&&b>a,'Approved-art renderer must exist')
const M=vm.runInNewContext(src.slice(a,b)+';({dev71Atlases,dev71LandCell,dev71HotelCell,dev71SceneArt})')
const hashes={'dev-land.webp':'0af7e0fa23aba8866535448750e6c11073323e50631b65a504853957af1d1623','dev-hotels.webp':'74d1f068f4552aad635aaf6dfd3299290d1c035b255d4e697d43f53f625a67cc','dev-growth.webp':'392fda7c39477dff1316d1e4e8559b54e42d2b5beedb8afb84a6989ee74fa317'}
for(const [name,sha] of Object.entries(hashes)){
 const bytes=fs.readFileSync('play/art/'+name)
 assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),sha)
 assert.equal(bytes.subarray(8,12).toString(),'WEBP')
}
for(const region of ['adler','central','resort','mountain','nebug','gagra','gudauta','sukhum','machara','armenia','sirius'])for(let tier=1;tier<=3;tier++){
 const v={d:{marketRegion:region,region,tier}}
 for(const state of ['land','old','demolition','conversion','design','foundation','shell','facade','ready','open','concept'])for(let stars=0;stars<=5;stars++){
  const a=M.dev71SceneArt(v,{state,stars}),atlas=M.dev71Atlases[a.atlas]
  assert(atlas&&Number.isInteger(a.cell)&&a.cell>=0&&a.cell<atlas.rows*3)
 }
 assert.notEqual(M.dev71LandCell(v,'old'),M.dev71LandCell(v,'land'))
}
console.log('PASS original approved raster assets, exact SHA256, all 33 plot/state mappings and six hotel categories')
