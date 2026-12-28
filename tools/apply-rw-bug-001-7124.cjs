const fs=require('node:fs');
const edits={
  "play-next/index.html": [
    [
      "const freshTrust=modern&&e.id==='love.trust'&&v.id==='calm';",
      "const freshTrust=modern==='calm7123'&&e.id==='love.trust'&&v.id==='calm';\n  const retiredTrust=(modern===true||modern==='retired7124')&&e.id==='love.trust'&&v.id==='calm';",
      1
    ],
    [
      "  const options=v.options.filter(o=>matches(s,x,o.when));\n  if(options.length)return {id:e.id,title:e.title,type:e.type,chapter:e.chapter,people:freshTrust?['artem']:",
      "  if(retiredTrust)v={...v,id:'retired7124',lines:[],options:[{...v.options[1],id:'skip',label:'Продолжить сюжет',result:'Пропущен лишний диалог.',effects:[]}]};\n  const options=v.options.filter(o=>matches(s,x,o.when));\n  if(options.length)return {id:e.id,title:retiredTrust?'Продолжить сюжет':e.title,type:e.type,chapter:e.chapter,people:retiredTrust?[]:freshTrust?['artem']:",
      1
    ],
    [
      "current(s,x,def,progress(x).done,e.variant==='calm7123');",
      "current(s,x,def,progress(x).done,['calm7123','retired7124'].includes(e.variant)?e.variant:false);",
      1
    ],
    [
      "function taskName69(v){return 'Задание №'+(1+v.history.filter(h=>main69.has(h.id)).length)}",
      "function taskName69(v){return 'Задание №'+(1+v.history.filter(h=>main69.has(h.id)&&h.variant!=='retired7124').length)}",
      1
    ],
    [
      "function foundationBoard(pier=true,focus=''){const pending=guide7065Pending(S());if(pending)return guide7065Response(S(),pending);if(guided701())return guide701();",
      "function retireTrust7124(s){\n const e=M.foundationView(s).available.find(e=>e.type==='main'&&!e.id.startsWith('pier.'));\n if(e?.id!=='love.trust'||e.variant!=='retired7124')return false;\n return event('story449','choose636',{id:e.id,variant:e.variant,choice:'skip'});\n}\nfunction foundationBoard(pier=true,focus=''){const pending=guide7065Pending(S());if(pending)return guide7065Response(S(),pending);if(guided701())return guide701();\n if(!pier&&retireTrust7124(S()))return foundationBoard(false,focus==='love.trust'?'':focus);",
      1
    ],
    [
      "function tasks(){if(guide7065Pending(S()))return guide701();const now=S();",
      "function tasks(){if(guide7065Pending(S()))return guide701();if(!guided701()&&retireTrust7124(S()))return foundationBoard(false);const now=S();",
      1
    ],
    [
      "if(stored)return stored;}",
      "if(stored){if(stored.id==='love.trust'&&['calm7123','retired7124'].includes(stored.variant)){guide7065Acknowledge(stored);return null}return stored;}}",
      1
    ],
    [
      "if(h){guide7065Remember(h);return guide7065Response(S(),h,continuation)}",
      "if(h){if(h.variant==='retired7124')return continuation();guide7065Remember(h);return guide7065Response(S(),h,continuation)}",
      1
    ],
    [
      "'love.status':'Прочитать сообщение Артёма'",
      "'love.status':'Продолжить историю'",
      1
    ],
    [
      "inside68.js?v=7123-bug001",
      "inside68.js?v=7124-story-clean",
      1
    ],
    [
      "resort70.css?v=7123-bug001",
      "resort70.css?v=7124-story-clean",
      1
    ],
    [
      "story-scene7066.js?v=7123-bug001",
      "story-scene7066.js?v=7124-story-clean",
      1
    ],
    [
      "resort70.js?v=7123-bug001",
      "resort70.js?v=7124-story-clean",
      1
    ],
    [
      "ОДИНОЧНАЯ ИГРА · 71.23",
      "ОДИНОЧНАЯ ИГРА · 71.24",
      1
    ],
    [
      "RELEXIA WORLD · 71.23 · Тестовая",
      "RELEXIA WORLD · 71.24 · Тестовая",
      1
    ],
    [
      "node('small','RELEXIA WORLD · 71.23')",
      "node('small','RELEXIA WORLD · 71.24')",
      1
    ],
    [
      "aria-label=\"Версия игры 71.23\">71.23",
      "aria-label=\"Версия игры 71.24\">71.24",
      1
    ],
    [
      "sheet('Настройки','RELEXIA WORLD · 71.23')",
      "sheet('Настройки','RELEXIA WORLD · 71.24')",
      1
    ]
  ],
  "play-next/inside68.js": [
    [
      "if(notes.length||other.length){\n  if(e.chapter>=3){",
      "if((notes.length||other.length)&&!['love.trust','love.shift'].includes(e.id)){\n  if(e.chapter>=3){",
      1
    ]
  ],
  "play-next/resort70.js": [
    [
      "if(['love.trust','test.result'].includes(body.dataset.foundation)){stage.classList.add('rw7123Uncropped');return;}",
      "if(['love.trust','love.shift','test.result'].includes(body.dataset.foundation)){\n  stage.classList.add('rw7123Uncropped');\n  for(const [k,v] of Object.entries({'display':'block','height':'auto','min-height':'0','max-height':'none','aspect-ratio':'auto','overflow':'hidden','flex':'none'}))stage.style.setProperty(k,v,'important');\n  for(const [k,v] of Object.entries({'position':'relative','inset':'auto','width':'100%','height':'clamp(120px,23dvh,220px)','min-height':'0','max-height':'none','max-width':'100%','object-fit':'contain','object-position':'center','display':'block','transform':'none','animation':'none'}))background.style.setProperty(k,v,'important');\n  const caption=stage.querySelector('.rw7063sceneTag');if(caption)for(const [k,v] of Object.entries({'position':'relative','inset':'auto','display':'block','transform':'none','margin':'0','max-width':'100%','white-space':'normal'}))caption.style.setProperty(k,v,'important');\n  return;\n }",
      1
    ]
  ],
  "play-next/sw.js": [
    [
      "inside68.js?v=7123-bug001",
      "inside68.js?v=7124-story-clean",
      2
    ],
    [
      "resort70.css?v=7123-bug001",
      "resort70.css?v=7124-story-clean",
      2
    ],
    [
      "story-scene7066.js?v=7123-bug001",
      "story-scene7066.js?v=7124-story-clean",
      2
    ],
    [
      "resort70.js?v=7123-bug001",
      "resort70.js?v=7124-story-clean",
      2
    ],
    [
      "65.9-social-r4-resort7123-bug001",
      "65.9-social-r4-resort7124-story-clean",
      1
    ]
  ],
  "play-next/mobile-release.json": [
    [
      "65.9-social-r4-resort7123-bug001",
      "65.9-social-r4-resort7124-story-clean",
      1
    ],
    [
      "\"uiVersion\":\"71.23\"",
      "\"uiVersion\":\"71.24\"",
      1
    ],
    [
      "71.23 · Новые события без повторов",
      "71.24 · Чистая сюжетная линия",
      1
    ]
  ],
  "play-next/tests/choice-grid-7121.cjs": [
    [
      ".uiVersion,'71.23'",
      ".uiVersion,'71.24'",
      1
    ],
    [
      "'resort70.css?v=7123-bug001','inside68.js?v=7123-bug001'",
      "'resort70.css?v=7124-story-clean','inside68.js?v=7124-story-clean'",
      1
    ],
    [
      "Версия игры 71.23",
      "Версия игры 71.24",
      1
    ]
  ]
};
for(const [p,changes] of Object.entries(edits)){let s=fs.readFileSync(p,'utf8');for(const [a,b,n] of changes){if(s.split(a).length!==n+1)throw Error(p+' missing or duplicate anchor '+a.slice(0,120));s=s.replaceAll(a,b)}fs.writeFileSync(p,s)}
