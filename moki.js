'use strict';
const moki=(()=>{
 const lang=()=>db.settings.track==='jp'?'jp':'en';
 const jp=()=>lang()==='jp';
 const levels=()=>jp()?['N5','N4','N3','N2','N1']:['A1','A2','B1','B2','C1','C2'];
 const speech=()=>jp()?'ja-JP':db.settings.accent||'en-GB';
 const me=()=>db.moki ||= {money:0,owned:[0],style:0,routes:{},stamps:[],skills:{}};
 const route=()=>me().routes[lang()] ||= {pos:0,best:{},wrong:0};
 const all=()=>mailRoute[lang()];
 const pendingGate=()=>levels().findIndex((lv,i)=>route().pos>=25*(i+1)&&!(route().best[lv]>=8));
 const next=()=>pendingGate()>=0?pendingGate()*5+4:Math.min(all().length-1,Math.floor(route().pos/5));
 const prizes=[['Почтальон',0,''],['Цветение',15,'🌸'],['Звезда эфира',30,'⭐'],['Исследователь',45,'🧭'],['Капитан',75,'👑'],['Северное сияние',110,'🌌']];
 function coins(n){me().money+=n;save()}
 const pet=(i=me().style)=>`<div class="pet outfit${i}"><img src="moki.svg" alt="Моки"><span>${prizes[i]?.[2]||''}</span></div>`;
 const a=(path,title,primary=false)=>`<a class="btn ${primary?'primary':''}" href="#/${path}">${title}</a>`;
 const btn=(act,label,cls='btn')=>`<button class="${cls}" data-m="${esc(act)}">${label}</button>`;
 const bar=(n,max)=>`<div class="meter"><i style="width:${Math.min(100,n*100/max)}%"></i></div>`;
 const txt=(ru,en,kk,ja)=>({ru,en,kk,ja})[uiLang()]||ru;
 const tabs=()=>`<div class="mtabs">${btn('en','English',jp()?'':'on')}${btn('jp','日本語',jp()?'on':'')}</div>`;
 const balance=()=>`<a class="balance" href="#/locker">🪙 ${me().money}</a>`;
 const label=()=>txt('Почта Моки','Moki Mail','Моки поштасы','モキの郵便局');
 const header=()=>'';
 function home(){
  const idx=next(),complete=route().pos===all().length*5&&pendingGate()<0;
  return `${header()}<section class="mokibanner">${pet()}<div class="postText"><small>${label()}　/　${levels()[Math.floor(idx/5)]}　·　${idx+1} / ${all().length}</small>
  <h2>${complete?txt('Письма доставлены!','Mail delivered!','Хаттар жеткізілді!','配達完了！'):pendingGate()>=0?'Тест · '+levels()[pendingGate()]:all()[idx][0]}</h2>
  <p>${complete?'Выбери главу, чтобы повторить её.':txt('Помоги Моки доставить письма и спасти маяк.','Deliver letters and save the lighthouse.','Мокиге хаттарды жеткізіп, маякты сақтауға көмектес.','手紙を届け、灯台を救おう。')}</p>
  <div class="btns">${a(complete?'trail':pendingGate()>=0?'world/'+pendingGate():'journey/'+idx,complete?label():txt(route().pos?'Продолжить':'Начать путь','Play','Бастау','始める')+' →',true)}${a('trail',txt('Карта','Map','Карта','地図'))}</div></div></section>
  ${dailyPlanCardHtml()}<div class="mrow quickbar">${a('studio',txt('Речь','Speaking','Сөйлеу','会話'))}${a(jp()?'jp-reading':'story',jp()?t('nav_reading'):'Park Radio')}${a('lab',txt('Задание дня','Daily quiz','Күн сынағы','今日のクイズ'))}${a('mistakes',t('nav_mistakes'))}</div>`;
 }
 function plan(){
  const d=dailyState(),log=db.history[dateKey()]||{},r=(log.games||0)+(log.reviews||0),mist=mistakesList().length;
  const completed=(v,n)=>Math.min(n,v||0)+' / '+n;
  return [
   ['message',label(),completed(d.mail,1),d.mail>0,spot().url],
   ['test',txt('Викторина дня','Daily quiz','Күн сынағы','今日のクイズ'),completed(d.lab,1),d.lab>0,'lab'],
   ['reading',txt('Чтение или диалог','Read or talk','Оқу не диалог','読解・会話'),completed(d.dialogue,1),d.dialogue>0,jp()?'jp-reading':'reading'],
   mist||d.fixed?['known',t('nav_mistakes'),completed(d.fixed,1),d.fixed>0,'mistakes']:['repeat',txt('Карточки или речь','Cards or speaking','Карточка не сөйлеу','単語・会話'),d.spoke?'✓':completed(r,5),!!d.spoke||r>=5,'studio']
  ].map(([iconKey,title,sub,done,url])=>({id:iconKey,title,sub,done,href:'#/'+url,iconKey}));
 }
 function map(){
 const r=route(),idx=next();
 return `${header()}<h1>${label()}</h1><p>${r.pos} / ${all().length*5} заданий · ${all().length} остановок · ${r.wrong} ошибок в пути</p>${bar(r.pos,all().length*5)}
 ${levels().map((lv,i)=>`<details class="panel sectionM" ${i===Math.floor(idx/5)?'open':''}><summary>${lv} · ${['Первое письмо','За проливом','Огни маяка','Голос города','Последнее письмо','Обратный адрес'][i]}　${Math.min(25,Math.max(0,r.pos-i*25))}/25</summary>
 ${all().slice(i*5,i*5+5).map(([place,name],k)=>{const j=i*5+k,can=j<=idx;return `<a class="stop" ${can?'href="#/journey/'+j+'"':''}><b>${j*5+5<=r.pos?'✓':j+1}</b>${place}<small>${name} · ${can?'→':'🔒'}</small></a>`} ).join('')}${r.pos>=(i+1)*25?a('world/'+i,(r.best[lv]>=8?'✓ ':'')+'Тест '+lv+' · '+(r.best[lv]||0)+'/10',!(r.best[lv]>=8)):''}</details>`).join('')}
 ${a(jp()?'exam':'story',jp()?'Экзамены':'Второй сезон · Park Radio')}`;
 }
 const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[’]/g,"'").replace(/[^\p{L}\p{N}]/gu,'');
 function mic(input){startSpeechRec(speech(),{onStart:()=>toast('Говорите…'),onResult:xs=>{input.value=xs[0]||''},onError:toast})}
 function track(key,ok){
   const skill=me().skills[lang()+':'+key] ||= [0,0];skill[0]+=Number(ok);skill[1]++;markPractice()
 }
 function mistake(q,correct,opts,key,why=''){
  const list=shuffle([...new Set([correct,...opts])]);
  logMistake({kind:'practice',key:'moki:'+lang()+':'+key,q,ru:correct,opts:list,ans:list.indexOf(correct),note:why})
 }
 let replay=null;
 function journey(j){
  if(!Number.isInteger(j)||j<0||j>next())return map();
  const r=route(),[place,name,prompt,good,bad,end,word,ru]=all()[j],pos=j*5;
  if(r.pos>=pos+5&&replay===null)replay=0;
  const n=replay??r.pos-pos;
  const options=shuffle(all().filter(x=>x[7]!==ru)).slice(0,3);
  const question=['Прослушай слово и выбери перевод','Какое слово означает «'+ru+'»?','Выбери ответ по смыслу','Запиши ответ по образцу или произнеси его','Восстанови слово по памяти'][n];
  const right=[ru,word,good,good,word][n],others=n===2?[bad]:options.map(x=>x[n===0?7:6]);
  const voice=n===2?prompt:n===3?good:word;
  const html=`${a('trail','← Карта')}<section class="panel mission"><small>${levels()[Math.floor(j/5)]} · ${place} · ${n+1}/5 ${replay!==null?'· Повтор':''}</small>
   ${bar(n+1,5)}<h2>${question}</h2>
   ${n===2?'<b>'+name+'</b><div class="speech">'+prompt+'</div>':''}
   ${n===3?'<div class="speech">'+good+'</div>':''}
   ${n===4?'<h3>'+ru+'</h3>':''}
   ${n!==1?btn('sound','▶ Прослушать'):''} ${n===0?'<details><summary>Показать слово</summary>'+word+'</details>':''}
   ${n<3?shuffle([right,...others]).map(x=>btn('answer',esc(x),'reply')).join(''):`<form id="respond"><input placeholder="${jp()?'日本語':'English'}" autocomplete="off" required><div class="btns">${speechRecSupported()?'<button type="button" class="btn" data-m="mic">Микрофон</button>':''}<button class="btn primary">Проверить</button></div></form>`}
   <div id="fb" role="status"></div></section>`;
  queueMicrotask(()=>{
   const box=$('.mission');if(!box)return;
   box.querySelector('form')?.addEventListener('submit',e=>{e.preventDefault();check(box.querySelector('input').value)});
   box.onclick=e=>{
    const b=e.target.closest('[data-m]');if(!b)return;
    if(b.dataset.m==='answer')check(b.textContent);
    if(b.dataset.m==='sound')speak(voice,speech(),.88);
    if(b.dataset.m==='mic')mic(box.querySelector('input'));
    if(b.dataset.m==='go')paint('journey',j);
   };
   function check(value){
    const ok=norm(value)===norm(right);
    if(!ok){r.wrong++;mistake(n===2?prompt:n===0?word: n===3?prompt:ru,right,n===3?[bad]:others,j+'-'+n);track(['Слух','Словарь','Диалог','Речь','Письмо'][n],false);
     $('#fb').innerHTML='Попробуй ещё раз. '+(n===2?'Собеседник ждёт другого ответа.':'Образец — '+esc(right));return}
    if(box.dataset.ok)return;box.dataset.ok=1;
    box.querySelectorAll('button,input').forEach(b=>b.disabled=true);
    const first=replay===null;
    const more=j+1<all().length;
    if(first)r.pos++;else replay++;
    track(['Слух','Словарь','Диалог','Речь','Письмо'][n],true);
    if(n===2){dailyState().dialogue++;save()}
    if(n===4){
      dailyState().mail=(dailyState().mail||0)+1;save();
      if(first){coins(5);addXp(25)}
      if(!more)r.ending=r.wrong<12?'Хранитель маяка':'Почтмейстер острова';
    }
    $('#fb').innerHTML=`<h3>${n===4?(first?'Письмо доставлено · +25 XP · 5 монет':'Повтор завершён'):'Верно!'}</h3>
     ${n===2?'<p>'+name+' · '+end+'</p>':''}
     ${n<4?btn('go','Дальше →','btn primary'):((j+1)%5===0?a('world/'+Math.floor(j/5),'Тест главы →',true):more?a('journey/'+(j+1),'Дальше · '+all()[j+1][0],true):'<p>'+r.ending+' · Маяк снова светит. Спасибо за помощь!</p>')+' '+a('daily','План дня')}`;
    if(n===4&&!more)save();
    $('#fb').scrollIntoView({block:'nearest'});
   }
  });return html
 }

 function dailyQuiz(){
  const day=dailyState(),l=lang(),pool=jp()?MANKIZ_JLPT_N5.words:MANKIZ_OXFORD.words;
  const daily=day[l+'quiz'] ||= {lv:levels()[Math.min(jp()?3:4,Math.floor(next()/5))],i:0,score:0};
  const words=pool.filter(w=>w[2]===daily.lv),seed=Math.floor(Date.UTC(...dateKey().split('-').map((x,i)=>+x-(i===1?1:0)))/86400000);
  if(daily.i>=5)return `<section class="panel mission">${pet()}<h2>${daily.score} / 5 · ${daily.lv}</h2><p>${daily.score>=4?'Марка дня в коллекции!':'Сегодня тренировка завершена. Загляни в раздел ошибок.'} Новые слова появятся завтра.</p>${a('daily','План дня',true)} ${a('mistakes',t('nav_mistakes'))}</section>`;
  const w=words[(seed*5+daily.i)%words.length],opts=shuffle([...new Set([w[4],...shuffle(words).slice(0,12).map(x=>x[4])])].slice(0,4));
  queueMicrotask(()=>{
   const el=$('#mq');if(!el)return;
   el.onclick=e=>{
    const b=e.target.closest('.reply');if(!b||el.dataset.done)return;
    el.dataset.done=1;const ok=b.textContent===w[4];
    if(ok)daily.score++;else mistake(w[0],w[4],opts,'word'+w[0]);
    daily.i++;track('Словарь',ok);
    if(daily.i===5){
     dailyState().lab=1;save();addXp(daily.score*3);
     if(daily.score>=4&&!me().stamps.includes(dateKey())){
      me().stamps.push(dateKey());coins(me().stamps.length%7?8:28);
     }
    }
    el.querySelectorAll('.reply').forEach(x=>{x.disabled=true;if(x.textContent===w[4])x.classList.add('correct')});
    el.insertAdjacentHTML('beforeend',`<h3>${ok?'Верно!':'Ответ · '+esc(w[4])}</h3><p>${esc(w[5]||'')}</p>${btn('lab','Дальше →','btn primary')}`)
   }
  });
  return `${header()}<div class="panel mission" id="mq"><small>${daily.lv} · Вопрос ${daily.i+1}/5</small>${bar(daily.i,5)}<h2>${esc(w[0])} ${btn('say:'+w[0],'▶')}</h2>${opts.map(x=>btn('pick',esc(x),'reply')).join('')}<p class="muted">За 4 из 5 — марка дня и 8 монет. Каждая седьмая марка приносит ещё 20.</p></div>`
 }
 function freeze(){
   const y=new Date();y.setDate(y.getDate()-1);const k=dateKey(y);
   y.setDate(y.getDate()-1);
   if(me().money<20)return toast('Нужно 20 монет');
   if(activity(db.history[k])||db.history[k]?.xp||db.history[k]?.freeze||(!activity(db.history[dateKey(y)])&&!db.history[dateKey(y)]?.xp))return toast('Нет пропуска между занятиями');
   if(!confirm('Восстановить вчерашний пропуск за 20 монет?'))return;
   (db.history[k] ||= {reviews:0,correct:0,newSeen:{}}).freeze=true;
   coins(-20);render()
 }
 function shop(){
   const p=me();
   return `${header()}<div class="sheetHead"><h1>Коллекция Моки</h1>${balance()}</div><p>Помоги Моки с почтой, пройди викторину или закрой план дня, чтобы заработать монеты.</p>${btn("freeze","Восстановить вчерашний пропуск · 20 🪙")}
    <section class="panel"><h3>Марки · ${p.stamps.length}</h3><p>Печати · ${levels().filter(l=>route().best[l]>=8).join(' · ')||'Пройди контрольную точку на карте'}</p><div class="stamps">${Array.from({length:7},(_,i)=>`<b title="${p.stamps[Math.max(0,Math.floor((p.stamps.length-1)/7)*7)+i]||''}">${i<((p.stamps.length-1)%7+1)?['🌙','🦋','🌸','🍵','🍁','🌊','🏯'][i]:i+1}</b>`).join('')}</div><p>${a('lab','Викторина дня →')}</p></section>
    <div class="wardrobe">${prizes.map(([name,cost],i)=>`<div class="panel">${pet(i)}<b>${name}</b>${btn('buy'+i,p.style===i?'✓ Надето':p.owned.includes(i)?'Надеть':cost+' 🪙')}</div>`).join('')}</div>`
 }
 let recordStream,recording,recordURL;
 function stop(){
  if(recording?.state==='recording')recording.stop();
  recordStream?.getTracks().forEach(x=>x.stop());recordStream=null;
  if(recordURL)URL.revokeObjectURL(recordURL);recordURL=null;
 }
 window.addEventListener('hashchange',stop);
 function studio(){
  const index=me().phrase||0;
  const data=all()[index%all().length],sentence=data[3];
  queueMicrotask(()=>{
   const input=$('#spoken');if(!input)return;
   $('#speakLab').onclick=async e=>{
    const k=e.target.closest('button')?.dataset.m;
    if(k==='mic')mic(input);
    if(k==='rec'){
      if(recording?.state==='recording'){stop();return}
      if(!navigator.mediaDevices||!window.MediaRecorder)return toast('Запись недоступна. Откройте через localhost или HTTPS.');
      try{
       stop();const stream=await navigator.mediaDevices.getUserMedia({audio:true});
       if(!input.isConnected){stream.getTracks().forEach(t=>t.stop());return}
       recordStream=stream;
       const r=recording=new MediaRecorder(stream),parts=[];
       r.ondataavailable=x=>parts.push(x.data);
       r.onstop=()=>{stream.getTracks().forEach(t=>t.stop());if(!input.isConnected)return;
        $('#lineAudio').src=recordURL=URL.createObjectURL(new Blob(parts,{type:r.mimeType}));$('#lineAudio').hidden=false;e.target.textContent='Записать снова'};
       r.start();e.target.textContent='Остановить';setTimeout(()=>{if(r.state==='recording')r.stop()},30000)
      }catch{stop();toast('Нет доступа к микрофону')}
    }
    if(k==='verify'){
     if(!input.value.trim())return;
     const ok=norm(input.value)===norm(sentence);
     $('#feedback').textContent=ok?'Фраза совпала!':'Сравни с образцом и повтори: '+sentence;
     if(ok&&!input.dataset.checked){input.dataset.checked=1;track('Речь',true);dailyState().spoke=1;save();onceXP('speak:'+lang()+sentence,5)}
    }
   }
  });
  return `${header()}<section class="panel mission" id="speakLab"><small>${levels()[Math.floor((index%all().length)/5)]} · ${data[0]}</small><h2>Повтори за диктором</h2>
  <p>${data[1]} · ${data[2]}</p><div class="speech">${sentence}</div>${btn('say:'+sentence,'▶ Образец')} ${btn('slow:'+sentence,'▶ Медленно')} ${btn('rec','Записать себя')}<audio id="lineAudio" controls hidden></audio>
  <p>Сравни свою запись с образцом. Для проверки текста продиктуй ответ или введи его вручную.</p>
  <input id="spoken" placeholder="Твой ответ"><div class="btns">${speechRecSupported()?btn('mic','Диктовка'):''}${btn('verify','Проверить','btn primary')}${btn('phrase','Другая фраза')}</div><p id="feedback"></p>
  <small>Сверяется текст, без оценки акцента. Запись остаётся на устройстве. Диктовка может использовать онлайн-сервис браузера.</small></section>`
 }
 function stats(){
   const p=me(),days=Array.from({length:14},(_,i)=>{const d=new Date();d.setDate(d.getDate()-i);return db.history[dateKey(d)]||{}});
   const sum=(i)=>days.slice(i,i+7).reduce((s,d)=>s+activity(d),0);
   const activeDecks=new Set(glass.decks().map(d=>d.id));const due=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()+i);return db.cards.filter(c=>activeDecks.has(c.deckId)&&c.state==='review'&&dateKey(new Date(c.due))===dateKey(d)).length});
   return `<section class="panel sectionM">${header()}<h2>${label()} · ${route().pos} / ${all().length*5}</h2>${bar(route().pos,all().length*5)}
    <p>Активное время за неделю · ${Math.floor(days.slice(0,7).reduce((s,d)=>s+(d.seconds||0),0)/60)} мин</p><p>Учебные действия за 7 дней · <b>${sum(0)}</b>　Предыдущие 7 дней · ${sum(7)}</p>
    <p>Повторения по дням, начиная с сегодня · ${due.join(' / ')}</p>
    ${Object.entries(p.skills).filter(([k])=>k.startsWith(lang()+':')).map(([k,[good,total]])=>`<p>${esc(k.split(':')[1])} · ${good}/${total}</p>${bar(good,total)}`).join('')}
    <div class="btns">${a('locker','Коллекция · '+p.stamps.length,true)} ${a('trail','Карта')} ${a('settings',t('nav_settings'))} ${a('mistakes',t('nav_mistakes'))}</div>
    <details><summary>История экзаменов</summary>${(db.examHistory||[]).slice().reverse().map(x=>`<p>${esc(x.date)} · ${esc(x.name)} · ${Number(x.score)}%</p>`).join('')||'Пройди первый экзамен'}</details></section>`
 }
 function settings(){return `<section class="panel"><h3>Персонализация</h3>${tabs()}<label>Имя<input id="student" maxlength="32" value="${esc(db.settings.student||'')}"></label><label>Голос английского<select id="accent"><option value="en-GB">Британский</option><option value="en-US">Американский</option></select></label><p>Голоса зависят от браузера.</p>${btn('restore','Восстановить копию до импорта')}</section>`}
 function mountSettings(){
   $('#student').onchange=e=>{db.settings.student=e.target.value.trim();save()};
   $('#accent').value=speech().startsWith('en')?speech():db.settings.accent||'en-GB';
   $('#accent').onchange=e=>{db.settings.accent=e.target.value;save()}
 }
 function checkpoint(i){
   const r=route(),lv=levels()[i],slice=all().slice(i*5,i*5+5);
   if(!lv||r.pos<(i+1)*25)return map();
   const mk=(q,right,other)=>({q,right,opts:shuffle([right,...other])});
   const list=shuffle(slice.flatMap(x=>[mk(x[6],x[7],shuffle(slice.filter(w=>w!==x)).slice(0,3).map(w=>w[7])),mk(x[2],x[3],[x[4]])]));
   let step=0,score=0;const wrong=[];
   const renderOne=()=>{
     const box=$('#checkpoint');if(!box)return;
     if(step===10){
       const pass=score>=8,first=pass&&!(r.best[lv]>=8);
       r.best[lv]=Math.max(score,r.best[lv]||0);
       (db.examHistory ||= []).push({date:dateKey(),name:label()+' '+lv,score:score*10});
       if(first){coins(20);addXp(80)}
       save();box.innerHTML=`<h2>${score}/10 · ${pass?'Глава пройдена':'Попробуй ещё раз'}</h2>
        <p>${first?'Новая печать '+lv+' · +80 XP · 20 монет':pass?'Печать уже в коллекции':'Для печати нужно 8 верных ответов.'}</p>
        ${pass?a('trail','Карта',true):btn('retry','Пересдать','btn primary')}
        ${wrong.map(x=>'<div class="review-radio">'+esc(x.q)+'<p>'+esc(x.right)+'</p></div>').join('')}`;
       box.onclick=e=>{if(e.target.dataset.m==='retry')paint('world',i)};return
     }
     const item=list[step];box.innerHTML=`<small>${lv} · Контрольная точка · ${step+1} / 10</small>${bar(step,10)}<h2>${item.q}</h2>${item.opts.map(x=>btn('pick',esc(x),'reply')).join('')}`;
     box.onclick=e=>{
       if(!e.target.matches('.reply'))return;
       if(e.target.textContent===item.right)score++;
       else{wrong.push(item);mistake(item.q,item.right,item.opts,'check'+item.q)}
       step++;markPractice();renderOne()
     }
   };
   queueMicrotask(renderOne);
   return a('trail','← Карта')+'<div class="panel mission" id="checkpoint"></div>'
 }
 function duel(){
   const pool=shuffle(all()).slice(0,10);
   const players=[0,0];let turn=0;
   const go=()=>{
    const box=$('#duel');if(!box)return;
    const p=turn%2;
    if(turn===10){
     box.innerHTML=`<h2>${players.join(' : ')} · ${players[0]===players[1]?'Ничья':'Победа игрока '+(players[0]>players[1]?1:2)}</h2>${btn('again','Ещё раунд','btn primary')}`;
     box.onclick=e=>{if(e.target.dataset.m==='again')paint('duel')};return
    }
    const item=pool[turn];
    box.innerHTML=`<small>Игрок ${p+1} · Передавайте устройство после ответа</small><h2>${item[6]}</h2>${shuffle([item[7],...shuffle(all().filter(x=>x!==item)).slice(0,3).map(x=>x[7])]).map(x=>btn('pick',x,'reply')).join('')}`;
    box.onclick=e=>{if(!e.target.matches('.reply'))return;
      const ok=e.target.textContent===item[7];if(ok)players[p]++;turn++;
      box.innerHTML=`<h2>${ok?'Верно!':'Ответ · '+item[7]}</h2><p>${players.join(' : ')}</p>${btn('continue',turn===10?'Итоги':'Следующий игрок','btn primary')}`;
      box.onclick=e=>{if(e.target.dataset.m==='continue')go()}
    }
   };
   queueMicrotask(go);return header()+'<div class="panel mission" id="duel"></div>'
 }
 function notebook(){
   const items=me().texts ||= [];
   queueMicrotask(()=>{
    const input=$('#ownText'),notes=$('#myNotes');if(!input)return;
    $('#myFile').onchange=async e=>{const file=e.target.files[0];if(!file)return;if(file.size>160000)return toast('Файл больше 160 КБ');input.value=(await file.text()).slice(0,40000)};
    $('#saveText').onclick=()=>{
      const body=input.value.trim();if(!body)return;
      items.unshift({text:body,note:notes.value,lang:lang()});save();paint('notebook')
    };
    $('#notelist').onclick=e=>{
      const b=e.target.closest('button');if(!b)return;
      const i=+b.dataset.i;
      if(b.dataset.read)speak(items[i].text.slice(0,1500),items[i].lang==='jp'?'ja-JP':'en-GB',.85);
      else if(confirm('Удалить текст и заметку?')){items.splice(i,1);save();paint('notebook')}
    }
   });
   return header()+`<div class="panel mission"><h2>Мои тексты</h2><p>Вставь отрывок или открой TXT до 40 000 знаков.</p>
    <input type="file" id="myFile" accept="text/plain,.txt"><textarea id="ownText" rows="6" maxlength="40000" placeholder="Текст"></textarea><textarea id="myNotes" maxlength="2000" placeholder="Новые слова и заметки"></textarea><button class="btn primary" id="saveText">Сохранить</button></div>
    <div id="notelist">${items.map((item,i)=>item.lang!==lang()?'':`<details class="panel sectionM"><summary>${esc(item.text.slice(0,55))}…</summary><p style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(item.text)}</p><p class="muted">${esc(item.note)}</p><button class="btn" data-read="1" data-i="${i}">▶ Первые 1 500 знаков</button> <button class="btn" data-i="${i}">Удалить</button></details>`).join('')}</div>`
 }


 function practice(){
  const list=jp()?[['kana','Кана'],['kanji','Кандзи'],['draw','Пропись'],['kanji-build','Конструктор'],['jp-conj','Спряжения'],['genki','Genki I']]:[['story','Park Radio'],['en-verbs','Глаголы'],['songs','Песни'],['test','Тест уровня']];
  return `${header()}<h1>Практика</h1><div class="practices">${[['trail',label()],['studio','Разговорная практика'],['lab','Викторина дня'],['daily','План дня'],['coach','Наставник'],['duel','Дуэль на двоих'],['notebook','Мои тексты'],['exam','Экзамены'],['decks','Колоды и игры'],['vocab-check/'+lang(),'Проверка словаря'],['grammar/'+lang(),t('nav_grammar')],[jp()?'jp-reading':'reading',t('nav_reading')],['dialogues','Диалоги'],['mistakes',t('nav_mistakes')],['known','Выученные слова'],...list].map(([url,title],i)=>`<a class="panel" href="#/${url}">${icon(['learn','message','test','zap','profile','known'][i%6])}${title}</a>`).join('')}</div>`
 }
 function paint(name,p1){
  $('#app').innerHTML=`<div class="mview">${name==='duel'?duel():name==='notebook'?notebook():name==='world'?checkpoint(+p1):name==='trail'?map():name==='journey'?journey(+p1):name==='lab'?dailyQuiz():name==='locker'?shop():name==='studio'?studio():name==='coach'?coach():practice()}</div>`;window.scrollTo(0,0)
 }
 document.addEventListener('click',e=>{
  const k=e.target.closest('[data-m]')?.dataset.m;if(!k)return;
  if(k==='en'||k==='jp'){stop();glass.select(k)}
  if(k==='freeze')freeze();if(k==='lab')paint('lab');
  if(k==='phrase'){stop();me().phrase=((me().phrase||0)+1)%all().length;save();paint('studio')}
  if(k.startsWith('say:')||k.startsWith('slow:'))speak(k.slice(k.indexOf(':')+1),speech(),k.startsWith('slow')?.64:.93);
  if(k.startsWith('buy')){
   const p=me(),i=+k.slice(3);if(!p.owned.includes(i)){if(p.money<prizes[i][1])return toast('Не хватает монет. Пройди задание дня!');p.money-=prizes[i][1];p.owned.push(i)}
   p.style=i;save();paint('locker')
  }
  if(k==='restore'){
    const old=localStorage.getItem(STORE+'-backup');if(!old)return toast('Копии до импорта пока нет');
    if(confirm('Восстановить прогресс до последнего импорта?')){applyImportedData(JSON.parse(old));render()}
  }
 });
 function show(name,p1){replay=null;paint(name,p1)}
 function spot(){
   const idx=next(),pos=route().pos,limit=all().length,gate=pendingGate(),complete=pos===limit*5&&gate<0;
   return {idx,pos,limit,gate:gate>=0,complete,url:complete?'trail':gate>=0?'world/'+gate:'journey/'+idx,place:all()[idx][0],lv:levels()[Math.floor(idx/5)]}
 }
 return {home,plan,stats,settings,mountSettings,render:show,coins,label,txt,lang,spot}
})();


