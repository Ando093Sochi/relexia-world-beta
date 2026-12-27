/* One top-layer emergency interrupts every UI route without destroying the
   active task. All recovery and time loss is a native journal transaction. */
(function(g){'use strict';
 const d=document;let scheduled=false,modal=null,phase='',wasOpen=false,closing=false,warned='';
 const el=(tag,cls,text)=>{const a=d.createElement(tag);if(cls)a.className=cls;if(text!=null)a.textContent=text;return a};
 const fmt=x=>x.toLocaleString('ru-RU');
 const read=()=>g.RW109Bridge?.read();
 const scene=(s,name,work=s.health7092?.work??current()?.work)=>name+(work?'-work':'-casual');
 function current(){const s=read();return s&&typeof RW39!=='undefined'&&RW39.health7092View(s)}
 function action(kind){const s=read();if(!s)return false;const ok=g.RW109Bridge.act({t:'health7092',kind,day:s.day});if(ok){if(typeof Resort70!=='undefined')Resort70.refreshCare?.(read());g.RW330?.refresh?.();g.dispatchEvent(new Event('rw-health-ui7105'));}return ok}
 function build(){
  if(modal)return modal;modal=el('dialog','health7092modal');modal.id='health7092';modal.setAttribute('aria-label','Самочувствие Алексея');modal.addEventListener('cancel',e=>{if(!closing){e.preventDefault();if(phase==='warning')dismissWarning()}});d.body.append(modal);return modal;
 }
 function button(text,cls,fn){const b=el('button',cls,text);b.type='button';b.onclick=fn;return b}
 function picture(name,label){const a=el('figure','health7092scene'),im=el('img');a.dataset.scene=name;im.src='art/health7092-'+name+'.webp';im.alt=label;a.append(im);return a}
 function stats(s){const a=el('div','health7092stats');for(const [k,t] of [['food','Сытость'],['energy','Энергия'],['mood','Настроение']]){const v=s.personal399[k],z=el('span',v<=15?'critical':'');z.append(el('small','',t),el('b','',v+'/100'));a.append(z)}return a}
 function spoken(text){const b=el('div','health7092line');b.append(el('b','','ЛЕКСИ'),el('p','',text));return b}
 function showCollapse(s,h){
  const box=build();phase='collapse';box.replaceChildren();
  box.append(el('small','health7092eyebrow','САМОЧУВСТВИЕ  ·  СРОЧНО'),el('h2','','Алексей потерял сознание'),picture(scene(s,'faint'),'Лекси помогает ослабевшему Алексею'),stats(s),spoken('Алексей!.. Слышишь меня? Работу прекращаем. Сначала приди в себя.'),el('div','health7092cost','Потеряно 45 игровых минут · энергия −25 · настроение −15'));
  const b=button('Очнуться и восстановиться','health7092primary',()=>showAid(read()));box.append(b);open(box);
 }
 function showAid(s){
  phase='aid';const box=build();box.replaceChildren(el('small','health7092eyebrow','ПЕРЕРЫВ  ·  ПОМОЩЬ НАСТАВНИКОВ'),el('h2','','Ты пришёл в себя'),picture(scene(s,'aid'),'Лекси рядом с Алексеем в комнате первой помощи'),stats(s),spoken('Ты совсем ничего не ел. Мы с Релексом принесли тебе обед. Пока не поешь, не возвращайся к работе.'));
  const b=button('Поесть с наставниками · 0 RC','health7092primary',()=>recover('help'));const paid=button('Заказать большой обед · 150 RC','health7092secondary',()=>recover('meal'));paid.disabled=s.cash<150;box.append(b,paid,el('small','health7092note','Бесплатный обед: сытость +45. Большой обед: +65. Ещё 15 игровых минут.'));
 }
 function recover(kind){
  if(phase!=='aid')return;phase='saving';if(!action(kind)){phase='aid';showAid(read());return}
  const s=read();phase='receipt';const box=build();box.replaceChildren(el('small','health7092eyebrow','САМОЧУВСТВИЕ  ·  ВОССТАНОВЛЕНИЕ'),el('h2','','Стало лучше'),picture(scene(s,'meal'),'Алексей ест обед вместе с Лекси'),stats(s),spoken('Вот теперь другое дело. Не доводи себя до такого. Следи за сытостью: работа никуда не убежит.'),el('div','health7092cost','Перерыв занял '+(s.health7092?.lost||60)+' мин. Задание осталось на прежнем шаге.'));
  box.append(button('Вернуться к текущему заданию','health7092primary',()=>{closing=true;box.close();closing=false;phase='';if(typeof Resort70!=='undefined')Resort70.refreshCare?.(read());g.RW330?.refresh?.();g.dispatchEvent(new Event('rw-health-ui7105'));g.dispatchEvent(new Event('rw-life'));}));
 }
 function dismissWarning(){closing=true;modal?.close();closing=false;phase=''}
 function showWarning(s,h){
  warned=s.day+':'+h.count;const box=build();phase='warning';box.replaceChildren(el('small','health7092eyebrow','САМОЧУВСТВИЕ  ·  ГОЛОД'),el('h2','','Алексей еле держится на ногах'),picture(scene(s,'hungry',h.work),'Алексей держится за живот, Лекси беспокоится'),stats(s),spoken('Ты совсем бледный. Ты сегодня ел? Если сытость упадёт до нуля, потеряешь сознание и придётся прервать дела.'));
  box.append(button('Перекусить · выбрать еду','health7092primary',()=>{dismissWarning();const shell=d.getElementById('rwResort');if(shell?.openCare7089)shell.openCare7089('food',()=>g.dispatchEvent(new Event('rw-life')));else shell?.routeAction7040?.('careFood')}),button('Пока продолжить','health7092secondary',dismissWarning));open(box);
 }
 function open(box){if(!box.open){try{box.showModal()}catch{box.setAttribute('open','')}wasOpen=true;}}
 function sync(){if(scheduled)return;scheduled=true;queueMicrotask(()=>{
  scheduled=false;const s=read(),h=current();if(!s||!h||!s.journey330?.path)return;
  if(h.needsCollapse){if(!action('collapse'))return;return showCollapse(read(),current())}
  if(h.collapsed&&(!modal?.open||!['collapse','aid','saving'].includes(phase)))return showCollapse(s,h);
  if(h.critical&&!h.collapsed&&h.food>0){d.documentElement.dataset.health7092='critical';if(!modal?.open&&warned!==s.day+':'+h.count)showWarning(s,h)}else{delete d.documentElement.dataset.health7092;if(h.food>35)warned=''};
 });}
 // Reopen after reload if fainting happened before saving a recovery action.
 if(d.readyState==='complete')setTimeout(sync,0);else g.addEventListener('load',()=>setTimeout(sync,0),{once:true});
 g.addEventListener('rw-life',sync);g.RWHealth7092={sync};
})(window);
