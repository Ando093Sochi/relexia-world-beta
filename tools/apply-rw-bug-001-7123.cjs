const fs=require('node:fs');
const edits={
  "play-next/index.html": [
    [
      "function current(s,x,e,done){",
      "function current(s,x,e,done,modern=false){",
      1
    ],
    [
      "const v=e.variants.find(v=>matches(s,x,v.when));\n  if(!v)return;",
      "let v=e.variants.find(v=>matches(s,x,v.when));\n  if(!v)return;\n  // RW-BUG-001: historic calm events replay unchanged.\n  const freshTrust=modern&&e.id==='love.trust'&&v.id==='calm';\n  if(freshTrust)v={...v,id:'calm7123',lines:['Артём · Редактор ищет помощника на следующую съёмку. Можно передать ему твой номер?'],options:v.options.map(o=>o.id==='ask'?{...o,label:'Сначала пришли условия',result:'Артём · Уточню график и оплату, потом напишу тебе.',effects:[['bond','artem',{respect:1},'Сначала пришли условия']]}:{...o,label:'Не передавай мой номер',result:'Артём · Хорошо, оставлю твой контакт при себе.'})};",
      1
    ],
    [
      "people:x.family642?.partnerId&&['gen.proposal','extra14.wedding'].includes(e.id)?[x.family642.partnerId]:e.people,phone:e.phone||",
      "people:freshTrust?['artem']:x.family642?.partnerId&&['gen.proposal','extra14.wedding'].includes(e.id)?[x.family642.partnerId]:e.people,phone:freshTrust||e.phone||",
      1
    ],
    [
      "events.map(e=>current(s,x,e,campaign.done)).filter(Boolean)",
      "events.map(e=>current(s,x,e,campaign.done,true)).filter(Boolean)",
      1
    ],
    [
      "current(s,x,def,progress(x).done);",
      "current(s,x,def,progress(x).done,e.variant==='calm7123');",
      1
    ],
    [
      "e.id==='love.trust'&&e.variant==='calm')",
      "e.id==='love.trust'&&['calm','calm7123'].includes(e.variant))",
      1
    ],
    [
      "inside68.js?v=7121-choice-grid",
      "inside68.js?v=7123-bug001",
      1
    ],
    [
      "resort70.css?v=7121",
      "resort70.css?v=7123-bug001",
      1
    ],
    [
      "story-scene7066.js?v=7120-sequence",
      "story-scene7066.js?v=7123-bug001",
      1
    ],
    [
      "resort70.js?v=7120-sequence",
      "resort70.js?v=7123-bug001",
      1
    ],
    [
      "ОДИНОЧНАЯ ИГРА · 71.21",
      "ОДИНОЧНАЯ ИГРА · 71.23",
      1
    ],
    [
      "RELEXIA WORLD · 71.21 · Тестовая",
      "RELEXIA WORLD · 71.23 · Тестовая",
      1
    ],
    [
      "node('small','RELEXIA WORLD · 71.21')",
      "node('small','RELEXIA WORLD · 71.23')",
      1
    ],
    [
      "aria-label=\"Версия игры 71.21\">71.21",
      "aria-label=\"Версия игры 71.23\">71.23",
      1
    ],
    [
      "sheet('Настройки','RELEXIA WORLD · 71.21')",
      "sheet('Настройки','RELEXIA WORLD · 71.23')",
      1
    ]
  ],
  "play-next/story-scene7066.js": [
    [
      "if(id==='love.trust'&&variant==='calm')return art('story81-artem','Новое сообщение · фото от Артёма','meeting');",
      "if(id==='love.trust'&&variant==='calm7123')return art('call7093-artem-detail','Звонок Артёма · предложение о работе');\n if(id==='love.trust'&&variant==='calm')return art('story81-artem','Архивная съёмка · Артём','meeting');",
      1
    ],
    [
      "function responseLines(h){",
      "function responseLines(h){\n if(h?.id==='love.trust'&&h.variant==='calm7123')return String(h.result||'').split('\\n').filter(Boolean);",
      1
    ]
  ],
  "play-next/inside68.js": [
    [
      "const span=el('span','',txt)",
      "const span=el('span','rw7123AnswerText',txt)",
      1
    ],
    [
      "'Дела и встречи'+(other.length?' · '+other.length:'')",
      "e.id==='love.trust'?'Другие дела':'Дела и встречи'+(other.length?' · '+other.length:'')",
      1
    ],
    [
      "group.append(el('summary','',name+' · '+buttons.length));",
      "group.append(el('summary','',name+(e.id==='love.trust'?'':' · '+buttons.length)));",
      1
    ]
  ],
  "play-next/resort70.js": [
    [
      "if(body.dataset.morningClip)window.RWLive7042?.attach(background,body.dataset.morningClip);",
      "if(['love.trust','test.result'].includes(body.dataset.foundation)){stage.classList.add('rw7123Uncropped');return;}\n if(body.dataset.morningClip)window.RWLive7042?.attach(background,body.dataset.morningClip);",
      1
    ]
  ],
  "play-next/resort70.css": [
    [
      "__APPEND__",
      "\n/* RW-BUG-001: full source image and isolated answer cells. */\n#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle .sheet.rw7063surface .rw7063cinema .q69-choices.rw7121Choices>button.q69-choice.u-card{position:relative!important;grid-template-rows:30px minmax(min-content,1fr)!important;min-height:88px!important;height:auto!important;overflow:visible!important;animation:none!important;transform:none!important;isolation:isolate}\n#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle .sheet.rw7063surface .rw7063cinema .q69-choices.rw7121Choices>button.q69-choice.u-card>span.rw7123AnswerText{grid-area:label!important;position:static!important;inset:auto!important;transform:none!important;float:none!important;display:block!important;align-self:start!important;justify-self:stretch!important;width:auto!important;max-width:100%!important;height:auto!important;min-height:0!important;margin:0!important;padding:0!important;line-height:1.26!important;white-space:normal!important;overflow:visible!important;text-overflow:clip!important;clip-path:none!important;z-index:auto!important}\n#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle .sheet.rw7063surface .rw7063cinema .q69-choices.rw7121Choices>button.q69-choice.u-card>b,#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle .sheet.rw7063surface .rw7063cinema .q69-choices.rw7121Choices>button.q69-choice.u-card>span.rw7063index{position:static!important;inset:auto!important;transform:none!important;float:none!important;margin:0!important}\n#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle .sheet.rw7063surface .rw7063cinema .q69-choices.rw7121Choices>button.q69-choice.u-card::before,#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle .sheet.rw7063surface .rw7063cinema .q69-choices.rw7121Choices>button.q69-choice.u-card::after{content:none!important;display:none!important}\n#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle .sheet.rw7063surface .rw7063cinema .rw7063stage.rw7123Uncropped{display:block!important;height:auto!important;aspect-ratio:auto!important;max-height:none!important;overflow:hidden!important;background:#183c50!important}\n#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle .sheet.rw7063surface .rw7063cinema .rw7063stage.rw7123Uncropped>.rw7063sceneArt{position:relative!important;inset:auto!important;width:100%!important;height:auto!important;max-height:300px!important;object-fit:contain!important;object-position:center!important;transform:none!important;animation:none!important;display:block!important}\n#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle#isle .sheet.rw7063surface .rw7063cinema .rw7063stage.rw7123Uncropped>.rw7063sceneTag{position:relative!important;inset:auto!important;display:block!important;max-width:100%!important;transform:none!important;margin:0!important;border-radius:0!important;white-space:normal!important}\n",
      0
    ]
  ],
  "play-next/sw.js": [
    [
      "inside68.js?v=7121-choice-grid",
      "inside68.js?v=7123-bug001",
      2
    ],
    [
      "resort70.css?v=7121",
      "resort70.css?v=7123-bug001",
      2
    ],
    [
      "story-scene7066.js?v=7120-sequence",
      "story-scene7066.js?v=7123-bug001",
      2
    ],
    [
      "resort70.js?v=7120-sequence",
      "resort70.js?v=7123-bug001",
      2
    ],
    [
      "65.9-social-r4-resort7121-choice-grid",
      "65.9-social-r4-resort7123-bug001",
      1
    ]
  ],
  "play-next/mobile-release.json": [
    [
      "65.9-social-r4-resort7121-choice-grid",
      "65.9-social-r4-resort7123-bug001",
      1
    ],
    [
      "\"uiVersion\":\"71.21\"",
      "\"uiVersion\":\"71.23\"",
      1
    ],
    [
      "71.21 · Крупные карточки ответов",
      "71.23 · Новые события без повторов",
      1
    ]
  ],
  "play-next/tests/choice-grid-7121.cjs": [
    [
      ".uiVersion,'71.21'",
      ".uiVersion,'71.23'",
      1
    ],
    [
      "'resort70.css?v=7121','inside68.js?v=7121-choice-grid'",
      "'resort70.css?v=7123-bug001','inside68.js?v=7123-bug001'",
      1
    ],
    [
      "Версия игры 71.21",
      "Версия игры 71.23",
      1
    ]
  ]
};
for(const [path,changes] of Object.entries(edits)){let s=fs.readFileSync(path,'utf8');for(const [a,b,count] of changes){if(a==='__APPEND__'){s+=b;continue}if(s.split(a).length!==count+1)throw Error(path+' missing or duplicate anchor '+a.slice(0,120));s=s.replaceAll(a,b)}fs.writeFileSync(path,s)}
console.log('RW-BUG-001 patched with guarded edits');
