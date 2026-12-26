(function(g){
'use strict';
// Explicit screen context owns the destination illustration. Unrecognized
// confirmations get a receipt rather than an unrelated invented scene.
const regions=Object.freeze({adler:'coast',resort:'coast',central:'city',mountain:'mountain',nebug:'coast',gagra:'coast',gudauta:'coast',sukhum:'city',machara:'nature',armenia:'nature'});
const names=Object.freeze({'Адлер':'adler','Курортный городок':'resort','Центральный Сочи':'central','Красная Поляна':'mountain','Небуг':'nebug','Гагра':'gagra','Гудаута':'gudauta','Сухум':'sukhum','Мачара':'machara','Армения':'armenia'});
const spots=Object.freeze({'Прогулка по набережной':'adler','Курортная прогулка':'resort','Прогулка по центру':'central','Горная тропа':'mountain','Морской маршрут':'nebug','Прогулка у моря':'gagra','Прогулка по берегу':'gudauta','Городская прогулка':'sukhum','Прогулка на природе':'machara','Горный маршрут':'armenia'});
const path=region=>regions[region]?'art/route7095-'+regions[region]+'.webp':null;
const art=(title,ctx={})=>{
 if(ctx.art&&/^(?:art|photos)\/[a-zA-Z0-9_/-]+\.webp$/.test(ctx.art))return ctx.art;
 if(ctx.region&&(ctx.kind==='walk'||ctx.kind==='travel'))return path(ctx.region);
 const r=spots[title]||names[title];if(r)return path(r);
 const patterns=[
  [/^Гостеприимство$|^Обучение управляющего|^Техническая подготовка|^Продажи и управление/,'art/office7044-welcome.webp'],
  [/^Отдохнуть$|^Жильё на сутки/,'art/care7074-home.webp'],
  [/^Простой перекус|^Полноценный обед/,'art/care7074-canteen.webp'],
  [/^Лёгкая разминка|^Тренировка/,'art/week7018-gym.webp'],
  [/^Срочный вклад|^Капитал Банк|^Внести платёж|^Вклад|^Погасить|^Выкупить долю/,'art/p70-bank.webp'],
  [/^Поездка$|^Трансфер/,'art/morning7087-bus.webp'],
  [/^Экскурсия/,path(ctx.region||'adler')],
  [/^Посещение ресторана|^Ресторан$|^Кафе$/,'art/week7018-cafe.webp'],
  [/^SPA-процедура|^Посещение бассейна|^Дополнительный набор для гостя/,null],
  [/^Рекламная кампания|^Реклама на|^Продвижение бренда/,'art/office7075-marketing.webp'],
  [/^Долгосрочный договор|^Внешний договор|^Участие в тендере|^Исследование/,'art/office706-directors.webp'],
  [/^Нанять администратора|^Нанять управляющего/,'art/office7075-hr.webp'],
  [/^Ремонт номера|^Ремонт сегодня|^Ремонт за 4 суток/,'art/hotel7078-tech.webp'],
  [/^Прачечная|^Поставки гостиницам/,'art/office7045-purchase.webp'],
  [/^Просьба гостя/,'art/desk7073-family.webp'],
  [/^Купить участок|^Выкуп доли|^Открыть (?:строй|бизнес)/,'art/dev-land.webp']
 ];
 return patterns.find(([rx])=>rx.test(title))?.[1]||null;
};
const api=Object.freeze({regions,names,spots,path,art});g.RWConfirm7095=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);
