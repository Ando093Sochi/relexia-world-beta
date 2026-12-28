
let restaurant7126Card='',restaurant7126Panel='work';
function restaurant7126Board(){
 const s=S(),v=M.restaurant7126View(s),x=v.state;
 if(!v.available)return lifeStory();
 sheet('Ресторан'+(x?' · '+(x.hotel==='global'?'Глобал':'Лазурь'):''));
 const root=el('section','rw7126restaurant');rows.append(root);
 const n=(tag,text,cls='')=>{const a=el(tag,cls);a.textContent=text;root.append(a);return a};
 const b=(label,fn,cls='',p=root,disabled=false)=>{const a=add(label,fn,cls,disabled,p);a.dataset.restaurant7126=label;return a};
 const go=(kind,choice)=>{if(event('restaurant7126',kind,{choice})){RW72.flush();restaurant7126Board()}};
 const grid=(opts)=>{const g=el('div','rw7126grid');root.append(g);for(const [label,fn] of opts)b(label,fn,'rw7126tile',g)};
 const back=()=>{restaurant7126Card='';restaurant7126Panel='work';if(M.career7014View(S())){window.rw7017Panel='career';guide7014Career()}else jobs637()};
 b('‹ Назад к карьере',back,'rw7126back');
 if(!x){n('h2','Выбери ресторан');grid(Object.entries(v.routes).flatMap(([h,rs])=>rs.map(r=>[(h==='global'?'Глобал':'Лазурь')+' · '+v.labels[r],()=>go('select',h+':'+r)])));return}
 n('small','День '+s.day+' · Смены '+x.completed.length+'/7 · '+v.labels[x.route],'rw7126meta');
 if(x.stage==='terms'){n('h2','Условия стажировки');n('p','Семь смен. Половина действующей ставки. Сейчас '+fmt(v.quote)+' за смену.');grid([['Согласен',()=>go('terms','yes')],['Отказаться',()=>go('decline','no')]]);return}
 if(x.stage==='uniform'){n('h2','Выдача формы');n('p','Форма выдаётся бесплатно.');b('Получить форму',()=>go('uniform','get'),'primary');return}
 if(x.qualified){n('h2','Стажировка завершена');n('p','Квалификация подтверждена. Следующая штатная смена оплачивается по действующей ставке.');if(!x.decision)grid([['Принять предложение',()=>go('offer','employed')],['Не сейчас',()=>go('offer','later')]]);else b('К карьере',back,'primary');return}
 if(x.completed.length===7){b('Подтвердить аттестацию',()=>go('qualify','confirm'),'primary');return}
 if(x.active){const a=x.active,t=v.task;n('h2',t.title);n('p',t.question);n('small','Оплата после сдачи: '+fmt(a.wage),'rw7126meta');
  if(!a.answered)grid(t.opts.map(o=>[o.label,()=>go('answer',String(o.id))]));
  else if(a.steps<3){n('small','Действие '+(a.steps+1)+' / 3');grid([1,2,0].map(i=>(i+s.day)%3).filter(i=>i>=a.steps).map(i=>[t.steps[i].label,()=>go('step',String(i))]));if(a.steps&&t.steps[a.steps-1].detail)n('p',t.steps[a.steps-1].detail)}
  else b('Сдать смену · '+fmt(a.wage),()=>go('close','finish'),'primary');
  b('Прервать смену без оплаты',()=>{if(confirm('Прервать эту смену? Выполненные предыдущие смены сохранятся.'))go('abandon','stop')},'rw7126back');return}
 if(x.completed.length>=2&&x.exam?.status!=='passed'){
  if(restaurant7126Panel==='exam'&&x.exam){if(x.exam.status==='failed'){n('h2','Неверный ответ');n('p',v.examFeedback||'Повтори меню.');b('Повторить меню',()=>{restaurant7126Panel='menu';restaurant7126Board()},'primary');b('Повторить экзамен',()=>go('examRetry','retry'),'primary');return}
   const q=v.examQuestion;n('h2','Экзамен · '+(x.exam.answers.length+1)+'/4');n('p',q.question);grid(q.options.map(o=>[o.label,()=>go('examAnswer',q.id+'|'+o.id)]));b('К меню',()=>{restaurant7126Panel='menu';restaurant7126Board()},'rw7126back');return}
  const d=v.dishes.find(d=>d.id===restaurant7126Card);if(d){b('‹ Все блюда',()=>{restaurant7126Card='';restaurant7126Board()},'rw7126back');let src=window.RW7126Art?.[d.id];if(src){const im=el('img','rw7126dish');im.src=src;im.alt=d.name;root.append(im)}n('h2',d.name);n('p',fmt(d.priceRC[x.hotel])+' · '+d.trainingIngredients);n('small','Учебный состав. Аллергены уточняются у кухни.');
   if(d.phase==='unseen')b('Изучил',()=>go('study',d.id),'primary');else if(d.phase==='studied'){n('p',d.question);grid(d.options[x.hotel].map((o,i)=>[o.label,()=>go('menuAnswer',d.id+':'+i)]))}else if(d.phase==='confirmed')b('Сохранить результат',()=>go('record',d.id),'primary');else b('К другим блюдам',()=>{restaurant7126Card='';restaurant7126Board()},'primary');return}
  n('h2','Меню · '+v.menuCount+'/8');const g=el('div','rw7126grid');root.append(g);for(const d of v.dishes){const a=b(d.name+' · '+fmt(d.priceRC[x.hotel])+(d.phase==='recorded'?' · изучено':''),()=>{restaurant7126Card=d.id;restaurant7126Board()},'rw7126tile',g);const src=window.RW7126Art?.[d.id];if(src){const im=el('img','rw7126thumb');im.src=src;im.alt='';a.prepend(im)}}if(v.menuCount===8)b(x.exam?.status==='failed'?'Повторить экзамен':x.exam?'Продолжить экзамен':'Начать экзамен',()=>{restaurant7126Panel='exam';if(!x.exam)go('examStart','start');else if(x.exam.status==='failed')go('examRetry','retry');else restaurant7126Board()},'primary');return;
 }
 if(x.completed.at(-1)?.day===s.day){n('h2','Смена закрыта');n('p','Получено '+fmt(x.completed.at(-1).pay));b('Завершить день',()=>endDay(restaurant7126Board),'primary');return}
 n('h2','Смена '+(x.completed.length+1)+' / 7');n('p','Ставка стажировки · '+fmt(v.quote));if(v.canStart)b('Начать рабочую смену',()=>go('start','shift'),'primary');else{n('p','Сегодня смена недоступна. Проверь график и текущие задания.');b('Завершить день',()=>endDay(restaurant7126Board),'primary')}
}
