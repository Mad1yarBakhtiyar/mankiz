'use strict';
/* ================== MankiZ Extra: Тест уровня, Профиль/XP/Карта/Ачивки, Ошибки, 100 Кандзи N5, Японское чтение ================== */

const isExKk = () => (typeof gramLang === 'function' ? gramLang() === 'kk' : false);
const exField = (o, ruK, kkK) => (isExKk() && o?.[kkK] ? o[kkK] : (o?.[ruK] || o?.[kkK] || ''));

/* ================== 1. XP, Уровни, Ачивки и Тепловая карта ================== */
const RANKS = [
  { lvl: 1, xp: 0, ru: 'Новичок', kk: 'Жаңадан бастаушы', en: 'Beginner', ja: 'ビギナー', icon: '🌱' },
  { lvl: 2, xp: 100, ru: 'Ученик', kk: 'Оқушы', en: 'Learner', ja: '学習者', icon: '📘' },
  { lvl: 3, xp: 260, ru: 'Исследователь', kk: 'Зерттеуші', en: 'Explorer', ja: '探検家', icon: '🧭' },
  { lvl: 4, xp: 500, ru: 'Практик', kk: 'Тәжірибеші', en: 'Practitioner', ja: '実践者', icon: '⚡' },
  { lvl: 5, xp: 850, ru: 'Знаток', kk: 'Білгір', en: 'Scholar', ja: '物知り', icon: '🎯' },
  { lvl: 6, xp: 1300, ru: 'Мастер', kk: 'Шебер', en: 'Master', ja: 'マスター', icon: '🏅' },
  { lvl: 7, xp: 1900, ru: 'Эксперт', kk: 'Сарапшы', en: 'Expert', ja: 'エキスパート', icon: '💎' },
  { lvl: 8, xp: 2700, ru: 'Лингвист', kk: 'Лингвист', en: 'Linguist', ja: '言語学者', icon: '🔥' },
  { lvl: 9, xp: 3800, ru: 'Полиглот', kk: 'Полиглот', en: 'Polyglot', ja: 'ポリグロット', icon: '🌟' },
  { lvl: 10, xp: 5200, ru: 'Грандмастер', kk: 'Грандмастер', en: 'Grandmaster', ja: 'グランドマスター', icon: '👑' },
];

function addXp(amount) {
  if (!amount || amount <= 0 || typeof db === 'undefined') return;
  db.xp = (db.xp || 0) + amount;
  const log = dayLog();
  log.xp = (log.xp || 0) + amount;
  save();
}

function userRank() {
  const xp = db.xp || 0;
  let cur = RANKS[0], next = RANKS[1];
  for (let i = 0; i < RANKS.length; i++) {
    if (xp >= RANKS[i].xp) { cur = RANKS[i]; next = RANKS[i + 1] || null; }
  }
  const pct = next ? Math.min(100, Math.round(((xp - cur.xp) / (next.xp - cur.xp)) * 100)) : 100;
  const l = typeof uiLang === 'function' ? uiLang() : 'ru';
  return { ...cur, name: cur[l] || cur.ru, xp, nextXp: next ? next.xp : cur.xp, pct };
}

function getAchievements() {
  const totalAct = Object.values(db.history || {}).reduce((s, h) => s + (h.reviews || 0) + (h.games || 0), 0);
  const st = typeof streak === 'function' ? streak() : 0;
  const kn = typeof knownList === 'function' ? knownList().length : 0;
  const rEn = typeof readingDoneCount === 'function' ? readingDoneCount() : 0;
  const rJp = Object.keys(db.jpReadingDone || {}).length;
  const gTot = (typeof grammarDoneCount === 'function' ? grammarDoneCount('en') + grammarDoneCount('jp') : 0);
  const sDone = Object.keys(db.songsDone || {}).length;
  const kDone = Object.keys(db.kanjiDone || {}).length;
  const xp = db.xp || 0;
  const hasLvl = Boolean(db.profile?.level);
  const fixed = db.mistakesFixed || 0;

  return [
    { icon: '🌱', name: 'Первый шаг', desc: 'Сделать первый ответ', ok: totalAct >= 1 || xp >= 5 },
    { icon: '🔥', name: 'Серия 3 дня', desc: 'Заниматься 3 дня подряд', ok: st >= 3 },
    { icon: '⚡', name: 'Неделя огня', desc: 'Заниматься 7 дней подряд', ok: st >= 7 },
    { icon: '✓', name: 'Словарный запас', desc: 'Отметить 50 слов «Знаю»', ok: kn >= 50 },
    { icon: '📖', name: 'Книжный червь', desc: 'Прочитать 5 историй', ok: (rEn + rJp) >= 5 },
    { icon: '📚', name: 'Мастер чтения', desc: 'Прочитать 20 историй', ok: (rEn + rJp) >= 20 },
    { icon: '📐', name: 'Грамматик', desc: 'Пройти 10 уроков грамматики', ok: gTot >= 10 },
    { icon: '🎧', name: 'Меломан', desc: 'Разобрать 3 песни', ok: sDone >= 3 },
    { icon: '漢', name: 'Знаток кандзи', desc: 'Выучить 20 кандзи N5', ok: kDone >= 20 },
    { icon: '🎯', name: 'Уровень определён', desc: 'Пройти тест уровня', ok: hasLvl },
    { icon: '🩺', name: 'Работа над ошибками', desc: 'Исправить 5 ошибок', ok: fixed >= 5 },
    { icon: '👑', name: '1000 XP', desc: 'Набрать 1000 опыта', ok: xp >= 1000 },
  ];
}

function renderHeatmap() {
  const days = [];
  const totalDays = 112; // 16 недель
  for (let i = totalDays - 1; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const k = dateKey(d);
    const h = db.history?.[k] || {};
    const v = (h.reviews || 0) + (h.games || 0) + (h.practice||0) + Math.round((h.xp || 0) / 10);
    const lvl = v === 0 ? 0 : v < 8 ? 1 : v < 20 ? 2 : v < 40 ? 3 : 4;
    days.push(`<span class="hm-cell l${lvl}" title="${k}: ${v}"></span>`);
  }
  return `
  <div class="heatmap-wrap">
    <div class="heatmap">${days.join('')}</div>
    <div class="hm-legend">
      <span>Меньше</span>
      <i class="hm-cell l0"></i><i class="hm-cell l1"></i><i class="hm-cell l2"></i><i class="hm-cell l3"></i><i class="hm-cell l4"></i>
      <span>Больше</span>
    </div>
  </div>`;
}

function renderProfile() {
  const app = $('#app');
  const rk = userRank();
  const achs = getAchievements();
  const unlocked = achs.filter(a => a.ok).length;
  const lvl = glass.jp()?db.profile?.jpLevel:db.profile?.level;
  const mistCnt = totalMistakesCount();

  app.innerHTML = `
  ${typeof pageHead === 'function' ? pageHead('Профиль', 'Общая статистика и прогресс курса') : '<h1>🏆 Профиль</h1>'}

  ${savedLinks()}${moki.stats()}${glass.jp()?'':radio.tile()}
  <section class="panel prof-rank-card">
    <div class="prof-rank-top">
      <div class="prof-avatar"><img src="moki.svg" alt="Моки" width="62"></div>
      <div class="prof-rank-info">
        <div class="prof-lvl-pill">Уровень ${rk.lvl} · ${esc(rk.name)}</div>
        <div class="prof-xp-big">${rk.xp.toLocaleString('ru-RU')} <span>XP</span></div>
        <div class="muted">${rk.lvl < 10 ? `До следующего уровня: ${rk.nextXp - rk.xp} XP` : 'Максимальный ранг достигнут! 👑'}</div>
      </div>
      <div class="btns">
        <a class="btn primary" href="#/${glass.jp()?"exam":"test"}">${lvl ? `🎯 Уровень: ${esc(lvl)} (пересдать)` : '🎯 Определить уровень'}</a>
        <a class="btn" href="#/mistakes">🩺 Ошибки (${mistCnt})</a>
      </div>
    </div>
    <div class="goal-bar" style="margin-top:16px"><div style="width:${rk.pct}%"></div></div>
  </section>

  <section class="panel" style="margin-top:16px">
    <div class="row-between" style="margin-bottom:12px">
      <h3 style="margin:0">📅 Карта активности (16 недель)</h3>
      <span class="muted">Серия: <b>${streak()} 🔥</b></span>
    </div>
    ${renderHeatmap()}
  </section>

  <section class="panel" style="margin-top:16px">
    <div class="row-between" style="margin-bottom:14px">
      <h3 style="margin:0">🏅 Достижения (${unlocked} / ${achs.length})</h3>
    </div>
    <div class="ach-grid">
      ${achs.map(a => `
        <div class="ach-card ${a.ok ? 'on' : 'off'}">
          <div class="ach-ic">${a.icon}</div>
          <div>
            <b>${esc(a.name)}</b>
            <span>${esc(a.desc)}</span>
          </div>
        </div>`).join('')}
    </div>
  </section>`;
  enhanceButtons(app);
}

/* ================== 2. Тест на определение уровня (Placement Test A1–B2) ================== */
const PLACEMENT_QS = [
  // A1 (4)
  { lvl: 'A1', q: 'She ___ a doctor at the city hospital.', opts: ['am', 'is', 'are', 'be'], ans: 1 },
  { lvl: 'A1', q: '___ you like coffee or tea?', opts: ['Are', 'Does', 'Do', 'Is'], ans: 2 },
  { lvl: 'A1', q: 'There ___ two apples on the table.', opts: ['is', 'are', 'be', 'has'], ans: 1 },
  { lvl: 'A1', q: 'Yesterday we ___ to the park.', opts: ['go', 'goes', 'went', 'going'], ans: 2 },
  // A2 (4)
  { lvl: 'A2', q: 'I ___ never been to Japan before.', opts: ['am', 'was', 'did', 'have'], ans: 3 },
  { lvl: 'A2', q: 'While I ___ dinner, my phone rang.', opts: ['cooked', 'was cooking', 'cook', 'am cooking'], ans: 1 },
  { lvl: 'A2', q: 'If it rains tomorrow, we ___ at home.', opts: ['stay', 'stayed', 'will stay', 'would stay'], ans: 2 },
  { lvl: 'A2', q: 'This jacket is ___ expensive for me.', opts: ['enough', 'much', 'too', 'many'], ans: 2 },
  // B1 (4)
  { lvl: 'B1', q: 'If I ___ more free time, I would learn guitar.', opts: ['have', 'had', 'will have', 'would have'], ans: 1 },
  { lvl: 'B1', q: 'She has been working here ___ 2021.', opts: ['for', 'from', 'since', 'during'], ans: 2 },
  { lvl: 'B1', q: 'The letter ___ yesterday afternoon.', opts: ['sent', 'was sent', 'has sent', 'is sending'], ans: 1 },
  { lvl: 'B1', q: '___ it was raining, we enjoyed the walk.', opts: ['Despite', 'However', 'Although', 'Because'], ans: 2 },
  // B2 (4)
  { lvl: 'B2', q: 'If you had told me earlier, I ___ you.', opts: ['would help', 'will have helped', 'would have helped', 'helped'], ans: 2 },
  { lvl: 'B2', q: 'Never ___ such an inspiring concert.', opts: ['I have seen', 'have I seen', 'I saw', 'did I saw'], ans: 1 },
  { lvl: 'B2', q: 'He must ___ his keys at the office — his desk is locked.', opts: ['leave', 'left', 'have left', 'be leaving'], ans: 2 },
  { lvl: 'B2', q: 'It is high time we ___ a final decision.', opts: ['make', 'made', 'will make', 'have made'], ans: 1 },
];

let pTest = null;

function startPlacementTest() {
  const questions=['A1','A2','B1','B2'].flatMap(lvl=>shuffle([...PLACEMENT_QS.filter(q=>q.lvl===lvl),...MANKIZ_GRAMMAR_EN.lessons.filter(l=>l.level===lvl).map(l=>({...l.quiz,lvl}))]).slice(0,4));
  pTest = { questions, i: 0, picked: null, scores: { A1: 0, A2: 0, B1: 0, B2: 0 }, total: 0, finished: false };
  renderPlacementTest();
}

function renderPlacementTest() {
  const app = $('#app');
  if (!pTest) { startPlacementTest(); return; }
  if (pTest.finished) {
    const s = pTest.scores;
    const tot = s.A1 + s.A2 + s.B1 + s.B2;
    let level = 'A1';
    if (tot >= 14 && s.B2 >= 3) level = 'B2';
    else if (tot >= 10 && s.B1 >= 2) level = 'B1';
    else if (tot >= 6 && s.A2 >= 2) level = 'A2';
    const desc = {
      A1: 'Отличный старт! Начинай с уровня A1 — базовые истории, грамматика и словарь.',
      A2: 'Хорошая база! Тебе идеально подойдёт уровень A2 и постепенный переход к B1.',
      B1: 'Уверенный средний уровень! Читай истории B1, разбирай песни и оттачивай грамматику B1.',
      B2: 'Мощный результат! Тебя ждут продвинутые истории B2, идиомы и сложная грамматика.',
    }[level];

    app.innerHTML = `
    <a href="#/" class="back">← ${esc(t('nav_dash'))}</a>
    <div class="panel done result">
      <div class="big-emoji">🎯</div>
      <div class="prof-lvl-pill" style="margin:0 auto 10px">Ориентир по грамматике · A1–B2</div>
      <div class="score-big">${tot<3?"Начало A1":level}</div>
      <p class="muted" style="max-width:480px;margin:8px auto 16px">${esc(desc)}</p>
      <div class="pt-breakdown">
        <span>A1: <b>${s.A1}/4</b></span>
        <span>A2: <b>${s.A2}/4</b></span>
        <span>B1: <b>${s.B1}/4</b></span>
        <span>B2: <b>${s.B2}/4</b></span>
      </div>
      <div class="btns" style="margin-top:20px">
        <a class="btn primary" href="#/reading">📖 Читать истории ${level}</a>
        <a class="btn" href="#/grammar/en">📐 Грамматика ${level}</a>
        <button class="btn" data-act="pt-restart">↻ Пройти ещё раз</button>
      </div>
    </div>`;
    enhanceButtons(app);
    return;
  }

  const q = pTest.questions[pTest.i];
  const pct = (pTest.i / pTest.questions.length) * 100;
  const done = pTest.picked !== null;
  app.innerHTML = `
  <div class="study-top">
    <a href="#/" class="back">← ${esc(t('nav_dash'))}</a>
    <div class="game-title">🎯 Тест уровня английского</div>
    <div class="muted">${pTest.i + 1} / ${pTest.questions.length} · ${q.lvl}</div>
  </div>
  <div class="g-progress"><div style="width:${pct}%"></div></div>
  <div class="flashcard game-card">
    <div class="badge new">${q.lvl}</div>
    <div class="cloze-sentence" style="margin-top:10px">${esc(done ? q.q.replace('___', q.opts[q.ans]) : q.q)}</div>
  </div>
  <div class="options">
    ${q.opts.map((o, idx) => {
      let cls = '';
      if (done) cls = idx === q.ans ? 'correct' : idx === pTest.picked ? 'wrong' : 'dim';
      return `<button class="opt ${cls}" data-act="pt-pick" data-i="${idx}" ${done ? 'disabled' : ''}><kbd>${idx + 1}</kbd> ${esc(o)}</button>`;
    }).join('')}
  </div>
  ${done ? `<div class="answer-bar"><button class="btn primary big" data-act="pt-next">${esc(t('next'))}</button></div>` : ''}`;
  enhanceButtons(app);
}

/* ================== 3. Единая «Работа над ошибками» (#/mistakes) ================== */
let mistSession = null;

function mistakesList() {
  db.mistakes ||= [];
  return db.mistakes;
}

function logMistake(item) {
  if (!item || !item.key) return;
  const list = mistakesList();
  const prev=list.find(x=>x.key===item.key);
  if(prev){prev.count=(prev.count||1)+1;prev.at=Date.now();save()}else{
    list.unshift({ ...item, at: Date.now() });
    
    save();
  }
}

function totalMistakesCount() {
  return mistakesList().length + (typeof hardCards === 'function' ? hardCards().length : 0);
}

function renderMistakes() {
  const app = $('#app');
  const list = mistakesList();
  const hard = typeof hardCards === 'function' ? hardCards() : [];

  if (mistSession) {
    renderMistakeSession();
    return;
  }

  app.innerHTML = `
  ${typeof pageHead === 'function' ? pageHead('🩺 Работа над ошибками', 'Все ваши промахи из грамматики, кандзи и карточек в одном месте', `
    <div class="btns">
      ${list.length ? `<button class="btn primary" data-act="mist-start">▶ Отработать ошибки (${list.length})</button>` : ''}
      ${hard.length ? `<button class="btn" data-act="choose-study" data-id="hard">🔥 Сложные слова (${hard.length})</button>` : ''}
    </div>`) : '<h1>🩺 Работа над ошибками</h1>'}

  ${!list.length && !hard.length ? `
    <div class="panel done">
      <div class="big-emoji">✨</div>
      <h2>Ошибок нет — всё чисто!</h2>
      <p class="muted">Как только вы ошибётесь в тесте по грамматике, кандзи или карточках, задание автоматически появится здесь для отработки.</p>
      <div class="btns"><a class="btn primary" href="#/grammar">📐 Тренажёр грамматики</a><a class="btn" href="#/kanji">漢 Тренажёр кандзи</a></div>
    </div>` : ''}

  ${list.length ? `
    <div class="panel">
      <div class="row-between" style="margin-bottom:12px">
        <h3 style="margin:0">📐 Ошибки в тестах (${list.length})</h3>
        <button class="btn small danger" data-act="mist-clear">Очистить список</button>
      </div>
      <div class="gr-ex-list">
        ${list.map((m, idx) => `
          <div class="gr-ex-item">
            <div class="row-between">
              <span class="badge learn">${({kanji:'Кандзи',game:'Игра',exam:'Экзамен',story:'Park Radio',practice:'Почта Моки'})[m.kind]||'Грамматика'}</span>
              <button class="icon-btn" data-act="mist-del" data-i="${idx}" title="Удалить">✕</button>
            </div>
            <div class="gr-ex-jp" style="margin-top:6px">${esc(m.q)} · ×${m.count||1}</div>
            <div class="gr-ex-ru">${esc(exField(m, 'ru', 'kk'))}</div>
          </div>`).join('')}
      </div>
    </div>` : ''}

  ${hard.length ? `
    <div class="panel" style="margin-top:16px">
      <div class="row-between" style="margin-bottom:12px">
        <h3 style="margin:0">🔥 Сложные слова из колод (${hard.length})</h3>
        <button class="btn small primary" data-act="choose-study" data-id="hard">▶ Повторить</button>
      </div>
      <div class="lib-word-list">
        ${hard.slice(0, 15).map(c => `
          <div class="lib-word-card">
            <div class="lib-word-head">
              <div class="lib-word-main"><span class="lib-w">${esc(c.front)}</span></div>
              <div class="lib-word-right"><div class="lib-ru">${esc(c.back)}</div></div>
            </div>
          </div>`).join('')}
      </div>
    </div>` : ''}`;
  enhanceButtons(app);
}

function renderMistakeSession() {
  const app = $('#app');
  const ms = mistSession;
  if (!ms || ms.i >= ms.items.length) {
    mistSession = null;
    app.innerHTML = `
    <a href="#/mistakes" class="back">← Ошибки</a>
    <div class="panel done result">
      <div class="big-emoji">🏆</div>
      <h2>Ошибки отработаны!</h2>
      <div class="score-big">${ms ? ms.fixed : 0} / ${ms ? ms.items.length : 0}</div>
      <p class="muted">Исправленные задания удалены из списка ошибок (+${(ms ? ms.fixed : 0) * 10} XP)</p>
      <div class="btns"><a class="btn primary" href="#/mistakes">К списку ошибок</a><a class="btn" href="#/">На главную</a></div>
    </div>`;
    enhanceButtons(app);
    return;
  }
  const m = ms.items[ms.i];
  const done = ms.picked !== null;
  app.innerHTML = `
  <div class="study-top">
    <button class="btn small" data-act="mist-exit">← Выйти</button>
    <div class="game-title">🩺 Отработка ошибок</div>
    <div class="muted">${ms.i + 1} / ${ms.items.length}</div>
  </div>
  <div class="g-progress"><div style="width:${(ms.i / ms.items.length) * 100}%"></div></div>
  <div class="flashcard game-card">
    <div class="cloze-sentence">${esc(done && m.q.includes('___') ? m.q.replace('___', m.opts[m.ans]) : m.q)}</div>
    <div class="cloze-ru">${done?esc(exField(m,"ru","kk")):""}</div>
    ${done && exField(m, 'note', 'noteKk') ? `<div class="g-result ${ms.picked === m.ans ? 'correct' : 'wrong'}">${esc(exField(m, 'note', 'noteKk'))}</div>` : ''}
  </div>
  <div class="options">
    ${m.opts.map((o, idx) => {
      let cls = '';
      if (done) cls = idx === m.ans ? 'correct' : idx === ms.picked ? 'wrong' : 'dim';
      return `<button class="opt ${cls}" data-act="mist-pick" data-i="${idx}" ${done ? 'disabled' : ''}><kbd>${idx + 1}</kbd> ${esc(o)}</button>`;
    }).join('')}
  </div>
  ${done ? `<div class="answer-bar"><button class="btn primary big" data-act="mist-next">${esc(t('next'))}</button></div>` : ''}`;
  enhanceButtons(app);
}

/* ================== 4. 100 Кандзи JLPT N5 (#/kanji) ================== */
let kanjiFilter = 'all';
let kanjiLvl = 'N5';
let kanjiQuery = '';
let kanjiQuiz = null;

function kanjiData() {
  return window.MANKIZ_KANJI_N5 || { categories: [], items: [] };
}
function kanjiDoneMap() { db.kanjiDone ||= {}; return db.kanjiDone; }
function isKanjiDone(id) { return Boolean(kanjiDoneMap()[id]); }

function renderKanji() {
  const app = $('#app');
  if (kanjiQuiz) return renderKanjiQuiz();
  const data = kanjiData();
  const items = data.items || [];
  const doneCnt = items.filter(x => isKanjiDone(x.id)).length;
  const pct = items.length ? Math.round((doneCnt / items.length) * 100) : 0;
  const q = (kanjiQuery || '').trim().toLowerCase();
  const filtered = items.filter(x => {
    if (kanjiLvl !== 'all' && (x.level || 'N5') !== kanjiLvl) return false;
    if (!q) return true;
    return x.k.includes(q) || (x.ru || '').toLowerCase().includes(q) || (x.kk || '').toLowerCase().includes(q)
      || (x.romaji || '').toLowerCase().includes(q) || (x.on || '').includes(q) || (x.kun || '').includes(q);
  });

  app.innerHTML = `
  <a href="#/library" class="back">← ${esc(t('nav_learn'))}</a>
  <div class="row-between">
    <div>
      <h1>漢 Кандзи JLPT N5–N2 (${items.length})</h1>
      <div class="muted">Полная база иероглифов N5, N4, N3 и N2 с чтениями он/кун, чертами, озвучкой и тренажёром</div>
    </div>
    <div class="btns">
      ${typeof grLangToggleHtml === 'function' ? grLangToggleHtml() : ''}
      <a class="btn" href="#/kanji-build">🧩 Формулы слов</a>
      <button class="btn primary" data-act="kanji-start-quiz">🎯 Тренажёр (${kanjiLvl === 'all' ? 'все' : kanjiLvl})</button>
    </div>
  </div>

  <section class="goal-card gr-hero">
    <div class="goal-head">
      <div class="goal-title">漢 Выучено <b>${doneCnt}</b> из <b>${items.length}</b> кандзи (${pct}%)</div>
    </div>
    <div class="goal-bar"><div style="width:${pct}%"></div></div>
  </section>

  <div class="gr-filters">
    <div class="gr-cats">
      ${['N5', 'N4', 'N3', 'N2'].map(lv => {
        const cnt = items.filter(x => (x.level || 'N5') === lv).length;
        return `<button class="lvl-tab ${kanjiLvl === lv ? 'active' : ''}" data-act="kanji-lvl" data-l="${lv}">${lv} (${cnt})</button>`;
      }).join('')}
      <button class="lvl-tab ${kanjiLvl === 'all' ? 'active' : ''}" data-act="kanji-lvl" data-l="all">Все (${items.length})</button>
    </div>
    <div class="gr-search-row">
      <input id="kanji-search" placeholder="🔍 Поиск кандзи (иероглиф, чтение, значение)…" value="${esc(kanjiQuery)}">
    </div>
  </div>

  <div class="kanji-grid">
    ${filtered.slice(0, 400).map(k => `
      <button class="kanji-cell ${isKanjiDone(k.id) ? 'done' : ''}" data-act="kanji-open" data-id="${k.id}">
        <span class="kanji-char">${esc(k.k)}</span>
        <span class="kanji-ru">${esc(exField(k, 'ru', 'kk'))}</span>
      </button>`).join('')}
  </div>
  ${filtered.length > 400 ? `<div class="muted" style="text-align:center;margin-top:12px">Показаны первые 400 из ${filtered.length} — выберите уровень или воспользуйтесь поиском</div>` : ''}`;
  const kinp = $('#kanji-search');
  if (kinp) kinp.oninput = () => { kanjiQuery = kinp.value; renderKanji(); };
  enhanceButtons(app);
}

function openKanjiModal(id) {
  const k = kanjiData().items.find(x => x.id === Number(id));
  if (!k) return;
  const done = isKanjiDone(k.id);
  openModal(`
    <div class="kanji-modal-head">
      <div class="kanji-big">${esc(k.k)}</div>
      <div>
        <h2 style="margin:0">${esc(exField(k, 'ru', 'kk'))}</h2>
        <div class="muted" style="margin-top:4px">${esc(k.romaji)}</div>
        <div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap">
          <button class="btn small" data-act="speak-text" data-t="${esc(k.k)}" data-lang="ja-JP">🔊 Озвучить</button>
          <a class="btn small" href="#/draw/${esc(k.level || 'N5')}/${encodeURIComponent(k.k)}" data-act="close">✍️ Пропись</a>
        </div>
      </div>
    </div>
    <div class="kanji-meta">
      <div><span>Онъёми (кит.):</span> <b>${esc(k.on || '—')}</b></div>
      <div><span>Кунъёми (яп.):</span> <b>${esc(k.kun || '—')}</b></div>
      <div><span>Пример:</span> <b>${esc(k.ex || '—')}</b></div>
    </div>
    <div class="gr-formula-box" style="margin-top:12px">
      <div class="gr-box-label">💡 Как запомнить</div>
      <div style="font-size:.95rem">${esc(exField(k, 'hint', 'hintKk'))}</div>
    </div>
    <div class="modal-actions">
      <button class="btn ${done ? '' : 'primary'}" data-act="kanji-toggle" data-id="${k.id}">${done ? '✓ Выучен (снять)' : '✓ Отметить выученным'}</button>
      <button class="btn" data-act="close">Закрыть</button>
    </div>`);
}

function startKanjiQuiz() {
  const items = kanjiData().items || [];
  const pool = kanjiLvl === 'all' ? items : items.filter(x => (x.level || 'N5') === kanjiLvl);
  const picked = shuffle(pool).slice(0, 10);
  kanjiQuiz = { items: picked, i: 0, correct: 0, pickedOpt: null, opts: [], ans: 0, finished: false };
  setupKanjiQ();
  renderKanjiQuiz();
}

function setupKanjiQ() {
  const q = kanjiQuiz;
  if (!q || q.i >= q.items.length) return;
  const cur = q.items[q.i];
  const all = kanjiData().items;
  const others = shuffle(all.filter(x => x.id !== cur.id)).slice(0, 3);
  const opts = shuffle([cur, ...others]);
  q.opts = opts.map(x => exField(x, 'ru', 'kk'));
  q.ans = opts.findIndex(x => x.id === cur.id);
  q.pickedOpt = null;
}

function renderKanjiQuiz() {
  const app = $('#app');
  const q = kanjiQuiz;
  if (q.finished) {
    const acc = Math.round((q.correct / q.items.length) * 100);
    app.innerHTML = `
    <button class="btn small" data-act="kanji-quiz-exit">← К таблице кандзи</button>
    <div class="panel done result" style="margin-top:14px">
      <div class="big-emoji">${acc >= 80 ? '🏆' : '漢'}</div>
      <h2>Тренажёр кандзи N5</h2>
      <div class="score-big">${q.correct} / ${q.items.length}</div>
      <p class="muted">точность ${acc}% · +${q.correct * 8} XP</p>
      <div class="btns">
        <button class="btn primary" data-act="kanji-start-quiz">↻ Ещё раунд</button>
        <button class="btn" data-act="kanji-quiz-exit">К таблице</button>
      </div>
    </div>`;
    enhanceButtons(app);
    return;
  }
  const cur = q.items[q.i];
  const done = q.pickedOpt !== null;
  app.innerHTML = `
  <div class="study-top">
    <button class="btn small" data-act="kanji-quiz-exit">← Назад</button>
    <div class="game-title">漢 Тренажёр кандзи</div>
    <div class="muted">${q.i + 1} / ${q.items.length} · ✅ ${q.correct}</div>
  </div>
  <div class="g-progress"><div style="width:${(q.i / q.items.length) * 100}%"></div></div>
  <div class="flashcard game-card">
    <div class="muted">Выберите значение иероглифа</div>
    <div class="kanji-quiz-big">${esc(cur.k)}</div>
    ${done ? `<div class="muted">${esc(cur.romaji)} · ${esc(cur.ex)}</div>` : ''}
  </div>
  <div class="options">
    ${q.opts.map((o, idx) => {
      let cls = '';
      if (done) cls = idx === q.ans ? 'correct' : idx === q.pickedOpt ? 'wrong' : 'dim';
      return `<button class="opt ${cls}" data-act="kanji-q-pick" data-i="${idx}" ${done ? 'disabled' : ''}><kbd>${idx + 1}</kbd> ${esc(o)}</button>`;
    }).join('')}
  </div>
  ${done ? `<div class="answer-bar"><button class="btn primary big" data-act="kanji-q-next">${esc(t('next'))}</button></div>` : ''}`;
  enhanceButtons(app);
}

/* ================== 5. Японское чтение JLPT N5 (20 историй, #/jp-reading) ================== */
let jpReadOpen = { id: null, showTr: false, showRm: true, popup: null, quizPicked: {} };

function jpReadingData() { return window.MANKIZ_JP_READING || []; }
function jpReadDoneMap() { db.jpReadingDone ||= {}; return db.jpReadingDone; }
function isJpStoryDone(id) { return Boolean(jpReadDoneMap()[id]); }

function getJpReadingDeck() {
  const key = 'reading-vocab:ja-JP';
  let d = db.decks.find(x => x.sourceKey === key);
  if (!d) {
    d = { id: uid(), name: '🇯🇵 Слова из чтения (JP)', lang: 'ja-JP', direction: 'forward', sourceKey: key, created: Date.now() };
    db.decks.push(d); save();
  }
  return d;
}
function isWordInJpReadingDeck(word) {
  const w = String(word || '').trim().toLowerCase();
  const d = db.decks.find(x => x.sourceKey === 'reading-vocab:ja-JP');
  return Boolean(d && deckCards(d.id).some(c => c.front.toLowerCase() === w));
}

function lookupJpWord(tok, story) {
  const clean = String(tok || '').replace(/[。、？！「」.,!?]/g, '').trim();
  if (!clean) return null;
  const gl = story?.glossary || [];
  const hit = gl.find(g => g.w === clean || g.kanji === clean || clean.startsWith(g.w));
  if (hit) return { word: hit.kanji || hit.w, reading: hit.w, romaji: hit.romaji || '', ru: hit.ru, kk: hit.kk || hit.ru };
  const n5 = window.MANKIZ_JLPT_N5?.words || [];
  const jhit = n5.find(w => w[0] === clean || w[1] === clean);
  if (jhit) return { word: jhit[0], reading: jhit[1], romaji: typeof kanaToRomaji === 'function' ? kanaToRomaji(jhit[1] || jhit[0]) : '', ru: jhit[4], kk: jhit[4] };
  return { word: clean, reading: clean, romaji: typeof kanaToRomaji === 'function' ? kanaToRomaji(clean) : '', ru: '', kk: '' };
}

let jpReadLvl = 'all';

function renderJpReadingList() {
  const app = $('#app');
  const all = jpReadingData();
  const list = jpReadLvl === 'all' ? all : all.filter(s => (s.level || 'N5') === jpReadLvl);
  const done = all.filter(s => isJpStoryDone(s.id)).length;
  const pct = all.length ? Math.round((done / all.length) * 100) : 0;
  app.innerHTML = `
  <a href="#/library" class="back">← ${esc(t('nav_learn'))}</a>
  <div class="row-between">
    <div>
      <h1>🇯🇵 Чтение JLPT N5–N1 (${all.length} историй)</h1>
      <div class="muted">Японские истории по уровням N5–N1 с хираганой, ромадзи, переводом и кликом по словам</div>
    </div>
    <div class="btns">
      ${typeof grLangToggleHtml === 'function' ? grLangToggleHtml() : ''}
      <div class="lvl-switch">
        ${['all', 'N5', 'N4', 'N3', 'N2', 'N1'].map(lv => `<button class="lvl-tab ${jpReadLvl === lv ? 'active' : ''}" data-act="jpr-lvl" data-lvl="${lv}">${lv === 'all' ? `Все (${all.length})` : lv}</button>`).join('')}
      </div>
    </div>
  </div>
  <section class="goal-card gr-hero">
    <div class="goal-head">
      <div class="goal-title">🇯🇵 Прочитано <b>${done}</b> из <b>${all.length}</b> историй (${pct}%)</div>
    </div>
    <div class="goal-bar"><div style="width:${pct}%"></div></div>
  </section>
  <div class="gr-grid">
    ${list.map(s => `
      <a class="gr-card ${isJpStoryDone(s.id) ? 'is-done' : ''}" href="#/jp-reading/${s.id}">
        <div class="gr-card-top">
          <span class="gr-num">${esc(s.icon || '🇯🇵')} #${s.id}</span>
          <span class="badge ${isJpStoryDone(s.id) ? 'review' : 'new'}">${isJpStoryDone(s.id) ? '✓ Прочитано' : `JLPT ${esc(s.level || 'N5')}`}</span>
        </div>
        <div class="gr-jp">${esc(s.title)}</div>
        <div class="gr-meaning">${esc(exField(s, 'titleRu', 'titleKk'))}</div>
      </a>`).join('')}
  </div>`;
  enhanceButtons(app);
}

function renderJpReadingStory(id) {
  const app = $('#app');
  const list = jpReadingData();
  const idx = list.findIndex(s => s.id === Number(id));
  if (idx < 0) { location.hash = '#/jp-reading'; return; }
  const s = list[idx], prev = list[idx - 1], next = list[idx + 1];
  if (jpReadOpen.id !== s.id) jpReadOpen = { id: s.id, showTr: false, showRm: true, popup: null, quizPicked: {} };
  const done = isJpStoryDone(s.id);
  const fullJp = (s.paragraphs || []).map(p => p.jp.replace(/\s+/g, '')).join(' ');
  const pop = jpReadOpen.popup;
  const popSaved = pop ? isWordInJpReadingDeck(pop.word) : false;

  app.innerHTML = `
  <div class="study-top">
    <a href="#/jp-reading" class="back">← Все истории N5</a>
    <div class="muted">JLPT N5 · #${s.id} / ${list.length}</div>
  </div>
  <div class="panel read-story-head">
    <div class="row-between">
      <div>
        <h1 style="margin:0">${esc(s.icon || '🇯🇵')} ${esc(s.title)}</h1>
        <div class="muted">${esc(exField(s, 'titleRu', 'titleKk'))}</div>
      </div>
      <div class="btns">
        ${typeof grLangToggleHtml === 'function' ? grLangToggleHtml() : ''}
        <button class="btn small ${done ? 'primary' : ''}" data-act="jpr-done" data-id="${s.id}">${done ? '✓ Прочитано' : '✓ Отметить прочитанной'}</button>
      </div>
    </div>
    <div class="read-toolbar">
      <button class="btn small" data-act="speak-text" data-t="${esc(fullJp)}" data-lang="ja-JP">🔊 Слушать</button>
      <button class="btn small ${jpReadOpen.showRm ? 'primary' : ''}" data-act="jpr-rm">Ромадзи</button>
      <button class="btn small ${jpReadOpen.showTr ? 'primary' : ''}" data-act="jpr-tr">👁 ${jpReadOpen.showTr ? 'Скрыть перевод' : 'Показать перевод'}</button>
    </div>
  </div>

  ${pop ? `
    <div class="read-popup">
      <div class="read-popup-top">
        <div class="read-popup-word">
          <b>${esc(pop.word)}</b>
          ${pop.reading && pop.reading !== pop.word ? `<span class="meta-pill">${esc(pop.reading)}</span>` : ''}
          ${pop.romaji ? `<span class="romaji">(${esc(pop.romaji)})</span>` : ''}
          <button class="icon-btn" data-act="speak-text" data-t="${esc(pop.word)}" data-lang="ja-JP">🔊</button>
        </div>
        <button class="icon-btn" data-act="jpr-pop-close">✕</button>
      </div>
      <div class="read-popup-tr">${esc(exField(pop, 'ru', 'kk') || 'Слово не найдено в словаре N5')}</div>
      <div class="read-popup-actions">
        <button class="btn small ${popSaved ? '' : 'primary'}" data-act="jpr-study-word">${popSaved ? '✓ В изучении' : '📚 Изучать'}</button>
      </div>
    </div>` : ''}

  <article class="panel read-article">
    ${(s.paragraphs || []).map(p => {
      const toks = p.jp.split(/\s+/).filter(Boolean).map(tok =>
        `<button type="button" class="read-word" data-act="jpr-word" data-id="${s.id}" data-w="${esc(tok)}">${esc(tok)}</button>`
      ).join('');
      return `
      <div class="read-para">
        <div class="read-para-en">
          <div class="read-para-text">${toks}</div>
          <button class="icon-btn read-para-spk" data-act="speak-text" data-t="${esc(p.jp.replace(/\s+/g, ''))}" data-lang="ja-JP">🔊</button>
        </div>
        ${jpReadOpen.showRm && p.romaji ? `<div class="gr-ex-rm" style="margin-top:6px">${esc(p.romaji)}</div>` : ''}
        ${jpReadOpen.showTr ? `<div class="read-para-tr">${isExKk() ? '🇰🇿' : '🇷🇺'} ${esc(exField(p, 'ru', 'kk'))}</div>` : ''}
      </div>`;
    }).join('')}
  </article>

  ${(s.quiz || []).length ? `
    <div class="panel" style="margin-top:16px">
      <h3 style="margin:0 0 12px">🎯 Проверка понимания</h3>
      ${s.quiz.map((q, qi) => {
        const picked = jpReadOpen.quizPicked[qi];
        const answered = picked !== undefined;
        return `
        <div class="read-q-block">
          <div class="gr-quiz-q" style="font-size:1.05rem">${qi + 1}. ${esc(q.q)}</div>
          <div class="options">
            ${q.opts.map((opt, oi) => {
              let cls = '';
              if (answered) cls = oi === q.ans ? 'correct' : oi === picked ? 'wrong' : 'dim';
              return `<button class="opt ${cls}" data-act="jpr-q" data-id="${s.id}" data-qi="${qi}" data-oi="${oi}" ${answered ? 'disabled' : ''}>${esc(opt)}</button>`;
            }).join('')}
          </div>
        </div>`;
      }).join('')}
    </div>` : ''}

  <div class="gr-nav-bottom">
    ${prev ? `<a class="btn" href="#/jp-reading/${prev.id}">← #${prev.id} ${esc(prev.title)}</a>` : '<span></span>'}
    ${next ? `<a class="btn primary" href="#/jp-reading/${next.id}">#${next.id} ${esc(next.title)} →</a>` : '<a class="btn primary" href="#/jp-reading">Все истории →</a>'}
  </div>`;
  enhanceButtons(app);
}

/* ================== Действия ================== */
const extraActions = {
  'pt-pick': el => {
    if (!pTest || pTest.picked !== null) return;
    const idx = Number(el.dataset.i);
    pTest.picked = idx;
    const q = pTest.questions[pTest.i];
    const ok = idx === q.ans;
    if (!ok)logMistake({kind:'exam',key:'place:'+q.q,q:q.q,opts:q.opts,ans:q.ans,ru:q.opts[q.ans]});
    if (ok) { pTest.scores[q.lvl]++; if (typeof playSfx === 'function') playSfx('ok'); }
    else if (typeof playSfx === 'function') playSfx('bad');
    renderPlacementTest();
  },
  'pt-next': () => {
    if (!pTest) return;
    pTest.i++;
    pTest.picked = null;
    if (pTest.i >= pTest.questions.length) {
      pTest.finished = true;
      const s = pTest.scores, tot = s.A1 + s.A2 + s.B1 + s.B2;
      let lvl = 'A1';
      if (tot >= 14 && s.B2 >= 3) lvl = 'B2';
      else if (tot >= 10 && s.B1 >= 2) lvl = 'B1';
      else if (tot >= 6 && s.A2 >= 2) lvl = 'A2';
      db.profile ||= {}; db.profile.level = lvl;
      (db.examHistory ||= []).push({name:'Входной тест EN',date:dateKey(),score:Math.round(tot/16*100)});
      if(tot>0){onceXP('placement',40);bumpDaily('exam')}else save();
      if (typeof playSfx === 'function') playSfx('win');
    }
    renderPlacementTest();
  },
  'pt-restart': () => startPlacementTest(),
  'mist-start': () => {
    const list = mistakesList();
    if (!list.length) return;
    mistSession = { items: [...list], i: 0, picked: null, fixed: 0 };
    renderMistakeSession();
  },
  'mist-exit': () => { mistSession = null; renderMistakes(); },
  'mist-clear': () => { db.mistakes = []; save(); renderMistakes(); toast('Очищено'); },
  'mist-del': el => { mistakesList().splice(Number(el.dataset.i), 1); save(); renderMistakes(); },
  'mist-pick': el => {
    if (!mistSession || mistSession.picked !== null) return;
    const idx = Number(el.dataset.i);
    mistSession.picked = idx;
    const m = mistSession.items[mistSession.i];
    if (idx === m.ans) {
      mistSession.fixed++; bumpDaily("fixed",1);
      db.mistakes = mistakesList().filter(x => x.key !== m.key);
      db.mistakesFixed = (db.mistakesFixed || 0) + 1;
      addXp(10);
      if (typeof playSfx === 'function') playSfx('ok');
    } else if (typeof playSfx === 'function') playSfx('bad');
    renderMistakeSession();
  },
  'mist-next': () => {
    if (!mistSession) return;
    mistSession.i++;
    mistSession.picked = null;
    renderMistakeSession();
  },
  'kanji-cat': el => { kanjiFilter = el.dataset.c; renderKanji(); },
  'kanji-lvl': el => { kanjiLvl = el.dataset.l; renderKanji(); },
  'kanji-open': el => openKanjiModal(el.dataset.id),
  'kanji-toggle': el => {
    const id = Number(el.dataset.id);
    const m = kanjiDoneMap();
    if (m[id]) delete m[id]; else { m[id] = true; onceXP("kanji:"+id,10); }
    save(); closeModal(); renderKanji();
  },
  'kanji-start-quiz': () => startKanjiQuiz(),
  'kanji-quiz-exit': () => { kanjiQuiz = null; renderKanji(); },
  'kanji-q-pick': el => {
    if (!kanjiQuiz || kanjiQuiz.pickedOpt !== null) return;
    const idx = Number(el.dataset.i);
    kanjiQuiz.pickedOpt = idx;
    const cur = kanjiQuiz.items[kanjiQuiz.i];
    if (idx === kanjiQuiz.ans) {
      kanjiQuiz.correct++; addXp(8);
      if (typeof playSfx === 'function') playSfx('ok');
    } else {
      logMistake({ kind: 'kanji', key: `kanji:${cur.id}`, q: `Значение кандзи: ${cur.k}`, ru: `${cur.romaji} · ${cur.ex}`, kk: `${cur.romaji} · ${cur.ex}`, opts: kanjiQuiz.opts, ans: kanjiQuiz.ans, note: cur.hint, noteKk: cur.hintKk });
      if (typeof playSfx === 'function') playSfx('bad');
    }
    renderKanjiQuiz();
  },
  'kanji-q-next': () => {
    if (!kanjiQuiz) return;
    kanjiQuiz.i++;
    if (kanjiQuiz.i >= kanjiQuiz.items.length) {
      kanjiQuiz.finished = true;
      if (typeof playSfx === 'function') playSfx('win');
    } else setupKanjiQ();
    renderKanjiQuiz();
  },
  'jpr-lvl': el => { jpReadLvl = el.dataset.lvl || 'all'; renderJpReadingList(); },
  'jpr-done': el => {
    const id = Number(el.dataset.id);
    const m = jpReadDoneMap();
    if (m[id]) delete m[id]; else { m[id] = true; onceXP("jpRead:"+id,25); bumpDaily("dialogue",1); }
    save(); renderJpReadingStory(id);
  },
  'jpr-rm': () => { jpReadOpen.showRm = !jpReadOpen.showRm; renderJpReadingStory(jpReadOpen.id); },
  'jpr-tr': () => { jpReadOpen.showTr = !jpReadOpen.showTr; renderJpReadingStory(jpReadOpen.id); },
  'jpr-word': el => {
    const s = jpReadingData().find(x => x.id === Number(el.dataset.id));
    if (!s) return;
    if (jpReadOpen.id !== s.id) jpReadOpen = { id: s.id, showTr: false, showRm: true, popup: null, quizPicked: {} };
    const info = lookupJpWord(el.dataset.w, s);
    if (!info) return;
    jpReadOpen.popup = info;
    speak(info.word, 'ja-JP');
    renderJpReadingStory(s.id);
  },
  'jpr-pop-close': () => { jpReadOpen.popup = null; renderJpReadingStory(jpReadOpen.id); },
  'jpr-study-word': () => {
    const p = jpReadOpen.popup;
    if (!p) return;
    const d = getJpReadingDeck();
    if (!deckCards(d.id).some(c => c.front.toLowerCase() === p.word.toLowerCase())) {
      db.cards.push(newCard(d.id, p.word, exField(p, 'ru', 'kk') || p.word, '', p.reading, ''));
      save(); toast(`«${p.word}» → 🇯🇵 Слова из чтения`);
    }
    renderJpReadingStory(jpReadOpen.id);
  },
  'jpr-q': el => {
    const qi = Number(el.dataset.qi), oi = Number(el.dataset.oi), id = Number(el.dataset.id);
    if (jpReadOpen.quizPicked[qi] !== undefined) return;
    jpReadOpen.quizPicked[qi] = oi;
    const s = jpReadingData().find(x => x.id === id);
    if (s?.quiz?.[qi] && typeof playSfx === 'function') playSfx(oi === s.quiz[qi].ans ? 'ok' : 'bad');
    renderJpReadingStory(id);
  },
};

