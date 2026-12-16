'use strict';
/* ================== Грамматика (English A1–C2 + JLPT N5) и Тренажёры ================== */
let grState = { en: { filter: 'all', q: '', onlyTodo: false }, jp: { level: 'all', filter: 'all', q: '', onlyTodo: false } };
let grLessonQuiz = { course: null, id: null, picked: null };
let grTrain = null;

const grLang = () => (typeof gramLang === 'function' ? gramLang() : 'ru');
const isKk = () => grLang() === 'kk';

function grammarCourseData(course) {
  if (course === 'en') return window.MANKIZ_GRAMMAR_EN || { levels: [], lessons: [] };
  return window.MANKIZ_GRAMMAR_N5 || { categories: [], lessons: [] };
}

function grammarDoneMap(course = 'jp') {
  if (course === 'en') { db.grammarEnDone ||= {}; return db.grammarEnDone; }
  db.grammarDone ||= {};
  return db.grammarDone;
}
function isGrammarDone(course, id) {
  // Backwards compatibility: isGrammarDone(id) for jp
  if (id === undefined) { id = course; course = 'jp'; }
  return Boolean(grammarDoneMap(course)[id]);
}
function toggleGrammarDone(course, id, forceVal) {
  if (typeof course === 'number') { forceVal = id; id = course; course = 'jp'; }
  const m = grammarDoneMap(course);
  const next = forceVal !== undefined ? Boolean(forceVal) : !m[id];
  if(next){if(!m[id])markPractice();m[id]=true;}
  else delete m[id];
  save();
  if (typeof playSfx === 'function') playSfx(next ? 'know' : 'flip');
  return next;
}
function grammarDoneCount(course = 'jp') {
  const m = grammarDoneMap(course);
  return grammarCourseData(course).lessons.filter(l => m[l.id]).length;
}

function grField(obj, ruKey, kkKey) {
  if (!obj) return '';
  if (isKk() && obj[kkKey]) return obj[kkKey];
  return obj[ruKey] || obj[kkKey] || '';
}

function grCatName(cat) {
  if (!cat) return '';
  return isKk() && cat.nameKk ? cat.nameKk : cat.name;
}

function grammarCatInfo(course, filterId) {
  const data = grammarCourseData(course);
  if (course === 'en') {
    const lv = (data.levels || []).find(x => x.id === filterId);
    return lv ? { id: lv.id, icon: lv.icon || '📘', name: isKk() && lv.nameKk ? lv.nameKk : lv.name } : { id: filterId, icon: '📘', name: filterId };
  }
  const c = (data.categories || []).find(x => x.id === filterId);
  return c ? { id: c.id, icon: c.icon || '📖', name: grCatName(c) } : { id: filterId, icon: '📖', name: filterId };
}

function grLangToggleHtml() {
  const cur = grLang();
  return `
  <div class="gr-lang-switch" title="${esc(t('gram_lang_label'))}">
    <span class="muted">${esc(t('gr_expl_lang'))}</span>
    <button class="lvl-tab ${cur === 'ru' ? 'active' : ''}" data-act="set-gr-lang" data-lang="ru">🇷🇺 RU</button>
    <button class="lvl-tab ${cur === 'kk' ? 'active' : ''}" data-act="set-gr-lang" data-lang="kk">🇰🇿 ҚАЗ</button>
  </div>`;
}

/* ---------- 0. Хаб грамматики (#/grammar) ---------- */
function renderGrammarHub() {
  const app = $('#app');
  const en = grammarCourseData('en');
  const jp = grammarCourseData('jp');
  const enDone = grammarDoneCount('en'), enTot = en.lessons.length;
  const jpDone = grammarDoneCount('jp'), jpTot = jp.lessons.length;
  const enPct = enTot ? Math.round((enDone / enTot) * 100) : 0;
  const jpPct = jpTot ? Math.round((jpDone / jpTot) * 100) : 0;

  app.innerHTML = `
  <a href="#/library" class="back">← ${esc(t('nav_library'))}</a>
  <div class="row-between">
    <div>
      <h1>${esc(t('gr_hub_title'))}</h1>
      <div class="muted">${esc(t('gr_hub_sub'))}</div>
    </div>
    ${grLangToggleHtml()}
  </div>

  <div class="lib-courses" style="margin-top:18px">
    <a class="lib-course-card" href="#/grammar/en">
      <div class="lib-course-top">
        <span class="lib-flag">🇬🇧</span>
        <span class="lib-count">${enDone} / ${enTot}</span>
      </div>
      <h2>${esc(t('gr_en_title'))}</h2>
      <p class="muted">${esc(t('gr_en_sub', { n: enTot }))}</p>
      <div class="lvl-chips">
        ${(en.levels || []).map(l => `<span class="lvl-chip">${esc(l.id)}</span>`).join('')}
      </div>
      <div class="progress" style="margin-top:12px"><div style="width:${enPct}%"></div></div>
    </a>

    <a class="lib-course-card" href="#/grammar/jp">
      <div class="lib-course-top">
        <span class="lib-flag">🇯🇵</span>
        <span class="lib-count">${jpDone} / ${jpTot}</span>
      </div>
      <h2>${esc(t('gr_jp_title'))}</h2>
      <p class="muted">${esc(t('gr_jp_sub', { n: jpTot }))}</p>
      <div class="lvl-chips">
        <span class="lvl-chip">JLPT N5–N1</span>
        <span class="lvl-chip">150 тем</span>
      </div>
      <div class="progress" style="margin-top:12px"><div style="width:${jpPct}%"></div></div>
    </a>
  </div>`;
  enhanceButtons(app);
}

/* ---------- 1. Обзор уроков курса (#/grammar/en или #/grammar/jp) ---------- */
function renderGrammarList(course = 'jp') {
  const app = $('#app');
  const data = grammarCourseData(course);
  const st = grState[course];
  const total = data.lessons.length;
  const done = grammarDoneCount(course);
  const pct = total ? Math.round((done / total) * 100) : 0;
  const isEn = course === 'en';
  const groups = isEn ? (data.levels || []) : (data.categories || []);
  const filterKey = isEn ? 'level' : 'cat';

  app.innerHTML = `
  <a href="#/grammar" class="back">${esc(t('gr_all_grammar'))}</a>
  <div class="row-between">
    <div>
      <h1>${esc(isEn ? t('gr_en_title') : t('gr_jp_title'))}</h1>
      <div class="muted">${esc(isEn ? t('gr_en_sub', { n: total }) : t('gr_jp_sub', { n: total }))}</div>
    </div>
    ${grLangToggleHtml()}
  </div>

  <section class="goal-card gr-hero">
    <div class="goal-head">
      <div>
        <div class="goal-title">${isEn ? '🇬🇧' : '🇯🇵'} ${t('gr_progress', { done, total, pct })}</div>
      </div>
      <div class="btns">
        <a class="btn primary" href="#/grammar/${course}/train/quiz${st.filter !== 'all' ? '/' + st.filter : ''}">${esc(t('gr_train_quiz'))}</a>
        <a class="btn" href="#/grammar/${course}/train/sentence${st.filter !== 'all' ? '/' + st.filter : ''}">${esc(t('gr_train_sentence'))}</a>
      </div>
    </div>
    <div class="goal-bar"><div style="width:${pct}%"></div></div>
  </section>

  <div class="gr-filters">
    ${!isEn ? `
    <div class="gr-cats" style="margin-bottom:4px">
      <button class="lvl-tab ${(st.level || 'all') === 'all' ? 'active' : ''}" data-act="gr-jplvl" data-lvl="all">Все N5–N1 (${total})</button>
      ${['N5', 'N4', 'N3', 'N2', 'N1'].map(lv => {
        const cnt = data.lessons.filter(l => (l.level || 'N5') === lv).length;
        return `<button class="lvl-tab ${st.level === lv ? 'active' : ''}" data-act="gr-jplvl" data-lvl="${lv}">${lv} (${cnt})</button>`;
      }).join('')}
    </div>` : ''}
    <div class="gr-cats">
      <button class="lvl-tab ${st.filter === 'all' ? 'active' : ''}" data-act="gr-cat" data-course="${course}" data-cat="all">${esc(t('all_filter', { n: total }))}</button>
      ${groups.map(g => {
        const cnt = data.lessons.filter(l => l[filterKey] === g.id).length;
        const lbl = isEn ? `${g.id} · ${isKk() && g.shortKk ? g.shortKk : (g.short || g.name)}` : `${g.icon} ${grCatName(g)}`;
        return `<button class="lvl-tab ${st.filter === g.id ? 'active' : ''}" data-act="gr-cat" data-course="${course}" data-cat="${esc(g.id)}">${esc(lbl)} (${cnt})</button>`;
      }).join('')}
    </div>
    <div class="gr-search-row">
      <input id="gr-search" placeholder="${esc(t('gr_search_ph'))}" value="${esc(st.q)}">
      <button class="btn small ${st.onlyTodo ? 'primary' : ''}" data-act="gr-todo" data-course="${course}">${esc(st.onlyTodo ? t('gr_only_todo_on') : t('gr_only_todo'))}</button>
    </div>
  </div>

  <div id="gr-grid" class="gr-grid"></div>`;

  const inp = $('#gr-search');
  if (inp) {
    inp.oninput = () => { st.q = inp.value; drawGrammarCards(course); };
  }
  drawGrammarCards(course);
  enhanceButtons(app);
}

function drawGrammarCards(course) {
  const box = $('#gr-grid');
  if (!box) return;
  const data = grammarCourseData(course);
  const st = grState[course];
  const isEn = course === 'en';
  const filterKey = isEn ? 'level' : 'cat';
  const q = (st.q || '').trim().toLowerCase();

  const list = data.lessons.filter(l => {
    if (!isEn && st.level && st.level !== 'all' && (l.level || 'N5') !== st.level) return false;
    if (st.filter !== 'all' && l[filterKey] !== st.filter) return false;
    if (st.onlyTodo && isGrammarDone(course, l.id)) return false;
    if (!q) return true;
    const head = isEn ? (l.title || '') : (l.jp || '');
    return head.toLowerCase().includes(q)
      || (l.romaji || '').toLowerCase().includes(q)
      || (l.meaning || '').toLowerCase().includes(q)
      || (l.meaningKk || '').toLowerCase().includes(q)
      || (l.explain || '').toLowerCase().includes(q)
      || (l.explainKk || '').toLowerCase().includes(q)
      || String(l.id) === q;
  });

  box.innerHTML = list.length ? list.map(l => {
    const done = isGrammarDone(course, l.id);
    const badgeTxt = done
      ? t('gr_done_badge')
      : isEn ? `📘 ${l.level}` : `${grammarCatInfo('jp', l.cat).icon} ${grammarCatInfo('jp', l.cat).name}`;
    const title = isEn ? l.title : l.jp;
    const meaning = grField(l, 'meaning', 'meaningKk');
    return `
    <a class="gr-card ${done ? 'is-done' : ''}" href="#/grammar/${course}/${l.id}">
      <div class="gr-card-top">
        <span class="gr-num">#${l.id}</span>
        <span class="badge ${done ? 'review' : isEn ? 'new' : ''}">${esc(badgeTxt)}</span>
      </div>
      <div class="gr-jp">${esc(title)}</div>
      ${!isEn && l.romaji ? `<div class="gr-romaji">${esc(l.romaji)}</div>` : ''}
      <div class="gr-meaning">${esc(meaning)}</div>
    </a>`;
  }).join('') : `<div class="empty" style="grid-column:1/-1">${esc(t('nothing_found'))}</div>`;
}

/* ---------- 2. Страница одного урока (#/grammar/:course/:id) ---------- */
function renderGrammarLesson(course, id) {
  if (id === undefined) { id = course; course = 'jp'; }
  const app = $('#app');
  const data = grammarCourseData(course);
  const idx = data.lessons.findIndex(l => l.id === Number(id));
  if (idx < 0) { location.hash = `#/grammar/${course}`; return; }
  const l = data.lessons[idx];
  const prev = data.lessons[idx - 1];
  const next = data.lessons[idx + 1];
  const isEn = course === 'en';
  const speakLang = isEn ? 'en-US' : 'ja-JP';
  const done = isGrammarDone(course, l.id);
  if (grLessonQuiz.course !== course || grLessonQuiz.id !== l.id) {
    grLessonQuiz = { course, id: l.id, picked: null };
  }
  const qz = l.quiz;
  const showRm = db.settings?.showRomaji !== false;
  const headText = isEn ? l.title : l.jp;
  const speakHead = isEn ? l.title.replace(/\([^)]*\)/g, '').trim() : l.jp.replace(/[〜・\[\]A-Za-z\-]/g, '');
  const groupLabel = isEn ? `📘 ${l.level}` : `${grammarCatInfo('jp', l.cat).icon} ${grammarCatInfo('jp', l.cat).name}`;
  const meaning = grField(l, 'meaning', 'meaningKk');
  const formula = grField(l, 'formula', 'formulaKk');
  const explain = grField(l, 'explain', 'explainKk');

  app.innerHTML = `
  <div class="study-top">
    <a href="#/grammar/${course}" class="back">${esc(t('gr_all_lessons'))}</a>
    <div class="muted">${esc(t('gr_lesson_of', { i: l.id, n: data.lessons.length }))} · ${esc(groupLabel)}</div>
  </div>

  <div class="panel gr-lesson-head">
    <div class="row-between">
      <div>
        <div class="gr-lesson-jp">${esc(headText)} <button class="icon-btn" data-act="speak-text" data-t="${esc(speakHead)}" data-lang="${speakLang}" title="🔊">🔊</button></div>
        ${!isEn && showRm && l.romaji ? `<div class="gr-lesson-rm">${esc(l.romaji)}</div>` : ''}
        <div class="gr-lesson-meaning">${esc(meaning)}</div>
      </div>
      <div class="btns">
        ${grLangToggleHtml()}
        <button class="btn ${done ? 'primary' : ''}" data-act="gr-toggle-done" data-course="${course}" data-id="${l.id}">${esc(done ? t('gr_done_badge') : t('gr_mark_done'))}</button>
      </div>
    </div>

    <div class="gr-formula-box">
      <div class="gr-box-label">${esc(t('gr_formula'))}</div>
      <div class="gr-formula-txt">${esc(formula)}</div>
    </div>

    <div class="gr-explain">
      <div class="gr-box-label">${esc(t('gr_explain'))}</div>
      <p>${esc(explain)}</p>
    </div>
  </div>

  <div class="panel gr-examples-panel">
    <div class="row-between" style="margin-bottom:12px">
      <h3 style="margin:0">${esc(t('gr_examples'))}</h3>
      <a class="btn small primary" href="#/grammar/${course}/train/sentence/lesson-${l.id}">${esc(t('gr_build_lesson'))}</a>
    </div>
    <div class="gr-ex-list">
      ${(l.examples || []).map((ex, i) => {
        const sent = isEn ? ex.en : ex.jp;
        const tr = grField(ex, 'ru', 'kk');
        return `
        <div class="gr-ex-item">
          <div class="gr-ex-jp">
            <span>${i + 1}. ${esc(sent)}</span>
            <button class="icon-btn" data-act="speak-text" data-t="${esc(sent)}" data-lang="${speakLang}" title="🔊">🔊</button>
          </div>
          ${!isEn && showRm && ex.romaji ? `<div class="gr-ex-rm">${esc(ex.romaji)}</div>` : ''}
          <div class="gr-ex-ru">${esc(tr)}</div>
        </div>`;
      }).join('')}
    </div>
  </div>

  ${qz ? `
  <div class="panel gr-mini-quiz">
    <h3>${esc(t('gr_mini_quiz'))}</h3>
    <div class="gr-quiz-q">${esc(qz.q)}</div>
    <div class="gr-quiz-ru">${isKk() ? '🇰🇿' : '🇷🇺'} ${esc(grField(qz, 'ru', 'kk'))}</div>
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
        ${grLessonQuiz.picked === qz.ans ? esc(t('gr_correct')) : `${esc(t('gr_wrong_ans'))} <b>${esc(qz.opts[qz.ans])}</b>`}
        ${grField(qz, 'note', 'noteKk') ? `<div style="margin-top:6px;font-weight:500">${esc(grField(qz, 'note', 'noteKk'))}</div>` : ''}
      </div>` : ''}
  </div>` : ''}

  <div class="gr-nav-bottom">
    ${prev ? `<a class="btn" href="#/grammar/${course}/${prev.id}">← #${prev.id} ${esc(isEn ? prev.title : prev.jp)}</a>` : '<span></span>'}
    ${next ? `<a class="btn primary" href="#/grammar/${course}/${next.id}">#${next.id} ${esc(isEn ? next.title : next.jp)} →</a>` : `<a class="btn primary" href="#/grammar/${course}/train/quiz">${esc(t('gr_train_quiz'))} →</a>`}
  </div>`;
  enhanceButtons(app);
}

/* ---------- 3. Тренажёр грамматики (#/grammar/:course/train/:mode/:scope?) ---------- */
function startGrammarTrain(course, mode, scope = 'all', retryItems = null) {
  // Backwards compatibility: startGrammarTrain('quiz', 'all')
  if (course === 'quiz' || course === 'sentence') {
    retryItems = scope === 'all' ? null : scope;
    scope = mode || 'all';
    mode = course;
    course = 'jp';
  }
  const data = grammarCourseData(course);
  const isEn = course === 'en';
  const speakLang = isEn ? 'en-US' : 'ja-JP';
  const filterKey = isEn ? 'level' : 'cat';
  const trainMode = mode === 'sentence' ? 'sentence' : 'quiz';
  let pool = data.lessons;
  let title = `${trainMode === 'sentence' ? t('gr_train_sentence') : t('gr_train_quiz')} (${isEn ? 'EN' : 'N5'})`;
  let backHref = `#/grammar/${course}`;
  let backLabel = isEn ? 'English A1–B2' : 'JLPT N5';

  if (scope && scope.startsWith('lesson-')) {
    const lid = Number(scope.slice(7));
    const lesson = data.lessons.find(l => l.id === lid);
    if (lesson) {
      pool = [lesson];
      title = `🧱 ${isEn ? lesson.title : lesson.jp}`;
      backHref = `#/grammar/${course}/${lid}`;
      backLabel = `#${lid}`;
    }
  } else if (scope && scope !== 'all') {
    const info = grammarCatInfo(course, scope);
    const filtered = data.lessons.filter(l => l[filterKey] === scope);
    if (filtered.length) {
      pool = filtered;
      title = `${trainMode === 'sentence' ? '🧱' : '🎯'} ${isEn ? scope : info.name}`;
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
          const sent = isEn ? ex.en : ex.jp;
          const chunks = (ex.chunks && ex.chunks.length >= 2) ? ex.chunks : splitSentenceTokens(sent, speakLang);
          if (chunks.length >= 2 && (ex.ru || ex.kk)) allEx.push({ lesson: l, ex, sent, chunks });
        });
      });
      const maxN = scope && scope.startsWith('lesson-') ? allEx.length : 10;
      items = shuffle(allEx).slice(0, maxN);
    }
  }

  if (!items.length) {
    $('#app').innerHTML = `
      <a href="${backHref}" class="back">← ${esc(backLabel)}</a>
      <div class="panel done"><div class="big-emoji">📖</div><h2>${esc(t('nothing_found'))}</h2>
      <div class="btns"><a class="btn primary" href="#/grammar/${course}">${esc(t('back'))}</a></div></div>`;
    enhanceButtons($('#app'));
    return;
  }

  grTrain = {
    course, isEn, speakLang, mode: trainMode, scope, title, backHref, backLabel,
    items, i: 0, correct: 0, total: 0, wrong: [], finished: false, s: {},
  };
  setupGrTrainItem();
  renderGrammarTrain();
}

function setupGrTrainItem() {
  if (!grTrain || grTrain.i >= grTrain.items.length) return;
  const item = grTrain.items[grTrain.i];
  if (grTrain.mode === 'quiz') {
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
    for (let t0 = 0; t0 < 10 && tokens.length > 1 && order.every((v, i) => tokens[v] === tokens[i]); t0++) order = shuffle(order);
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
  if (ok) {
    grTrain.correct++;
    if (typeof playSfx === 'function') playSfx('ok');
    if (typeof addXp === 'function') addXp(10);
  } else {
    grTrain.wrong.push(s.item);
    if (typeof playSfx === 'function') playSfx('bad');
    if (typeof logMistake === 'function') {
      logMistake({
        kind: 'grammar',
        key: `gr:${grTrain.course}:${s.item.lesson.id}`,
        q: s.item.quiz.q,
        ru: s.item.quiz.ru,
        kk: s.item.quiz.kk || s.item.quiz.ru,
        opts: s.opts,
        ans: s.ans,
        note: s.item.quiz.note,
        noteKk: s.item.quiz.noteKk,
      });
    }
  }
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
    speak(s.item.sent, grTrain.speakLang);
    return;
  }
  const ok = grTrain.isEn
    ? norm(s.picked.map(i => s.bank[i]).join(' ')) === norm(s.tokens.join(' '))
    : s.picked.map(i => s.bank[i]).join('').replace(/\s+/g, '') === s.tokens.join('').replace(/\s+/g, '');
  if (ok) {
    s.result = 'ok'; s.shake = false;
    grTrain.total++; grTrain.correct++;
    if (typeof playSfx === 'function') playSfx('ok');
    renderGrammarTrain();
    speak(s.item.sent, grTrain.speakLang);
  } else {
    s.shake = true;
    if (typeof playSfx === 'function') playSfx('bad');
    renderGrammarTrain();
  }
}

function renderGrammarTrain() {
  const app = $('#app');
  if (!grTrain || !app) return;
  const tr = grTrain;
  if (tr.finished) {
    const acc = tr.total ? Math.round((tr.correct / tr.total) * 100) : 0;
    const emoji = acc >= 90 ? '🏆' : acc >= 70 ? '🎉' : acc >= 50 ? '👍' : '💪';
    app.innerHTML = `
    <a href="${tr.backHref}" class="back">← ${esc(tr.backLabel)}</a>
    <div class="panel done result">
      <div class="big-emoji">${emoji}</div>
      <h2>${esc(tr.title)}</h2>
      <div class="score-big">${tr.correct} / ${tr.total}</div>
      <p class="muted">${esc(t('gr_accuracy', { acc }))}</p>
      <div class="btns">
        <button class="btn primary" data-act="gr-tr-restart">${esc(t('gr_retry_round'))}</button>
        ${tr.wrong.length ? `<button class="btn" data-act="gr-tr-retry">${esc(t('gr_retry_wrong'))}</button>` : ''}
        <a class="btn" href="${tr.backHref}">${esc(t('back'))}</a>
      </div>
    </div>
    ${tr.wrong.length ? `
      <div class="panel mistakes">
        <h3>${esc(t('gr_review_mistakes', { n: tr.wrong.length }))}</h3>
        ${tr.wrong.map(it => `
          <div class="mistake">
            <a href="#/grammar/${tr.course}/${it.lesson.id}"><b>#${it.lesson.id} ${esc(tr.isEn ? it.lesson.title : it.lesson.jp)}</b></a>
            <span class="muted">— ${esc(grField(it.lesson, 'meaning', 'meaningKk'))}</span>
          </div>`).join('')}
      </div>` : ''}`;
    enhanceButtons(app);
    return;
  }

  const pct = (tr.i / tr.items.length) * 100;
  const top = `
  <div class="study-top">
    <a href="${tr.backHref}" class="back">← ${esc(tr.backLabel)}</a>
    <div class="game-title">${esc(tr.title)}</div>
    <div class="muted">${tr.i + 1} / ${tr.items.length} · ✅ ${tr.correct}</div>
  </div>
  <div class="g-progress"><div style="width:${pct}%"></div></div>`;

  if (tr.mode === 'quiz') {
    const s = tr.s, l = s.item.lesson, qz = s.item.quiz;
    const done = s.picked !== null;
    const filled = qz.q.replace('___', s.opts[s.ans]);
    app.innerHTML = top + `
    <div class="flashcard game-card">
      <div class="muted">${esc(t('gr_quiz_prompt'))}</div>
      <div class="cloze-sentence">${esc(done ? filled : qz.q)} ${done ? `<button class="icon-btn" data-act="speak-text" data-t="${esc(filled)}" data-lang="${tr.speakLang}">🔊</button>` : ''}</div>
      <div class="cloze-ru">${isKk() ? '🇰🇿' : '🇷🇺'} ${esc(grField(qz, 'ru', 'kk'))}</div>
      ${done ? `
        <div class="g-result ${s.picked === s.ans ? 'correct' : 'wrong'}">
          ${s.picked === s.ans ? esc(t('gr_correct')) : `${esc(t('gr_wrong_ans'))} <b>${esc(s.opts[s.ans])}</b>`}
          ${grField(qz, 'note', 'noteKk') ? `<div style="margin-top:6px;font-weight:500">${esc(grField(qz, 'note', 'noteKk'))}</div>` : ''}
          <div style="margin-top:8px"><a class="btn small" href="#/grammar/${tr.course}/${l.id}">${esc(t('gr_open_lesson', { id: l.id }))}</a></div>
        </div>` : ''}
    </div>
    <div class="options">
      ${s.opts.map((o, i) => {
        let cls = '';
        if (done) cls = i === s.ans ? 'correct' : i === s.picked ? 'wrong' : 'dim';
        return `<button class="opt ${cls}" data-act="gr-tr-opt" data-i="${i}" ${done ? 'disabled' : ''}><kbd>${i + 1}</kbd> ${esc(o)}</button>`;
      }).join('')}
    </div>
    ${done ? `<div class="answer-bar"><button class="btn primary big" data-act="gr-tr-next">${esc(t('next'))} <kbd>Enter</kbd></button></div>` : ''}`;
  } else {
    const s = tr.s, l = s.item.lesson, ex = s.item.ex;
    const showRm = db.settings?.showRomaji !== false;
    const builtChips = s.picked.length
      ? s.picked.map((bi, pos) => `<button class="sb-chip placed" data-act="gr-sb-unpick" data-pos="${pos}" ${s.result ? 'disabled' : ''}>${esc(s.bank[bi])}</button>`).join('')
      : `<span class="sb-placeholder">${esc(t('gr_sb_placeholder'))}</span>`;
    const bankChips = s.bank.map((tok, i) => {
      const used = s.picked.includes(i);
      return `<button class="sb-chip ${used ? 'used' : ''}" data-act="gr-sb-pick" data-i="${i}" ${used || s.result ? 'disabled' : ''}>${esc(tok)}</button>`;
    }).join('');
    let res = '';
    if (s.result === 'ok') {
      res = `<div class="g-result correct">${esc(t('gr_sb_ok'))} <b>${esc(s.item.sent)}</b> <button class="icon-btn" data-act="speak-text" data-t="${esc(s.item.sent)}" data-lang="${tr.speakLang}">🔊</button>${!tr.isEn && showRm && ex.romaji ? `<div class="gr-ex-rm" style="margin-top:4px">${esc(ex.romaji)}</div>` : ''}</div>`;
    } else if (s.result === 'wrong') {
      res = `<div class="g-result wrong">${esc(t('gr_sb_correct'))} <b>${esc(s.item.sent)}</b> <button class="icon-btn" data-act="speak-text" data-t="${esc(s.item.sent)}" data-lang="${tr.speakLang}">🔊</button>${!tr.isEn && showRm && ex.romaji ? `<div class="gr-ex-rm" style="margin-top:4px">${esc(ex.romaji)}</div>` : ''}</div>`;
    } else if (s.shake) {
      res = `<div class="g-result wrong">${esc(t('gr_sb_shake'))}</div>`;
    }
    app.innerHTML = top + `
    <div class="flashcard game-card sb-card">
      <div class="gr-hint-pill">${esc(t('gr_topic'))} <b>${esc(tr.isEn ? l.title : l.jp)}</b> — ${esc(grField(l, 'meaning', 'meaningKk'))}</div>
      <div class="sb-answer ${s.result || ''} ${s.shake ? 'shake' : ''}">${builtChips}</div>
      ${res}
      <div class="sb-ru-box">
        <div class="sb-ru-label">${isKk() ? '🇰🇿' : '🇷🇺'} ${esc(t('gr_sb_prompt'))}</div>
        <div class="sb-ru-text">${esc(grField(ex, 'ru', 'kk'))}</div>
      </div>
    </div>
    <div class="sb-bank">${bankChips}</div>
    <div class="answer-bar">${s.result
      ? `<button class="btn primary big" data-act="gr-tr-next">${esc(t('next'))} <kbd>Enter</kbd></button>`
      : `<button class="btn" data-act="gr-sb-erase">${esc(t('erase'))}</button>
         <button class="btn" data-act="gr-sb-hint">${esc(t('hint'))}</button>
         <button class="btn" data-act="gr-sb-giveup">${esc(t('idk'))}</button>
         <button class="btn primary big" data-act="gr-sb-check" ${s.picked.length ? '' : 'disabled'}>${esc(t('check'))} <kbd>Enter</kbd></button>`}
    </div>`;
  }
  enhanceButtons(app);
}

const grammarActions = {
  'set-gr-lang': el => { if (typeof setGrammarLang === 'function') setGrammarLang(el.dataset.lang); },
  'gr-cat': el => {
    const course = el.dataset.course || 'jp';
    grState[course].filter = el.dataset.cat;
    renderGrammarList(course);
  },
  'gr-jplvl': el => {
    grState.jp.level = el.dataset.lvl;
    renderGrammarList('jp');
  },
  'gr-todo': el => {
    const course = el.dataset.course || 'jp';
    grState[course].onlyTodo = !grState[course].onlyTodo;
    renderGrammarList(course);
  },
  'gr-toggle-done': el => {
    const course = el.dataset.course || 'jp';
    const id = Number(el.dataset.id);
    const val = toggleGrammarDone(course, id);
    toast(val ? t('gr_done_badge') : '↩');
    renderGrammarLesson(course, id);
  },
  'gr-lq-pick': el => {
    if (grLessonQuiz.picked !== null) return;
    const idx = Number(el.dataset.i);
    grLessonQuiz.picked = idx;
    const l = grammarCourseData(grLessonQuiz.course).lessons.find(x => x.id === grLessonQuiz.id);
    if (l && l.quiz && typeof playSfx === 'function') playSfx(idx === l.quiz.ans ? 'ok' : 'bad');
    renderGrammarLesson(grLessonQuiz.course, grLessonQuiz.id);
  },
  'gr-tr-opt': el => grTrainQuizPick(Number(el.dataset.i)),
  'gr-tr-next': () => grTrainNext(),
  'gr-tr-restart': () => grTrain && startGrammarTrain(grTrain.course, grTrain.mode, grTrain.scope),
  'gr-tr-retry': () => grTrain && startGrammarTrain(grTrain.course, grTrain.mode, grTrain.scope, shuffle(grTrain.wrong)),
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
    if (e.key === 'Enter') { e.preventDefault(); startGrammarTrain(grTrain.course, grTrain.mode, grTrain.scope); }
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

