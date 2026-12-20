const fs=require('node:fs');
const path='play/index.html',html=fs.readFileSync(path,'utf8');
const start='// BEGIN foundation636',end='// END foundation636';
const source=fs.readFileSync('campaign/foundation.cjs','utf8').split("if(typeof module")[0].trim();
const a=html.indexOf(start),b=html.indexOf(end);
if(a<0||b<=a)throw Error('Missing foundation markers');
fs.writeFileSync(path,html.slice(0,a)+start+'\n'+source+'\n'+html.slice(b));
