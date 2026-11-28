'use strict';
/* ================== Грамматика JLPT N5 + Тренажёр ================== */
let grState = { cat: 'all', q: '', onlyTodo: false };
let grLessonQuiz = { id: null, picked: null };
let grTrain = null;

function grammarData() {
  return window.MANKIZ_GRAMMAR_N5 || { categories: [], lessons: [] };
}
function grammarDoneMap() {
  db.grammarDone ||= {};
  return db.grammarDone;
}
function isGrammarDone(id) {
  return Boolean(grammarDoneMap()[id]);
}
function toggleGrammarDone(id, forceVal) {
  const m = grammarDoneMap();
  const next = forceVal !== undefined ? Boolean(forceVal) : !m[id];
  if (next) m[id] = true;
  else delete m[id];
  save();
  if (typeof playSfx === 'function') playSfx(next ? 'know' : 'flip');
  return next;
}
function grammarDoneCount() {
  const m = grammarDoneMap();
  return grammarData().lessons.filter(l => m[l.id]).length;
}
function grammarCatInfo(catId) {
  return grammarData().categories.find(c => c.id === catId) || { id: catId, icon: '📖', name: catId };
}

/* ---------- 1. Обзор всех 80 уроков (#/grammar) ---------- */
function renderGrammarList() {
  const app = $('#app');
  const data = grammarData();
  const total = data.lessons.length;
  const done = grammarDoneCount();
  const pct = total ? Math.round((done / total) * 100) : 0;

  app.innerHTML = `
  <a href="#/library" class="back">← Библиотека курсов</a>
  <div class="row-between">
    <div>
      <h1>🇯🇵 Грамматика JLPT N5</h1>
      <div class="muted">Все ${total} тем уровня N5 с объяснением на русском, формулами, примерами и тренажёром</div>
    </div>
  </div>

  <section class="goal-card gr-hero">
    <div class="goal-head">
      <div>
        <div class="goal-title">📖 Прогресс по грамматике N5</div>
        <div class="muted">Изучено <b>${done}</b> из <b>${total}</b> уроков (${pct}%)</div>
      </div>
      <div class="btns">
        <a class="btn primary" href="#/grammar/train/quiz${grState.cat !== 'all' ? '/' + grState.cat : ''}">🎯 Тренажёр (тест)</a>
        <a class="btn" href="#/grammar/train/sentence${grState.cat !== 'all' ? '/' + grState.cat : ''}">🧱 Собери фразу N5</a>
      </div>
    </div>
    <div class="goal-bar"><div style="width:${pct}%"></div></div>
  </section>

  <div class="gr-filters">
    <div class="gr-cats">
      <button class="lvl-tab ${grState.cat === 'all' ? 'active' : ''}" data-act="gr-cat" data-cat="all">Все (${total})</button>
      ${data.categories.map(c => {
        const cnt = data.lessons.filter(l => l.cat === c.id).length;
        return `<button class="lvl-tab ${grState.cat === c.id ? 'active' : ''}" data-act="gr-cat" data-cat="${esc(c.id)}">${c.icon} ${esc(c.name)} (${cnt})</button>`;
      }).join('')}
    </div>
    <div class="gr-search-row">
      <input id="gr-search" placeholder="🔍 Поиск по грамматике (например: ている, должен, потому что)…" value="${esc(grState.q)}">
      <button class="btn small ${grState.onlyTodo ? 'primary' : ''}" data-act="gr-todo">${grState.onlyTodo ? '✓ Неизученные' : 'Только неизученные'}</button>
    </div>
  </div>

  <div id="gr-grid" class="gr-grid"></div>`;

  const inp = $('#gr-search');
  if (inp) {
    inp.oninput = () => { grState.q = inp.value; drawGrammarCards(); };
  }
  drawGrammarCards();
  enhanceButtons(app);
}

function drawGrammarCards() {
  const box = $('#gr-grid');
  if (!box) return;
  const data = grammarData();
  const q = (grState.q || '').trim().toLowerCase();
  const list = data.lessons.filter(l => {
    if (grState.cat !== 'all' && l.cat !== grState.cat) return false;
    if (grState.onlyTodo && isGrammarDone(l.id)) return false;
    if (!q) return true;
    return l.jp.toLowerCase().includes(q)
      || (l.romaji || '').toLowerCase().includes(q)
      || (l.meaning || '').toLowerCase().includes(q)
      || (l.explain || '').toLowerCase().includes(q)
      || String(l.id) === q;
  });
  box.innerHTML = list.length ? list.map(l => {
    const done = isGrammarDone(l.id);
    const cat = grammarCatInfo(l.cat);
    return `
    <a class="gr-card ${done ? 'is-done' : ''}" href="#/grammar/${l.id}">
      <div class="gr-card-top">
        <span class="gr-num">#${l.id}</span>
        <span class="badge ${done ? 'review' : ''}">${done ? '✓ Изучено' : `${cat.icon} ${esc(cat.name)}`}</span>
      </div>
      <div class="gr-jp">${esc(l.jp)}</div>
      <div class="gr-romaji">${esc(l.romaji)}</div>
      <div class="gr-meaning">${esc(l.meaning)}</div>
    </a>`;
  }).join('') : '<div class="empty" style="grid-column:1/-1">Ничего не найдено</div>';
}

/* ---------- 2. Страница одного урока (#/grammar/:id) ---------- */
function renderGrammarLesson(id) {
  const app = $('#app');
  const data = grammarData();
  const idx = data.lessons.findIndex(l => l.id === Number(id));
  if (idx < 0) { location.hash = '#/grammar'; return; }
  const l = data.lessons[idx];
  const prev = data.lessons[idx - 1];
  const next = data.lessons[idx + 1];
  const cat = grammarCatInfo(l.cat);
  const done = isGrammarDone(l.id);
  if (grLessonQuiz.id !== l.id) grLessonQuiz = { id: l.id, picked: null };
  const qz = l.quiz;
  const showRm = db.settings?.showRomaji !== false;

  app.innerHTML = `
  <div class="study-top">
    <a href="#/grammar" class="back">← Все уроки N5</a>
    <div class="muted">Урок ${l.id} из ${data.lessons.length} · ${cat.icon} ${esc(cat.name)}</div>
  </div>

  <div class="panel gr-lesson-head">
    <div class="row-between">
      <div>
        <div class="gr-lesson-jp">${esc(l.jp)} <button class="icon-btn" data-act="speak-text" data-t="${esc(l.jp.replace(/[〜・\[\]A-Za-z\-]/g, ''))}" data-lang="ja-JP" title="Озвучить">🔊</button></div>
        ${showRm && l.romaji ? `<div class="gr-lesson-rm">${esc(l.romaji)}</div>` : ''}
        <div class="gr-lesson-meaning">${esc(l.meaning)}</div>
      </div>
      <button class="btn ${done ? 'primary' : ''}" data-act="gr-toggle-done" data-id="${l.id}">${done ? '✓ Изучено' : '✓ Отметить изученным'}</button>
    </div>

    <div class="gr-formula-box">
      <div class="gr-box-label">📐 Формула образования</div>
      <div class="gr-formula-txt">${esc(l.formula)}</div>
    </div>

    <div class="gr-explain">
      <div class="gr-box-label">💡 Как это работает</div>
      <p>${esc(l.explain)}</p>
    </div>
  </div>

  <div class="panel gr-examples-panel">
    <div class="row-between" style="margin-bottom:12px">
      <h3 style="margin:0">📝 Примеры с озвучкой</h3>
      <a class="btn small primary" href="#/grammar/train/sentence/lesson-${l.id}">🧱 Собрать эти фразы</a>
    </div>
    <div class="gr-ex-list">
      ${(l.examples || []).map((ex, i) => `
        <div class="gr-ex-item">
          <div class="gr-ex-jp">
            <span>${i + 1}. ${esc(ex.jp)}</span>
            <button class="icon-btn" data-act="speak-text" data-t="${esc(ex.jp)}" data-lang="ja-JP" title="Озвучить пример">🔊</button>
          </div>
          ${showRm && ex.romaji ? `<div class="gr-ex-rm">${esc(ex.romaji)}</div>` : ''}
          <div class="gr-ex-ru">${esc(ex.ru)}</div>
        </div>`).join('')}
    </div>
  </div>

  ${qz ? `
  <div class="panel gr-mini-quiz">
    <h3>🎯 Мини-проверка урока</h3>
    <div class="gr-quiz-q">${esc(qz.q)}</div>
    <div class="gr-quiz-ru">🇷🇺 ${esc(qz.ru)}</div>
    <div class="options">
      ${qz.opts.map((opt, i) => {
        let cls = '';
        if (grLessonQuiz.picked !== null) {
          cls = i === qz.ans ? 'correct' : i === grLessonQuiz.picked ? 'wrong' : 'dim';
        }
        return `<button class="opt ${cls}" data-act="gr-lq-pick" data-i="${i}" ${grLessonQuiz.picked !== null ? 'disabled' : ''}><kbd>${i + 1}</kbd> ${esc(opt)}</button>`;
      }).join('')}
    </div>
    ${grLessonQuiz.picked !== null ? `
      <div class="g-result ${grLessonQuiz.picked === qz.ans ? 'correct' : 'wrong'}" style="margin-top:14px">
        ${grLessonQuiz.picked === qz.ans ? '✅ Верно!' : `❌ Правильный ответ: <b>${esc(qz.opts[qz.ans])}</b>`}
        ${qz.note ? `<div style="margin-top:6px;font-weight:500">${esc(qz.note)}</div>` : ''}
      </div>` : ''}
  </div>` : ''}

  <div class="gr-nav-bottom">
    ${prev ? `<a class="btn" href="#/grammar/${prev.id}">← #${prev.id} ${esc(prev.jp)}</a>` : '<span></span>'}
    ${next ? `<a class="btn primary" href="#/grammar/${next.id}">#${next.id} ${esc(next.jp)} →</a>` : '<a class="btn primary" href="#/grammar/train/quiz">🎯 Пройти общий тест →</a>'}
  </div>`;
  enhanceButtons(app);
}

/* ---------- 3. Тренажёр грамматики (#/grammar/train/:mode/:scope?) ---------- */
function startGrammarTrain(mode, scope = 'all', retryItems = null) {
  const data = grammarData();
  const trainMode = mode === 'sentence' ? 'sentence' : 'quiz';
  let pool = data.lessons;
  let title = trainMode === 'sentence' ? '🧱 Собери фразу N5' : '🎯 Тренажёр грамматики N5';
  let backHref = '#/grammar';
  let backLabel = 'Грамматика N5';

  if (scope && scope.startsWith('lesson-')) {
    const lid = Number(scope.slice(7));
    const lesson = data.lessons.find(l => l.id === lid);
    if (lesson) {
      pool = [lesson];
      title = `🧱 Практика: ${lesson.jp}`;
      backHref = `#/grammar/${lid}`;
      backLabel = `Урок #${lid}`;
    }
  } else if (scope && scope !== 'all') {
    const cat = grammarCatInfo(scope);
    const filtered = data.lessons.filter(l => l.cat === scope);
    if (filtered.length) {
      pool = filtered;
      title = `${trainMode === 'sentence' ? '🧱' : '🎯'} ${cat.name}`;
    }
  }

  let items = retryItems;
  if (!items) {
    if (trainMode === 'quiz') {
      items = shuffle(pool.filter(l => l.quiz && l.quiz.opts && l.quiz.opts.length >= 2)).slice(0, 10).map(l => ({
        lesson: l,
        quiz: l.quiz,
      }));
    } else {
      const allEx = [];
      pool.forEach(l => {
        (l.examples || []).forEach(ex => {
          const chunks = (ex.chunks && ex.chunks.length >= 2) ? ex.chunks : splitSentenceTokens(ex.jp, 'ja-JP');
          if (chunks.length >= 2 && ex.ru) allEx.push({ lesson: l, ex, chunks });
        });
      });
      const maxN = scope && scope.startsWith('lesson-') ? allEx.length : 10;
      items = shuffle(allEx).slice(0, maxN);
    }
  }

  if (!items.length) {
    $('#app').innerHTML = `
      <a href="${backHref}" class="back">← ${esc(backLabel)}</a>
      <div class="panel done"><div class="big-emoji">📖</div><h2>Нет заданий в этой категории</h2>
      <div class="btns"><a class="btn primary" href="#/grammar">К списку уроков</a></div></div>`;
    enhanceButtons($('#app'));
    return;
  }

  grTrain = {
    mode: trainMode, scope, title, backHref, backLabel,
    items, i: 0, correct: 0, total: 0, wrong: [], finished: false, s: {},
  };
  setupGrTrainItem();
  renderGrammarTrain();
}

function setupGrTrainItem() {
  if (!grTrain || grTrain.i >= grTrain.items.length) return;
  const item = grTrain.items[grTrain.i];
  if (grTrain.mode === 'quiz') {
    // Перемешиваем варианты, сохраняя индекс правильного
    const pairs = item.quiz.opts.map((txt, idx) => ({ txt, ok: idx === item.quiz.ans }));
    const sh = shuffle(pairs);
    grTrain.s = {
      item,
      opts: sh.map(p => p.txt),
      ans: sh.findIndex(p => p.ok),
      picked: null,
    };
  } else {
    const tokens = item.chunks;
    let order = shuffle(tokens.map((_, i) => i));
    for (let t = 0; t < 10 && tokens.length > 1 && order.every((v, i) => tokens[v] === tokens[i]); t++) order = shuffle(order);
    grTrain.s = {
      item,
      tokens,
      bank: order.map(i => tokens[i]),
      picked: [],
      result: null,
      shake: false,
    };
  }
}

function grTrainNext() {
  if (!grTrain || grTrain.finished) return;
  grTrain.i++;
  if (grTrain.i >= grTrain.items.length) {
    grTrain.finished = true;
    if (typeof playSfx === 'function') playSfx('win');
    renderGrammarTrain();
    return;
  }
  setupGrTrainItem();
  renderGrammarTrain();
}

function grTrainQuizPick(i) {
  if (!grTrain || grTrain.mode !== 'quiz') return;
  const s = grTrain.s;
  if (s.picked !== null || i >= s.opts.length) return;
  s.picked = i;
  const ok = i === s.ans;
  grTrain.total++;
  if (ok) { grTrain.correct++; if (typeof playSfx === 'function') playSfx('ok'); }
  else { grTrain.wrong.push(s.item); if (typeof playSfx === 'function') playSfx('bad'); }
  renderGrammarTrain();
}

function grTrainSbPick(i) {
  const s = grTrain?.s;
  if (!s || s.result || s.picked.includes(i)) return;
  s.picked.push(i); s.shake = false;
  if (typeof playSfx === 'function') playSfx('flip');
  renderGrammarTrain();
}
function grTrainSbUnpick(pos) {
  const s = grTrain?.s;
  if (!s || s.result || pos < 0 || pos >= s.picked.length) return;
  s.picked.splice(pos, 1); s.shake = false;
  renderGrammarTrain();
}
function grTrainSbErase() {
  const s = grTrain?.s;
  if (!s || s.result || !s.picked.length) return;
  s.picked.pop(); s.shake = false;
  renderGrammarTrain();
}
function grTrainSbHint() {
  const s = grTrain?.s;
  if (!s || s.result) return;
  let keep = 0;
  while (keep < s.picked.length && s.bank[s.picked[keep]] === s.tokens[keep]) keep++;
  s.picked = s.picked.slice(0, keep);
  if (keep < s.tokens.length) {
    const need = s.tokens[keep];
    const idx = s.bank.findIndex((tok, i) => tok === need && !s.picked.includes(i));
    if (idx >= 0) s.picked.push(idx);
  }
  s.shake = false;
  if (typeof playSfx === 'function') playSfx('flip');
  renderGrammarTrain();
}
function grTrainSbCheck(giveUp) {
  const s = grTrain?.s;
  if (!s) return;
  if (s.result) return grTrainNext();
  if (giveUp) {
    s.result = 'wrong'; s.shake = false;
    grTrain.total++; grTrain.wrong.push(s.item);
    if (typeof playSfx === 'function') playSfx('bad');
    renderGrammarTrain();
    speak(s.item.ex.jp, 'ja-JP');
    return;
  }
  const built = s.picked.map(i => s.bank[i]).join('').replace(/\s+/g, '');
  const expected = s.tokens.join('').replace(/\s+/g, '');
  if (built === expected) {
    s.result = 'ok'; s.shake = false;
    grTrain.total++; grTrain.correct++;
    if (typeof playSfx === 'function') playSfx('ok');
    renderGrammarTrain();
    speak(s.item.ex.jp, 'ja-JP');
  } else {
    s.shake = true;
    if (typeof playSfx === 'function') playSfx('bad');
    renderGrammarTrain();
  }
}

function renderGrammarTrain() {
  const app = $('#app');
  if (!grTrain || !app) return;
  const t = grTrain;
  if (t.finished) {
    const acc = t.total ? Math.round((t.correct / t.total) * 100) : 0;
    const emoji = acc >= 90 ? '🏆' : acc >= 70 ? '🎉' : acc >= 50 ? '👍' : '💪';
    app.innerHTML = `
    <a href="${t.backHref}" class="back">← ${esc(t.backLabel)}</a>
    <div class="panel done result">
      <div class="big-emoji">${emoji}</div>
      <h2>${esc(t.title)}</h2>
      <div class="score-big">${t.correct} / ${t.total}</div>
      <p class="muted">точность ${acc}%</p>
      <div class="btns">
        <button class="btn primary" data-act="gr-tr-restart">↻ Ещё раунд</button>
        ${t.wrong.length ? '<button class="btn" data-act="gr-tr-retry">Повторить ошибки</button>' : ''}
        <a class="btn" href="${t.backHref}">Назад</a>
      </div>
    </div>
    ${t.wrong.length ? `
      <div class="panel mistakes">
        <h3>Стоит повторить (${t.wrong.length})</h3>
        ${t.wrong.map(it => `
          <div class="mistake">
            <a href="#/grammar/${it.lesson.id}"><b>#${it.lesson.id} ${esc(it.lesson.jp)}</b></a>
            <span class="muted">— ${esc(it.lesson.meaning)}</span>
          </div>`).join('')}
      </div>` : ''}`;
    enhanceButtons(app);
    return;
  }

  const pct = (t.i / t.items.length) * 100;
  const top = `
  <div class="study-top">
    <a href="${t.backHref}" class="back">← ${esc(t.backLabel)}</a>
    <div class="game-title">${esc(t.title)}</div>
    <div class="muted">${t.i + 1} / ${t.items.length} · ✅ ${t.correct}</div>
  </div>
  <div class="g-progress"><div style="width:${pct}%"></div></div>`;

  if (t.mode === 'quiz') {
    const s = t.s, l = s.item.lesson, qz = s.item.quiz;
    const done = s.picked !== null;
    app.innerHTML = top + `
    <div class="flashcard game-card">
      <div class="muted">Выберите правильную грамматику для пропуска</div>
      <div class="cloze-sentence">${esc(done ? qz.q.replace('___', s.opts[s.ans]) : qz.q)} ${done ? `<button class="icon-btn" data-act="speak-text" data-t="${esc(qz.q.replace('___', s.opts[s.ans]))}" data-lang="ja-JP">🔊</button>` : ''}</div>
      <div class="cloze-ru">🇷🇺 ${esc(qz.ru)}</div>
      ${done ? `
        <div class="g-result ${s.picked === s.ans ? 'correct' : 'wrong'}">
          ${s.picked === s.ans ? '✅ Верно!' : `❌ Правильно: <b>${esc(s.opts[s.ans])}</b>`}
          ${qz.note ? `<div style="margin-top:6px;font-weight:500">${esc(qz.note)}</div>` : ''}
          <div style="margin-top:8px"><a class="btn small" href="#/grammar/${l.id}">📖 Открыть урок #${l.id} (${esc(l.jp)})</a></div>
        </div>` : ''}
    </div>
    <div class="options">
      ${s.opts.map((o, i) => {
        let cls = '';
        if (done) cls = i === s.ans ? 'correct' : i === s.picked ? 'wrong' : 'dim';
        return `<button class="opt ${cls}" data-act="gr-tr-opt" data-i="${i}" ${done ? 'disabled' : ''}><kbd>${i + 1}</kbd> ${esc(o)}</button>`;
      }).join('')}
    </div>
    ${done ? '<div class="answer-bar"><button class="btn primary big" data-act="gr-tr-next">Дальше <kbd>Enter</kbd></button></div>' : ''}`;
  } else {
    const s = t.s, l = s.item.lesson, ex = s.item.ex;
    const showRm = db.settings?.showRomaji !== false;
    const builtChips = s.picked.length
      ? s.picked.map((bi, pos) => `<button class="sb-chip placed" data-act="gr-sb-unpick" data-pos="${pos}" ${s.result ? 'disabled' : ''}>${esc(s.bank[bi])}</button>`).join('')
      : '<span class="sb-placeholder">Нажимайте на японские блоки ниже…</span>';
    const bankChips = s.bank.map((tok, i) => {
      const used = s.picked.includes(i);
      return `<button class="sb-chip ${used ? 'used' : ''}" data-act="gr-sb-pick" data-i="${i}" ${used || s.result ? 'disabled' : ''}>${esc(tok)}</button>`;
    }).join('');
    let res = '';
    if (s.result === 'ok') {
      res = `<div class="g-result correct">✅ Отлично! <b>${esc(ex.jp)}</b> <button class="icon-btn" data-act="speak-text" data-t="${esc(ex.jp)}" data-lang="ja-JP">🔊</button>${showRm && ex.romaji ? `<div class="gr-ex-rm" style="margin-top:4px">${esc(ex.romaji)}</div>` : ''}</div>`;
    } else if (s.result === 'wrong') {
      res = `<div class="g-result wrong">Правильно: <b>${esc(ex.jp)}</b> <button class="icon-btn" data-act="speak-text" data-t="${esc(ex.jp)}" data-lang="ja-JP">🔊</button>${showRm && ex.romaji ? `<div class="gr-ex-rm" style="margin-top:4px">${esc(ex.romaji)}</div>` : ''}</div>`;
    } else if (s.shake) {
      res = '<div class="g-result wrong">Неверный порядок — нажмите на блок сверху, чтобы убрать, или возьмите подсказку</div>';
    }
    app.innerHTML = top + `
    <div class="flashcard game-card sb-card">
      <div class="gr-hint-pill">Тема: <b>${esc(l.jp)}</b> — ${esc(l.meaning)}</div>
      <div class="sb-answer ${s.result || ''} ${s.shake ? 'shake' : ''}">${builtChips}</div>
      ${res}
      <div class="sb-ru-box">
        <div class="sb-ru-label">🇷🇺 Соберите эту фразу на японском:</div>
        <div class="sb-ru-text">${esc(ex.ru)}</div>
      </div>
    </div>
    <div class="sb-bank">${bankChips}</div>
    <div class="answer-bar">${s.result
      ? '<button class="btn primary big" data-act="gr-tr-next">Дальше <kbd>Enter</kbd></button>'
      : `<button class="btn" data-act="gr-sb-erase">⌫ Стереть</button>
         <button class="btn" data-act="gr-sb-hint">💡 Подсказка</button>
         <button class="btn" data-act="gr-sb-giveup">Не знаю</button>
         <button class="btn primary big" data-act="gr-sb-check" ${s.picked.length ? '' : 'disabled'}>Проверить <kbd>Enter</kbd></button>`}
    </div>`;
  }
  enhanceButtons(app);
}

const grammarActions = {
  'gr-cat': el => { grState.cat = el.dataset.cat; renderGrammarList(); },
  'gr-todo': () => { grState.onlyTodo = !grState.onlyTodo; renderGrammarList(); },
  'gr-toggle-done': el => {
    const id = Number(el.dataset.id);
    const val = toggleGrammarDone(id);
    toast(val ? 'Урок отмечен изученным ✓' : 'Отметка снята');
    renderGrammarLesson(id);
  },
  'gr-lq-pick': el => {
    if (grLessonQuiz.picked !== null) return;
    const idx = Number(el.dataset.i);
    grLessonQuiz.picked = idx;
    const l = grammarData().lessons.find(x => x.id === grLessonQuiz.id);
    if (l && l.quiz && typeof playSfx === 'function') playSfx(idx === l.quiz.ans ? 'ok' : 'bad');
    renderGrammarLesson(grLessonQuiz.id);
  },
  'gr-tr-opt': el => grTrainQuizPick(Number(el.dataset.i)),
  'gr-tr-next': () => grTrainNext(),
  'gr-tr-restart': () => grTrain && startGrammarTrain(grTrain.mode, grTrain.scope),
  'gr-tr-retry': () => grTrain && startGrammarTrain(grTrain.mode, grTrain.scope, shuffle(grTrain.wrong)),
  'gr-sb-pick': el => grTrainSbPick(Number(el.dataset.i)),
  'gr-sb-unpick': el => grTrainSbUnpick(Number(el.dataset.pos)),
  'gr-sb-erase': () => grTrainSbErase(),
  'gr-sb-hint': () => grTrainSbHint(),
  'gr-sb-check': () => grTrainSbCheck(false),
  'gr-sb-giveup': () => grTrainSbCheck(true),
};

function grammarKey(e) {
  if (!grTrain) return;
  if (grTrain.finished) {
    if (e.key === 'Enter') { e.preventDefault(); startGrammarTrain(grTrain.mode, grTrain.scope); }
    return;
  }
  if (grTrain.mode === 'quiz') {
    if (grTrain.s.picked === null && /^[1-4]$/.test(e.key)) grTrainQuizPick(+e.key - 1);
    else if (grTrain.s.picked !== null && e.key === 'Enter') { e.preventDefault(); grTrainNext(); }
  } else {
    if (e.key === 'Enter') { e.preventDefault(); if (grTrain.s.result) grTrainNext(); else if (grTrain.s.picked.length) grTrainSbCheck(false); }
    else if (e.key === 'Backspace') { e.preventDefault(); grTrainSbErase(); }
  }
}
