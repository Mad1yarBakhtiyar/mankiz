'use strict';
/* ================== Проверка словарного запаса (EN A1–C1 & JP JLPT N5–N2) (#/vocab-check) ================== */
let vcCfg = { lang: 'en', mode: 'quick', level: 'all' };
let vcRun = null;

function vcLevelsFor(lang) {
  return lang === 'jp' ? ['N5', 'N4', 'N3', 'N2'] : ['A1', 'A2', 'B1', 'B2', 'C1'];
}

function vcCourseWords(lang) {
  if (lang === 'jp') return window.MANKIZ_JLPT_N5?.words || [];
  return window.MANKIZ_OXFORD?.words || [];
}

function startVocabCheck(lang = vcCfg.lang, mode = vcCfg.mode, level = vcCfg.level) {
  vcCfg = { lang, mode, level };
  const allWords = vcCourseWords(lang);
  const levels = vcLevelsFor(lang);
  const picked = [];

  if (level !== 'all') {
    const pool = allWords.filter(w => w[2] === level);
    const limit = mode === 'quick' ? 25 : mode === 'full' ? 60 : pool.length;
    picked.push(...shuffle(pool).slice(0, limit));
  } else {
    const perLvl = mode === 'quick' ? (lang === 'jp' ? 12 : 10) : (lang === 'jp' ? 25 : 20);
    for (const lv of levels) {
      const pool = allWords.filter(w => w[2] === lv);
      picked.push(...shuffle(pool).slice(0, perLvl));
    }
  }

  if (!picked.length) {
    toast('Словарь ещё не загружен');
    return;
  }

  vcRun = {
    lang,
    langCode: lang === 'jp' ? 'ja-JP' : 'en-US',
    levels,
    items: picked,
    i: 0,
    known: [],
    unknown: [],
    showTr: false,
    showReading: false,
    finished: false,
    resTab: 'unknown',
    savedUnknown: false,
    savedKnown: false,
    history: [],
  };
  renderVocabCheck();
}

function vcDecide(isKnown) {
  if (!vcRun || vcRun.finished || vcRun.i >= vcRun.items.length) return;
  const w = vcRun.items[vcRun.i];
  vcRun.history.push({ i: vcRun.i, isKnown });
  if (isKnown) {
    vcRun.known.push(w);
    if (typeof playSfx === 'function') playSfx('ok');
  } else {
    vcRun.unknown.push(w);
    if (typeof playSfx === 'function') playSfx('flip');
  }
  vcRun.i++;
  vcRun.showTr = false;
  vcRun.showReading = false;
  if (vcRun.i >= vcRun.items.length) finishVocabCheck();
  else renderVocabCheck();
}

function vcUndo() {
  if (!vcRun || !vcRun.history.length || vcRun.finished) return;
  const last = vcRun.history.pop();
  vcRun.i = last.i;
  if (last.isKnown) vcRun.known.pop();
  else vcRun.unknown.pop();
  vcRun.showTr = false;
  vcRun.showReading = false;
  renderVocabCheck();
}

function finishVocabCheck() {
  if (!vcRun) return;
  vcRun.finished = true;
  const allWords = vcCourseWords(vcRun.lang);
  const byLvl = {};
  let estTotal = 0;

  for (const lv of vcRun.levels) {
    const k = vcRun.known.filter(w => w[2] === lv).length;
    const u = vcRun.unknown.filter(w => w[2] === lv).length;
    const seen = k + u;
    const pct = seen ? Math.round((k / seen) * 100) : null;
    const totalInLvl = allWords.filter(w => w[2] === lv).length;
    if (pct !== null) estTotal += Math.round((pct / 100) * totalInLvl);
    byLvl[lv] = { known: k, unknown: u, seen, pct, totalInLvl };
  }

  let estLevel = vcRun.levels[0];
  for (const lv of vcRun.levels) {
    if (byLvl[lv].pct !== null && byLvl[lv].pct >= 55) estLevel = lv;
  }

  vcRun.summary = { byLvl, estTotal, estLevel, totalCourse: allWords.length };
  db.vocabCheckLast ||= {};
  db.vocabCheckLast[vcRun.lang] = {
    at: Date.now(),
    estTotal,
    estLevel,
    known: vcRun.known.length,
    total: vcRun.known.length + vcRun.unknown.length,
    byLvl,
  };
  if (typeof addXp === 'function') addXp(Math.min(60, Math.max(15, vcRun.known.length + vcRun.unknown.length)));
  save();
  if (typeof playSfx === 'function') playSfx('win');
  renderVocabCheck();
}

function renderVocabCheck() {
  cleanupSwipe();
  const app = $('#app');
  if (!app) return;

  if (!vcRun) {
    const levels = vcLevelsFor(vcCfg.lang);
    const allWords = vcCourseWords(vcCfg.lang);
    const last = db.vocabCheckLast?.[vcCfg.lang];

    app.innerHTML = `
    <a href="#/library" class="back">← ${esc(t('nav_learn'))}</a>
    ${typeof pageHead === 'function'
      ? pageHead('🎯 Проверка словарного запаса', 'Слова идут подряд от базового уровня до продвинутого (A1 → C1 для английского, N5 → N2 для японского). Выбирайте «Знаю» или «Не знаю», чтобы увидеть точный срез вашего словаря.')
      : '<h1>🎯 Проверка словарного запаса</h1>'}

    <div class="panel">
      <div class="row-between" style="margin-bottom:16px">
        <div>
          <h3 style="margin:0">1. Выберите язык проверки</h3>
          <div class="muted">Всего в базе: <b>${allWords.length.toLocaleString('ru-RU')}</b> слов</div>
        </div>
        <div class="lvl-switch">
          <button class="lvl-tab ${vcCfg.lang === 'en' ? 'active' : ''}" data-act="vc-lang" data-l="en">🇬🇧 Английский (A1–C1)</button>
          <button class="lvl-tab ${vcCfg.lang === 'jp' ? 'active' : ''}" data-act="vc-lang" data-l="jp">🇯🇵 Японский (N5–N2)</button>
        </div>
      </div>

      <div style="margin-bottom:16px">
        <div class="muted" style="font-weight:700;margin-bottom:8px">2. Диапазон уровней</div>
        <div class="lvl-switch">
          <button class="lvl-tab ${vcCfg.level === 'all' ? 'active' : ''}" data-act="vc-level" data-lv="all">Все уровни (${levels[0]} → ${levels[levels.length - 1]})</button>
          ${levels.map(lv => `<button class="lvl-tab ${vcCfg.level === lv ? 'active' : ''}" data-act="vc-level" data-lv="${lv}">${lv}</button>`).join('')}
        </div>
      </div>

      <div style="margin-bottom:20px">
        <div class="muted" style="font-weight:700;margin-bottom:8px">3. Длина проверки</div>
        <div class="lvl-switch">
          <button class="lvl-tab ${vcCfg.mode === 'quick' ? 'active' : ''}" data-act="vc-mode" data-m="quick">⚡ Быстрая (~${vcCfg.level === 'all' ? (vcCfg.lang === 'jp' ? 48 : 50) : 25} слов · 2 мин)</button>
          <button class="lvl-tab ${vcCfg.mode === 'full' ? 'active' : ''}" data-act="vc-mode" data-m="full">🎯 Подробная (~${vcCfg.level === 'all' ? 100 : 60} слов · 5 мин)</button>
        </div>
      </div>

      <div class="btns">
        <button class="btn primary big" data-act="vc-start">▶ Проверить словарный запас</button>
      </div>
    </div>

    ${last ? `
      <div class="panel" style="margin-top:16px">
        <div class="row-between" style="margin-bottom:12px">
          <div>
            <div class="lib-pill">Последний результат · ${vcCfg.lang === 'jp' ? '🇯🇵 Японский' : '🇬🇧 Английский'}</div>
            <h3 style="margin:6px 0 0">Оценка уровня: <b>${esc(last.estLevel)}</b> · ~${last.estTotal.toLocaleString('ru-RU')} слов</h3>
          </div>
          <span class="muted">Проверено слов: ${last.total} (знаю ${last.known})</span>
        </div>
        <div class="vc-bars">
          ${levels.map(lv => {
            const st = last.byLvl?.[lv];
            if (!st || st.pct === null) return '';
            return `
            <div class="vc-bar-row">
              <span class="badge new">${lv}</span>
              <div class="goal-bar" style="flex:1"><div style="width:${st.pct}%"></div></div>
              <b class="vc-bar-pct">${st.pct}%</b>
            </div>`;
          }).join('')}
        </div>
      </div>` : ''}`;
    enhanceButtons(app);
    return;
  }

  // Экран результатов
  if (vcRun.finished) {
    const s = vcRun.summary;
    const totalSeen = vcRun.known.length + vcRun.unknown.length;
    const acc = totalSeen ? Math.round((vcRun.known.length / totalSeen) * 100) : 0;
    const showList = vcRun.resTab === 'known' ? vcRun.known : vcRun.unknown;

    app.innerHTML = `
    <div class="study-top">
      <button class="btn small" data-act="vc-reset">← Настройки проверки</button>
      <div class="game-title">🎯 Итоги проверки словаря</div>
      <span class="badge new">${vcRun.lang === 'jp' ? '🇯🇵 JLPT' : '🇬🇧 Oxford 5000'}</span>
    </div>

    <div class="panel done result">
      <div class="big-emoji">📊</div>
      <div class="prof-lvl-pill" style="margin:0 auto 8px">Ориентировочный уровень: ${esc(s.estLevel)}</div>
      <div class="score-big">${acc}%</div>
      <p class="muted" style="max-width:520px;margin:8px auto 14px">
        Знаете <b>${vcRun.known.length}</b> из <b>${totalSeen}</b> проверенных слов ·
        расчётный словарный запас по базе: <b>~${s.estTotal.toLocaleString('ru-RU')}</b> из ${s.totalCourse.toLocaleString('ru-RU')} слов
      </p>

      <div class="vc-bars" style="max-width:520px;margin:18px auto;text-align:left">
        ${vcRun.levels.map(lv => {
          const st = s.byLvl[lv];
          if (!st || st.seen === 0) return '';
          return `
          <div class="vc-bar-row">
            <span class="badge new" style="min-width:44px;justify-content:center">${lv}</span>
            <div class="goal-bar" style="flex:1"><div style="width:${st.pct}%"></div></div>
            <span class="muted" style="font-size:.82rem;min-width:86px;text-align:right"><b>${st.pct}%</b> (${st.known}/${st.seen})</span>
          </div>`;
        }).join('')}
      </div>

      <div class="btns" style="margin-top:20px">
        ${vcRun.unknown.length && !vcRun.savedUnknown
          ? `<button class="btn primary big" data-act="vc-save-unknown">+ Добавить ${vcRun.unknown.length} незнакомых в колоду</button>`
          : (vcRun.savedUnknown ? `<a class="btn primary" href="#/decks">🗂 Открыть мои колоды</a>` : '')}
        ${vcRun.known.length && !vcRun.savedKnown
          ? `<button class="btn know-action" data-act="vc-save-known">✓ Отметить ${vcRun.known.length} как «Знаю»</button>`
          : ''}
        <button class="btn" data-act="vc-start">↻ Проверить ещё раз</button>
      </div>
    </div>

    <div class="panel" style="margin-top:16px">
      <div class="row-between" style="margin-bottom:12px">
        <div class="lvl-switch">
          <button class="lvl-tab ${vcRun.resTab === 'unknown' ? 'active' : ''}" data-act="vc-res-tab" data-tab="unknown">✕ Не знаю (${vcRun.unknown.length})</button>
          <button class="lvl-tab ${vcRun.resTab === 'known' ? 'active' : ''}" data-act="vc-res-tab" data-tab="known">✓ Знаю (${vcRun.known.length})</button>
        </div>
      </div>
      <div class="lib-word-list">
        ${showList.length ? showList.map(w => {
          const tr = typeof libWordTr === 'function' ? libWordTr(w, vcRun.langCode) : w[4];
          return `
          <div class="lib-word-card">
            <div class="lib-word-head">
              <div class="lib-word-main">
                <span class="lib-w">${esc(w[0])}</span>
                ${w[1] && w[1] !== w[0] ? `<span class="meta-pill">${esc(w[1])}</span>` : ''}
                <span class="badge new">${esc(w[2])}</span>
                <button class="icon-btn" data-act="speak-text" data-t="${esc(w[0])}" data-lang="${vcRun.langCode}">🔊</button>
              </div>
              <div class="lib-ru">${esc(tr)}</div>
            </div>
            ${w[5] ? `<div class="lib-usage"><div class="lib-ex">${esc(w[5])}</div>${w[6] ? `<div class="lib-ex-ru">${esc(w[6])}</div>` : ''}</div>` : ''}
          </div>`;
        }).join('') : '<div class="empty">Список пуст</div>'}
      </div>
    </div>`;
    enhanceButtons(app);
    return;
  }

  // Активный экран проверки (слово за словом A1 -> C1 или N5 -> N2)
  const w = vcRun.items[vcRun.i];
  const pct = (vcRun.i / vcRun.items.length) * 100;
  const isJa = vcRun.lang === 'jp';
  const tr = typeof libWordTr === 'function' ? libWordTr(w, vcRun.langCode) : w[4];
  const rm = isJa && typeof jaRomaji === 'function' ? jaRomaji(w[1], w[0], 'ja-JP') : '';

  app.innerHTML = `
  <div class="study-top">
    <button class="btn small" data-act="vc-reset">✕ Выйти</button>
    <div class="qz-counters">
      <span class="cnt learn" title="Не знаю">✕ ${vcRun.unknown.length}</span>
      <span class="qz-pos">${vcRun.i + 1} / ${vcRun.items.length}</span>
      <span class="cnt review" title="Знаю">✓ ${vcRun.known.length}</span>
    </div>
    <div class="btns">
      ${vcRun.history.length ? '<button class="btn small" data-act="vc-undo" title="Отменить шаг">↶</button>' : ''}
      ${vcRun.i >= 5 ? '<button class="btn small" data-act="vc-finish">📊 Итог</button>' : ''}
    </div>
  </div>
  <div class="g-progress"><div style="width:${pct}%"></div></div>

  <div class="flashcard qz-card" id="vc-card" data-act="vc-toggle-tr">
    <div class="swipe-badge"></div>
    <div class="fc-deck-tag">Уровень ${esc(w[2])}${!isJa && w[1] ? ` · ${esc(w[1])}` : ''}</div>
    <div class="q">${esc(w[0])} <button class="icon-btn" data-act="speak-text" data-t="${esc(w[0])}" data-lang="${vcRun.langCode}" title="Произнести (R)">🔊</button></div>
    ${isJa && w[1] && w[1] !== w[0]
      ? (vcRun.showReading || vcRun.showTr
        ? `<div class="fc-reading">${esc(w[1])}${rm ? ` <span class="romaji">(${esc(rm)})</span>` : ''}</div>`
        : '<button class="hint-chip" data-act="vc-reading">👁 Показать чтение</button>')
      : ''}
    ${vcRun.showTr ? `
      <hr>
      <div class="a">${esc(tr)}</div>
      ${w[5] ? `<div class="ex">${esc(w[5])}${w[6] ? `<br><span class="muted">${esc(w[6])}</span>` : ''}</div>` : ''}`
      : '<div class="hint">Нажмите на карточку, чтобы сверить перевод · Свайп ← Не знаю / → Знаю</div>'}
  </div>

  <div class="qz-bar">
    <button class="tf-btn no" data-act="vc-no">✕ Не знаю <kbd>←</kbd></button>
    <button class="tf-btn yes" data-act="vc-yes">✓ Знаю <kbd>→</kbd></button>
  </div>
  <div class="shortcuts">← — Не знаю · → — Знаю · Пробел — проверить перевод · R — озвучить · Ctrl+Z — отмена</div>`;

  enhanceButtons(app);
  const fc = $('#vc-card');
  lastSwipeEl = fc;
  attachSwipe(fc, {
    allowMouse: true,
    onLeft: () => vcDecide(false), leftLabel: '✕ Не знаю',
    onRight: () => vcDecide(true), rightLabel: '✓ Знаю',
  });
}

const vocabCheckActions = {
  'vc-lang': el => { vcCfg.lang = el.dataset.l; vcCfg.level = 'all'; vcRun = null; renderVocabCheck(); },
  'vc-level': el => { vcCfg.level = el.dataset.lv; renderVocabCheck(); },
  'vc-mode': el => { vcCfg.mode = el.dataset.m; renderVocabCheck(); },
  'vc-start': () => startVocabCheck(),
  'vc-reset': () => { vcRun = null; renderVocabCheck(); },
  'vc-yes': () => vcDecide(true),
  'vc-no': () => vcDecide(false),
  'vc-undo': vcUndo,
  'vc-finish': finishVocabCheck,
  'vc-toggle-tr': () => { if (!vcRun || justSwiped) return; vcRun.showTr = !vcRun.showTr; renderVocabCheck(); },
  'vc-reading': () => { if (!vcRun) return; vcRun.showReading = true; renderVocabCheck(); },
  'vc-res-tab': el => { if (!vcRun) return; vcRun.resTab = el.dataset.tab; renderVocabCheck(); },
  'vc-save-unknown': () => {
    if (!vcRun || !vcRun.unknown.length) return;
    const isJa = vcRun.lang === 'jp';
    const key = `vocab-check-unknown:${vcRun.langCode}`;
    let d = db.decks.find(x => x.sourceKey === key);
    if (!d) {
      d = {
        id: uid(),
        name: isJa ? '🎯 Незнакомые слова (JP)' : '🎯 Незнакомые слова (EN)',
        lang: vcRun.langCode,
        direction: 'forward',
        sourceKey: key,
        created: Date.now(),
      };
      db.decks.push(d);
    }
    const existing = new Set(deckCards(d.id).map(c => c.front.toLowerCase()));
    let added = 0;
    vcRun.unknown.forEach(w => {
      if (existing.has(w[0].toLowerCase())) return;
      const tr = typeof libWordTr === 'function' ? libWordTr(w, vcRun.langCode) : w[4];
      db.cards.push(newCard(d.id, w[0], tr, w[5] || '', w[1] || '', w[6] || ''));
      existing.add(w[0].toLowerCase());
      added++;
    });
    vcRun.savedUnknown = true;
    save();
    if (typeof playSfx === 'function') playSfx('ok');
    toast(added ? `Добавлено в колоду «${d.name}»: ${added} слов` : 'Эти слова уже есть в вашей колоде');
    renderVocabCheck();
  },
  'vc-save-known': () => {
    if (!vcRun || !vcRun.known.length) return;
    vcRun.known.forEach(w => {
      const tr = typeof libWordTr === 'function' ? libWordTr(w, vcRun.langCode) : w[4];
      markWordKnown(vcRun.langCode, w[0], tr, w[1] || '', w[5] || '', w[6] || '');
    });
    vcRun.savedKnown = true;
    if (typeof playSfx === 'function') playSfx('know');
    toast(`В список «Знаю» добавлено слов: ${vcRun.known.length}`);
    renderVocabCheck();
  },
};
