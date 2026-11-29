'use strict';
/* ================== Конструктор слов из кандзи (電 + 車 = 電車) ================== */
let kbLevel = 'all';
let kbQuery = '';
let kbGame = null;

const isKbKk = () => (typeof gramLang === 'function' ? gramLang() === 'kk' : false);
const kbField = (o, ruK, kkK) => (isKbKk() && o?.[kkK] ? o[kkK] : (o?.[ruK] || o?.[kkK] || ''));

function kanjiCompData() { return window.MANKIZ_KANJI_COMP || []; }
function getKbDeck() {
  const key = 'kanji-comp:ja-JP';
  let d = db.decks.find(x => x.sourceKey === key);
  if (!d) {
    d = { id: uid(), name: '🧩 Кандзи-формулы (JP)', lang: 'ja-JP', direction: 'forward', sourceKey: key, created: Date.now() };
    db.decks.push(d); save();
  }
  return d;
}
function isKbInDeck(word) {
  const d = db.decks.find(x => x.sourceKey === 'kanji-comp:ja-JP');
  return Boolean(d && deckCards(d.id).some(c => c.front === word));
}

function renderKanjiBuild() {
  const app = $('#app');
  if (kbGame) return renderKbGame();
  const list = kanjiCompData();
  const filtered = list.filter(it => {
    if (kbLevel !== 'all' && it.level !== kbLevel) return false;
    if (!kbQuery.trim()) return true;
    const q = kbQuery.trim().toLowerCase();
    return it.word.includes(q) || it.reading.includes(q) || (it.romaji || '').toLowerCase().includes(q)
      || (it.ru || '').toLowerCase().includes(q) || (it.kk || '').toLowerCase().includes(q);
  });

  const lvls = ['N5', 'N4', 'N3'];
  app.innerHTML = `
  <a href="#/library" class="back">← ${esc(t('nav_learn'))}</a>
  <div class="row-between">
    <div>
      <h1>🧩 Конструктор слов из кандзи</h1>
      <div class="muted">Как рождаются японские слова: например, 電 (электричество) + 車 (машина) = 電車 (электричка)</div>
    </div>
    <div class="btns">
      ${typeof grLangToggleHtml === 'function' ? grLangToggleHtml() : ''}
      <button class="btn primary" data-act="kb-start">🎮 Собрать слова (${kbLevel === 'all' ? 'все' : kbLevel})</button>
    </div>
  </div>

  <div class="gr-filters">
    <div class="gr-cats">
      <button class="lvl-tab ${kbLevel === 'all' ? 'active' : ''}" data-act="kb-lvl" data-l="all">Все (${list.length})</button>
      ${lvls.map(lv => {
        const cnt = list.filter(x => x.level === lv).length;
        return `<button class="lvl-tab ${kbLevel === lv ? 'active' : ''}" data-act="kb-lvl" data-l="${lv}">${lv} (${cnt})</button>`;
      }).join('')}
    </div>
    <div class="gr-search-row">
      <input id="kb-search" placeholder="🔍 Поиск формулы (например: 電車, вулкан, самолёт)…" value="${esc(kbQuery)}">
    </div>
  </div>

  <div class="kb-list">
    ${filtered.length ? filtered.map(it => {
      const saved = isKbInDeck(it.word);
      const eq = (it.parts || []).map(p => `
        <div class="kb-part">
          <span class="kb-part-k">${esc(p.k)}</span>
          <span class="kb-part-r">${esc(p.r)}</span>
          <span class="kb-part-m">${esc(kbField(p, 'ru', 'kk'))}</span>
        </div>`).join('<span class="kb-op">+</span>');
      return `
      <div class="panel kb-card">
        <div class="row-between" style="margin-bottom:10px">
          <span class="badge new">${esc(it.level)}</span>
          <div class="btns">
            <button class="icon-btn" data-act="speak-text" data-t="${esc(it.word)}" data-lang="ja-JP" title="🔊">🔊</button>
            <button class="know-btn ${saved ? 'active' : ''}" data-act="kb-add" data-id="${it.id}">${saved ? '✓ В колоде' : '+ В колоду'}</button>
          </div>
        </div>
        <div class="kb-eq">
          ${eq}
          <span class="kb-op">=</span>
          <div class="kb-result">
            <span class="kb-res-w">${esc(it.word)}</span>
            <span class="kb-res-r">${esc(it.reading)} · ${esc(it.romaji)}</span>
            <span class="kb-res-m">${esc(kbField(it, 'ru', 'kk'))}</span>
          </div>
        </div>
        <div class="kb-logic">💡 ${esc(kbField(it, 'logic', 'logicKk'))}</div>
        ${it.ex ? `<div class="kb-ex">${esc(it.ex)} <button class="icon-btn" data-act="speak-text" data-t="${esc(it.ex)}" data-lang="ja-JP">🔊</button><br><span class="muted">${esc(it.exRu || '')}</span></div>` : ''}
      </div>`;
    }).join('') : '<div class="empty">Ничего не найдено</div>'}
  </div>`;

  const inp = $('#kb-search');
  if (inp) inp.oninput = () => { kbQuery = inp.value; renderKanjiBuild(); };
  enhanceButtons(app);
}

function startKbGame() {
  const all = kanjiCompData();
  const pool = kbLevel === 'all' ? all : all.filter(x => x.level === kbLevel);
  const items = shuffle(pool).slice(0, 10);
  if (!items.length) return toast('Нет формул');
  kbGame = { items, i: 0, correct: 0, total: 0, finished: false, s: null };
  setupKbQ();
  renderKbGame();
}

function setupKbQ() {
  if (!kbGame || kbGame.i >= kbGame.items.length) return;
  const item = kbGame.items[kbGame.i];
  const needParts = item.parts || [];
  const needKanji = new Set(needParts.map(p => p.k));
  // Собираем 4 отвлекающих кандзи из других формул
  const allParts = kanjiCompData().flatMap(x => x.parts || []);
  const distractors = [];
  for (const p of shuffle(allParts)) {
    if (!needKanji.has(p.k) && !distractors.some(d => d.k === p.k)) {
      distractors.push(p);
      if (distractors.length >= 4) break;
    }
  }
  const bank = shuffle([...needParts, ...distractors]);
  kbGame.s = { item, bank, picked: [], result: null, shake: false };
}

function renderKbGame() {
  const app = $('#app');
  const g = kbGame;
  if (!g) return renderKanjiBuild();
  if (g.finished) {
    const acc = g.total ? Math.round((g.correct / g.total) * 100) : 0;
    app.innerHTML = `
    <button class="btn small" data-act="kb-exit">← К формулам</button>
    <div class="panel done result" style="margin-top:14px">
      <div class="big-emoji">${acc >= 80 ? '🏆' : '🧩'}</div>
      <h2>Конструктор слов из кандзи</h2>
      <div class="score-big">${g.correct} / ${g.total}</div>
      <p class="muted">точность ${acc}% · +${g.correct * 12} XP</p>
      <div class="btns">
        <button class="btn primary" data-act="kb-start">↻ Ещё раунд</button>
        <button class="btn" data-act="kb-exit">К списку формул</button>
      </div>
    </div>`;
    enhanceButtons(app);
    return;
  }

  const s = g.s, it = s.item;
  const needLen = it.parts.length;
  const slots = Array.from({ length: needLen }, (_, pos) => {
    const bi = s.picked[pos];
    if (bi !== undefined) {
      return `<button class="kb-slot filled" data-act="kb-unpick" data-pos="${pos}" ${s.result ? 'disabled' : ''}>${esc(s.bank[bi].k)}</button>`;
    }
    return `<span class="kb-slot">?</span>`;
  }).join('<span class="kb-op">+</span>');

  const hintParts = it.parts.map(p => kbField(p, 'ru', 'kk')).join(' + ');

  app.innerHTML = `
  <div class="study-top">
    <button class="btn small" data-act="kb-exit">← Выйти</button>
    <div class="game-title">🧩 Собери слово из кандзи</div>
    <div class="muted">${g.i + 1} / ${g.items.length} · ✅ ${g.correct}</div>
  </div>
  <div class="g-progress"><div style="width:${(g.i / g.items.length) * 100}%"></div></div>

  <div class="flashcard game-card">
    <span class="badge new">${esc(it.level)}</span>
    <div class="q" style="margin-top:8px">${esc(kbField(it, 'ru', 'kk'))}</div>
    <div class="muted">Формула: <b>${esc(hintParts)}</b></div>
    <div class="kb-slots ${s.shake ? 'shake' : ''}">${slots}</div>
    ${s.result === 'ok' ? `<div class="g-result correct">✅ <b>${esc(it.word)}</b> (${esc(it.reading)} / ${esc(it.romaji)}) <button class="icon-btn" data-act="speak-text" data-t="${esc(it.word)}" data-lang="ja-JP">🔊</button><div style="margin-top:4px;font-weight:500">${esc(kbField(it, 'logic', 'logicKk'))}</div></div>` : ''}
    ${s.result === 'wrong' ? `<div class="g-result wrong">Правильно: <b>${esc(it.word)}</b> (${esc(it.reading)}) <button class="icon-btn" data-act="speak-text" data-t="${esc(it.word)}" data-lang="ja-JP">🔊</button><div style="margin-top:4px;font-weight:500">${esc(kbField(it, 'logic', 'logicKk'))}</div></div>` : ''}
    ${s.shake && !s.result ? '<div class="g-result wrong">Попробуйте другой порядок или другие кандзи!</div>' : ''}
  </div>

  <div class="kb-bank">
    ${s.bank.map((p, i) => {
      const used = s.picked.includes(i);
      return `<button class="kb-tile ${used ? 'used' : ''}" data-act="kb-pick" data-i="${i}" ${used || s.result ? 'disabled' : ''}>
        <span class="kb-tile-k">${esc(p.k)}</span>
        <span class="kb-tile-m">${esc(kbField(p, 'ru', 'kk'))}</span>
      </button>`;
    }).join('')}
  </div>

  <div class="answer-bar">
    ${s.result
      ? `<button class="btn primary big" data-act="kb-next">${esc(t('next'))}</button>`
      : `<button class="btn" data-act="kb-erase">${esc(t('erase'))}</button>
         <button class="btn" data-act="kb-giveup">${esc(t('idk'))}</button>
         <button class="btn primary big" data-act="kb-check" ${s.picked.length === needLen ? '' : 'disabled'}>${esc(t('check'))}</button>`}
  </div>`;
  enhanceButtons(app);
}

const kbActions = {
  'kb-lvl': el => { kbLevel = el.dataset.l; renderKanjiBuild(); },
  'kb-add': el => {
    const it = kanjiCompData().find(x => x.id === Number(el.dataset.id));
    if (!it) return;
    const d = getKbDeck();
    if (!deckCards(d.id).some(c => c.front === it.word)) {
      db.cards.push(newCard(d.id, it.word, kbField(it, 'ru', 'kk'), it.ex || '', it.reading || '', it.exRu || ''));
      save();
      if (typeof playSfx === 'function') playSfx('ok');
      toast(`«${it.word}» → 🧩 Кандзи-формулы`);
    }
    renderKanjiBuild();
  },
  'kb-start': () => startKbGame(),
  'kb-exit': () => { kbGame = null; renderKanjiBuild(); },
  'kb-pick': el => {
    const s = kbGame?.s;
    const i = Number(el.dataset.i);
    if (!s || s.result || s.picked.includes(i) || s.picked.length >= s.item.parts.length) return;
    s.picked.push(i); s.shake = false;
    if (typeof playSfx === 'function') playSfx('flip');
    renderKbGame();
  },
  'kb-unpick': el => {
    const s = kbGame?.s;
    const pos = Number(el.dataset.pos);
    if (!s || s.result || pos < 0 || pos >= s.picked.length) return;
    s.picked.splice(pos, 1); s.shake = false;
    renderKbGame();
  },
  'kb-erase': () => {
    const s = kbGame?.s;
    if (!s || s.result || !s.picked.length) return;
    s.picked.pop(); s.shake = false;
    renderKbGame();
  },
  'kb-check': () => {
    const s = kbGame?.s;
    if (!s || s.result) return;
    const built = s.picked.map(i => s.bank[i].k).join('');
    if (built === s.item.word) {
      s.result = 'ok'; s.shake = false;
      kbGame.total++; kbGame.correct++;
      if (typeof addXp === 'function') addXp(12);
      if (typeof playSfx === 'function') playSfx('ok');
      speak(s.item.word, 'ja-JP');
    } else {
      s.shake = true;
      if (typeof playSfx === 'function') playSfx('bad');
    }
    renderKbGame();
  },
  'kb-giveup': () => {
    const s = kbGame?.s;
    if (!s || s.result) return;
    s.result = 'wrong'; s.shake = false;
    kbGame.total++;
    if (typeof playSfx === 'function') playSfx('bad');
    speak(s.item.word, 'ja-JP');
    renderKbGame();
  },
  'kb-next': () => {
    if (!kbGame) return;
    kbGame.i++;
    if (kbGame.i >= kbGame.items.length) {
      kbGame.finished = true;
      if (typeof playSfx === 'function') playSfx('win');
    } else setupKbQ();
    renderKbGame();
  },
};
