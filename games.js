'use strict';
/* ================== Игровые режимы ================== */
const MODES = [
  { id: 'cards', icon: '🃏', name: 'Карточки', desc: 'Интервальные повторения как в Anki', min: 1 },
  { id: 'quiz', icon: '✅', name: 'Выбор ответа', desc: 'Выберите правильный перевод из 4 вариантов', min: 4 },
  { id: 'match', icon: '🧩', name: 'Найди пары', desc: 'Соедините слова с переводами на время', min: 3 },
  { id: 'write', icon: '⌨️', name: 'Напиши слово', desc: 'Видите перевод — пишете слово', min: 1 },
  { id: 'scramble', icon: '🔤', name: 'Собери слово', desc: 'Соберите слово из перемешанных букв', min: 1 },
  { id: 'listen', icon: '🎧', name: 'Аудирование', desc: 'Послушайте и напишите услышанное', min: 1 },
  { id: 'tf', icon: '⚡', name: 'Правда или ложь', desc: 'Сколько успеете ответить за 60 секунд?', min: 2 },
];
const ROUND = 10;
const TF_TIME = 60;
let game = null;
let gameTimer = null;

const modeOf = id => MODES.find(m => m.id === id);
const shuffle = arr => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const norm = s => String(s).toLowerCase().replace(/ё/g, 'е').replace(/[.,!?;:"'«»()\-–—]/g, ' ').replace(/\s+/g, ' ').trim();
const gLang = () => getDeck(game?.deckId)?.lang;
const elapsed = () => Math.floor((Date.now() - game.start) / 1000);
const spk = text => `<button class="icon-btn" data-act="g-speak" data-t="${esc(text)}" title="Произнести">🔊</button>`;

function lev(a, b) {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return dp[a.length][b.length];
}

function checkAnswer(input, answer, alt = '') {
  const x = norm(input);
  if (!x) return 'wrong';
  const raw = [answer, ...(alt ? alt.split('/') : [])].filter(Boolean);
  const vs = raw.flatMap(a => [norm(a), ...a.split(/[,/;]/).map(norm)]).filter(Boolean);
  const noTo = s => s.replace(/^to /, '');
  if (vs.some(v => v === x || noTo(v) === noTo(x))) return 'ok';
  if (vs.some(v => v.length > 4 && lev(v, x) <= 1)) return 'almost';
  return 'wrong';
}

function gameTargetWord(card) {
  const d = getDeck(game?.deckId);
  if (d?.lang === 'ja-JP' && card.reading) {
    return card.reading.split('/')[0].trim();
  }
  return card.front;
}

// чаще показываем слабые слова
function pickWords(deckId, n) {
  const score = c => (c.state === 'new' ? 1 : isLearn(c) ? 0 : 2) + Math.min(c.interval, 30) / 30 - c.lapses * 0.3 + Math.random() * 1.5;
  return [...deckCards(deckId)].sort((a, b) => score(a) - score(b)).slice(0, n);
}

function bestText(deckId, mode) {
  const v = db.best?.[`${deckId}:${mode}`];
  if (v === undefined) return '';
  if (mode === 'match') return `${v} с`;
  if (mode === 'tf') return `${v} очков`;
  return `${v}%`;
}

function modesGrid(d) {
  const n = deckCards(d.id).length;
  return `
  <h3 style="margin-top:26px">🎮 Способы изучения</h3>
  <div class="modes">${MODES.map(m => {
    const href = m.id === 'cards' ? `#/study/${d.id}` : `#/play/${d.id}/${m.id}`;
    const best = bestText(d.id, m.id);
    const inner = `<div class="mode-icon">${m.icon}</div><b>${m.name}</b>`;
    return n >= m.min
      ? `<a class="mode-card" href="${href}">${inner}<span>${m.desc}</span>${best ? `<em>🏅 Рекорд: ${best}</em>` : ''}</a>`
      : `<div class="mode-card disabled">${inner}<span>Нужно минимум ${m.min} слов${m.min > 1 ? 'а' : 'о'}</span></div>`;
  }).join('')}</div>`;
}

/* ---------- Жизненный цикл ---------- */
function stopGame() { clearInterval(gameTimer); gameTimer = null; game = null; }

function startGame(deckId, mode, words) {
  stopGame();
  const d = getDeck(deckId), m = modeOf(mode);
  if (!d || !m || mode === 'cards') { location.hash = d ? `#/deck/${deckId}` : '#/'; return; }
  const all = deckCards(deckId);
  if (all.length < m.min) {
    $('#app').innerHTML = `
      <a href="#/deck/${deckId}" class="back">← ${esc(d.name)}</a>
      <div class="panel done"><div class="big-emoji">📭</div><h2>Мало слов</h2>
      <p class="muted">Для режима «${m.name}» нужно минимум ${m.min} слов в колоде. Сейчас: ${all.length}.</p>
      <div class="btns"><a class="btn primary" href="#/deck/${deckId}">Добавить слова</a></div></div>`;
    enhanceButtons($('#app'));
    return;
  }
  let list = words ? shuffle(words) : shuffle(pickWords(deckId, mode === 'match' ? 6 : ROUND));
  if (mode === 'match') {
    list = list.slice(0, 6);
    if (list.length < 3) {
      const ids = new Set(list.map(c => c.id));
      list = list.concat(shuffle(all.filter(c => !ids.has(c.id))).slice(0, 6 - list.length));
    }
  }
  game = { deckId, mode, words: list, i: 0, correct: 0, total: 0, wrong: [], start: Date.now(), s: {}, finished: false };
  if (mode === 'match') setupMatch();
  else if (mode === 'tf') setupTF();
  else setupQ();
  if (mode === 'match' || mode === 'tf') gameTimer = setInterval(tick, 250);
  renderGame();
}

function record(ok, card) {
  game.total++;
  if (ok) game.correct++;
  else if (card && !game.wrong.some(w => w.id === card.id)) game.wrong.push(card);
  const log = dayLog();
  log.games = (log.games || 0) + 1;
  if (ok) log.gamesCorrect = (log.gamesCorrect || 0) + 1;
  save();
}

function later(fn, ms) {
  const g = game;
  setTimeout(() => { if (game === g && !g.finished) fn(); }, ms);
}

function next() {
  if (!game || game.finished) return;
  game.i++;
  if (game.i >= game.words.length) return finish();
  setupQ(); renderGame();
}

function tick() {
  if (!game || game.finished) return;
  const t = $('#g-timer');
  if (game.mode === 'tf') {
    const left = TF_TIME - (Date.now() - game.start) / 1000;
    if (left <= 0) return finish();
    if (t) t.textContent = Math.ceil(left);
    const b = $('#g-bar'); if (b) b.style.width = (left / TF_TIME) * 100 + '%';
  } else if (t) t.textContent = elapsed();
}

function finish() {
  if (!game || game.finished) return;
  game.finished = true;
  clearInterval(gameTimer);
  game.time = elapsed();
  db.best ||= {};
  const key = `${game.deckId}:${game.mode}`, prev = db.best[key];
  let val, better;
  if (game.mode === 'match') { val = game.time; better = prev === undefined || val < prev; }
  else if (game.mode === 'tf') { val = game.correct; better = val > 0 && (prev === undefined || val > prev); }
  else { val = game.total ? Math.round((game.correct / game.total) * 100) : 0; better = prev === undefined || val > prev; }
  game.newRecord = better && prev !== undefined;
  if (better) db.best[key] = val;
  save();
  renderGame();
}

/* ---------- Подготовка вопроса ---------- */
function setupQ() {
  const card = game.words[game.i];
  const d = getDeck(game.deckId);
  const s = { card, result: null };
  if (game.mode === 'quiz') {
    s.rev = d.direction === 'reverse' || (d.direction === 'both' && Math.random() < 0.5);
    s.q = s.rev ? card.back : card.front;
    s.a = s.rev ? card.front : card.back;
    const key = s.rev ? 'front' : 'back';
    const others = [...new Set(deckCards(game.deckId).filter(c => c.id !== card.id).map(c => c[key]))]
      .filter(t => norm(t) !== norm(s.a));
    s.options = shuffle([s.a, ...shuffle(others).slice(0, 3)]);
    s.picked = null;
  } else if (game.mode === 'scramble') {
    s.target = gameTargetWord(card);
    const chars = [...s.target];
    let order = shuffle(chars.map((_, i) => i));
    for (let t = 0; t < 10 && chars.length > 1 && order.every((v, i) => chars[v] === chars[i]); t++) order = shuffle(order);
    s.letters = order.map(i => chars[i]);
    s.picked = []; s.failed = false;
  } else {
    s.hint = 0; s.input = '';
  }
  game.s = s;
}

function setupMatch() {
  const tiles = shuffle(game.words.flatMap(c => [
    { cid: c.id, text: c.front, side: 'f' },
    { cid: c.id, text: c.back, side: 'b' },
  ]));
  game.s = { tiles, sel: null, done: new Set(), bad: [], errors: 0, lock: false };
}

function setupTF() {
  const all = deckCards(game.deckId);
  const prev = game.s.card;
  let card;
  do { card = all[Math.floor(Math.random() * all.length)]; } while (all.length > 1 && prev && card.id === prev.id);
  let shown = card.back;
  if (Math.random() < 0.5) {
    const others = all.filter(c => norm(c.back) !== norm(card.back));
    if (others.length) shown = others[Math.floor(Math.random() * others.length)].back;
  }
  game.s = { combo: game.s.combo || 0, flash: game.s.flash || null, card, shown, isTrue: norm(shown) === norm(card.back) };
}

/* ---------- Отрисовка ---------- */
function gameTop() {
  const d = getDeck(game.deckId), m = modeOf(game.mode);
  let info, pct;
  if (game.mode === 'tf') {
    const left = Math.max(0, TF_TIME - (Date.now() - game.start) / 1000);
    info = `⏱ <b id="g-timer">${Math.ceil(left)}</b> с · Счёт: <b>${game.correct}</b>${game.s.combo > 2 ? ` · 🔥×${game.s.combo}` : ''}`;
    pct = (left / TF_TIME) * 100;
  } else if (game.mode === 'match') {
    info = `⏱ <b id="g-timer">${elapsed()}</b> с · Ошибок: <b>${game.s.errors}</b>`;
    pct = (game.s.done.size / game.s.tiles.length) * 100;
  } else {
    info = `${game.i + 1} / ${game.words.length} · ✅ ${game.correct}`;
    pct = (game.i / game.words.length) * 100;
  }
  return `
  <div class="study-top">
    <a href="#/deck/${d.id}" class="back">← ${esc(d.name)}</a>
    <div class="game-title">${m.icon} ${m.name}</div>
    <div class="muted">${info}</div>
  </div>
  <div class="g-progress"><div id="g-bar" style="width:${pct}%"></div></div>`;
}

function quizView() {
  const s = game.s;
  const sub = !s.rev && gLang() === 'ja-JP' && s.card.reading && s.card.reading !== s.card.front
    ? `<div class="fc-reading">${esc(s.card.reading)}</div>` : '';
  return `
  <div class="flashcard game-card">
    <div class="muted">Выберите ${s.rev ? 'слово' : 'перевод'}</div>
    <div class="q">${esc(s.q)} ${s.rev ? '' : spk(s.card.front)}</div>
    ${sub}
  </div>
  <div class="options">${s.options.map((o, i) => {
    let cls = '';
    if (s.picked !== null) cls = o === s.a ? 'correct' : i === s.picked ? 'wrong' : 'dim';
    return `<button class="opt ${cls}" data-act="g-opt" data-i="${i}" ${s.picked !== null ? 'disabled' : ''}><kbd>${i + 1}</kbd> ${esc(o)}</button>`;
  }).join('')}</div>`;
}

function hintText(word, n) {
  return [...word].map((ch, i) => (i < n || ch === ' ' ? ch : '_')).join('');
}

function writeView() {
  const s = game.s, c = s.card, listen = game.mode === 'listen';
  const prompt = listen
    ? `<div class="muted">Послушайте и напишите слово</div>
       <div class="btns" style="justify-content:center;margin:14px 0">
         <button class="btn big" data-act="g-say">🔊 Прослушать</button>
         <button class="btn" data-act="g-say-slow">🐢 Медленно</button>
       </div>`
    : `<div class="muted">Напишите на изучаемом языке</div><div class="q">${esc(c.back)}</div>`;
  let res = '';
  if (s.result) {
    const [cls, txt] = { ok: ['correct', '✅ Правильно!'], almost: ['almost', '👌 Почти! Небольшая опечатка'], wrong: ['wrong', '❌ Неверно'] }[s.result];
    const rd = c.reading && c.reading !== c.front ? ` <span class="meta-pill">${esc(c.reading)}</span>` : '';
    res = `<div class="g-result ${cls}">${txt}
      <div class="g-answer">${esc(c.front)}${rd} ${spk(c.front)} <span class="muted">— ${esc(c.back)}</span></div>
      ${c.example ? `<div class="ex">${esc(c.example)}${c.exampleRu ? `<br><span class="muted">${esc(c.exampleRu)}</span>` : ''}</div>` : ''}</div>`;
  }
  const hint = s.hint && !s.result ? `<div class="hint-text">${esc(hintText(gameTargetWord(c), s.hint))}</div>` : '';
  return `
  <div class="flashcard game-card">
    ${prompt}${hint}
    <input id="g-input" class="g-input ${s.result || ''}" placeholder="Ваш ответ…" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(s.input)}" ${s.result ? 'readonly' : ''}>
    ${res}
  </div>
  <div class="answer-bar">${s.result
    ? '<button class="btn primary big" data-act="g-next">Дальше <kbd>Enter</kbd></button>'
    : `<button class="btn" data-act="g-hint">💡 Подсказка</button>
       <button class="btn" data-act="g-giveup">Не знаю</button>
       <button class="btn primary big" data-act="g-check">Проверить <kbd>Enter</kbd></button>`}
  </div>`;
}

function scrambleView() {
  const s = game.s, c = s.card;
  const built = s.picked.map(i => s.letters[i]);
  const slots = s.letters.map((_, k) => `<span class="slot ${k < built.length ? 'filled' : ''}">${k < built.length ? (built[k] === ' ' ? '&nbsp;' : esc(built[k])) : ''}</span>`).join('');
  const tiles = s.letters.map((ch, i) => {
    const used = s.picked.includes(i);
    return `<button class="tile ${used ? 'used' : ''}" data-act="g-tile" data-i="${i}" ${used || s.result ? 'disabled' : ''}>${ch === ' ' ? '␣' : esc(ch)}</button>`;
  }).join('');
  let res = '';
  const rd = c.reading && c.reading !== c.front ? ` (${esc(c.reading)})` : '';
  if (s.result === 'ok') res = `<div class="g-result correct">✅ Правильно! <b>${esc(c.front)}</b>${rd} ${spk(c.front)}</div>`;
  else if (s.result === 'wrong') res = `<div class="g-result wrong">Правильно: <b>${esc(c.front)}</b>${rd} ${spk(c.front)}</div>`;
  else if (s.shake) res = '<div class="g-result wrong">Не то слово — сотрите буквы и попробуйте ещё</div>';
  return `
  <div class="flashcard game-card">
    <div class="muted">Соберите слово</div>
    <div class="q">${esc(c.back)}</div>
    <div class="slots ${s.result || ''} ${s.shake ? 'shake' : ''}">${slots}</div>
    ${res}
  </div>
  <div class="tiles">${tiles}</div>
  <div class="answer-bar">${s.result === 'wrong'
    ? '<button class="btn primary big" data-act="g-next">Дальше <kbd>Enter</kbd></button>'
    : s.result ? '' : `<button class="btn" data-act="g-erase">⌫ Стереть</button>
                       <button class="btn" data-act="g-giveup-s">Не знаю</button>`}
  </div>
  <div class="shortcuts">Можно печатать буквы с клавиатуры · Backspace — стереть</div>`;
}

function matchView() {
  const s = game.s;
  return `
  <p class="muted" style="text-align:center">Нажмите на слово, а затем на его перевод</p>
  <div class="match-grid">${s.tiles.map((t, i) => {
    const cls = [s.done.has(i) ? 'done' : '', s.sel === i ? 'sel' : '', s.bad.includes(i) ? 'bad' : '', t.side === 'f' ? 'side-f' : 'side-b'].join(' ');
    return `<button class="mtile ${cls}" data-act="g-mtile" data-i="${i}" ${s.done.has(i) ? 'disabled' : ''}>${esc(t.text)}</button>`;
  }).join('')}</div>`;
}

function tfView() {
  const s = game.s;
  const sub = gLang() === 'ja-JP' && s.card.reading && s.card.reading !== s.card.front
    ? `<div class="fc-reading">${esc(s.card.reading)}</div>` : '';
  return `
  <div class="flashcard game-card tf-card ${s.flash || ''}">
    <div class="q">${esc(s.card.front)}</div>
    ${sub}
    <div class="tf-eq">=</div>
    <div class="a">${esc(s.shown)}</div>
  </div>
  <div class="answer-bar">
    <button class="tf-btn no" data-act="g-tf" data-v="0">❌ Ложь <kbd>←</kbd></button>
    <button class="tf-btn yes" data-act="g-tf" data-v="1">✅ Правда <kbd>→</kbd></button>
  </div>`;
}

function resultView() {
  const d = getDeck(game.deckId), m = modeOf(game.mode);
  const acc = game.total ? Math.round((game.correct / game.total) * 100) : 0;
  const emoji = acc >= 90 ? '🏆' : acc >= 70 ? '🎉' : acc >= 50 ? '👍' : '💪';
  let main;
  if (game.mode === 'tf') main = `<div class="score-big">${game.correct}</div><p class="muted">правильных ответов за ${TF_TIME} секунд · точность ${acc}%</p>`;
  else if (game.mode === 'match') main = `<div class="score-big">${game.time} с</div><p class="muted">Ошибок: ${game.s.errors}</p>`;
  else main = `<div class="score-big">${game.correct} / ${game.total}</div><p class="muted">точность ${acc}%</p>`;
  const best = bestText(game.deckId, game.mode);
  const rec = game.newRecord ? '<div class="record">🏅 Новый рекорд!</div>' : best ? `<p class="muted">Рекорд: ${best}</p>` : '';
  const mistakes = game.wrong.length ? `
    <div class="panel mistakes"><h3>Над этими словами стоит поработать (${game.wrong.length})</h3>
    ${game.wrong.map(c => `<div class="mistake"><b>${esc(c.front)}</b> ${spk(c.front)} <span class="muted">— ${esc(c.back)}</span></div>`).join('')}</div>` : '';
  return `
  <a href="#/deck/${d.id}" class="back">← ${esc(d.name)}</a>
  <div class="panel done result">
    <div class="big-emoji">${emoji}</div>
    <h2>${m.icon} ${m.name}</h2>
    ${main}${rec}
    <div class="btns">
      <button class="btn primary" data-act="g-restart">↻ Ещё раз <kbd>Enter</kbd></button>
      ${game.wrong.length && game.mode !== 'tf' ? '<button class="btn" data-act="g-retry">Повторить ошибки</button>' : ''}
      <a class="btn" href="#/deck/${d.id}">Другой режим</a>
    </div>
  </div>
  ${mistakes}`;
}

function renderGame() {
  if (!game) return;
  if (game.finished) { $('#app').innerHTML = resultView(); enhanceButtons($('#app')); return; }
  const view = { quiz: quizView, write: writeView, listen: writeView, scramble: scrambleView, match: matchView, tf: tfView }[game.mode];
  $('#app').innerHTML = gameTop() + view();
  enhanceButtons($('#app'));
  if (game.mode === 'write' || game.mode === 'listen') {
    const inp = $('#g-input');
    if (inp) {
      inp.focus();
      inp.setSelectionRange(inp.value.length, inp.value.length);
      inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); writeCheck(false); } };
    }
    if (game.mode === 'listen' && !game.s.spoken) {
      game.s.spoken = true;
      setTimeout(() => game && speak(game.s.card.front, gLang()), 250);
    }
  }
}

/* ---------- Логика ответов ---------- */
function quizPick(i) {
  const s = game.s;
  if (s.picked !== null || i >= s.options.length) return;
  s.picked = i;
  const ok = s.options[i] === s.a;
  record(ok, s.card);
  renderGame();
  later(next, ok ? 700 : 1800);
}

function writeCheck(giveUp) {
  const s = game.s;
  if (s.result) return next();
  const inp = $('#g-input');
  s.input = inp ? inp.value : '';
  if (!giveUp && !s.input.trim()) { inp && inp.focus(); return; }
  s.result = giveUp ? 'wrong' : checkAnswer(s.input, s.card.front, gLang() === 'ja-JP' ? s.card.reading : '');
  record(s.result !== 'wrong', s.card);
  renderGame();
  speak(s.card.front, gLang());
}

function scrambleTile(i) {
  const s = game.s;
  if (s.result || s.picked.includes(i)) return;
  s.picked.push(i);
  s.shake = false;
  if (s.picked.length === s.letters.length) {
    const built = s.picked.map(k => s.letters[k]).join('');
    if (built.toLowerCase() === (s.target || s.card.front).toLowerCase()) {
      s.result = 'ok';
      record(!s.failed, s.card);
      speak(s.card.front, gLang());
      later(next, 1000);
    } else {
      s.failed = true; s.shake = true;
    }
  }
  renderGame();
}

function scrambleErase() {
  const s = game.s;
  if (s.result || !s.picked.length) return;
  s.picked.pop(); s.shake = false;
  renderGame();
}

function matchPick(i) {
  const s = game.s;
  if (s.lock || s.done.has(i)) return;
  if (s.sel === null || s.sel === i || s.tiles[s.sel].side === s.tiles[i].side) {
    s.sel = s.sel === i ? null : i;
    return renderGame();
  }
  const a = s.tiles[s.sel], b = s.tiles[i];
  const card = game.words.find(c => c.id === a.cid);
  if (a.cid === b.cid) {
    s.done.add(s.sel); s.done.add(i); s.sel = null;
    record(true, card);
    renderGame();
    if (s.done.size === s.tiles.length) later(finish, 500);
  } else {
    s.errors++; s.bad = [s.sel, i]; s.lock = true;
    record(false, card);
    renderGame();
    later(() => { s.bad = []; s.sel = null; s.lock = false; renderGame(); }, 650);
  }
}

function tfAnswer(v) {
  const s = game.s;
  const ok = v === s.isTrue;
  record(ok, s.card);
  game.s.combo = ok ? s.combo + 1 : 0;
  game.s.flash = ok ? 'flash-ok' : 'flash-bad';
  setupTF();
  renderGame();
}

/* ---------- Клики и клавиши ---------- */
const gameActions = {
  'g-opt': el => quizPick(+el.dataset.i),
  'g-check': () => writeCheck(false),
  'g-giveup': () => writeCheck(true),
  'g-hint': () => {
    const s = game.s;
    s.input = $('#g-input')?.value || '';
    s.hint = Math.min((s.hint || 0) + 1, s.card.front.length);
    renderGame();
  },
  'g-next': () => next(),
  'g-say': () => speak(game.s.card.front, gLang()),
  'g-say-slow': () => speak(game.s.card.front, gLang(), 0.55),
  'g-speak': el => speak(el.dataset.t, gLang()),
  'g-tile': el => scrambleTile(+el.dataset.i),
  'g-erase': () => scrambleErase(),
  'g-giveup-s': () => {
    const s = game.s;
    if (s.result) return;
    s.result = 'wrong'; s.shake = false;
    record(false, s.card);
    renderGame();
    speak(s.card.front, gLang());
  },
  'g-mtile': el => matchPick(+el.dataset.i),
  'g-tf': el => tfAnswer(el.dataset.v === '1'),
  'g-restart': () => startGame(game.deckId, game.mode),
  'g-retry': () => startGame(game.deckId, game.mode, game.wrong),
};

function gameKey(e) {
  if (!game) return;
  if (game.finished) {
    if (e.key === 'Enter') { e.preventDefault(); startGame(game.deckId, game.mode); }
    return;
  }
  const s = game.s;
  switch (game.mode) {
    case 'quiz':
      if (/^[1-4]$/.test(e.key)) quizPick(+e.key - 1);
      break;
    case 'tf':
      if (e.key === 'ArrowLeft') tfAnswer(false);
      else if (e.key === 'ArrowRight') tfAnswer(true);
      break;
    case 'scramble':
      if (e.key === 'Enter' && s.result === 'wrong') { e.preventDefault(); next(); }
      else if (e.key === 'Backspace') { e.preventDefault(); scrambleErase(); }
      else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const i = s.letters.findIndex((ch, k) => !s.picked.includes(k) && ch.toLowerCase() === e.key.toLowerCase());
        if (i >= 0) { e.preventDefault(); scrambleTile(i); }
      }
      break;
    case 'write':
    case 'listen':
      if (e.key === 'Enter') { e.preventDefault(); writeCheck(false); }
      else $('#g-input')?.focus();
      break;
  }
}
