/* ================== MankiZ Trainers (v18):
   1. JP Verb & Adjective Conjugation Trainer (#/jp-conj)
   2. Canvas Writing Practice for Kanji & Kana (#/draw)
   3. Listening & Interactive Dialogues EN+JP (#/dialogues)
   4. Mock Exams JLPT N5-N2 & EN A1-B2 + JP Level Test (#/exam)
   5. EN Irregular & Phrasal Verbs Trainer (#/en-verbs)
   6. Smart Daily Plan «План на сегодня» (#/daily)
   ================== */

function trKk() { return typeof gramLang === 'function' && gramLang() === 'kk'; }
function trPick(ru, kk) { return trKk() && kk ? kk : ru; }

function dailyState() {
  db.dailyPlan ||= {};
  const k = dateKey();
  db.dailyPlan[k] ||= { conj: 0, draw: 0, dialogue: 0, verbs: 0, exam: 0, bonusClaimed: false };
  return db.dailyPlan[k];
}
function bumpDaily(field, n = 1) {
  const d = dailyState();
  d[field] = (d[field] || 0) + n;
  save();
}

/* =========================================================================
   1. ЯПОНСКИЕ СПРЯЖЕНИЯ ГЛАГОЛОВ И ПРИЛАГАТЕЛЬНЫХ (#/jp-conj)
   ========================================================================= */
const JP_CONJ_WORDS = [
  // Ichidan (ru)
  { w: '食べる', r: 'たべる', t: 'ru', ru: 'есть', kk: 'жеу' },
  { w: '見る', r: 'みる', t: 'ru', ru: 'смотреть', kk: 'қарау, көру' },
  { w: '寝る', r: 'ねる', t: 'ru', ru: 'спать', kk: 'ұйықтау' },
  { w: '起きる', r: 'おきる', t: 'ru', ru: 'просыпаться', kk: 'ояну' },
  { w: '開ける', r: 'あける', t: 'ru', ru: 'открывать', kk: 'ашу' },
  { w: '閉める', r: 'しめる', t: 'ru', ru: 'закрывать', kk: 'жабу' },
  { w: '教える', r: 'おしえる', t: 'ru', ru: 'учить, объяснять', kk: 'үйрету' },
  { w: '覚える', r: 'おぼえる', t: 'ru', ru: 'запоминать', kk: 'жаттау' },
  { w: '忘れる', r: 'わすれる', t: 'ru', ru: 'забывать', kk: 'ұмыту' },
  { w: '調べる', r: 'しらべる', t: 'ru', ru: 'проверять, искать', kk: 'тексеру' },
  { w: '考える', r: 'かんがえる', t: 'ru', ru: 'думать', kk: 'ойлау' },
  { w: '続ける', r: 'つづける', t: 'ru', ru: 'продолжать', kk: 'жалғастыру' },
  // Godan (u)
  { w: '買う', r: 'かう', t: 'u', ru: 'покупать', kk: 'сатып алу' },
  { w: '会う', r: 'あう', t: 'u', ru: 'встречаться', kk: 'кездесу' },
  { w: '言う', r: 'いう', t: 'u', ru: 'говорить', kk: 'айту' },
  { w: '使う', r: 'つかう', t: 'u', ru: 'использовать', kk: 'қолдану' },
  { w: '書く', r: 'かく', t: 'u', ru: 'писать', kk: 'жазу' },
  { w: '聞く', r: 'きく', t: 'u', ru: 'слушать, спрашивать', kk: 'тыңдау, сұрау' },
  { w: '働く', r: 'はたらく', t: 'u', ru: 'работать', kk: 'жұмыс істеу' },
  { w: '泳ぐ', r: 'およぐ', t: 'u', ru: 'плавать', kk: 'жүзу' },
  { w: '急ぐ', r: 'いそぐ', t: 'u', ru: 'торопиться', kk: 'асығу' },
  { w: '話す', r: 'はなす', t: 'u', ru: 'разговаривать', kk: 'сөйлесу' },
  { w: '出す', r: 'だす', t: 'u', ru: 'доставать, сдавать', kk: 'шығару, тапсыру' },
  { w: '待つ', r: 'まつ', t: 'u', ru: 'ждать', kk: 'күту' },
  { w: '持つ', r: 'もつ', t: 'u', ru: 'держать, иметь', kk: 'ұстау' },
  { w: '立つ', r: 'たつ', t: 'u', ru: 'стоять, вставать', kk: 'тұру' },
  { w: '死ぬ', r: 'しぬ', t: 'u', ru: 'умирать', kk: 'өлу' },
  { w: '遊ぶ', r: 'あそぶ', t: 'u', ru: 'играть, гулять', kk: 'ойнау, қыдыру' },
  { w: '呼ぶ', r: 'よぶ', t: 'u', ru: 'звать', kk: 'шақыру' },
  { w: '読む', r: 'よむ', t: 'u', ru: 'читать', kk: 'оқу' },
  { w: '飲む', r: 'のむ', t: 'u', ru: 'пить', kk: 'ішу' },
  { w: '休む', r: 'やすむ', t: 'u', ru: 'отдыхать', kk: 'демалу' },
  { w: '帰る', r: 'かえる', t: 'u', ru: 'возвращаться домой', kk: 'үйге қайту' },
  { w: '作る', r: 'つくる', t: 'u', ru: 'делать, готовить', kk: 'жасау, пісіру' },
  { w: '走る', r: 'はしる', t: 'u', ru: 'бежать', kk: 'жүгіру' },
  { w: '取る', r: 'とる', t: 'u', ru: 'брать', kk: 'алу' },
  { w: '分かる', r: 'わかる', t: 'u', ru: 'понимать', kk: 'түсіну' },
  // Irregular
  { w: '行く', r: 'いく', t: 'iku', ru: 'идти, ехать', kk: 'бару' },
  { w: 'する', r: 'する', t: 'suru', ru: 'делать', kk: 'істеу' },
  { w: '勉強する', r: 'べんきょうする', t: 'suru', ru: 'учиться', kk: 'оқу, оқып үйрену' },
  { w: '来る', r: 'くる', t: 'kuru', ru: 'приходить', kk: 'келу' },
  // i-adjectives
  { w: '高い', r: 'たかい', t: 'i', ru: 'высокий, дорогой', kk: 'биік, қымбат' },
  { w: '安い', r: 'やすい', t: 'i', ru: 'дешёвый', kk: 'арзан' },
  { w: '新しい', r: 'あたらしい', t: 'i', ru: 'новый', kk: 'жаңа' },
  { w: 'おいしい', r: 'おいしい', t: 'i', ru: 'вкусный', kk: 'дәмді' },
  { w: '寒い', r: 'さむい', t: 'i', ru: 'холодный', kk: 'суық' },
  { w: '忙しい', r: 'いそがしい', t: 'i', ru: 'занятой', kk: 'қолы бос емес' },
  { w: 'いい', r: 'いい', t: 'ii', ru: 'хороший', kk: 'жақсы' },
  // na-adjectives
  { w: '静か', r: 'しずか', t: 'na', ru: 'тихий, спокойный', kk: 'тыныш' },
  { w: '元気', r: 'げんき', t: 'na', ru: 'бодрый, здоровый', kk: 'сергек, дені сау' },
  { w: '便利', r: 'べんり', t: 'na', ru: 'удобный', kk: 'ыңғайлы' },
  { w: 'きれい', r: 'きれい', t: 'na', ru: 'красивый, чистый', kk: 'әдемі, таза' },
  { w: '好き', r: 'すき', t: 'na', ru: 'любимый', kk: 'сүйікті' },
];

const JP_CONJ_FORMS = [
  { id: 'masu', name: 'ます (вежливая)', nameKk: 'ます (сыпайы)', verbOnly: true },
  { id: 'te', name: 'て-форма', nameKk: 'て-формасы', verbOnly: false },
  { id: 'ta', name: 'た (прошедшая)', nameKk: 'た (өткен шақ)', verbOnly: false },
  { id: 'nai', name: 'ない (отрицание)', nameKk: 'ない (болымсыз)', verbOnly: false },
  { id: 'nakatta', name: 'なかった (прош. отр.)', nameKk: 'なかった (өткен бол.)', verbOnly: false },
  { id: 'potential', name: '可能 (могу сделать)', nameKk: '可能 (істей аламын)', verbOnly: true },
  { id: 'passive', name: '受身 (пассивная)', nameKk: '受身 (ырықсыз етіс)', verbOnly: true },
];

const GODAN_I = { う: 'い', く: 'き', ぐ: 'ぎ', す: 'し', つ: 'ち', ぬ: 'に', ぶ: 'び', む: 'み', る: 'り' };
const GODAN_A = { う: 'わ', く: 'か', ぐ: 'が', す: 'さ', つ: 'た', ぬ: 'な', ぶ: 'ば', む: 'ま', る: 'ら' };
const GODAN_E = { う: 'え', く: 'け', ぐ: 'げ', す: 'せ', つ: 'て', ぬ: 'ね', ぶ: 'べ', む: 'め', る: 'れ' };
const GODAN_TE = { う: 'って', つ: 'って', る: 'って', む: 'んで', ぶ: 'んで', ぬ: 'んで', く: 'いて', ぐ: 'いで', す: 'して' };
const GODAN_TA = { う: 'った', つ: 'った', る: 'った', む: 'んだ', ぶ: 'んだ', ぬ: 'んだ', く: 'いた', ぐ: 'いだ', す: 'した' };

function conjugateJp(item, formId) {
  const r = item.r;
  const stem = r.slice(0, -1);
  const last = r.slice(-1);
  if (item.t === 'ii') {
    const map = { te: 'よくて', ta: 'よかった', nai: 'よくない', nakatta: 'よくなかった' };
    return { ans: map[formId] || r, rule: 'Исключение いい → основа よ- (よくない, よかった, よくて).', ruleKk: 'Ерекшелік いい → түбірі よ- (よくない, よかった, よくて).' };
  }
  if (item.t === 'i') {
    const map = { te: stem + 'くて', ta: stem + 'かった', nai: stem + 'くない', nakatta: stem + 'くなかった' };
    return { ans: map[formId] || r, rule: 'い-прилагательное: убираем い и добавляем くて / かった / くない / くなかった.', ruleKk: 'い-сын есім: い алынып, くて / かった / くない / くなかった жалғанады.' };
  }
  if (item.t === 'na') {
    const map = { te: r + 'で', ta: r + 'だった', nai: r + 'じゃない', nakatta: r + 'じゃなかった' };
    return { ans: map[formId] || r, rule: 'な-прилагательное: к основе добавляем で / だった / じゃない / じゃなかった.', ruleKk: 'な-сын есім: түбірге で / だった / じゃない / じゃなかった жалғанады.' };
  }
  if (item.t === 'suru') {
    const pre = r.slice(0, -2);
    const map = { masu: pre + 'します', te: pre + 'して', ta: pre + 'した', nai: pre + 'しない', nakatta: pre + 'しなかった', potential: pre + 'できる', passive: pre + 'される' };
    return { ans: map[formId], rule: 'Неправильный глагол する → します / して / した / しない / できる / される.', ruleKk: 'Бұрыс етістік する → します / して / した / しない / できる / される.' };
  }
  if (item.t === 'kuru') {
    const map = { masu: 'きます', te: 'きて', ta: 'きた', nai: 'こない', nakatta: 'こなかった', potential: 'こられる', passive: 'こられる' };
    return { ans: map[formId], rule: 'Неправильный глагол 来る (くる) → きます / きて / きた / こない / こられる.', ruleKk: 'Бұрыс етістік 来る (くる) → きます / きて / きた / こない / こられる.' };
  }
  if (item.t === 'iku') {
    const map = { masu: 'いきます', te: 'いって', ta: 'いった', nai: 'いかない', nakatta: 'いかなかった', potential: 'いける', passive: 'いかれる' };
    return { ans: map[formId], rule: 'Исключение 行く (いく): в て/た-форме даёт いって / いった (не いいて!).', ruleKk: 'Ерекшелік 行く (いく): て/た-формасы いって / いった болады.' };
  }
  if (item.t === 'ru') {
    const map = { masu: stem + 'ます', te: stem + 'て', ta: stem + 'た', nai: stem + 'ない', nakatta: stem + 'なかった', potential: stem + 'られる', passive: stem + 'られる' };
    return { ans: map[formId], rule: 'Глагол 2-й группы (итидан, -る): убираем る и добавляем ます / て / た / ない / られる.', ruleKk: '2-топ етістігі (итидан, -る): る алынып, ます / て / た / ない / られる жалғанады.' };
  }
  // Godan (u)
  const map = {
    masu: stem + GODAN_I[last] + 'ます',
    te: stem + GODAN_TE[last],
    ta: stem + GODAN_TA[last],
    nai: stem + GODAN_A[last] + 'ない',
    nakatta: stem + GODAN_A[last] + 'なかった',
    potential: stem + GODAN_E[last] + 'る',
    passive: stem + GODAN_A[last] + 'れる',
  };
  return {
    ans: map[formId],
    rule: `Глагол 1-й группы (годан, -${last}): слог ${last} меняется по ряду (${GODAN_I[last]}/${GODAN_A[last]}/${GODAN_E[last]}, て-форма: ${GODAN_TE[last]}).`,
    ruleKk: `1-топ етістігі (годан, -${last}): ${last} буыны қатар бойынша өзгереді (${GODAN_I[last]}/${GODAN_A[last]}/${GODAN_E[last]}, て-форма: ${GODAN_TE[last]}).`,
  };
}

let jpConj = { form: 'all', mode: 'choice', q: null, score: 0, total: 0, streak: 0, picked: null, typed: '' };

function nextJpConjQ() {
  const formPool = jpConj.form === 'all' ? JP_CONJ_FORMS : JP_CONJ_FORMS.filter(f => f.id === jpConj.form);
  const f = formPool[Math.floor(Math.random() * formPool.length)];
  const wordPool = f.verbOnly ? JP_CONJ_WORDS.filter(x => !['i', 'ii', 'na'].includes(x.t)) : JP_CONJ_WORDS;
  const item = wordPool[Math.floor(Math.random() * wordPool.length)];
  const res = conjugateJp(item, f.id);
  // Build 3 plausible distractors
  const distSet = new Set([res.ans]);
  const altForms = JP_CONJ_FORMS.filter(x => x.id !== f.id && (!x.verbOnly || !['i', 'ii', 'na'].includes(item.t)));
  for (const af of shuffle(altForms)) {
    const cand = conjugateJp(item, af.id).ans;
    if (cand && !distSet.has(cand)) distSet.add(cand);
    if (distSet.size >= 4) break;
  }
  while (distSet.size < 4) {
    const rw = wordPool[Math.floor(Math.random() * wordPool.length)];
    const cand = conjugateJp(rw, f.id).ans;
    if (cand && !distSet.has(cand)) distSet.add(cand);
  }
  const opts = shuffle([...distSet]);
  jpConj.q = { item, form: f, ans: res.ans, rule: res.rule, ruleKk: res.ruleKk, opts, ansIdx: opts.indexOf(res.ans) };
  jpConj.picked = null;
  jpConj.typed = '';
}

function renderJpConj() {
  const app = $('#app');
  if (!jpConj.q) nextJpConjQ();
  const q = jpConj.q;
  const done = jpConj.picked !== null;
  const isOk = done && jpConj.picked === 'ok';
  const rmAns = typeof kanaToRomaji === 'function' ? kanaToRomaji(q.ans) : '';

  app.innerHTML = `
  <a href="#/library" class="back">← ${esc(t('nav_learn'))}</a>
  <div class="row-between">
    <div>
      <h1>⚡ ${trPick('Спряжение японских глаголов', 'Жапон етістіктерінің жіктелуі')}</h1>
      <div class="muted">${trPick('Формы ます, て, た, ない, потенциальная, пассивная и прилагательные', 'ます, て, た, ない, мүмкіндік, ырықсыз етіс және сын есімдер')}</div>
    </div>
    ${typeof grLangToggleHtml === 'function' ? grLangToggleHtml() : ''}
  </div>

  <div class="conj-bar">
    <div class="lvl-switch">
      <button class="lvl-tab ${jpConj.form === 'all' ? 'active' : ''}" data-act="conj-form" data-f="all">${trPick('Все формы', 'Барлығы')}</button>
      ${JP_CONJ_FORMS.map(f => `<button class="lvl-tab ${jpConj.form === f.id ? 'active' : ''}" data-act="conj-form" data-f="${f.id}">${esc(f.id === 'potential' ? '可能' : f.id === 'passive' ? '受身' : f.id)}</button>`).join('')}
    </div>
    <div class="lvl-switch">
      <button class="lvl-tab ${jpConj.mode === 'choice' ? 'active' : ''}" data-act="conj-mode" data-m="choice">4 варианта</button>
      <button class="lvl-tab ${jpConj.mode === 'type' ? 'active' : ''}" data-act="conj-mode" data-m="type">⌨️ Ввод</button>
    </div>
  </div>

  <div class="conj-stats">
    <span>✅ ${jpConj.score} / ${jpConj.total}</span>
    <span>🔥 ${trPick('Серия', 'Қатар')}: ${jpConj.streak}</span>
    <span>${trPick('Сегодня', 'Бүгін')}: ${dailyState().conj || 0}</span>
  </div>

  <div class="flashcard game-card">
    <div class="badge new">${esc(trPick(q.form.name, q.form.nameKk))}</div>
    <div class="kanji-quiz-big" style="font-size:2.4rem;margin:10px 0 4px">${esc(q.item.w)} <button class="icon-btn" data-act="speak-text" data-t="${esc(q.item.w)}" data-lang="ja-JP">🔊</button></div>
    <div class="muted">${esc(q.item.r)} · ${esc(trPick(q.item.ru, q.item.kk))}</div>
  </div>

  ${jpConj.mode === 'choice' ? `
    <div class="options">
      ${q.opts.map((o, idx) => {
        let cls = '';
        if (done) cls = idx === q.ansIdx ? 'correct' : (jpConj.picked === idx ? 'wrong' : 'dim');
        return `<button class="opt ${cls}" data-act="conj-pick" data-i="${idx}" ${done ? 'disabled' : ''}>
          <kbd>${idx + 1}</kbd> ${esc(o)} ${typeof kanaToRomaji === 'function' ? `<span class="muted" style="margin-left:auto;font-size:.82rem">${esc(kanaToRomaji(o))}</span>` : ''}
        </button>`;
      }).join('')}
    </div>
  ` : `
    <div class="conj-type-box">
      <input id="conj-input" placeholder="${trPick('Введите хираганой или ромадзи (напр. たべて или tabete)…', 'Хираганамен немесе ромадзимен жазыңыз…')}" value="${esc(jpConj.typed)}" ${done ? 'disabled' : ''}>
      ${!done ? `<button class="btn primary" data-act="conj-check">${trPick('Проверить', 'Тексеру')}</button>` : ''}
    </div>
  `}

  ${done ? `
    <div class="gr-formula-box" style="margin-top:14px;border-color:${isOk ? 'var(--ok)' : 'var(--bad)'}">
      <div class="gr-box-label">${isOk ? '✅ Верно! +6 XP' : `❌ Ответ: ${esc(q.ans)} (${esc(rmAns)})`} <button class="icon-btn" data-act="speak-text" data-t="${esc(q.ans)}" data-lang="ja-JP">🔊</button></div>
      <div style="font-size:.92rem">${esc(trPick(q.rule, q.ruleKk))}</div>
    </div>
    <div class="answer-bar"><button class="btn primary big" data-act="conj-next">${esc(t('next'))}</button></div>
  ` : ''}`;

  const inp = $('#conj-input');
  if (inp && !done) {
    inp.focus();
    inp.onkeydown = e => { if (e.key === 'Enter') trainerActions['conj-check'](); };
  }
  enhanceButtons(app);
}

/* =========================================================================
   2. ПРОПИСЬ КАНДЗИ И КАНЫ НА CANVAS (#/draw)
   ========================================================================= */
let drawState = { set: 'hira', idx: 0, ghost: true, strokes: [], curStroke: null, drawing: false, doneCount: 0 };

function drawPool() {
  if (drawState.set === 'hira') {
    return (typeof HIRAGANA !== 'undefined' ? HIRAGANA.flat().filter(Boolean) : [['あ', 'a'], ['い', 'i'], ['う', 'u'], ['え', 'e'], ['お', 'o']]).map(([ch, rm]) => ({ ch, sub: rm, tr: 'Хирагана' }));
  }
  if (drawState.set === 'kata') {
    return (typeof KATAKANA !== 'undefined' ? KATAKANA.flat().filter(Boolean) : [['ア', 'a'], ['イ', 'i'], ['ウ', 'u']]).map(([ch, rm]) => ({ ch, sub: rm, tr: 'Катакана' }));
  }
  const lvl = drawState.set; // N5, N4, N3, N2
  const items = (window.MANKIZ_KANJI_N5?.items || []).filter(x => (x.level || 'N5') === lvl);
  return items.map(k => ({ ch: k.k, sub: k.romaji, tr: trPick(k.ru, k.kk), strokes: k.strokes }));
}

function renderDraw(targetSet, targetChar) {
  const app = $('#app');
  if (targetSet && ['hira', 'kata', 'N5', 'N4', 'N3', 'N2'].includes(targetSet)) {
    drawState.set = targetSet;
    drawState.idx = 0;
  }
  const pool = drawPool();
  if (targetChar) {
    const dec = decodeURIComponent(targetChar);
    const found = pool.findIndex(x => x.ch === dec);
    if (found >= 0) drawState.idx = found;
    else {
      // Search across all kanji levels
      const allK = window.MANKIZ_KANJI_N5?.items || [];
      const hit = allK.find(x => x.k === dec);
      if (hit) {
        drawState.set = hit.level || 'N5';
        const p2 = drawPool();
        const f2 = p2.findIndex(x => x.ch === dec);
        drawState.idx = f2 >= 0 ? f2 : 0;
      }
    }
  }
  const list = drawPool();
  if (drawState.idx >= list.length) drawState.idx = 0;
  const cur = list[drawState.idx] || { ch: 'あ', sub: 'a', tr: '' };
  drawState.strokes = [];

  app.innerHTML = `
  <a href="#/library" class="back">← ${esc(t('nav_learn'))}</a>
  <div class="row-between">
    <div>
      <h1>✍️ ${trPick('Пропись кандзи и каны', 'Кандзи мен кана жазу')}</h1>
      <div class="muted">${trPick('Рисуйте пальцем или мышкой по трафарету или по памяти', 'Саусақпен немесе тышқанмен үлгі бойынша немесе жатқа жазыңыз')}</div>
    </div>
    <div class="lvl-switch">
      ${[['hira', 'あ Хирагана'], ['kata', 'ア Катакана'], ['N5', 'N5'], ['N4', 'N4'], ['N3', 'N3'], ['N2', 'N2']].map(([id, lbl]) =>
        `<button class="lvl-tab ${drawState.set === id ? 'active' : ''}" data-act="draw-set" data-s="${id}">${lbl}</button>`
      ).join('')}
    </div>
  </div>

  <div class="draw-layout">
    <div class="draw-pad-col">
      <div class="draw-char-head">
        <div>
          <span class="draw-char-big">${esc(cur.ch)}</span>
          <span class="muted" style="margin-left:10px">${esc(cur.sub)} — <b>${esc(cur.tr)}</b>${cur.strokes ? ` · ${cur.strokes} черт` : ''}</span>
        </div>
        <button class="btn small" data-act="speak-text" data-t="${esc(cur.ch)}" data-lang="ja-JP">🔊</button>
      </div>
      <div class="draw-canvas-wrap">
        <div class="draw-grid-bg" aria-hidden="true"></div>
        ${drawState.ghost ? `<div class="draw-ghost" aria-hidden="true">${esc(cur.ch)}</div>` : ''}
        <canvas id="draw-canvas" width="320" height="320"></canvas>
      </div>
      <div class="draw-tools">
        <button class="btn small" data-act="draw-undo">↩ Отменить черту</button>
        <button class="btn small" data-act="draw-clear">🗑 Очистить</button>
        <button class="btn small ${drawState.ghost ? 'primary' : ''}" data-act="draw-ghost">${drawState.ghost ? '👁 Трафарет вкл' : '🙈 По памяти'}</button>
        <button class="btn primary small" data-act="draw-done">✓ Готово → Дальше (+5 XP)</button>
      </div>
    </div>

    <div class="draw-picker-col panel">
      <div class="row-between" style="margin-bottom:10px">
        <b>${trPick('Выбор знака', 'Таңбаны таңдау')} (${drawState.idx + 1}/${list.length})</b>
        <span class="badge review">✍️ ${drawState.doneCount}</span>
      </div>
      <div class="draw-char-strip">
        ${list.slice(0, 120).map((it, idx) =>
          `<button class="draw-chip ${idx === drawState.idx ? 'active' : ''}" data-act="draw-pick" data-i="${idx}">${esc(it.ch)}</button>`
        ).join('')}
      </div>
    </div>
  </div>`;

  mountDrawCanvas();
  enhanceButtons(app);
}

function redrawCanvas() {
  const cv = $('#draw-canvas');
  if (!cv || !cv.getContext) return;
  const ctx = cv.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, cv.width, cv.height);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 10;
  ctx.strokeStyle = document.documentElement.dataset.theme === 'light' ? '#06525C' : '#2DD4BF';
  for (const stroke of drawState.strokes) {
    if (!stroke.length) continue;
    ctx.beginPath();
    ctx.moveTo(stroke[0].x, stroke[0].y);
    for (let i = 1; i < stroke.length; i++) ctx.lineTo(stroke[i].x, stroke[i].y);
    ctx.stroke();
  }
}

function mountDrawCanvas() {
  const cv = $('#draw-canvas');
  if (!cv || !cv.addEventListener) return;
  const pt = e => {
    const r = cv.getBoundingClientRect ? cv.getBoundingClientRect() : { left: 0, top: 0, width: 320, height: 320 };
    const cx = (e.touches ? e.touches[0].clientX : e.clientX) - r.left;
    const cy = (e.touches ? e.touches[0].clientY : e.clientY) - r.top;
    return { x: cx * (cv.width / (r.width || 320)), y: cy * (cv.height / (r.height || 320)) };
  };
  const start = e => {
    e.preventDefault();
    drawState.drawing = true;
    const s = [pt(e)];
    drawState.curStroke = s;
    drawState.strokes.push(s);
    redrawCanvas();
  };
  const move = e => {
    if (!drawState.drawing || !drawState.curStroke) return;
    e.preventDefault();
    drawState.curStroke.push(pt(e));
    redrawCanvas();
  };
  const end = () => { drawState.drawing = false; drawState.curStroke = null; };
  cv.addEventListener('pointerdown', start);
  cv.addEventListener('pointermove', move);
  cv.addEventListener('pointerup', end);
  cv.addEventListener('pointerleave', end);
}

/* =========================================================================
   3. АУДИРОВАНИЕ И ЖИВЫЕ ДИАЛОГИ EN + JP (#/dialogues)
   ========================================================================= */
let dlgFilter = { lang: 'all' };
let dlgOpen = { id: null, tab: 'listen', hideText: false, showTr: false, speed: 1, playing: -1, quizPicked: {}, rpIdx: 0, rpPicked: null, rpScore: 0 };

function dialoguesData() { return window.MANKIZ_DIALOGUES || []; }
function dlgDoneMap() { db.dialoguesDone ||= {}; return db.dialoguesDone; }
function isDlgDone(id) { return Boolean(dlgDoneMap()[id]); }

function renderDialoguesList() {
  const app = $('#app');
  const all = dialoguesData();
  const list = dlgFilter.lang === 'all' ? all : all.filter(x => x.lang === dlgFilter.lang);
  const done = all.filter(x => isDlgDone(x.id)).length;
  app.innerHTML = `
  <a href="#/library" class="back">← ${esc(t('nav_learn'))}</a>
  ${radio.tile()}
  <div class="row-between">
    <div>
      <h1>🎧 ${trPick('Аудирование и живые диалоги', 'Тыңдалым және тірі диалогтар')}</h1>
      <div class="muted">${trPick('Слушайте диалоги без текста, отвечайте на вопросы и тренируйте ролевые реплики', 'Мәтінсіз тыңдаңыз, сұрақтарға жауап беріңіз және рөлдік диалогтарды жаттықтырыңыз')}</div>
    </div>
    <div class="btns">
      ${typeof grLangToggleHtml === 'function' ? grLangToggleHtml() : ''}
      <div class="lvl-switch">
        <button class="lvl-tab ${dlgFilter.lang === 'all' ? 'active' : ''}" data-act="dlg-lang" data-l="all">Все (${all.length})</button>
        <button class="lvl-tab ${dlgFilter.lang === 'en' ? 'active' : ''}" data-act="dlg-lang" data-l="en">🇬🇧 English</button>
        <button class="lvl-tab ${dlgFilter.lang === 'jp' ? 'active' : ''}" data-act="dlg-lang" data-l="jp">🇯🇵 日本語</button>
      </div>
    </div>
  </div>
  <section class="goal-card gr-hero">
    <div class="goal-head"><div class="goal-title">🎧 ${trPick('Пройдено диалогов', 'Өтілген диалогтар')}: <b>${done}</b> / <b>${all.length}</b></div></div>
    <div class="goal-bar"><div style="width:${all.length ? Math.round((done / all.length) * 100) : 0}%"></div></div>
  </section>
  <div class="gr-grid">
    ${list.map(d => `
      <a class="gr-card ${isDlgDone(d.id) ? 'is-done' : ''}" href="#/dialogue/${d.id}">
        <div class="gr-card-top">
          <span class="gr-num">${esc(d.icon)} ${d.lang === 'jp' ? '🇯🇵' : '🇬🇧'} ${esc(d.level)}</span>
          <span class="badge ${isDlgDone(d.id) ? 'review' : 'new'}">${isDlgDone(d.id) ? '✓ Пройден' : `${d.lines.length} реплик`}</span>
        </div>
        <div class="gr-jp" style="font-size:1.05rem">${esc(trPick(d.title, d.titleKk))}</div>
        <div class="gr-meaning">${esc(trPick(d.scene, d.sceneKk))}</div>
      </a>`).join('')}
  </div>`;
  enhanceButtons(app);
}

function playDialogueAll(d) {
  if (!window.speechSynthesis || !d?.lines?.length) return;
  try { speechSynthesis.cancel(); } catch {}
  const langCode = d.lang === 'jp' ? 'ja-JP' : 'en-US';
  let i = 0;
  const next = () => {
    if (i >= d.lines.length || dlgOpen.id !== d.id) { dlgOpen.playing = -1; return; }
    dlgOpen.playing = i;
    const u = new SpeechSynthesisUtterance(d.lines[i].text);
    u.lang = langCode;
    u.rate = dlgOpen.speed || 1;
    u.onend = () => { i++; next(); };
    try { speechSynthesis.speak(u); } catch {}
  };
  next();
}

function renderDialoguePage(id) {
  const app = $('#app');
  const d = dialoguesData().find(x => x.id === Number(id));
  if (!d) { location.hash = '#/dialogues'; return; }
  if (dlgOpen.id !== d.id) {
    dlgOpen = { id: d.id, tab: 'listen', hideText: false, showTr: false, speed: 1, playing: -1, quizPicked: {}, rpIdx: 0, rpPicked: null, rpScore: 0 };
  }
  const langCode = d.lang === 'jp' ? 'ja-JP' : 'en-US';
  const done = isDlgDone(d.id);

  app.innerHTML = `
  <div class="study-top">
    <a href="#/dialogues" class="back">← ${trPick('Все диалоги', 'Барлық диалогтар')}</a>
    <div class="muted">${d.lang === 'jp' ? '🇯🇵' : '🇬🇧'} ${esc(d.level)}</div>
  </div>
  <div class="panel read-story-head">
    <div class="row-between">
      <div>
        <h1 style="margin:0">${esc(d.icon)} ${esc(trPick(d.title, d.titleKk))}</h1>
        <div class="muted">${esc(trPick(d.scene, d.sceneKk))}</div>
      </div>
      <div class="btns">
        ${typeof grLangToggleHtml === 'function' ? grLangToggleHtml() : ''}
        <button class="btn small ${done ? 'primary' : ''}" data-act="dlg-done" data-id="${d.id}">${done ? '✓ Пройден' : '✓ Отметить пройденным'}</button>
      </div>
    </div>
    <div class="lvl-switch" style="margin-top:12px">
      <button class="lvl-tab ${dlgOpen.tab === 'listen' ? 'active' : ''}" data-act="dlg-tab" data-tab="listen">🎧 ${trPick('Аудирование', 'Тыңдалым')}</button>
      <button class="lvl-tab ${dlgOpen.tab === 'roleplay' ? 'active' : ''}" data-act="dlg-tab" data-tab="roleplay">🎭 ${trPick('Ролевой диалог', 'Рөлдік диалог')}</button>
    </div>
  </div>

  ${dlgOpen.tab === 'listen' ? `
    <div class="read-toolbar" style="margin:12px 0">
      <button class="btn primary small" data-act="dlg-play" data-id="${d.id}">▶ ${trPick('Слушать весь диалог', 'Диалогты тыңдау')}</button>
      <button class="btn small" data-act="dlg-speed">${dlgOpen.speed === 1 ? '🐢 0.75×' : '⚡ 1.0×'}</button>
      <button class="btn small ${dlgOpen.hideText ? 'primary' : ''}" data-act="dlg-hide">${dlgOpen.hideText ? '👁 Показать текст' : '🙈 Скрыть текст (на слух)'}</button>
      <button class="btn small ${dlgOpen.showTr ? 'primary' : ''}" data-act="dlg-tr">${dlgOpen.showTr ? 'Скрыть перевод' : '🌍 Перевод RU/ҚАЗ'}</button>
    </div>
    <div class="dlg-chat">
      ${d.lines.map((l, idx) => `
        <div class="dlg-bubble ${idx % 2 === 1 ? 'right' : 'left'}">
          <div class="dlg-sp"><b>${esc(l.sp)}</b> <button class="icon-btn" data-act="speak-text" data-t="${esc(l.text)}" data-lang="${langCode}">🔊</button></div>
          <div class="dlg-txt ${dlgOpen.hideText ? 'is-blurred' : ''}">${esc(l.text)}</div>
          ${l.reading && !dlgOpen.hideText ? `<div class="muted" style="font-size:.82rem">${esc(l.reading)}</div>` : ''}
          ${dlgOpen.showTr ? `<div class="dlg-tr">${esc(trPick(l.ru, l.kk))}</div>` : ''}
        </div>`).join('')}
    </div>
    <div class="panel" style="margin-top:16px">
      <h3>🧠 ${trPick('Проверка понимания на слух', 'Тыңдалымды тексеру')}</h3>
      ${(d.quiz || []).map((q, qi) => {
        const p = dlgOpen.quizPicked[qi];
        const opts = trKk() && q.optsKk ? q.optsKk : q.opts;
        return `
        <div style="margin-top:12px">
          <div><b>${qi + 1}. ${esc(trPick(q.q, q.qKk))}</b></div>
          <div class="options" style="margin-top:8px">
            ${opts.map((o, oi) => {
              let cls = '';
              if (p !== undefined) cls = oi === q.ans ? 'correct' : oi === p ? 'wrong' : 'dim';
              return `<button class="opt ${cls}" data-act="dlg-q-pick" data-qi="${qi}" data-oi="${oi}" ${p !== undefined ? 'disabled' : ''}>${esc(o)}</button>`;
            }).join('')}
          </div>
        </div>`;
      }).join('')}
    </div>
  ` : renderDialogueRoleplay(d, langCode)}`;

  enhanceButtons(app);
}

function renderDialogueRoleplay(d, langCode) {
  const rps = d.roleplay || [];
  if (dlgOpen.rpIdx >= rps.length) {
    return `
    <div class="panel done" style="margin-top:16px">
      <div class="big-emoji">🎭</div>
      <h2>${trPick('Ролевой диалог завершён!', 'Рөлдік диалог аяқталды!')}</h2>
      <div class="score-big">${dlgOpen.rpScore} / ${rps.length}</div>
      <div class="btns" style="margin-top:12px">
        <button class="btn primary" data-act="dlg-rp-restart">↻ ${trPick('Пройти ещё раз', 'Қайта өту')}</button>
        <a class="btn" href="#/dialogues">${trPick('Другой диалог', 'Басқа диалог')}</a>
      </div>
    </div>`;
  }
  const rp = rps[dlgOpen.rpIdx];
  const done = dlgOpen.rpPicked !== null;
  return `
  <div class="panel" style="margin-top:14px">
    <div class="muted">${trPick('Реплика', 'Сөйлем')} ${dlgOpen.rpIdx + 1} / ${rps.length}</div>
    <div class="dlg-bubble left" style="margin:12px 0">
      <div class="dlg-sp"><b>💬 ${trPick('Собеседник', 'Әңгімелесуші')}</b> <button class="icon-btn" data-act="speak-text" data-t="${esc(rp.prompt)}" data-lang="${langCode}">🔊</button></div>
      <div class="dlg-txt" style="font-size:1.1rem">${esc(rp.prompt)}</div>
      <div class="muted" style="font-size:.86rem">${esc(trPick(rp.promptRu, rp.promptKk))}</div>
    </div>
    <div class="muted" style="margin-bottom:8px">${trPick('Выберите естественный ответ:', 'Табиғи жауапты таңдаңыз:')}</div>
    <div class="options">
      ${rp.opts.map((o, idx) => {
        let cls = '';
        if (done) cls = idx === rp.ans ? 'correct' : idx === dlgOpen.rpPicked ? 'wrong' : 'dim';
        return `<button class="opt ${cls}" data-act="dlg-rp-pick" data-i="${idx}" ${done ? 'disabled' : ''}>${esc(o)}</button>`;
      }).join('')}
    </div>
    ${done ? `
      <div class="gr-formula-box" style="margin-top:12px">
        <div class="gr-box-label">${dlgOpen.rpPicked === rp.ans ? '✅ Отличный ответ! +8 XP' : '💡 Подсказка'}</div>
        <div>${esc(trPick(rp.explain, rp.explainKk))}</div>
      </div>
      <div class="answer-bar"><button class="btn primary" data-act="dlg-rp-next">${esc(t('next'))}</button></div>
    ` : ''}
  </div>`;
}

/* =========================================================================
   4. ПРОБНЫЕ ЭКЗАМЕНЫ JLPT N5-N2 / EN A1-B2 + ТЕСТ УРОВНЯ JP (#/exam)
   ========================================================================= */
let exam = null;
let examTimerId = null;

function stopExamTimer() { if (examTimerId) { clearInterval(examTimerId); examTimerId = null; } }

function buildJpExamQuestions(level, count = 20) {
  const qs = [];
  const words = (window.MANKIZ_JLPT_N5?.words || []).filter(w => w[2] === level);
  const kanjis = (window.MANKIZ_KANJI_N5?.items || []).filter(k => (k.level || 'N5') === level);
  const gLessons = (window.MANKIZ_GRAMMAR_N5?.lessons || []).filter(l => (l.level || 'N5') === level);

  // Vocab questions (8)
  for (const w of shuffle(words).slice(0, Math.min(8, count))) {
    const others = shuffle(words.filter(x => x[0] !== w[0])).slice(0, 3);
    const pool = shuffle([w, ...others]);
    const tr = x => trKk() && x[7] ? x[7] : x[4];
    qs.push({
      tag: 'Словарь ' + level,
      q: `Что означает «${w[0]}» (${w[1]})?`,
      opts: pool.map(tr),
      ans: pool.indexOf(w),
      level,
    });
  }
  // Kanji questions (6)
  for (const k of shuffle(kanjis).slice(0, Math.min(6, count - qs.length))) {
    const others = shuffle(kanjis.filter(x => x.id !== k.id)).slice(0, 3);
    const pool = shuffle([k, ...others]);
    qs.push({
      tag: 'Кандзи ' + level,
      q: `Значение иероглифа「${k.k}」(${k.romaji}):`,
      opts: pool.map(x => trPick(x.ru, x.kk)),
      ans: pool.indexOf(k),
      level,
    });
  }
  // Grammar questions (6)
  const gPool = gLessons.length ? gLessons : (window.MANKIZ_GRAMMAR_N5?.lessons || []);
  for (const l of shuffle(gPool)) {
    if (qs.length >= count) break;
    if (l.quiz && l.quiz.length) {
      const qz = l.quiz[0];
      qs.push({ tag: 'Грамматика ' + (l.level || level), q: qz.q, opts: qz.opts, ans: qz.ans, level });
    }
  }
  return shuffle(qs).slice(0, count);
}

function buildEnExamQuestions(level, count = 20) {
  const qs = [];
  const words = (window.MANKIZ_OXFORD?.words || []).filter(w => w[2] === level);
  const gLessons = (window.MANKIZ_GRAMMAR_EN?.lessons || []).filter(l => l.level === level);
  for (const w of shuffle(words).slice(0, 10)) {
    const others = shuffle(words.filter(x => x[0] !== w[0])).slice(0, 3);
    const pool = shuffle([w, ...others]);
    qs.push({ tag: 'Oxford ' + level, q: `Переведите слово «${w[0]}» (${w[1]}):`, opts: pool.map(x => x[4]), ans: pool.indexOf(w), level });
  }
  for (const l of shuffle(gLessons)) {
    if (qs.length >= count) break;
    if (l.quiz && l.quiz.length) {
      const qz = l.quiz[0];
      qs.push({ tag: 'Grammar ' + level, q: qz.q, opts: qz.opts, ans: qz.ans, level });
    }
  }
  return shuffle(qs).slice(0, count);
}

function startExam(kind, level) {
  stopExamTimer();
  let qs = [];
  let title = '';
  let secs = 900;
  if (kind === 'jp-placement') {
    title = '🇯🇵 Тест уровня японского (N5–N2)';
    qs = [
      ...buildJpExamQuestions('N5', 4),
      ...buildJpExamQuestions('N4', 4),
      ...buildJpExamQuestions('N3', 4),
      ...buildJpExamQuestions('N2', 4),
    ];
    secs = 600;
  } else if (kind === 'jlpt') {
    title = `🇯🇵 Пробный экзамен JLPT ${level}`;
    qs = buildJpExamQuestions(level, 20);
  } else {
    title = `🇬🇧 Пробный экзамен English ${level}`;
    qs = buildEnExamQuestions(level, 20);
  }
  exam = { kind, level, title, qs, i: 0, answers: [], left: secs, finished: false };
  examTimerId = setInterval(() => {
    if (!exam || exam.finished) { stopExamTimer(); return; }
    exam.left--;
    const el = $('#exam-timer');
    if (el) el.textContent = fmtClock(exam.left);
    if (exam.left <= 0) finishExam();
  }, 1000);
  renderExam();
}

function fmtClock(sec) {
  const s = Math.max(0, sec);
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

function finishExam() {
  stopExamTimer();
  if (!exam || exam.finished) return;
  exam.finished = true;
  let ok = 0;
  const byLvl = { N5: 0, N4: 0, N3: 0, N2: 0 };
  exam.qs.forEach((q, idx) => {
    const a = exam.answers[idx];
    if (a === q.ans) {
      ok++;
      if (byLvl[q.level] !== undefined) byLvl[q.level]++;
    } else if (typeof logMistake === 'function') {
      logMistake({ kind: 'exam', key: `exam:${q.tag}:${q.q.slice(0, 24)}`, q: q.q, ru: q.opts[q.ans], opts: q.opts, ans: q.ans });
    }
  });
  const pct = exam.qs.length ? Math.round((ok / exam.qs.length) * 100) : 0;
  exam.ok = ok;
  exam.pct = pct;
  if (exam.kind === 'jp-placement') {
    const det = byLvl.N2 >= 3 ? 'N2' : byLvl.N3 >= 3 ? 'N3' : byLvl.N4 >= 3 ? 'N4' : 'N5';
    exam.detected = det;
    db.profile ||= {};
    db.profile.jpLevel = det;
  } else {
    db.examBest ||= {};
    const key = `${exam.kind}:${exam.level}`;
    db.examBest[key] = Math.max(db.examBest[key] || 0, pct);
  }
  if (typeof addXp === 'function') addXp(25 + ok * 3);
  bumpDaily('exam', 1);
  save();
  renderExam();
}

function renderExamHub() {
  stopExamTimer();
  const app = $('#app');
  const best = db.examBest || {};
  const jpLvl = db.profile?.jpLevel || '';
  app.innerHTML = `
  <a href="#/library" class="back">← ${esc(t('nav_learn'))}</a>
  <div class="row-between">
    <div>
      <h1>🎓 ${trPick('Пробные экзамены и тест уровня JP', 'Сынақ емтихандары және JP деңгей тесті')}</h1>
      <div class="muted">${trPick('Проверьте готовность к JLPT (N5–N2) и английскому (A1–B2) с таймером и разбором ошибок', 'Таймермен және қателерді талдаумен JLPT (N5–N2) мен ағылшын (A1–B2) дайындығын тексеріңіз')}</div>
    </div>
  </div>

  <div class="panel" style="margin:16px 0">
    <div class="row-between">
      <div>
        <div class="lib-pill">🇯🇵 Адаптивный тест · 16 вопросов · 10 мин</div>
        <h2 style="margin:6px 0 4px">Определить мой уровень японского (N5–N2)</h2>
        <div class="muted">${jpLvl ? `Ваш текущий уровень JP: <b>JLPT ${esc(jpLvl)}</b>` : 'Проверьте словарь, кандзи и грамматику от N5 до N2'}</div>
      </div>
      <button class="btn primary big" data-act="exam-start" data-kind="jp-placement" data-lvl="all">▶ Начать тест JP</button>
    </div>
  </div>

  <div class="sec-head"><h2>🇯🇵 Пробные экзамены JLPT (20 вопросов · 15 мин)</h2></div>
  <div class="hub-grid">
    ${['N5', 'N4', 'N3', 'N2'].map(lvl => `
      <button class="hub-tile t-emerald" data-act="exam-start" data-kind="jlpt" data-lvl="${lvl}" style="text-align:left">
        <div class="hub-tile-top"><span class="hub-ico">🇯🇵</span><span class="hub-tag">${best['jlpt:' + lvl] != null ? `Лучший: ${best['jlpt:' + lvl]}%` : '20 вопр.'}</span></div>
        <b>JLPT ${lvl} Mock</b>
        <span>Лексика + Кандзи + Грамматика</span>
      </button>`).join('')}
  </div>

  <div class="sec-head"><h2>🇬🇧 Пробные экзамены English CEFR (20 вопросов · 15 мин)</h2></div>
  <div class="hub-grid">
    ${['A1', 'A2', 'B1', 'B2'].map(lvl => `
      <button class="hub-tile t-teal" data-act="exam-start" data-kind="en" data-lvl="${lvl}" style="text-align:left">
        <div class="hub-tile-top"><span class="hub-ico">🇬🇧</span><span class="hub-tag">${best['en:' + lvl] != null ? `Лучший: ${best['en:' + lvl]}%` : '20 вопр.'}</span></div>
        <b>English ${lvl} Mock</b>
        <span>Oxford 3000 + Грамматика</span>
      </button>`).join('')}
  </div>`;
  enhanceButtons(app);
}

function renderExam() {
  const app = $('#app');
  if (!exam) { renderExamHub(); return; }
  if (exam.finished) {
    const passed = exam.pct >= 70;
    const wrong = exam.qs.map((q, idx) => ({ q, picked: exam.answers[idx] })).filter(x => x.picked !== x.q.ans);
    app.innerHTML = `
    <button class="btn small" data-act="exam-exit">← Все экзамены</button>
    <div class="panel done result" style="margin-top:14px">
      <div class="big-emoji">${passed ? '🏆' : '📝'}</div>
      <h2>${esc(exam.title)}</h2>
      ${exam.detected ? `<div class="lvl-big" style="margin:8px 0">JLPT ${esc(exam.detected)}</div>` : ''}
      <div class="score-big">${exam.ok} / ${exam.qs.length} (${exam.pct}%)</div>
      <p class="muted">${passed ? 'Отличный результат — экзамен сдан!' : 'Нужно набрать от 70%. Все ошибки добавлены в Центр ошибок.'}</p>
      <div class="btns">
        <button class="btn primary" data-act="exam-start" data-kind="${exam.kind}" data-lvl="${exam.level}">↻ Пройти снова</button>
        <a class="btn" href="#/mistakes">🎯 Центр ошибок</a>
        <button class="btn" data-act="exam-exit">К экзаменам</button>
      </div>
    </div>
    ${wrong.length ? `
      <div class="panel" style="margin-top:16px">
        <h3>Разбор ошибок (${wrong.length})</h3>
        ${wrong.map(w => `
          <div class="lib-word-card" style="margin-top:8px">
            <div class="muted" style="font-size:.82rem">${esc(w.q.tag)}</div>
            <div><b>${esc(w.q.q)}</b></div>
            <div style="margin-top:4px;font-size:.9rem">
              <span style="color:var(--bad)">Ваш ответ: ${esc(w.q.opts[w.picked] || '—')}</span> ·
              <span style="color:var(--ok)">Верно: <b>${esc(w.q.opts[w.q.ans])}</b></span>
            </div>
          </div>`).join('')}
      </div>` : ''}`;
    enhanceButtons(app);
    return;
  }

  const q = exam.qs[exam.i];
  const pct = Math.round((exam.i / exam.qs.length) * 100);
  app.innerHTML = `
  <div class="study-top">
    <button class="btn small" data-act="exam-exit">✕ Выйти</button>
    <div class="game-title">${esc(exam.title)}</div>
    <div class="badge new" id="exam-timer">⏱ ${fmtClock(exam.left)}</div>
  </div>
  <div class="g-progress"><div style="width:${pct}%"></div></div>
  <div class="flashcard game-card">
    <div class="badge">${esc(q.tag)} · ${exam.i + 1} / ${exam.qs.length}</div>
    <div class="q" style="font-size:1.35rem;margin-top:10px">${esc(q.q)}</div>
  </div>
  <div class="options">
    ${q.opts.map((o, idx) => `<button class="opt" data-act="exam-pick" data-i="${idx}"><kbd>${idx + 1}</kbd> ${esc(o)}</button>`).join('')}
  </div>`;
  enhanceButtons(app);
}

/* =========================================================================
   5. АНГЛИЙСКИЕ НЕПРАВИЛЬНЫЕ (80) И ФРАЗОВЫЕ (60) ГЛАГОЛЫ (#/en-verbs)
   ========================================================================= */
let enVerbsState = { tab: 'irr', query: '', lvl: 'all', drill: null };

function enVerbsData() { return window.MANKIZ_EN_VERBS || { irregular: [], phrasal: [] }; }

function startEnVerbDrill(kind) {
  const d = enVerbsData();
  if (kind === 'irr') {
    const items = shuffle(d.irregular).slice(0, 10);
    enVerbsState.drill = { kind: 'irr', items, i: 0, ok: 0, checked: false, res: null, v2: '', v3: '' };
  } else {
    const pool = d.phrasal;
    const items = shuffle(pool).slice(0, 10).map(p => {
      const others = shuffle(pool.filter(x => x.pv !== p.pv)).slice(0, 3);
      const opts = shuffle([p, ...others]);
      return { p, opts: opts.map(x => trPick(x.ru, x.kk)), ans: opts.indexOf(p) };
    });
    enVerbsState.drill = { kind: 'pv', items, i: 0, ok: 0, picked: null };
  }
  renderEnVerbs();
}

function renderEnVerbs() {
  const app = $('#app');
  const d = enVerbsData();
  if (enVerbsState.drill) { renderEnVerbDrill(app); return; }
  const q = (enVerbsState.query || '').trim().toLowerCase();

  app.innerHTML = `
  <a href="#/library" class="back">← ${esc(t('nav_learn'))}</a>
  <div class="row-between">
    <div>
      <h1>🔁 ${trPick('Неправильные и фразовые глаголы EN', 'Ағылшын бұрыс және фразалық етістіктері')}</h1>
      <div class="muted">${d.irregular.length} неправильных (V1–V2–V3) + ${d.phrasal.length} фразовых глаголов с тренажёром</div>
    </div>
    ${typeof grLangToggleHtml === 'function' ? grLangToggleHtml() : ''}
  </div>

  <div class="conj-bar">
    <div class="lvl-switch">
      <button class="lvl-tab ${enVerbsState.tab === 'irr' ? 'active' : ''}" data-act="ev-tab" data-tab="irr">🔁 Неправильные (${d.irregular.length})</button>
      <button class="lvl-tab ${enVerbsState.tab === 'pv' ? 'active' : ''}" data-act="ev-tab" data-tab="pv">🚀 Фразовые (${d.phrasal.length})</button>
    </div>
    <div class="btns">
      <input id="ev-search" placeholder="🔍 Поиск…" value="${esc(enVerbsState.query)}" style="max-width:210px">
      <button class="btn primary small" data-act="ev-drill" data-kind="${enVerbsState.tab}">⚡ Тренировать</button>
    </div>
  </div>

  ${enVerbsState.tab === 'irr' ? `
    <div class="lib-word-list">
      ${d.irregular.filter(x => !q || x[0].includes(q) || x[1].includes(q) || x[2].includes(q) || x[3].toLowerCase().includes(q) || (x[4] || '').toLowerCase().includes(q)).map(x => `
        <div class="lib-word-card">
          <div class="lib-word-head">
            <div class="lib-word-main">
              <span class="lib-w">${esc(x[0])}</span>
              <span class="meta-pill">${esc(x[1])}</span>
              <span class="meta-pill">${esc(x[2])}</span>
              <button class="icon-btn" data-act="speak-text" data-t="${esc(`${x[0]}, ${x[1]}, ${x[2]}`)}" data-lang="en-US">🔊</button>
            </div>
            <div class="lib-ru">${esc(trPick(x[3], x[4]))}</div>
          </div>
          ${x[5] ? `<div class="lib-usage"><div class="lib-ex">${esc(x[5])}</div></div>` : ''}
        </div>`).join('')}
    </div>
  ` : `
    <div class="lib-word-list">
      ${d.phrasal.filter(x => !q || x.pv.toLowerCase().includes(q) || x.ru.toLowerCase().includes(q) || (x.kk || '').toLowerCase().includes(q)).map(x => `
        <div class="lib-word-card">
          <div class="lib-word-head">
            <div class="lib-word-main">
              <span class="lib-w">${esc(x.pv)}</span>
              <span class="badge new">${esc(x.level)}</span>
              <button class="icon-btn" data-act="speak-text" data-t="${esc(x.pv)}" data-lang="en-US">🔊</button>
            </div>
            <div class="lib-ru">${esc(trPick(x.ru, x.kk))}</div>
          </div>
          <div class="lib-usage">
            <div class="lib-ex">${esc(x.ex)} <button class="icon-btn" data-act="speak-text" data-t="${esc(x.ex)}" data-lang="en-US">🔊</button></div>
            <div class="lib-ex-ru">${esc(trPick(x.exRu, x.exKk))}</div>
          </div>
        </div>`).join('')}
    </div>
  `}`;

  const inp = $('#ev-search');
  if (inp) inp.oninput = () => { enVerbsState.query = inp.value; renderEnVerbs(); };
  enhanceButtons(app);
}

function renderEnVerbDrill(app) {
  const dr = enVerbsState.drill;
  if (dr.i >= dr.items.length) {
    app.innerHTML = `
    <button class="btn small" data-act="ev-drill-exit">← К списку</button>
    <div class="panel done result" style="margin-top:14px">
      <div class="big-emoji">🏆</div>
      <h2>Тренировка завершена!</h2>
      <div class="score-big">${dr.ok} / ${dr.items.length}</div>
      <div class="btns" style="margin-top:12px">
        <button class="btn primary" data-act="ev-drill" data-kind="${dr.kind}">↻ Ещё раунд</button>
        <button class="btn" data-act="ev-drill-exit">К списку</button>
      </div>
    </div>`;
    enhanceButtons(app);
    return;
  }
  if (dr.kind === 'irr') {
    const it = dr.items[dr.i];
    app.innerHTML = `
    <div class="study-top">
      <button class="btn small" data-act="ev-drill-exit">← Назад</button>
      <div class="game-title">🔁 3 формы глагола</div>
      <div class="muted">${dr.i + 1} / ${dr.items.length} · ✅ ${dr.ok}</div>
    </div>
    <div class="g-progress"><div style="width:${(dr.i / dr.items.length) * 100}%"></div></div>
    <div class="flashcard game-card">
      <div class="q" style="font-size:2rem">${esc(it[0])} <button class="icon-btn" data-act="speak-text" data-t="${esc(it[0])}" data-lang="en-US">🔊</button></div>
      <div class="muted">${esc(trPick(it[3], it[4]))}</div>
    </div>
    <div class="conj-type-box" style="margin-top:12px">
      <input id="ev-v2" placeholder="V2 (Past Simple)…" value="${esc(dr.v2)}" ${dr.checked ? 'disabled' : ''}>
      <input id="ev-v3" placeholder="V3 (Past Participle)…" value="${esc(dr.v3)}" ${dr.checked ? 'disabled' : ''}>
      ${!dr.checked ? `<button class="btn primary" data-act="ev-irr-check">Проверить</button>` : ''}
    </div>
    ${dr.checked ? `
      <div class="gr-formula-box" style="margin-top:12px;border-color:${dr.res ? 'var(--ok)' : 'var(--bad)'}">
        <div class="gr-box-label">${dr.res ? '✅ Верно! +6 XP' : `❌ Верно: ${esc(it[0])} — ${esc(it[1])} — ${esc(it[2])}`}</div>
        <div>${esc(it[5] || '')}</div>
      </div>
      <div class="answer-bar"><button class="btn primary big" data-act="ev-drill-next">${esc(t('next'))}</button></div>
    ` : ''}`;
    const v2 = $('#ev-v2');
    if (v2 && !dr.checked) v2.focus();
  } else {
    const cur = dr.items[dr.i];
    const done = dr.picked !== null;
    app.innerHTML = `
    <div class="study-top">
      <button class="btn small" data-act="ev-drill-exit">← Назад</button>
      <div class="game-title">🚀 Фразовые глаголы</div>
      <div class="muted">${dr.i + 1} / ${dr.items.length} · ✅ ${dr.ok}</div>
    </div>
    <div class="g-progress"><div style="width:${(dr.i / dr.items.length) * 100}%"></div></div>
    <div class="flashcard game-card">
      <div class="q" style="font-size:1.9rem">${esc(cur.p.pv)} <button class="icon-btn" data-act="speak-text" data-t="${esc(cur.p.pv)}" data-lang="en-US">🔊</button></div>
      <div class="muted">${esc(cur.p.ex)}</div>
    </div>
    <div class="options">
      ${cur.opts.map((o, idx) => {
        let cls = '';
        if (done) cls = idx === cur.ans ? 'correct' : idx === dr.picked ? 'wrong' : 'dim';
        return `<button class="opt ${cls}" data-act="ev-pv-pick" data-i="${idx}" ${done ? 'disabled' : ''}><kbd>${idx + 1}</kbd> ${esc(o)}</button>`;
      }).join('')}
    </div>
    ${done ? `<div class="answer-bar"><button class="btn primary big" data-act="ev-drill-next">${esc(t('next'))}</button></div>` : ''}`;
  }
  enhanceButtons(app);
}

/* =========================================================================
   6. УМНЫЙ «ПЛАН НА СЕГОДНЯ» (#/daily + карточка на Главной)
   ========================================================================= */
function dailyStepSvg(key) {
  return typeof icon === 'function' ? icon(key) : '';
}

function getDailyPlanSteps() {
  const h = db.history[dateKey()] || {};
  const rev = (h.reviews || 0) + (h.games || 0);
  const d = dailyState();
  const mistN = typeof mistakesList === 'function' ? mistakesList().length : 0;
  return [
    { id: 'srs', iconKey: 'repeat', title: 'Повторить карточки', sub: `${Math.min(rev, 10)} / 10 повторений`, done: rev >= 10, href: '#/decks' },
    { id: 'conj', iconKey: 'zap', title: 'Глаголы / Спряжение', sub: `${Math.min((d.conj || 0) + (d.verbs || 0), 5)} / 5 ответов`, done: (d.conj || 0) + (d.verbs || 0) >= 5, href: '#/jp-conj' },
    { id: 'dlg', iconKey: 'message', title: 'Диалог или Чтение', sub: d.dialogue > 0 ? 'Выполнено' : '1 короткая практика', done: (d.dialogue || 0) > 0, href: '#/dialogues' },
    { id: 'extra', iconKey: mistN ? 'test' : 'pen', title: mistN ? `Закрыть ошибки (${mistN})` : 'Пропись или Экзамен', sub: (d.draw || 0) + (d.exam || 0) > 0 ? 'Выполнено' : '5 минут практики', done: (d.draw || 0) + (d.exam || 0) > 0, href: mistN ? '#/mistakes' : '#/draw' },
  ];
}

function dailyPlanCardHtml() {
  const steps = getDailyPlanSteps();
  const doneN = steps.filter(s => s.done).length;
  const pct = Math.round((doneN / steps.length) * 100);
  const next = steps.find(s => !s.done);
  return `
  <section class="panel daily-plan-card">
    <div class="row-between">
      <div>
        <div class="lib-pill">${dailyStepSvg('calendar')} 10-минутная тренировка дня</div>
        <h2 style="margin:6px 0 2px">План на сегодня · ${doneN}/${steps.length}</h2>
      </div>
      <a class="btn primary small" href="${next ? next.href : '#/daily'}">${next ? `${dailyStepSvg('play')}<span>${esc(next.title)}</span>` : `${dailyStepSvg('award')}<span>Итог дня</span>`}</a>
    </div>
    <div class="goal-bar" style="margin:10px 0 12px"><div style="width:${pct}%"></div></div>
    <div class="daily-steps-row">
      ${steps.map(s => `
        <a class="daily-step ${s.done ? 'is-done' : ''}" href="${s.href}">
          <span class="daily-step-ico">${s.done ? dailyStepSvg('known') : dailyStepSvg(s.iconKey)}</span>
          <div><b>${esc(s.title)}</b><small>${esc(s.sub)}</small></div>
        </a>`).join('')}
    </div>
  </section>`;
}

function renderDailyPlan() {
  const app = $('#app');
  const steps = getDailyPlanSteps();
  const doneN = steps.filter(s => s.done).length;
  const d = dailyState();
  app.innerHTML = `
  <a href="#/" class="back">← ${esc(t('nav_home'))}</a>
  <h1>🗓 ${trPick('План на сегодня', 'Бүгінгі жоспар')}</h1>
  <div class="muted" style="margin-bottom:16px">${trPick('Выполните 4 коротких шага (~10 минут) и получите +50 XP бонус дня', '4 қысқа қадамды (~10 минут) орындап, +50 XP күндік бонус алыңыз')}</div>
  ${dailyPlanCardHtml()}
  ${doneN === steps.length ? `
    <div class="panel done" style="margin-top:16px">
      <div class="big-emoji">🎉</div>
      <h2>План дня выполнен!</h2>
      ${d.bonusClaimed
        ? `<p class="muted">Бонус +50 XP уже получен сегодня.</p>`
        : `<button class="btn primary big" data-act="daily-claim">🎁 Забрать +50 XP</button>`}
    </div>` : ''}`;
  enhanceButtons(app);
}

/* =========================================================================
   ДЕЙСТВИЯ ТРЕНАЖЁРОВ (trainerActions)
   ========================================================================= */
const trainerActions = {
  // 1. JP Conjugation
  'conj-form': el => { jpConj.form = el.dataset.f; nextJpConjQ(); renderJpConj(); },
  'conj-mode': el => { jpConj.mode = el.dataset.m; nextJpConjQ(); renderJpConj(); },
  'conj-pick': el => {
    if (!jpConj.q || jpConj.picked !== null) return;
    const i = Number(el.dataset.i);
    const ok = i === jpConj.q.ansIdx;
    jpConj.total++;
    if (ok) {
      jpConj.score++; jpConj.streak++; jpConj.picked = 'ok';
      if (typeof addXp === 'function') addXp(6);
      if (typeof playSfx === 'function') playSfx('ok');
      bumpDaily('conj', 1);
    } else {
      jpConj.streak = 0; jpConj.picked = i;
      if (typeof playSfx === 'function') playSfx('bad');
      if (typeof logMistake === 'function') {
        logMistake({ kind: 'grammar', key: `conj:${jpConj.q.item.r}:${jpConj.q.form.id}`, q: `${jpConj.q.item.w} → ${jpConj.q.form.name}`, ru: jpConj.q.ans, opts: jpConj.q.opts, ans: jpConj.q.ansIdx });
      }
    }
    renderJpConj();
  },
  'conj-check': () => {
    if (!jpConj.q || jpConj.picked !== null) return;
    const raw = ($('#conj-input')?.value || '').trim().toLowerCase();
    jpConj.typed = raw;
    const rmAns = typeof kanaToRomaji === 'function' ? kanaToRomaji(jpConj.q.ans).toLowerCase() : '';
    const ok = raw === jpConj.q.ans || (rmAns && raw === rmAns);
    jpConj.total++;
    if (ok) {
      jpConj.score++; jpConj.streak++; jpConj.picked = 'ok';
      if (typeof addXp === 'function') addXp(8);
      if (typeof playSfx === 'function') playSfx('ok');
      bumpDaily('conj', 1);
    } else {
      jpConj.streak = 0; jpConj.picked = 'bad';
      if (typeof playSfx === 'function') playSfx('bad');
    }
    renderJpConj();
  },
  'conj-next': () => { nextJpConjQ(); renderJpConj(); },

  // 2. Canvas Draw
  'draw-set': el => { drawState.set = el.dataset.s; drawState.idx = 0; renderDraw(); },
  'draw-pick': el => { drawState.idx = Number(el.dataset.i); renderDraw(); },
  'draw-undo': () => { drawState.strokes.pop(); redrawCanvas(); },
  'draw-clear': () => { drawState.strokes = []; redrawCanvas(); },
  'draw-ghost': () => { drawState.ghost = !drawState.ghost; renderDraw(); },
  'draw-done': () => {
    drawState.doneCount++;
    if (typeof addXp === 'function') addXp(5);
    if (typeof playSfx === 'function') playSfx('ok');
    bumpDaily('draw', 1);
    const list = drawPool();
    drawState.idx = (drawState.idx + 1) % Math.max(1, list.length);
    renderDraw();
  },

  // 3. Dialogues
  'dlg-lang': el => { dlgFilter.lang = el.dataset.l; renderDialoguesList(); },
  'dlg-tab': el => { dlgOpen.tab = el.dataset.tab; renderDialoguePage(dlgOpen.id); },
  'dlg-play': el => { const d = dialoguesData().find(x => x.id === Number(el.dataset.id)); playDialogueAll(d); },
  'dlg-speed': () => { dlgOpen.speed = dlgOpen.speed === 1 ? 0.75 : 1; renderDialoguePage(dlgOpen.id); },
  'dlg-hide': () => { dlgOpen.hideText = !dlgOpen.hideText; renderDialoguePage(dlgOpen.id); },
  'dlg-tr': () => { dlgOpen.showTr = !dlgOpen.showTr; renderDialoguePage(dlgOpen.id); },
  'dlg-done': el => {
    const id = Number(el.dataset.id);
    const m = dlgDoneMap();
    if (m[id]) delete m[id];
    else { m[id] = Date.now(); if (typeof addXp === 'function') addXp(15); bumpDaily('dialogue', 1); }
    save(); renderDialoguePage(id);
  },
  'dlg-q-pick': el => {
    const qi = Number(el.dataset.qi), oi = Number(el.dataset.oi);
    const d = dialoguesData().find(x => x.id === dlgOpen.id);
    if (!d || dlgOpen.quizPicked[qi] !== undefined) return;
    dlgOpen.quizPicked[qi] = oi;
    const ok = oi === d.quiz[qi].ans;
    if (ok && typeof addXp === 'function') addXp(5);
    if (typeof playSfx === 'function') playSfx(ok ? 'ok' : 'bad');
    bumpDaily('dialogue', 1);
    renderDialoguePage(d.id);
  },
  'dlg-rp-pick': el => {
    const i = Number(el.dataset.i);
    const d = dialoguesData().find(x => x.id === dlgOpen.id);
    if (!d || dlgOpen.rpPicked !== null) return;
    const rp = d.roleplay[dlgOpen.rpIdx];
    dlgOpen.rpPicked = i;
    const ok = i === rp.ans;
    if (ok) { dlgOpen.rpScore++; if (typeof addXp === 'function') addXp(8); }
    if (typeof playSfx === 'function') playSfx(ok ? 'ok' : 'bad');
    bumpDaily('dialogue', 1);
    renderDialoguePage(d.id);
  },
  'dlg-rp-next': () => { dlgOpen.rpIdx++; dlgOpen.rpPicked = null; renderDialoguePage(dlgOpen.id); },
  'dlg-rp-restart': () => { dlgOpen.rpIdx = 0; dlgOpen.rpPicked = null; dlgOpen.rpScore = 0; renderDialoguePage(dlgOpen.id); },

  // 4. Exams
  'exam-start': el => startExam(el.dataset.kind, el.dataset.lvl),
  'exam-exit': () => { stopExamTimer(); exam = null; renderExamHub(); },
  'exam-pick': el => {
    if (!exam || exam.finished) return;
    exam.answers[exam.i] = Number(el.dataset.i);
    exam.i++;
    if (exam.i >= exam.qs.length) finishExam();
    else renderExam();
  },

  // 5. EN Verbs
  'ev-tab': el => { enVerbsState.tab = el.dataset.tab; enVerbsState.query = ''; renderEnVerbs(); },
  'ev-drill': el => startEnVerbDrill(el.dataset.kind),
  'ev-drill-exit': () => { enVerbsState.drill = null; renderEnVerbs(); },
  'ev-irr-check': () => {
    const dr = enVerbsState.drill;
    if (!dr || dr.checked) return;
    const it = dr.items[dr.i];
    dr.v2 = ($('#ev-v2')?.value || '').trim().toLowerCase();
    dr.v3 = ($('#ev-v3')?.value || '').trim().toLowerCase();
    const ok2 = it[1].toLowerCase().split('/').some(x => x.trim() === dr.v2);
    const ok3 = it[2].toLowerCase().split('/').some(x => x.trim() === dr.v3);
    dr.checked = true;
    dr.res = ok2 && ok3;
    if (dr.res) { dr.ok++; if (typeof addXp === 'function') addXp(6); bumpDaily('verbs', 1); }
    if (typeof playSfx === 'function') playSfx(dr.res ? 'ok' : 'bad');
    renderEnVerbs();
  },
  'ev-pv-pick': el => {
    const dr = enVerbsState.drill;
    if (!dr || dr.picked !== null) return;
    const i = Number(el.dataset.i);
    dr.picked = i;
    const ok = i === dr.items[dr.i].ans;
    if (ok) { dr.ok++; if (typeof addXp === 'function') addXp(6); bumpDaily('verbs', 1); }
    if (typeof playSfx === 'function') playSfx(ok ? 'ok' : 'bad');
    renderEnVerbs();
  },
  'ev-drill-next': () => {
    const dr = enVerbsState.drill;
    if (!dr) return;
    dr.i++; dr.checked = false; dr.res = null; dr.v2 = ''; dr.v3 = ''; dr.picked = null;
    renderEnVerbs();
  },

  // 6. Daily Plan
  'daily-claim': () => {
    const d = dailyState();
    if (!d.bonusClaimed) {
      d.bonusClaimed = true;
      if (typeof addXp === 'function') addXp(50);
      save();
      toast('🎁 Получено +50 XP за план дня!');
    }
    renderDailyPlan();
  },
};
