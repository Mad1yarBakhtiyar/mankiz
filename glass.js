'use strict';
const glass=(()=>{
 const jp=()=>db.settings.track==='jp',txt=(...s)=>moki.txt(...s);
 const arrow=`<svg class="go" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>`;
 const brand=`<a class="brand" href="#/" aria-label="MankiZ"><svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true"><rect width="36" height="36" rx="12" fill="currentColor"/><path d="M8 24V12l10 10 10-10v12" fill="none" stroke="var(--brand-ink)" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"/><circle cx="18" cy="11" r="2.5" fill="var(--brand-ink)"/></svg>MankiZ</a>`;
 const name=key=>key==='jp'?txt('Японский','Japanese','Жапон тілі','日本語'):txt('Английский','English','Ағылшын тілі','英語');
 const themeBtn=()=>`<button class="theme-btn gicon" data-act="toggle-theme" aria-label="Тема">${icon(db.settings.theme==='light'?'moon':'sun')}</button>`;
 const course=()=>jp()?'jp':'en';
 const decks=()=>db.decks.filter(d=>jp()?d.lang==='ja-JP':d.lang!=='ja-JP');
 function chooser(){
   return `<div class="welcome"><div class="welcomeTitle"><h1>${txt('Какой язык учим?','What are we learning?','Қай тілді үйренеміз?','何語を学びますか？')}</h1>
    <p>${txt('Выбери язык. Переключиться можно в любой момент.','Choose a language. You can switch at any time.','Тілді кез келген уақытта ауыстыруға болады.','いつでも切り替えられます。')}</p></div>
    <div class="destinations">${['en','jp'].map(key=>`<button class="postcard frost" data-track-pick="${key}"><div class="picture"><img src="${key==='jp'?'kyoto':'london'}.svg" alt=""><span>${key.toUpperCase()}</span></div>
       <div class="caption"><div><b>${name(key)}</b><small>${key==='jp'?'日本語　·　N5 – N1':'English　·　A1 – C2'}</small></div><i>${arrow}</i></div></button>`).join('')}</div>
     ${db.settings.track?`<a class="back" href="#/">← ${t('nav_dash')}</a>`:''}</div>`
 }
 function navbar(key,choose){
   const links=[['home','',t('nav_dash')],['trail','trail',txt('Курс','Course','Курс','コース')],['learn','library',t('nav_learn')],['practice','practice',txt('Практика','Practice','Тәжірибе','練習')],['decks','decks',t('nav_decks')]];
   const active=['reading','songs','grammar','genki','vocab-check','test'].includes(key)?'learn':key;
   const nav=links.map(([k,url,label])=>`<a href="#/${url}" ${k===active?'aria-current="page"':''}>${icon(k)}<span>${label}</span></a>`).join('');
   $('#glass-nav').innerHTML=`${brand}${choose?`<div class="toolset"><button class="lang-btn" data-act="cycle-lang" title="Язык интерфейса">${uiLang().toUpperCase()}</button>${themeBtn()}</div>`:`
     <nav class="rail">${nav}</nav>
     <div class="toolset"><a class="switchCourse" href="#/choose" aria-label="Сменить язык обучения"><i class="flag"></i>${jp()?'日本語':'English'}<span>⌄</span></a>
      <button class="gicon" data-act="open-cmd" aria-label="Поиск">${icon('search')}</button>${themeBtn()}
      <a class="miniProfile" href="#/profile" aria-label="Профиль"><img src="moki.svg" alt=""></a></div>`}`;
   $('#mobile-nav').innerHTML=choose?'':nav;
 }
 function prepare(page){
   const choose=!['en','jp'].includes(db.settings.track)||page==='choose';
   document.documentElement.dataset.course=choose?'choose':course();
   document.body.classList.toggle('choosing',choose);
   document.body.dataset.page=choose?'choose':page||'home';
   if(!choose&&jp()&&!db.settings.startedJP&&!decks().length){startDeck('jp');save()}
   navbar(navKeyFor(page),choose);
   document.querySelector('meta[name=theme-color]').content=getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
   if(choose){$('#app').innerHTML=chooser();window.scrollTo(0,0)}
   return choose;
 }
 function startDeck(key){
   if(!['en','jp'].includes(key))return;
   
   if(key==='jp'&&!decks().length&&!db.settings.startedJP){
     const id=uid();
     db.decks.push({id,name:'日本語 · Первые слова',lang:'ja-JP',direction:'forward',created:Date.now()});
     for(const [w,ru,ex,kana,tr] of [
       ['猫','кошка','猫がいます。','ねこ','Здесь есть кошка.'],['水','вода','水を飲みます。','みず','Пью воду.'],['本','книга','本を読みます。','ほん','Читаю книгу.'],['駅','станция','駅はどこですか。','えき','Где станция?'],['友達','друг','友達と遊びます。','ともだち','Играю с другом.'],['朝','утро','朝、走ります。','あさ','По утрам бегаю.'],['海','море','海が見えます。','うみ','Видно море.'],['空','небо','空は青いです。','そら','Небо голубое.'],['手紙','письмо','手紙を書きます。','てがみ','Пишу письмо.'],['花','цветок','花を買いました。','はな','Купил цветы.']
     ])db.cards.push(newCard(id,w,ru,ex,kana,tr));
     db.settings.startedJP=true
   }
 }
 function select(key){
   if(!['jp','en'].includes(key))return;
   if(key!==db.settings.track){if(db.moki)db.moki.phrase=0;db.settings.track=key}
   startDeck(key);save();
   if(location.hash==='#/'||!location.hash)render();else location.hash='#/';
 }
 document.addEventListener('click',e=>{
   const b=e.target.closest('[data-track-pick]');
   if(b&&b.tagName==='BUTTON')select(b.dataset.trackPick)
 });
 const item=(url,ic,title,sub='')=>`<a class="entry" href="#/${url}"><i>${jp()&&({kana:'あ',kanji:'漢',genki:'本','grammar/jp':'文',draw:'筆','jp-reading':'読'})[url]||icon(ic)}</i><span>${esc(title)}${sub?'<small>'+esc(sub)+'</small>':''}</span>${arrow}</a>`;
 const group=(title,links)=>`<section class="frost sheet"><h2>${title}</h2>${links.map(x=>item(...x)).join('')}</section>`;
 function home(){
  const {idx,pos,limit,lv,url,complete,gate,place}=moki.spot(),steps=moki.plan(),done=steps.filter(x=>x.done).length;
  const user=db.settings.student?', '+esc(db.settings.student):'';
  const hello=jp()?['おはよう','こんにちは','こんばんは'][new Date().getHours()<11?0:new Date().getHours()<18?1:2]:greeting();
  const target=complete?txt('Курс пройден','Course complete','Курс аяқталды','修了'):gate?'Тест · '+lv:place;
  const first=jp()?['kana','pen','Хирагана и катакана','あ · ア']:['story','message','Park Radio','Сюжетные диалоги'];
  return `<div class="intro"><div><h1>${hello}${user}${jp()?'。':'!'}</h1><p>${name(course())}　/　${lv}　·　${moki.label()}</p></div>
   <div class="metrics frost"><a href="#/profile">${icon('flame')}${streak()}</a><a href="#/profile">${icon('zap')}${db.xp||0} XP</a><a href="#/locker">${icon('award')}${db.moki?.money||0}</a></div></div>
   <section class="landscape frost">
     <div class="scene"></div><div class="sceneCopy">
      <div class="eyeline">${jp()?'日本語':'ENGLISH'}　 /　 ${lv}　·　${txt('Урок','Lesson','Сабақ','レッスン')} ${idx+1} ${txt('из','of','/','/')} ${limit}</div>
      <h2>${target}</h2><p>${complete?'Все письма доставлены. Можно повторить любую главу.':gate?'Сдай тест, чтобы открыть следующую главу.':jp()?'Доставь письмо вместе с Моки.':'Вместе с Моки отправляйся к маяку.'}</p>
      <div class="launch"><a class="begin" href="#/${url}">${complete?'Повторить':pos?txt('Продолжить','Continue','Жалғастыру','続ける'):txt('Начать урок','Start lesson','Бастау','始める')} ${arrow}</a>
       <a href="#/trail">${txt('Карта курса','Course map','Курс картасы','コースマップ')}</a></div>
     </div>
   </section>
   <div class="twoSheets"><section class="frost sheet todo"><div class="sheetHead"><h2>${txt('На сегодня','Today','Бүгін','今日')}</h2><a href="#/daily">${done===4?'Итог дня →':done+' / 4'}</a></div>
     ${steps.map((s,i)=>`<a href="${i===0?'#/'+url:s.href}" class="entry ${s.done?'checked':''}"><i>${s.done?icon('known'):icon(s.iconKey)}</i><span>${s.title}</span><small>${s.done?'✓':s.sub}</small>${arrow}</a>`).join('')}</section>
     ${group(txt('Быстрый старт','Shortcuts','Жылдам бастау','クイックスタート'),[first,jp()?['kanji','learn','Кандзи']:['reading','reading',t('nav_reading')],['grammar/'+course(),'grammar',t('nav_grammar')],jp()?['genki','genki','Genki I']:['songs','songs',t('nav_songs')]])}</div>`
 }
 function directory(kind){
  const study=kind==='library',k=course(),is=jp();
  const primary=study?[
   [is?'library/jlpt-n5':'library/oxford-3000','decks',is?'Словарь JLPT':'Oxford 5000',is?'N5 – N2':'A1 – C1'],
   ['grammar/'+k,'grammar',t('nav_grammar'),is?'150 тем':'90 тем'],
   [is?'jp-reading':'reading','reading',t('nav_reading'),is?'52 истории':'82 истории'],
   ['dialogues','message',txt('Диалоги','Dialogues','Диалогтар','会話')],
   ['notebook','pen','Мои тексты'],['known','known',t('nav_known')]
  ]:[['lab','test','Викторина дня'],['studio','message','Речь и произношение'],['coach','profile','Наставник'],['duel','zap','Дуэль на двоих'],['decks','decks','Карточки и игры'],['mistakes','mistakes',t('nav_mistakes')]];
  const secondary=study?is?[['kana','pen','Хирагана и катакана'],['kanji','learn','Кандзи','980 знаков'],['kanji-build','puzzle','Сборка слов'],['draw','pen','Пропись'],['genki','genki','Genki I'],['jp-conj','repeat','Спряжения']]:[['story','message','Park Radio','15 сцен'],['songs','songs',t('nav_songs')],['en-verbs','repeat','Глаголы'],['test','test',t('nav_test')]]:[
   ['vocab-check/'+k,'vocab-check',t('nav_vocab_check')],['exam','award',is?'JLPT · Экзамены':'English · Экзамены'],[is?'draw':'test','pen',is?'Пропись':t('nav_test')],[is?'jp-conj':'en-verbs','repeat',is?'Спряжения':'Глаголы'],['daily','calendar','План дня'],['locker','award','Коллекция Моки']];
  return `<div class="intro"><div><h1>${study?t('nav_learn'):txt('Практика','Practice','Тәжірибе','練習')}</h1><p>${is?'日本語　/　N5 – N1':'English　/　A1 – C2'}</p></div><button class="glassSearch" data-act="open-cmd">${icon('search')}${t('cmd_ph')}</button></div>
    <div class="twoSheets">${group(study?'Материалы':'Тренировки',primary)}${group(study?(is?'Письмо и речь':'Погружение'):'Проверка и повторение',secondary)}</div>`
 }
 function searchAllowed(url){
  const onlyJP=['genki','jp-reading','kana','kanji','kanji-build','draw','jp-conj','grammar/jp','library/jlpt-n5'];
  const onlyEN=['story','reading','songs','test','en-verbs','grammar/en','library/oxford-3000'];
  return !(jp()?onlyEN:onlyJP).includes(url.slice(2))
 }
 return {prepare,home,directory,jp,decks,select,searchAllowed}
})();


