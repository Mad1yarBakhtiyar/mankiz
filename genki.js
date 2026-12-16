'use strict';
/* ================== Genki I Interactive Textbook & Workbook (#/genki) ================== */
let genkiUi = { lessonId: null, tab: 'workbook', showRm: true, showTr: true, openSamples: {} };

function genkiLessons() {
  return window.MANKIZ_GENKI1 || [];
}
function genkiAnswersMap() {
  db.genkiAnswers ||= {};
  return db.genkiAnswers;
}
function genkiDoneMap() {
  db.genkiDone ||= {};
  return db.genkiDone;
}
function isGenkiLessonDone(id) {
  return Boolean(genkiDoneMap()[id]);
}
function getGenkiAns(lessonId, taskId) {
  return genkiAnswersMap()[lessonId]?.[taskId] || '';
}
function setGenkiAns(lessonId, taskId, val) {
  const m = genkiAnswersMap();
  m[lessonId] ||= {};
  m[lessonId][taskId] = val;
  save();
}
function lessonAnsweredCount(lesson) {
  const m = genkiAnswersMap()[lesson.id] || {};
  return (lesson.tasks || []).filter(t => String(m[t.id] || '').trim().length > 0).length;
}

/* ---------- Генерация готового промпта и файла .txt для проверки в ИИ ---------- */
function buildGenkiAiReport(lessonsList) {
  const lines = [
    '============================================================',
    'ЗАПРОС НА ПРОВЕРКУ ПИСЬМЕННЫХ ЗАДАНИЙ — GENKI I (ЯПОНСКИЙ)',
    '============================================================',
    '',
    'Промпт для ИИ-преподавателя:',
    'Ты — опытный преподаватель японского языка по учебнику Genki I.',
    'Проверь мои письменные ответы ниже по каждому заданию:',
    '1. Оцени грамматику, выбор частиц (は/が/を/に/で/へ/の), спряжения и вежливый/короткий стиль.',
    '2. Укажи на ошибки в хирагане, катакане или кандзи (если есть).',
    '3. Дай краткое объяснение каждой ошибки на русском языке.',
    '4. Напиши естественный исправленный вариант и поставь итоговую оценку (из 10) с рекомендацией, что повторить.',
    '',
  ];

  let totalWritten = 0;
  for (const l of lessonsList) {
    const ansMap = genkiAnswersMap()[l.id] || {};
    const note = String(ansMap.__notes || '').trim();
    const hasAny = (l.tasks || []).some(tk => String(ansMap[tk.id] || '').trim()) || note;
    if (lessonsList.length > 1 && !hasAny) continue;

    lines.push('------------------------------------------------------------');
    lines.push(`УРОК ${l.id}: ${l.kanji} (${l.jp}) — ${l.ru}`);
    lines.push(`Грамматика урока: ${(l.grammar || []).map(g => g.title).join('; ')}`);
    lines.push('------------------------------------------------------------');
    lines.push('');

    (l.tasks || []).forEach((tk, idx) => {
      const userText = String(ansMap[tk.id] || '').trim();
      if (userText) totalWritten++;
      lines.push(`Задание ${idx + 1} [${tk.label}]:`);
      lines.push(`Условие: ${tk.prompt}`);
      lines.push(`Мой ответ: ${userText || '(ещё не заполнено)'}`);
      lines.push('');
    });

    if (note) {
      lines.push('Мои заметки / вопросы к уроку:');
      lines.push(note);
      lines.push('');
    }
  }

  if (lessonsList.length > 1 && totalWritten === 0) {
    lines.push('(Пока нет заполненных ответов — напишите ответы в заданиях уроков и скачайте файл снова.)');
  }

  lines.push('============================================================');
  lines.push(`Экспортировано из MankiZ · ${new Date().toLocaleString('ru-RU')}`);
  return lines.join('\n');
}

function downloadGenkiReport(lessonsList, filename) {
  const txt = buildGenkiAiReport(lessonsList);
  const blob = new Blob(['\uFEFF' + txt], { type: 'text/plain;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
  toast(`📥 Файл сохранён: ${filename}`);
}

function copyGenkiReport(lessonsList) {
  const txt = buildGenkiAiReport(lessonsList);
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(txt).then(
      () => toast('📋 Готовый промпт с ответами скопирован! Вставьте в ваш ИИ'),
      () => openModal(`<h2>Промпт для проверки в ИИ</h2><p class="muted">Скопируйте текст ниже и отправьте в ChatGPT / Gemini / Claude:</p><textarea readonly style="min-height:260px">${esc(txt)}</textarea><div class="modal-actions"><button class="btn primary" data-act="close">Закрыть</button></div>`)
    );
  } else {
    openModal(`<h2>Промпт для проверки в ИИ</h2><textarea readonly style="min-height:260px">${esc(txt)}</textarea><div class="modal-actions"><button class="btn primary" data-act="close">Закрыть</button></div>`);
  }
}

/* ---------- Добавление слов урока в личную колоду ---------- */
function addGenkiVocabToDeck(lesson) {
  const key = `genki1:lesson-${lesson.id}`;
  let d = db.decks.find(x => x.sourceKey === key);
  if (!d) {
    d = { id: uid(), name: `📘 Genki I · Урок ${lesson.id} — ${lesson.ru}`, lang: 'ja-JP', direction: 'forward', sourceKey: key, created: Date.now() };
    db.decks.push(d);
  }
  const existing = new Set(deckCards(d.id).map(c => c.front));
  let added = 0;
  (lesson.vocab || []).forEach(([hira, kanji, rm, ru]) => {
    const front = kanji || hira;
    if (existing.has(front)) return;
    const card = newCard(d.id, front, ru, '', hira, '');
    if (isWordKnown('ja-JP', front)) card.state = 'known';
    db.cards.push(card);
    existing.add(front);
    added++;
  });
  save();
  if (typeof playSfx === 'function') playSfx('ok');
  toast(added ? `Добавлено в колоду Genki (Урок ${lesson.id}): ${added} слов` : 'Все слова этого урока уже в колоде');
  return d;
}

function playGenkiDialogue(lesson) {
  if (!window.speechSynthesis || !lesson?.dialogue?.length) return;
  try { speechSynthesis.cancel(); } catch {}
  let i = 0;
  const next = () => {
    if (i >= lesson.dialogue.length) return;
    const u = new SpeechSynthesisUtterance(lesson.dialogue[i].jp);
    u.lang = 'ja-JP';
    u.rate = 0.88;
    u.onend = () => { i++; next(); };
    try { speechSynthesis.speak(u); } catch {}
  };
  next();
}

/* ---------- 1. Каталог курса Genki I (#/genki) ---------- */
function renderGenkiHub() {
  const app = $('#app');
  const lessons = genkiLessons();
  const doneCnt = lessons.filter(l => isGenkiLessonDone(l.id)).length;
  const totalTasks = lessons.reduce((s, l) => s + (l.tasks?.length || 0), 0);
  const answeredTasks = lessons.reduce((s, l) => s + lessonAnsweredCount(l), 0);
  const pct = lessons.length ? Math.round((doneCnt / lessons.length) * 100) : 0;

  app.innerHTML = `
  <a href="#/library" class="back">← ${esc(t('nav_learn'))}</a>
  ${typeof pageHead === 'function'
    ? pageHead('📘 Учебник Genki I (Уроки 1–12)', 'Адаптированный интерактивный курс: диалоги с озвучкой, словарь, грамматика и рабочая тетрадь с экспортом ответов для проверки в вашем ИИ', `
      <div class="btns">
        <button class="btn primary" data-act="genki-export-all">📥 Скачать все ответы (.txt)</button>
        <button class="btn" data-act="genki-copy-all">📋 Копировать для ИИ</button>
      </div>`)
    : '<h1>📘 Genki I</h1>'}

  <section class="goal-card gr-hero">
    <div class="goal-head">
      <div>
        <div class="goal-title">📘 Пройдено <b>${doneCnt}</b> из <b>${lessons.length}</b> уроков (${pct}%)</div>
        <div class="muted">Письменных заданий выполнено: <b>${answeredTasks}</b> из <b>${totalTasks}</b> · ответы сохраняются автоматически</div>
      </div>
      <span class="badge new">JLPT N5 · 12 глав</span>
    </div>
    <div class="goal-bar"><div style="width:${pct}%"></div></div>
  </section>

  <div class="gr-grid" style="margin-top:18px">
    ${lessons.map(l => {
      const done = isGenkiLessonDone(l.id);
      const ans = lessonAnsweredCount(l);
      const tot = (l.tasks || []).length;
      return `
      <a class="gr-card ${done ? 'is-done' : ''}" href="#/genki/${l.id}">
        <div class="gr-card-top">
          <span class="gr-num">${esc(l.icon)} Урок ${l.id}</span>
          <span class="badge ${done ? 'review' : ans ? 'new' : ''}">${done ? '✓ Пройден' : `✍️ ${ans}/${tot}`}</span>
        </div>
        <div class="gr-jp">${esc(l.kanji)}</div>
        <div class="gr-romaji">${esc(l.jp)} · ${esc(l.romaji)}</div>
        <div class="gr-meaning"><b>${esc(l.ru)}</b> — ${esc(l.summary)}</div>
      </a>`;
    }).join('')}
  </div>`;
  enhanceButtons(app);
}

/* ---------- 2. Страница одного урока Genki I (#/genki/:id) ---------- */
function renderGenkiLesson(id) {
  const app = $('#app');
  const lessons = genkiLessons();
  const idx = lessons.findIndex(l => l.id === Number(id));
  if (idx < 0) { location.hash = '#/genki'; return; }
  const l = lessons[idx];
  const prev = lessons[idx - 1];
  const next = lessons[idx + 1];
  if (genkiUi.lessonId !== l.id) {
    genkiUi.lessonId = l.id;
    genkiUi.openSamples = {};
  }
  const done = isGenkiLessonDone(l.id);
  const ansCnt = lessonAnsweredCount(l);
  const totCnt = (l.tasks || []).length;

  const tabs = [
    ['dialogue', `💬 Диалог (${l.dialogue.length})`],
    ['vocab', `📚 Словарь (${l.vocab.length})`],
    ['grammar', `📐 Грамматика (${l.grammar.length})`],
    ['workbook', `✍️ Задания (${ansCnt}/${totCnt})`],
  ];

  let tabBody = '';
  if (genkiUi.tab === 'dialogue') {
    tabBody = `
    <div class="panel" style="margin-top:14px">
      <div class="row-between" style="margin-bottom:14px">
        <div>
          <h3 style="margin:0">💬 Диалог урока (会話)</h3>
          <div class="muted">Слушайте целиком или по одной реплике и повторяйте вслух</div>
        </div>
        <div class="btns">
          <button class="btn primary small" data-act="genki-play-dlg" data-id="${l.id}">▶ Слушать диалог</button>
          <button class="btn small ${genkiUi.showRm ? 'primary' : ''}" data-act="genki-rm">Ромадзи</button>
          <button class="btn small ${genkiUi.showTr ? 'primary' : ''}" data-act="genki-tr">Перевод</button>
        </div>
      </div>
      <div class="dlg-chat">
        ${l.dialogue.map((line, i) => `
          <div class="dlg-bubble ${i % 2 === 1 ? 'right' : 'left'}">
            <div class="dlg-sp">
              <b>${esc(line.sp)}</b>
              <button class="icon-btn" data-act="speak-text" data-t="${esc(line.jp)}" data-lang="ja-JP" title="🔊">🔊</button>
            </div>
            <div class="dlg-txt">${esc(line.jp)}</div>
            ${genkiUi.showRm ? `<div class="gr-ex-rm">${esc(line.romaji)}</div>` : ''}
            ${genkiUi.showTr ? `<div class="dlg-tr">${esc(line.ru)}</div>` : ''}
          </div>`).join('')}
      </div>
    </div>`;
  } else if (genkiUi.tab === 'vocab') {
    const existingDeck = db.decks.find(x => x.sourceKey === `genki1:lesson-${l.id}`);
    tabBody = `
    <div class="panel" style="margin-top:14px">
      <div class="row-between" style="margin-bottom:14px">
        <div>
          <h3 style="margin:0">📚 Словарь урока ${l.id} (${l.vocab.length} слов)</h3>
          <div class="muted">Добавьте слова в свою колоду, чтобы учить их в Anki, Quizlet и 15 играх</div>
        </div>
        <div class="btns">
          <button class="btn primary small" data-act="genki-add-deck" data-id="${l.id}">${existingDeck ? '↻ Обновить колоду' : '+ В мои колоды'}</button>
          ${existingDeck ? `<a class="btn small" href="#/deck/${existingDeck.id}">🎮 Открыть колоду</a>` : ''}
        </div>
      </div>
      <div class="lib-word-list">
        ${l.vocab.map(([hira, kanji, rm, ru, pos]) => {
          const front = kanji || hira;
          const known = isWordKnown('ja-JP', front);
          return `
          <div class="lib-word-card ${known ? 'is-known' : ''}">
            <div class="lib-word-head">
              <div class="lib-word-main">
                <span class="lib-w">${esc(front)}</span>
                ${hira && hira !== front ? `<span class="meta-pill">${esc(hira)}</span>` : ''}
                <span class="romaji">(${esc(rm)})</span>
                ${pos ? `<span class="badge">${esc(pos)}</span>` : ''}
                <button class="icon-btn" data-act="speak-text" data-t="${esc(hira || front)}" data-lang="ja-JP">🔊</button>
              </div>
              <div class="lib-word-right">
                <div class="lib-ru">${esc(ru)}</div>
                <button class="know-btn ${known ? 'active' : ''}" data-act="toggle-lib-known"
                  data-lang="ja-JP" data-word="${esc(front)}" data-ru="${esc(ru)}" data-reading="${esc(hira)}" data-ex="" data-exru="">✓ Знаю</button>
              </div>
            </div>
          </div>`;
        }).join('')}
      </div>
    </div>`;
  } else if (genkiUi.tab === 'grammar') {
    tabBody = `
    <div style="display:flex;flex-direction:column;gap:14px;margin-top:14px">
      ${l.grammar.map((g, gi) => `
        <div class="panel">
          <div class="lib-pill">Грамматика ${l.id}.${gi + 1}</div>
          <h3 style="margin:8px 0 10px;font-size:1.18rem">${esc(g.title)}</h3>
          <div class="gr-formula-box">
            <div class="gr-box-label">📐 Формула</div>
            <div class="gr-formula-txt">${esc(g.formula)}</div>
          </div>
          <p style="margin:12px 0 14px;line-height:1.6">${esc(g.explain)}</p>
          <div class="gr-ex-list">
            ${(g.examples || []).map(([jp, rm, ru]) => `
              <div class="gr-ex-item">
                <div class="gr-ex-jp">
                  <span>${esc(jp)}</span>
                  <button class="icon-btn" data-act="speak-text" data-t="${esc(jp)}" data-lang="ja-JP">🔊</button>
                </div>
                <div class="gr-ex-rm">${esc(rm)}</div>
                <div class="gr-ex-ru">${esc(ru)}</div>
              </div>`).join('')}
          </div>
        </div>`).join('')}
    </div>`;
  } else {
    // Workbook tab with live saved writing fields + AI export
    const notesVal = getGenkiAns(l.id, '__notes');
    tabBody = `
    <div class="panel genki-ai-bar" style="margin-top:14px">
      <div class="row-between">
        <div>
          <div class="lib-pill">🤖 Проверка в вашем ИИ (ChatGPT / Gemini / Claude)</div>
          <h3 style="margin:7px 0 3px">Пишите ответы прямо здесь — и скачивайте на проверку</h3>
          <div class="muted">Выполнено: <b id="genki-ans-cnt">${ansCnt}</b> из <b>${totCnt}</b> · всё автоматически сохраняется в браузере</div>
        </div>
        <div class="btns">
          <button class="btn primary" data-act="genki-export-one" data-id="${l.id}">📥 Скачать .txt для ИИ</button>
          <button class="btn" data-act="genki-copy-one" data-id="${l.id}">📋 Скопировать промпт</button>
        </div>
      </div>
    </div>

    <div class="genki-tasks-list">
      ${l.tasks.map((tk, ti) => {
        const val = getGenkiAns(l.id, tk.id);
        const showS = Boolean(genkiUi.openSamples[tk.id]);
        const isLong = tk.type === 'essay';
        return `
        <div class="panel genki-task-card ${val.trim() ? 'is-answered' : ''}">
          <div class="row-between" style="margin-bottom:8px">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
              <span class="badge new">Задание ${ti + 1}</span>
              <span class="muted" style="font-weight:700">${esc(tk.label)}</span>
            </div>
            <button type="button" class="btn small" data-act="genki-sample" data-tid="${esc(tk.id)}">${showS ? '🙈 Скрыть образец' : '👁 Образец'}</button>
          </div>
          <div class="genki-task-prompt">${esc(tk.prompt)}</div>
          ${tk.hint ? `<div class="muted" style="font-size:.84rem;margin:6px 0 10px">💡 Подсказка: <code>${esc(tk.hint)}</code></div>` : ''}
          <textarea class="genki-textarea" data-genki-lid="${l.id}" data-genki-tid="${esc(tk.id)}" rows="${isLong ? 5 : 3}" placeholder="Напишите ваш ответ на японском (хираганой, кандзи или ромадзи)…">${esc(val)}</textarea>
          ${showS ? `
            <div class="gr-formula-box" style="margin-top:10px">
              <div class="gr-box-label">✓ Возможный образец ответа <button class="icon-btn" data-act="speak-text" data-t="${esc(tk.sample)}" data-lang="ja-JP">🔊</button></div>
              <div style="white-space:pre-line;font-weight:600">${esc(tk.sample)}</div>
            </div>` : ''}
        </div>`;
      }).join('')}

      <div class="panel">
        <h3 style="margin:0 0 6px">📝 Мои заметки и вопросы к уроку ${l.id}</h3>
        <div class="muted" style="margin-bottom:10px">Эти заметки также попадут в экспортируемый файл для вашего ИИ.</div>
        <textarea class="genki-textarea" data-genki-lid="${l.id}" data-genki-tid="__notes" rows="3" placeholder="Запишите сложные моменты или вопросы для ИИ-преподавателя…">${esc(notesVal)}</textarea>
      </div>
    </div>

    <div class="panel" style="margin-top:14px">
      <div class="row-between">
        <div class="muted">Готовы проверить написанное? Скачайте файл или скопируйте готовый промпт и отправьте в свой ИИ.</div>
        <div class="btns">
          <button class="btn primary" data-act="genki-export-one" data-id="${l.id}">📥 Скачать ответы урока ${l.id} (.txt)</button>
          <button class="btn" data-act="genki-copy-one" data-id="${l.id}">📋 Скопировать промпт</button>
          <button class="btn danger small" data-act="genki-clear-one" data-id="${l.id}">🗑 Очистить ответы</button>
        </div>
      </div>
    </div>`;
  }

  app.innerHTML = `
  <div class="study-top">
    <a href="#/genki" class="back">← Все уроки Genki I</a>
    <div class="muted">Genki I · Урок ${l.id} / ${lessons.length}</div>
  </div>

  <div class="panel read-story-head">
    <div class="row-between">
      <div>
        <div class="lib-pill">${esc(l.icon)} Genki I · Lesson ${l.id} · ${esc(l.level)}</div>
        <h1 style="margin:8px 0 4px">${esc(l.kanji)} <span class="muted" style="font-size:.6em;font-weight:600">(${esc(l.jp)})</span></h1>
        <div class="muted">${esc(l.ru)} — ${esc(l.summary)}</div>
      </div>
      <div class="btns">
        <button class="btn small ${done ? 'primary' : ''}" data-act="genki-done" data-id="${l.id}">${done ? '✓ Урок пройден' : '✓ Отметить пройденным'}</button>
      </div>
    </div>
    <div class="lvl-switch" style="margin-top:14px">
      ${tabs.map(([k, lbl]) => `<button class="lvl-tab ${genkiUi.tab === k ? 'active' : ''}" data-act="genki-tab" data-tab="${k}" data-id="${l.id}">${esc(lbl)}</button>`).join('')}
    </div>
  </div>

  ${tabBody}

  <div class="gr-nav-bottom">
    ${prev ? `<a class="btn" href="#/genki/${prev.id}">← Урок ${prev.id}: ${esc(prev.ru)}</a>` : '<span></span>'}
    ${next ? `<a class="btn primary" href="#/genki/${next.id}">Урок ${next.id}: ${esc(next.ru)} →</a>` : `<a class="btn primary" href="#/genki">Все уроки Genki I →</a>`}
  </div>`;

  // Bind live auto-save on textareas
  app.querySelectorAll('.genki-textarea').forEach(ta => {
    ta.oninput = () => {
      const lid = Number(ta.dataset.genkiLid);
      const tid = ta.dataset.genkiTid;
      setGenkiAns(lid, tid, ta.value);
      const card = ta.closest('.genki-task-card');
      if (card) card.classList.toggle('is-answered', ta.value.trim().length > 0);
      const cntEl = $('#genki-ans-cnt');
      if (cntEl) cntEl.textContent = String(lessonAnsweredCount(l));
    };
  });

  enhanceButtons(app);
}

const genkiActions = {
  'genki-tab': el => {
    genkiUi.tab = el.dataset.tab;
    renderGenkiLesson(Number(el.dataset.id));
  },
  'genki-rm': () => {
    genkiUi.showRm = !genkiUi.showRm;
    renderGenkiLesson(genkiUi.lessonId);
  },
  'genki-tr': () => {
    genkiUi.showTr = !genkiUi.showTr;
    renderGenkiLesson(genkiUi.lessonId);
  },
  'genki-play-dlg': el => {
    const l = genkiLessons().find(x => x.id === Number(el.dataset.id));
    if (l) playGenkiDialogue(l);
  },
  'genki-add-deck': el => {
    const l = genkiLessons().find(x => x.id === Number(el.dataset.id));
    if (l) { addGenkiVocabToDeck(l); renderGenkiLesson(l.id); }
  },
  'genki-sample': el => {
    const tid = el.dataset.tid;
    genkiUi.openSamples[tid] = !genkiUi.openSamples[tid];
    renderGenkiLesson(genkiUi.lessonId);
  },
  'genki-done': el => {
    const id = Number(el.dataset.id);
    const m = genkiDoneMap();
    if (m[id]) delete m[id];
    else { m[id] = true; if (typeof addXp === 'function') onceXP("genki:"+id,35); markPractice(); }
    save();
    if (typeof playSfx === 'function') playSfx(m[id] ? 'know' : 'flip');
    renderGenkiLesson(id);
  },
  'genki-export-one': el => {
    const l = genkiLessons().find(x => x.id === Number(el.dataset.id));
    if (l) downloadGenkiReport([l], `genki1-lesson-${l.id}-answers.txt`);
  },
  'genki-copy-one': el => {
    const l = genkiLessons().find(x => x.id === Number(el.dataset.id));
    if (l) copyGenkiReport([l]);
  },
  'genki-export-all': () => {
    downloadGenkiReport(genkiLessons(), `genki1-all-answers-${dateKey()}.txt`);
  },
  'genki-copy-all': () => {
    copyGenkiReport(genkiLessons());
  },
  'genki-clear-one': el => {
    const id = Number(el.dataset.id);
    if (!confirm(`Очистить все ваши письменные ответы в Уроке ${id}?`)) return;
    delete genkiAnswersMap()[id];
    save();
    toast('Ответы очищены');
    renderGenkiLesson(id);
  },
};
