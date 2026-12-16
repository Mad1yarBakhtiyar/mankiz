const radio = (() => {
  const cast = [
    ['Mia','Соседка','#f3bf94','#743d28','#6281de','#daeaff'],
    ['Sam','Музыкант','#945438','#271d26','#ed9859','#ffebd7'],
    ['Jo','Продюсер','#ffcdaf','#26233a','#8754c5','#ece2ff'],
    ['Rosa','Продавец на рынке','#ca8254','#675046','#238578','#cdf6eb'],
    ['Daniel','Сотрудник совета','#efb38a','#564032','#354679','#dce4fd']
  ];
  const levels=radioEpisodes.map(([id,title,badge,xp,text],i)=>({
    id,title,badge,xp,test:radioTests[i],scenes:text.trim().split('#').filter(Boolean).map(scene=>{
      const [head,...lines]=scene.trim().split('\n');
      const [person,name,goal]=head.split('|');
      return {person:+person,name,goal,lines:lines.map(line=>line.split('|'))};
    })
  }));
  function portrait(i) {
    const [,,skin,hair,shirt,bg]=cast[i];
    return `<svg aria-hidden="true" class="face" viewBox="0 0 80 80">
      <rect width="80" height="80" fill="${bg}"/>
      <rect x="16" y="9" width="48" height="${[59,32,52,43,30][i]}" rx="21" fill="${hair}"/>
      ${i===3?'<circle cx="40" cy="12" r="14" fill="#675046"/>':''}
      <path d="M8 82Q11 58 40 58T72 82" fill="${shirt}"/>
      <rect x="32" y="48" width="16" height="18" rx="7" fill="${skin}"/>
      <rect x="21" y="16" width="38" height="41" rx="18" fill="${skin}"/>
      <path d="${['M18 36Q16 3 44 10Q67 10 61 37L47 21Q40 33 18 36','M18 28Q11 19 20 16Q17 8 30 9Q36 0 44 7Q58 3 58 14Q69 19 60 29L54 23Q36 29 18 28','M18 31Q17 8 40 9T62 32L43 29L40 21L39 30Z','M18 36Q16 10 39 10T62 36Q47 33 40 19Q35 32 18 36','M17 29Q13 11 31 12Q42 4 61 11L57 23Q31 20 17 29'][i]}" fill="${hair}"/>
      <g fill="#282032"><circle cx="32" cy="37" r="2"/><circle cx="48" cy="37" r="2"/></g>
      <g fill="none" stroke="#432438" stroke-width="1.7" stroke-linecap="round"><path d="M35 46q5 5 10 0"/>
      ${[2,4].includes(i)?'<circle cx="32" cy="37" r="7"/><circle cx="48" cy="37" r="7"/><path d="M39 37h2"/>':''}</g></svg>`;
  }
  const state=()=>db.radioStory ||= {passed:0,paths:{},scores:{}};
  const path=(i,j)=>state().paths[i+'-'+j] ||= [];
  const done=i=>levels[i].scenes.every((s,j)=>path(i,j).length===s.lines.length);
  const link=(i,j='')=>'#/story/'+i+'/'+j;
  const tile=()=>`<a class="radio-tile" href="#/story">${portrait(0)}<div><b>Park Radio · Английский A1–C1</b><small>Сюжетные диалоги · ${state().passed} из 5 глав пройдено</small></div><strong>→</strong></a>`;
  function map(){
    return `<a class="back" href="#/dialogues">← Все диалоги</a>
      <h1>Park Radio</h1><p>Ты переезжаешь в Лондон. Знакомься с соседями, бери интервью и помоги местной радиостанции рассказать историю рынка.</p>
      <p class="muted">В каждой главе три разговора. Набери 20 из 25 в тесте, чтобы получить значок, опыт и доступ к следующей главе.</p>
      ${levels.map(({id,title,badge,xp,scenes},i)=>{
        const locked=i>state().passed,passed=i<state().passed;
        return `<section class="panel chapter ${locked?'later':''}">
          <small>${passed?'✓ Пройдено':locked?'После '+levels[i-1].id:'Текущая глава'} · ${xp} XP</small>
          <h2>${id} · ${title}</h2>
          ${scenes.map(({person,name,lines},j)=>`<a class="episode" ${!locked&&(!j||path(i,j-1).length===scenes[j-1].lines.length)?'href="'+link(i,j)+'"':''}>${portrait(person)}<div><b>${name}</b><small>${cast[person][0]} · ${cast[person][1]}</small></div><strong>${path(i,j).length===lines.length?'✓':path(i,j).length+' / '+lines.length}</strong></a>`).join('')}
          <a class="btn ${!passed?'primary':''}" ${!locked&&done(i)?'href="'+link(i,'test')+'"':'aria-disabled="true"'}>Тест ${id}${passed?' · '+(state().scores[i]||0)+'/'+(state().scale?.[i]||5):''}</a>
          <span class="award">${passed?'🏅':'☆'} ${badge}</span></section>`;
      }).join('')}`;
  }
  const back='<a class="back" href="#/story">← Все главы</a>';
  const sound=(text,person)=>`<button class="listen" data-voice="${esc(text)}" data-person="${person}" aria-label="Прослушать реплику">▶</button>`;
  let replay;
  function chat(i,j){
    const {person,name,goal,lines}=levels[i].scenes[j],answers=replay || path(i,j),n=answers.length;
    const [who,role]=cast[person];
    return `${back}<section class="panel studio-chat"><small>${levels[i].id} · Сцена ${j+1} из 3</small>
      <h2>${name}</h2><p>${goal}</p><div class="host">${portrait(person)}<div><b>${who}</b><small>${role}</small></div></div>
      ${lines.slice(0,n+1).map(([prompt,...options],k)=>{
        const text=(k?lines[k-1][answers[k-1]+1]+' ':'')+prompt;
        return `<div class="speech">${text} ${sound(text,person)}</div>`+(k<n?`<div class="speech mine">${options[answers[k]-1]}</div>`:'');
      }).join('')}
      <div id="radio-end" aria-live="polite">
      ${n<lines.length?`<small>Твой ответ · ${n+1}/3</small>`+[1,3].map(a=>`<button class="reply" data-reply="${a}">${lines[n][a]}</button>`).join(''):
      `<div class="speech">${lines[n-1][answers[n-1]+1]} ${sound(lines[n-1][answers[n-1]+1],person)}</div>
      <a class="btn primary" href="${link(i,j===2?'test':j+1)}">${j===2?'Начать тест':'Следующая сцена'} →</a><button class="btn" data-again>Переиграть</button>`}
      </div>
      <details class="freeradio"><summary>Ответить своими словами</summary>
        <p>Дополнительная практика без баллов. Если подключён ИИ, ему передаётся твоя реплика и вопрос персонажа.</p>
        <textarea maxlength="650" placeholder="Write your reply…"></textarea>
        <button class="btn" data-dictate>Микрофон</button> <button class="btn primary" data-free>Обсудить ответ</button>
        <p role="status" class="freeout"></p>
      </details></section>`;
  }
  let quiz;
  function newQuiz(i){
    const {id,test}=levels[i];
    const pool=MANKIZ_OXFORD.words.filter(w=>w[2]===id);
    const words=shuffle(pool).slice(0,14).map(w=>{
      const distract=shuffle([...new Set(pool.map(x=>x[4]))].filter(x=>x!==w[4])).slice(0,2);
      return ['Что означает «'+w[0]+'»?',w[4],...distract,w[5]+' — '+w[6]];
    });
    const gr=shuffle(MANKIZ_GRAMMAR_EN.lessons.filter(l=>l.level===id)).slice(0,6).map(l=>{
      const q=l.quiz;
      return [q.q,q.opts[q.ans],...shuffle(q.opts.filter((_,k)=>k!==q.ans)).slice(0,2),q.note||l.explain];
    });
    return shuffle([...test,...words,...gr]);
  }
  function exam(i){
    const {id,xp,badge}=levels[i];
    const test=quiz?.i===i?quiz.test:newQuiz(i);
    if(quiz?.i!==i) quiz={i,test,answers:[],order:test.map(()=>{const a=[1,2,3];for(let k=2;k;k--){const r=Math.floor(Math.random()*(k+1));[a[k],a[r]]=[a[r],a[k]]}return a})};
    const n=quiz.answers.length;
    if(n<test.length) return `${back}<section class="panel chapter"><small>Тест ${id} · ${n+1} из 25 · Нужно 20 верных ответов</small><h2>${esc(test[n][0])}</h2>
      ${quiz.order[n].map(a=>`<button class="reply" data-answer="${a}">${esc(test[n][a])}</button>`).join('')}</section>`;
    const score=quiz.answers.filter(a=>a===1).length,passed=score>=20;
    return `${back}<section class="panel chapter"><h2>${id} · ${score} / 25</h2>
    ${passed?`<h3>🏅 ${badge} · ${quiz.fresh?'+'+xp+' XP':'Награда уже получена'}</h3>
    <p>${i===4?'Сезон завершён. Роза выходит в эфир со своей передачей, а ты становишься редактором Park Radio.': 'Открыта глава «'+levels[i+1].title+'».'}</p>
    <a class="btn primary" href="${i===4?'#/story':link(i+1,0)}">${i===4?'Мои награды':'Перейти на '+levels[i+1].id} →</a>`:'<p>Нужно 20 правильных ответов. Разбери ошибки и попробуй ещё раз.</p>'}
    <button class="btn" data-retry>Повторить тест</button>
    ${test.map(([q,key,b,c,why],k)=>`<div class="review-radio"><b>${quiz.answers[k]===1?'✓':'✗'} ${q}</b><p>Твой ответ — ${test[k][quiz.answers[k]]}</p>${quiz.answers[k]!==1?'<p>Верно — '+key+'</p>':''}<small>${why}</small></div>`).join('')}</section>`;
  }
  function show(level,part,follow=false){
    if(!follow)replay=null;
    const i=Number(level),j=Number(part),area=$('#app');
    const open=levels[i]&&i<=state().passed;
    const testing=open&&part==='test'&&done(i);
    if(!testing) quiz=null;
    const playing=open&&levels[i].scenes[j]&&(!j||path(i,j-1).length===levels[i].scenes[j-1].lines.length);
    area.innerHTML='<div class="radio-wrap">'+(testing?exam(i):playing?chat(i,j):map())+'</div>';
    const root=area.firstElementChild;
    root.onclick=async e=>{
      const b=e.target.closest('button');
      if(!b)return;
      if(b.hasAttribute('data-dictate'))return startSpeechRec('en-GB',{onError:toast,onResult:a=>root.querySelector('textarea').value=a[0]||''});
      if(b.hasAttribute('data-free')){
        const text=root.querySelector('textarea').value.trim(),out=root.querySelector('.freeout');
        if(!text)return toast('Введи реплику');
        const scene=levels[i].scenes[j],line=scene.lines[Math.min((replay||path(i,j)).length,scene.lines.length-1)];
        const prompt='Play '+cast[scene.person][0]+' at CEFR '+levels[i].id+'. You asked: '+line[0]+' The learner replied: '+text+' Respond in character in English. Give a short correction in Russian.';
        b.disabled=true;out.textContent='…';
        try{
          if(location.protocol==='file:')throw Error();
          const resp=await fetch('/api/tutor',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({prompt})});
          if(!resp.ok)throw Error();
          out.textContent=(await resp.json()).reply
        }catch{out.textContent='ИИ не подключён. Сравни свою реплику с образцом: '+line[1]}
        finally{b.disabled=false}
        return
      }
      if(b.dataset.voice){
        const voices=window.speechSynthesis?.getVoices().filter(v=>v.lang.startsWith('en'))||[];
        if(!voices.length)return speak(b.dataset.voice,'en-GB',i<2?.83:.98);
        const line=new SpeechSynthesisUtterance(b.dataset.voice),person=+b.dataset.person;
        line.voice=voices[person%voices.length];line.lang=line.voice.lang;line.rate=i<2?.82:.96;line.pitch=[1.08,.92,1,.96,.87][person];
        speechSynthesis.cancel();speechSynthesis.speak(line);return
      }
      if(b.dataset.reply){
        const a=replay || path(i,j);
        a.push(+b.dataset.reply);
        if(!replay && a.length===levels[i].scenes[j].lines.length)bumpDaily('dialogue');
        else save();
      }else if(b.hasAttribute("data-again")){replay=[];}else if(b.dataset.answer){
        const [question,right,a,c,why]=quiz.test[quiz.answers.length];
        if(+b.dataset.answer!==1){
          const opts=shuffle([right,a,c]);logMistake({key:'story:'+question,q:question,kind:'story',ru:right,opts,ans:opts.indexOf(right),note:why});
        }
        quiz.answers.push(+b.dataset.answer);
        if(quiz.answers.length===25){
          const score=quiz.answers.filter(v=>v===1).length;
          state().scale ||= {};
          state().scores[i]=Math.max(state().scale[i]===25?state().scores[i]||0:0,score);
          state().scale[i]=25;
          (db.examHistory ||= []).push({date:dateKey(),name:'Park Radio '+levels[i].id,score:4*score});
          if(score)bumpDaily('exam');
          if(score>=20&&state().passed===i){
            state().passed++;quiz.fresh=true;moki.coins(25);addXp(levels[i].xp);
          }else save();
        }
      }else if(b.hasAttribute('data-retry'))quiz=null;
      else return;
      show(level,part,true);
    };
    if(replay && !replay.length)window.scrollTo(0,0);
    else if(playing&&(follow||path(i,j).length))$('#radio-end').scrollIntoView({block:'nearest'});
    if(testing&&follow)window.scrollTo(0,0);
  }
  window.addEventListener("hashchange",()=>{quiz=null;replay=null});
  return {show,tile};
})();
