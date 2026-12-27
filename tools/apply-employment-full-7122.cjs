// Apply only to the 71.21 source. Each anchor must occur exactly once.
const fs=require('node:fs');
const file='play-next/index.html';let h=fs.readFileSync(file,'utf8');
const edits=[
  [
    "['guest','employment702','employment703','employment704','employment705'].includes(e.choice)",
    "['guest','employment702','employment703','employment704','employment705','employment706'].includes(e.choice)"
  ],
  [
    "if(e.choice==='employment703'||e.choice==='employment704'||e.choice==='employment705')Object.assign(s.route701.employment702,{revision:e.choice==='employment705'?5:e.choice==='employment704'?4:3,trace:[],mistakes:0})",
    "if(e.choice==='employment703'||e.choice==='employment704'||e.choice==='employment705'||e.choice==='employment706')Object.assign(s.route701.employment702,{revision:['employment705','employment706'].includes(e.choice)?5:e.choice==='employment704'?4:3,trace:[],mistakes:0,...(e.choice==='employment706'?{full7122:true}:{})})"
  ],
  [
    "advance=()=>{x.id=(fast&&(",
    "advance=()=>{x.id=(!x.full7122&&fast&&("
  ],
  [
    "const newProfile=rev5&&c&&",
    "const newProfile=rev5&&!x.full7122&&c&&"
  ],
  [
    "if(rev5&&x.role!=='tech'){accept('professional','shortcut')",
    "if(rev5&&!x.full7122&&x.role!=='tech'){accept('professional','shortcut')"
  ],
  [
    "x.role=c;if(rev5&&(c!=='tech'||x.intro?.interviewV2)",
    "x.role=c;if(x.full7122){advance()}else if(rev5&&(c!=='tech'||x.intro?.interviewV2)"
  ],
  [
    "else if(id==='012'){if(c==='change')",
    "else if(id==='012'){if(x.full7122&&c==='accept'){x.visit7072=true;x.desk7072=true;advance();return true}if(c==='change')"
  ],
  [
    "kind:'begin',choice:'employment705',day:B().read().day",
    "kind:'begin',choice:'employment706',day:B().read().day"
  ],
  [
    "if(v.revision===5&&['001','002','004'].includes(id))return guide7027Opening(s,v);",
    "if(v.full7122&&['003','004','005'].includes(id))return guide702();\n if(v.revision===5&&['001','002','004'].includes(id))return guide7027Opening(s,v);"
  ],
  [
    "const art=img(illustration,title);",
    "const exactPhoto=v.full7122?({'013':'photos/front.webp','014':'photos/corridor.webp','015':'photos/standard.webp'})[id]:undefined;\n const shirtArt=v.full7122&&M.wardrobe7090IsShirt(s)&&['003','004','005'].includes(id)?'art/e702-shirt7095-office.webp':undefined;\n const art=img(illustration,title,exactPhoto||shirtArt);"
  ],
  [
    "root.replaceChildren(img('015','Стандартный номер'));",
    "root.replaceChildren(img('015','Стандартный номер',v.full7122?'photos/standard.webp':undefined));"
  ],
  [
    "case '012':art(modern?'003':'012');",
    "case '012':art(v.full7122?'012':modern?'003':'012');"
  ],
  [
    "for(const [label,c] of info[3])tap(label,c,'');break;}",
    "if(v.full7122){const grid=node('div','rw7122quiz');grid.style.cssText='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px';root.append(grid);for(const [i,[label,c]] of info[3].entries()){const b=button(label,()=>go(c),'',grid);b.style.cssText='min-height:84px;white-space:normal;overflow-wrap:anywhere;margin:0;width:100%;font-size:clamp(13px,3.8vw,16px)';if(i===2)b.style.gridColumn='1 / -1';}}else for(const [label,c] of info[3])tap(label,c,'');break;}"
  ],
  [
    "case '005':option('Хочу научиться','learn');option('Нужен заработок','income');option('Есть опыт','experience');break;",
    "case '005':if(v.full7122){const grid=node('div','rw7122quiz');grid.style.cssText='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px';root.append(grid);for(const [i,[label,c]] of [['Хочу научиться','learn'],['Нужен заработок','income'],['Есть опыт','experience']].entries()){const b=button(label,()=>doIt(c),false,false,grid);b.style.cssText='min-height:84px;white-space:normal;margin:0;width:100%';if(i===2)b.style.gridColumn='1 / -1';}}else{option('Хочу научиться','learn');option('Нужен заработок','income');option('Есть опыт','experience')}break;"
  ]
];
for(const [from,to] of edits){if(h.split(from).length!==2)throw Error('Missing or duplicated anchor: '+from.slice(0,120));h=h.replace(from,to)}
for(const m of h.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){if(/\bsrc=/.test(m[1])||(/\btype=/.test(m[1])&&!/javascript/.test(m[1])))continue;new Function(m[2]);}
fs.writeFileSync(file,h);console.log('Full employment route applied; legacy journal unchanged');
