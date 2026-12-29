const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),read=name=>fs.readFileSync(path.join(root,name),'utf8');
const html=read('index.html'),sw=read('sw.js'),inside=read('inside68.js'),css=read('resort70.css');
assert.equal(require('../mobile-release.json').uiVersion,'71.37');
for(const asset of ['resort70.css?v=7137-restaurant-decisions','inside68.js?v=7125-scope-fix']){assert(html.includes(asset));assert(sw.includes(asset));}
assert(html.includes('Версия игры 71.37'));
assert(inside.includes('choices.classList.add("rw7121Choices")'));
assert(css.includes('.q69-choices.rw7121Choices'));
console.log('PASS distinct cache keys and shared numbered-choice grid');
