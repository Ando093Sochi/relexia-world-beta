/* Regression: a scene adopts its artwork's natural dimensions and native motion
 * follows the same pixel rectangle. No visible pause controls are injected. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),css=fs.readFileSync(path.join(root,'resort70.css'),'utf8'),js=fs.readFileSync(path.join(root,'live-scenes7042.js'),'utf8'),renderer=fs.readFileSync(path.join(root,'resort70.js'),'utf8');
const policy=css.slice(css.indexOf('/* 70.67:'));
for(const name of ['rw7063stage','rw7027stage','rw703frame','rw7025frame','rwLive7042Integrated','rw70162scene','rw704stage.rw706workroom','rw7061art'])assert(policy.includes(name),name);
assert(policy.includes('aspect-ratio:auto!important')&&policy.includes('height:auto!important')&&policy.includes('max-height:none!important'));
assert(policy.includes('width:100%!important')&&policy.includes('object-fit:contain!important'));
assert(policy.includes('rwLive7042Canvas')&&policy.includes('object-fit:fill!important'));
assert(!/createElement\(['"]button['"]\)/.test(js),'native playback must not create controls');
for(const rule of ['video.autoplay=true','video.muted=true','video.loop=true','document.hidden','IntersectionObserver','ResizeObserver','prefers-reduced-motion'])assert(js.includes(rule),rule);
assert(renderer.includes('source.replaceWith(photo)'),'protected panorama uses the original image with intrinsic height');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8'),sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
assert(html.includes('live-scenes7042.js?v=7089-morning')&&sw.includes('live-scenes7042.js?v=7089-morning'));
assert(require('../mobile-release.json').uiVersion==='70.89');
console.log('PASS natural full-width story/work/date frames, protected artwork, matching silent autoplay, zero pause-control creation and cache version');
