'use strict';
(()=>{
 const en=MANKIZ_GRAMMAR_EN,jp=MANKIZ_GRAMMAR_N5;
 for(const id of ['C1','C2'])en.levels.push({id,name:id+' · Практикум',short:id,icon:'🔷'});
 jp.categories.push({id:'pro',name:'Продвинутые конструкции',icon:'🔷'});
 const lessons=`C1|Negative inversion|После rarely в начале предложения вспомогательный глагол ставится перед подлежащим.|Rarely ___ we see such a calm sea.|do|are|have been|Редко мы видим такое спокойное море.
C1|Inverted conditionals|Вместо if I had в условии о прошлом можно поставить had перед подлежащим.|___ I known the truth, I would have waited.|Had|Did|Would|Если бы я знал правду, я бы подождал.
C1|Reporting passives|Инфинитив с have и причастием указывает на действие раньше момента сообщения.|The crew is believed ___ left at dawn.|to have|having|to be|Считается, что команда ушла на рассвете.
C1|Concession|Для уступки с глаголом можно начать с much as.|Much ___ I admire her, I disagree.|as|that|so|Как бы я ни восхищался ею, я не согласен.
C1|Subjunctive|В формальном требовании после that можно использовать начальную форму глагола независимо от лица.|They insisted that he ___ present.|be|being|to be|Они потребовали, чтобы он присутствовал.
C1|Past deduction|Для вывода о прошлом ставим модальный глагол перед have и причастием.|She must ___ heard the bell.|have|has|having|Она наверняка слышала звонок.
C2|Conditional concession|Даже при маловероятном условии результат не меняется. После were ставим подлежащее и инфинитив.|Even ___ he to resign, the policy would stand.|were|did|should|Даже если бы он ушёл в отставку, политика осталась бы в силе.
C2|Not so much … as|Сопоставляет две трактовки. Вторая точнее описывает предмет.|It was not so much a defeat ___ a reprieve.|as|than|like|Это было скорее передышкой, чем поражением.
C2|Lest|В формальной речи lest вводит нежелательное последствие, которое стараются предотвратить.|She spoke softly ___ she wake the child.|lest|despite|whereas|Она говорила тихо, чтобы не разбудить ребёнка.
C2|Be that as it may|Устойчивая уступка позволяет признать довод и вернуться к своей позиции.|Be that as it ___, we need evidence.|may|must|will|Как бы то ни было, нам нужны доказательства.
N2|〜に違いない|Выражает уверенный вывод на основании признаков.|彼はもう帰った___。|に違いない|のに違う|ながら|Он наверняка уже ушёл домой.
N2|〜かねない|Основа глагола перед ます плюс かねない выражает риск плохого исхода.|このままでは事故が起こり___。|かねない|つもりだ|ておく|Так может произойти авария.
N2|〜次第|После основы глагола указывает на действие сразу после наступления условия.|決まり___、連絡します。|次第|までに|うちに|Как только решится, сообщу.
N2|〜に応じて|После существительного указывает на зависимость от условий.|能力___仕事を選ぶ。|に応じて|でいる|したい|Выбираю работу по способностям.
N2|〜わけにはいかない|После словарной формы выражает невозможность поступка по моральным или социальным причинам.|約束したから、休む___。|わけにはいかない|てはいけない|たところだ|Я обещал, поэтому не могу взять выходной.
N2|〜にもかかわらず|Выражает противоречие между ожидаемым и действительным результатом.|大雨___試合は行われた。|にもかかわらず|てしまい|ながらも|Несмотря на ливень, матч состоялся.
N1|〜を余儀なくされる|После существительного указывает на вынужденное действие под влиянием обстоятельств.|台風で予定の変更___。|を余儀なくされた|を問わず|に限り|Из-за тайфуна пришлось изменить планы.
N1|〜にほかならない|Подчёркивает, что причина или сущность именно такова.|成功は努力の結果___。|にほかならない|を控えて|をよそに|Успех есть не что иное, как результат усилий.
N1|〜ずにはおかない|После отрицательной основы выражает неизбежность сильного воздействия.|この作品は人を感動させ___。|ずにはおかない|るままに|た上で|Это произведение непременно тронет людей.
N1|〜といえども|Уступительная конструкция в формальном стиле со значением «даже».|専門家___間違えることがある。|といえども|に先立ち|に即して|Даже специалисты иногда ошибаются。`;
 for(const line of lessons.split('\n')){
  const [level,title,explain,q,answer,b,c,ru]=line.split('|'),isJP=level[0]==='N',data=isJP?jp:en,full=q.replace('___',answer),opts=[answer,b,c],id=data.lessons.length+1;
  opts.push(...opts.splice(0,id%3));
  data.lessons.push({id,level,title,jp:title,meaning:ru,cat:'pro',explain,formula:q.replace('___','['+answer+']'),examples:[{[isJP?'jp':'en']:full,ru,chunks:isJP?full.replace('。','').split('').filter(Boolean):full.replace(/[.,]/g,'').split(' ')}],quiz:{q,ru,opts,ans:opts.indexOf(answer),note:explain}})
 }
})();
function coach(){
 const jp=moki.lang()==='jp',lesson=(jp?MANKIZ_GRAMMAR_N5:MANKIZ_GRAMMAR_EN).lessons;
 const weak=[...mistakesList()].sort((a,b)=>(b.count||1)-(a.count||1))[0];
 const target=lesson.find(x=>!isGrammarDone(moki.lang(),x.id))||lesson[0];
 const plan=`<div class="panel mission"><h2>Рекомендация Моки</h2>${weak?'<p>Чаще всего стоит повторить · '+esc(weak.q)+'</p><a class="btn primary" href="#/mistakes">Тренировать ошибки</a>':''}<p>Следующая тема · ${target.level} · ${esc(target.title||target.jp)}</p><a class="btn" href="#/grammar/${moki.lang()}/${target.id}">Разобрать тему</a></div>`;
 queueMicrotask(()=>{
  const form=$('#askTutor');if(!form)return;
  form.onsubmit=async e=>{
   e.preventDefault();const out=$('#replyTutor'),text=form.querySelector('textarea').value.trim();if(!text)return;
   const mode=form.querySelector('select').value;
   const prompt=`Ты преподаватель ${jp?'японского':'английского'} языка. ${mode}. Объяснения давай кратко на русском. Текст ученика: ${text}`;
   if(location.protocol==='file:'){out.textContent=prompt;return}
   form.querySelector('button').disabled=true;out.textContent='…';
   try{const res=await fetch('/api/tutor',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({prompt})});if(!res.ok)throw Error();out.textContent=(await res.json()).reply}
   catch{out.textContent='Сервис не подключён. Можно скопировать запрос для преподавателя.\n\n'+prompt}
   finally{form.querySelector('button').disabled=false}
  }
 });
 return plan+`<form class="panel mission" id="askTutor"><h2>Языковой наставник</h2><select><option>Исправь ошибки, объясни их и задай вопрос</option><option>Продолжи разговор в роли сотрудника аэропорта</option><option>Проведи собеседование, задавай по одному вопросу</option><option>Оцени эссе и предложи улучшения</option><option>Составь упражнения на заданную тему</option></select>
 <textarea required rows="5" maxlength="3500" placeholder="Твой текст или вопрос"></textarea><p>В локальном файле создаётся запрос для копирования. На сервере с подключённым ИИ текст отправляется настроенному поставщику. Не указывай личные данные.</p><button class="btn primary">${location.protocol==='file:'?'Подготовить запрос':'Отправить запрос'}</button><p id="replyTutor" style="white-space:pre-wrap"></p></form>`
}
// Limit the initial number of visible cards without changing filters.
(()=>{
 const root=document.getElementById('app');
 const observer=new MutationObserver(()=>{
  root.querySelectorAll('.gr-grid,.kb-list,.lib-word-list').forEach(list=>{
    const cards=[...list.children].filter(x=>!x.classList.contains('pageMore'));
    if(cards.length<=12||list.lastElementChild?.classList.contains('pageMore')||cards[0]?.dataset.paged)return;
    cards[0].dataset.paged='true';let n=12;
    const more=document.createElement('button');more.className='btn pageMore';
    function update(){cards.forEach((card,i)=>card.hidden=i>=n);more.textContent='Показать ещё · '+Math.max(0,cards.length-n);if(n>=cards.length)more.remove()}
    more.onclick=()=>{n+=12;update()};update();list.append(more)
  })
 });
 observer.observe(root,{childList:true,subtree:true});
 const up=document.createElement('button');up.className='btn topJump';up.textContent='↑';up.title='Наверх';up.hidden=true;up.onclick=()=>window.scrollTo(0,0);document.body.append(up);
 window.addEventListener('scroll',()=>{up.hidden=window.scrollY<800},{passive:true})
})();

// Private, versioned companion server. No writes until the user opts in.
const companion=(()=>{
 let user=null,timer,auto=false,busy=false,pending=false;
 async function api(op,payload={}){
   const r=await fetch('/api/'+op,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
   if(!r.ok)throw Error(({401:'Войдите в профиль. Проверьте имя и пароль.',400:'Имя от 3 до 32 букв или цифр, пароль от 10 до 256 символов.',409:'Имя занято или версия изменилась. Проверьте копию на сервере.',404:'Копия не найдена',429:'Слишком много попыток. Попробуйте через минуту.'})[r.status]||'Сервер недоступен');
   return r.json()
 }
 function html(){return `<section class="panel"><h3>Профиль на своём сервере</h3>${location.protocol==='file:'?'Для входа и резервных копий запустите server.js по инструкции в архиве. Здесь прогресс хранится в браузере.':'<div id="localUser"></div>'}</section>`}
 function mount(){
  const box=$('#localUser');if(!box)return;
  box.innerHTML=user?`<p>${esc(user.name)} · Копия №${user.version}</p><div class="btns"><button class="btn" data-user="save">Сохранить здесь</button><button class="btn" data-user="load">Загрузить</button><button class="btn" data-user="previous">Предыдущая копия</button><button class="btn" data-user="logout">Выйти</button></div><p><label><input type="checkbox" id="autosync" ${auto?'checked':''}> Автокопирование до закрытия вкладки</label></p>При выходе локальные данные остаются на устройстве.`:`<label>Имя профиля<input id="uname" autocomplete="username" maxlength="32"></label><label>Пароль от 10 символов<input id="upass" type="password" autocomplete="current-password"></label><div class="btns"><button class="btn" data-user="login">Войти</button><button class="btn" data-user="register">Регистрация</button><button class="btn" data-user="status">Продолжить сеанс</button></div>`;
  box.onchange=e=>{if(e.target.id==='autosync'){auto=e.target.checked&&confirm('Копировать текущий прогресс на сервер после изменений? Текущая серверная версия будет заменена.');if(auto)queue();else mount()}};
  box.onclick=async e=>{
   const op=e.target.dataset.user;if(!op||busy)return;
   try{
    if(['register','login'].includes(op))user=await api(op,{name:$('#uname').value,password:$('#upass').value});
    if(op==='status')user=await api(op);
    if(op==='logout'){auto=false;await api(op);user=null}
    if(op==='save'&&confirm('Сохранить локальные данные вместо текущей серверной версии?'))await push();
    if(['load','previous'].includes(op)){
      auto=false;const copy=await api(op);
      if(copy.name!==user.name)throw Error('Профиль изменился. Войдите снова.');
      if(!copy.data)throw Error('Сначала сохраните данные');
      if(confirm('Заменить локальный прогресс копией?')){applyImportedData(copy.data);user.version=copy.version;render()}
    }
    mount()
   }catch(err){toast(err.message)}
  }
 }
 async function push(){
   if(busy){pending=true;return}
   busy=true;
   try{user=await api('save',{...user,data:portable()});if(!auto)toast('Копия сохранена')}
   catch(e){auto=false;toast(e.message)}
   finally{busy=false;if(pending){pending=false;queue()}}
 }
 function queue(){clearTimeout(timer);if(auto&&user)timer=setTimeout(()=>{if(auto&&user)push()},1100)}
 return {html,mount,queue}
})();
(()=>{
 const r=MANKIZ_READING;
 for(const id of ['C1','C2'])r.levels.push({id,short:'Практикум',shortKk:'Практикум'});
 const stories=[
 ['C1','The missing minute','Потерянная минута','The editor had promised a live account of the vote. Yet when the result was announced, listeners heard a minute of waves breaking against the pier. A technician had accidentally left the outside microphone on.','Редактор обещала прямой эфир с голосования. Но в момент объявления результатов слушатели целую минуту слышали, как волны бьются о причал. Техник случайно оставил включённым уличный микрофон.','A week later the station received more requests for that minute than for any interview. People who had moved inland wanted to hear what home sounded like. The editor gave the harbour its own weekly slot.','Через неделю эту минуту запрашивали чаще любого интервью. Переехавшие вглубь страны скучали по звукам дома. Редактор выделила гавани еженедельный эфир.','What made the recording so popular?','It evoked memories of home.','It explained the vote.','A celebrity spoke.','The sound was unusually clear.','pier','причал'],
 ['C2','A qualified endorsement','Поддержка с оговорками','The review described our exhibition as a triumph of economy. Flattered, we printed the phrase on the posters, conveniently dispensing with the clause that followed. The critic, it transpired, had been referring to our economical use of evidence.','В рецензии выставку назвали торжеством экономии. Польщённые, мы напечатали фразу на афишах, опустив продолжение. Оказалось, критик имел в виду, что мы поскупились на доказательства.','When the trustees proposed taking the posters down, our youngest guide demurred. Leave them up, she suggested, and hang the unabridged review beside them. The juxtaposition became our most persuasive exhibit on the perils of selective quotation.','Когда попечители предложили снять афиши, младшая из экскурсоводов возразила. Она предложила повесить рядом полный текст. Соседство текстов нагляднее всего показало опасность выборочного цитирования.','What is ironic about the final exhibit?','The curators illustrate their own mistake.','The critic withdraws the review.','The posters are destroyed.','The guide dislikes quotations.','juxtaposition','сопоставление'],
 ['N2','灯台の声','Голос маяка','灯台の 修理が 終わり次第、一般に 公開する 予定だった。ところが、安全点検で 階段に 問題が 見つかった。','Маяк планировали открыть сразу после ремонта. Однако проверка выявила проблему с лестницей.','そこで 私たちは 灯台から 見える 景色を 言葉で 伝える 番組を 作った。意外にも、その 放送を きっかけに、修理のための 寄付が 集まった。','Тогда мы сделали передачу с описанием вида с маяка. Неожиданно после эфира стали поступать пожертвования на ремонт.','なぜ すぐに 公開できなかったのですか。','階段に 問題が あったから','雨が 降ったから','船が 来なかったから','番組が 終わらなかったから','寄付','пожертвование'],
 ['N1','沈黙の記録','Запись тишины','取材を 終えて 録音を 聞き返すと、肝心の 質問の あとに 長い 沈黙が あった。放送時間の 制約を 理由に、私は そこを 削ろうと した。','Прослушав интервью, я заметил долгую паузу после главного вопроса. Из-за ограничения эфирного времени я собрался её вырезать.','だが、ためらいの 末に 絞り出された 一言の 重みは、その 間を 抜きにしては 伝わるまい。私は 自分の 解説を 短くする ことにした。','Однако без паузы вряд ли удалось бы передать вес слов, произнесённых после долгих колебаний. Я решил сократить свой комментарий.','筆者が 沈黙を 残した 理由は 何か。','言葉の 重みを 伝えるため','録音が 短かったため','質問が 不明だったため','解説を 増やすため','沈黙','молчание']
 ];
 for(const [level,title,titleRu,x,ru,y,ru2,q,correct,b,c,d,w,meaning] of stories){
   const jp=level.startsWith('N'),arr=jp?MANKIZ_JP_READING:r.stories,key=jp?'jp':'en',opts=[b,c,d,correct];
   opts.push(...opts.splice(0,arr.length%4));
   arr.push({id:arr.length+1,title,titleRu,titleKk:titleRu,level,icon:'📻',paragraphs:[{[key]:x,ru},{[key]:y,ru:ru2}],glossary:[{w,kanji:w,pos:'n.',ru:meaning}],quiz:[{q,opts,ans:opts.indexOf(correct)}]})
 }
})();

// Only count foreground time while the learner is interacting.
(()=>{
 let last=Date.now(),ticks=0;
 for(const ev of ['keydown','pointerdown','scroll'])window.addEventListener(ev,()=>last=Date.now(),{passive:true});
 setInterval(()=>{
  if(document.hidden||Date.now()-last>75000||['home','profile','settings','locker'].includes(currentRoute))return;
  const h=dayLog();h.seconds=(h.seconds||0)+10;if(++ticks%3===0)save();
 },10000);
})();
function bookmarks(){
 const hash=location.hash;
 if(!/^#\/(?:reading|jp-reading|grammar|dialogue|songs|genki|library|deck|en-verbs|kanji|draw|coach|notebook|studio|exam|story|practice|kana|daily|trail)(?:\/|$)/.test(hash))return;
 const app=$('#app'),el=app.querySelector('h1,.gr-lesson-jp,.study-top .game-title');
 if(!el)return;
 const title=el.textContent.trim().slice(0,84),marks=db.favorites ||= [];
 const button=document.createElement('button');button.className='saveFavorite';button.title='Добавить или убрать из избранного';
 const update=()=>{button.textContent=marks.some(x=>x.hash===hash)?'★':'☆';button.setAttribute('aria-label',button.title)};
 update();el.append(button);
 button.onclick=()=>{const i=marks.findIndex(x=>x.hash===hash);if(i<0)marks.push({hash,title});else marks.splice(i,1);update();save();toast(i<0?'Сохранено в профиле':'Убрано из избранного')}
}
function savedLinks(){
 const items=(db.favorites||[]).filter(x=>typeof x.hash==='string'&&x.hash.startsWith('#/'));
 return `<details class="panel sectionM" ${items.length?'open':''}><summary>Избранное · ${items.length}</summary>${items.map(x=>`<a class="stop" href="${esc(x.hash)}">${esc(x.title)} →</a>`).join('')||'Нажми ☆ рядом с заголовком, чтобы сохранить материал.'}</details>`;
}

