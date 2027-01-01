const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=path.join(__dirname,'..'),manifest=require('../houseman7144-visual-manifest.json'),pending=require('../houseman-pilot-visual-manifest.json');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8'),sw=fs.readFileSync(path.join(root,'sw.js'),'utf8'),r=require('../mobile-release.json');
const map=JSON.parse(html.match(/const approvedArt=(\{[^\n]+\});/)[1]);
const cacheList=name=>JSON.parse(sw.match(new RegExp('const '+name+'=(\\[[^\\n]+\\])'))[1]);
const assets=cacheList('assets'),first=cacheList('first');assert.equal(manifest.length,12);assert.equal(pending.length,16);assert.equal(Object.keys(map).length,12);assert.equal(r.uiVersion,'71.45');assert(html.includes('Версия игры 71.45'));assert(sw.includes(r.variant));
for(const a of manifest){assert.equal(a.status,'approved');assert.equal(map[a.id],a.asset);assert(assets.includes('./'+a.asset));assert(first.includes('./'+a.asset));assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(root,a.asset))).digest('hex'),a.sha256)}
assert.equal(map['houseman7144-kit'],'art/houseman7144-kit-v2.webp');assert.equal(manifest[2].sha256,'4c7614ca508e4bfa5e1e9fa2ad3f937ce6b51b09f8fe28ee515c654a086fa87b');assert(!fs.existsSync(path.join(root,'art/houseman7144-kit.webp')));
for(const a of pending){assert.equal(a.status,'awaiting-new-art');assert(!map[a.id]);assert(!fs.existsSync(path.join(root,a.asset)));assert(!assets.includes('./'+a.asset));assert(!first.includes('./'+a.asset))}
console.log('PASS 12 accepted frame hashes, exact v2 kit mapping, version/cache and 16 pending assets excluded');
