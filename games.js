'use strict';
/* ================== Игровые режимы (13 игр + карточки) ================== */
const MODES = [
  { id: 'cards', icon: '🃏', name: 'Карточки Anki', desc: 'Интервальные повторения по расписанию', min: 1 },
  { id: 'quizlet', icon: '⚡', name: 'Быстрый (Quizlet)', desc: 'Свайп вправо = Знаю, влево = Повторить', min: 1 },
  { id: 'sentence', icon: '🧱', name: 'Собери фразу', desc: 'Снизу фраза на русском — соберите на английском или японском', min: 1 },
  { id: 'quiz', icon: '✅', name: 'Выбор ответа', desc: 'Выберите перевод из 4 вариантов', min: 4 },
  { id: 'cloze', icon: '📝', name: 'Заполни пропуск', desc: 'Вставьте слово в живой пример', min: 4 },
  { id: 'match', icon: '🧩', name: 'Найди пары', desc: 'Соедините слова с переводами на время', min: 3 },
  { id: 'memory', icon: '🧠', name: 'Мемори', desc: 'Открывайте пары карточек по памяти', min: 3 },
  { id: 'write', icon: '⌨️', name: 'Напиши слово', desc: 'По переводу напишите слово (можно ромадзи)', min: 1 },
  { id: 'scramble', icon: '🔤', name: 'Собери слово', desc: 'Соберите слово из перемешанных букв', min: 1 },
  { id: 'hangman', icon: '🪢', name: 'Виселица', desc: 'Угадайте слово по буквам за 6 попыток', min: 1 },
  { id: 'listen', icon: '🎧', name: 'Аудирование', desc: 'Послушайте и напишите услышанное', min: 1 },
  { id: 'speak', icon: '🎤', name: 'Произношение', desc: 'Произнесите слово в микрофон — проверка голосом', min: 1 },
  { id: 'tf', icon: '⚡', name: 'Правда или ложь', desc: 'Блиц-проверка пар за 60 секунд', min: 2 },
  { id: 'sprint', icon: '🚀', name: 'Спринт 60 сек', desc: 'Тест на скорость с комбо и бонус-временем', min: 4 },
  { id: 'survival', icon: '🛡️', name: 'Выживание', desc: 'Бесконечный микс до 3 ошибок', min: 4 },
];
const ROUND = 10;
const BLITZ_TIME = 60;
let game = null;
let gameTimer = null;

const modeOf = id => MODES.find(m => m.id === id);
const shuffle = arr => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const norm = s => String(s).toLowerCase().replace(/ё/g, 'е').replace(/[.,!?;:"'«»()\-–—]/g, ' ').replace(/\s+/g, ' ').trim();
const cleanWord = s => String(s || '').replace(/\s*\([^)]*\)/g, '').trim();
const gLang = () => getDeck(game?.deckId)?.lang;
const elapsed = () => Math.floor((Date.now() - game.start) / 1000);
const spk = text => `<button class="icon-btn" data-act="g-speak" data-t="${esc(text)}" title="Произнести">🔊</button>`;
const sfx = t => (typeof playSfx === 'function' ? playSfx(t) : null);
const romajiOf = (c, lang) => {
  if (lang !== 'ja-JP' || typeof kanaToRomaji !== 'function') return '';
  const src = (c.reading || c.front || '').split('/')[0].trim();
  return kanaToRomaji(src);
};

function lev(a, b) {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return dp[a.length][b.length];
}

function checkAnswer(input, answer, alt = '', isJa = false) {
  const x = norm(input);
  if (!x) return 'wrong';
  const raw = [answer, cleanWord(answer), ...(alt ? alt.split('/') : [])].filter(Boolean);
  if (isJa && typeof kanaToRomaji === 'function') {
    raw.forEach(r => { const rm = kanaToRomaji(r); if (rm) raw.push(rm); });
  }
  const vs = raw.flatMap(a => [norm(a), ...a.split(/[,/;]/).map(norm)]).filter(Boolean);
  const noTo = s => s.replace(/^to /, '');
  if (vs.some(v => v === x || noTo(v) === noTo(x))) return 'ok';
  if (vs.some(v => v.length > 4 && lev(v, x) <= 1)) return 'almost';
  return 'wrong';
}

function gameTargetWord(card) {
  const d = getDeck(game?.deckId);
  if (d?.lang === 'ja-JP' && card.reading) return card.reading.split('/')[0].trim();
  return cleanWord(card.front).split(',')[0].trim();
}

const activeDeckCards = deckId => {
  const all = deckCards(deckId);
  const nonKnown = all.filter(c => c.state !== 'known');
  return nonKnown.length ? nonKnown : all;
};

// чаще показываем слабые и неизученные слова; если их не хватает — добираем из «Знаю», чтобы игры всегда работали
function pickWords(deckId, n, filterFn) {
  const score = c => (c.state === 'new' ? 1 : isLearn(c) ? 0 : 2) + Math.min(c.interval, 30) / 30 - c.lapses * 0.3 + Math.random() * 1.5;
  const all = deckCards(deckId);
  let active = all.filter(c => c.state !== 'known');
  let known = all.filter(c => c.state === 'known');
  if (filterFn) {
    active = active.filter(filterFn);
    known = known.filter(filterFn);
  }
  const picked = [...active].sort((a, b) => score(a) - score(b)).slice(0, n);
  if (picked.length < n && known.length) {
    picked.push(...shuffle(known).slice(0, n - picked.length));
  }
  return picked;
}

function bestText(deckId, mode) {
  const v = db.best?.[`${deckId}:${mode}`];
  if (v === undefined) return '';
  if (mode === 'match') return `${v} с`;
  if (mode === 'memory') return `${v} ход.`;
  if (mode === 'tf' || mode === 'sprint') return `${v} очков`;
  if (mode === 'survival') return `${v} слов`;
  return `${v}%`;
}

function modeReady(d, m) {
  const all = deckCards(d.id);
  const tot = all.length;
  if (m.id === 'cloze') return all.some(c => c.example) && tot >= 4;
  if (m.id === 'sentence') return all.some(c => c.example && c.exampleRu);
  if (m.id === 'quiz' || m.id === 'sprint' || m.id === 'survival') return tot >= 4;
  if (m.id === 'tf') return tot >= 2;
  return tot >= m.min;
}

function modesGrid(d) {
  const tr = (k, fb) => (typeof t === 'function' ? t(k) : fb);
  return `
  <h3 style="margin-top:26px">${esc(typeof t === 'function' ? t('study_modes', { n: MODES.length }) : `🎮 Способы изучения (${MODES.length})`)}</h3>
  <div class="modes">${MODES.map(m => {
    const href = m.id === 'cards' ? `#/study/${d.id}` : m.id === 'quizlet' ? `#/quizlet/${d.id}` : `#/play/${d.id}/${m.id}`;
    const best = bestText(d.id, m.id);
    const mName = tr('mode_' + m.id, m.name);
    const mDesc = tr('mode_' + m.id + '_d', m.desc);
    const inner = `<div class="mode-icon">${m.icon}</div><b>${esc(mName)}</b>`;
    const needTxt = m.id === 'cloze'
      ? 'Нужны слова с примерами (от 4 слов)'
      : m.id === 'sentence'
        ? 'Нужны слова с примерами и переводом на русский'
        : `Нужно от ${m.min} неизученных слов`;
    return modeReady(d, m)
      ? `<a class="mode-card" href="${href}">${inner}<span>${esc(mDesc)}</span>${best ? `<em>🏅 ${best}</em>` : ''}</a>`
      : `<div class="mode-card disabled">${inner}<span>${needTxt}</span></div>`;
  }).join('')}</div>`;
}

/* ---------- Жизненный цикл ---------- */
function stopGame() {
  clearInterval(gameTimer); gameTimer = null; game = null;
  if (typeof stopSpeechRec === 'function') stopSpeechRec();
}

function startGame(deckId, mode, words) {
  stopGame();
  const d = getDeck(deckId), m = modeOf(mode);
  if (!d || !m || mode === 'cards') { location.hash = d ? `#/deck/${deckId}` : '#/'; return; }
  const all = deckCards(deckId);
  if (!modeReady(d, m)) {
    $('#app').innerHTML = `
      <a href="#/deck/${deckId}" class="back">← ${esc(d.name)}</a>
      <div class="panel done"><div class="big-emoji">🎉</div><h2>Недостаточно слов для игры</h2>
      <p class="muted">Для режима «${m.name}» нужно больше слов в колоде. Сейчас слов: ${all.length}.</p>
      <div class="btns"><a class="btn primary" href="#/deck/${deckId}">К колоде</a></div></div>`;
    enhanceButtons($('#app'));
    return;
  }

  let list;
  if (words) list = shuffle(words);
  else if (mode === 'cloze') list = shuffle(pickWords(deckId, ROUND, c => Boolean(c.example) && !/^[_＿]+$/.test(makeClozePrompt(c,d.lang==='ja-JP'))));
  else if (mode === 'sentence') list = shuffle(pickWords(deckId, ROUND, c => Boolean(c.example && c.exampleRu)));
  else if (mode === 'match' || mode === 'memory') list = shuffle(pickWords(deckId, 6));
  else if (mode === 'hangman') list = shuffle(pickWords(deckId, 8));
  else list = shuffle(pickWords(deckId, ROUND));

  if ((mode === 'match' || mode === 'memory') && list.length < 3) {
    const ids = new Set(list.map(c => c.id));
    list = list.concat(shuffle(all.filter(c => !ids.has(c.id))).slice(0, 6 - list.length));
  }

  game = {
    deckId, mode, words: list, i: 0, correct: 0, total: 0, wrong: [],
    start: Date.now(), bonusSec: 0, score: 0, lives: 3, s: {}, finished: false,
  };
  if (mode === 'match') setupMatch();
  else if (mode === 'memory') setupMemory();
  else if (mode === 'tf') setupTF();
  else if (mode === 'sprint') setupSprint();
  else if (mode === 'survival') setupSurvival();
  else setupQ();

  if (mode === 'match' || mode === 'tf' || mode === 'sprint') gameTimer = setInterval(tick, 200);
  renderGame();
}

function record(ok, card) {
  game.total++;
  if (ok) { game.correct++; sfx('ok'); if (typeof addXp === 'function') addXp(8); }
  else {
    sfx('bad');
    if (card) {
      card.lapses = (card.lapses || 0) + 1;
      const answers=shuffle([...new Set([card.back,...shuffle(deckCards(card.deckId)).map(x=>x.back)])].slice(0,4));
      if(answers.length>1)logMistake({kind:'game',key:'game:'+card.id,q:card.front,ru:card.back,opts:answers,ans:answers.indexOf(card.back)});
      if (!game.wrong.some(w => w.id === card.id)) game.wrong.push(card);
    }
  }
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
  if (game.mode === 'sprint') { setupSprint(); return renderGame(); }
  if (game.mode === 'survival') {
    if (game.lives <= 0) return finish();
    setupSurvival(); return renderGame();
  }
  game.i++;
  if (game.i >= game.words.length) return finish();
  setupQ(); renderGame();
}

function timeLeft() {
  return BLITZ_TIME + (game.bonusSec || 0) - (Date.now() - game.start) / 1000;
}

function tick() {
  if (!game || game.finished) return;
  const t = $('#g-timer');
  if (game.mode === 'tf' || game.mode === 'sprint') {
    const left = timeLeft();
    if (left <= 0) return finish();
    if (t) t.textContent = Math.ceil(left);
    const b = $('#g-bar');
    if (b) b.style.width = Math.min(100, (left / BLITZ_TIME) * 100) + '%';
  } else if (t) t.textContent = elapsed();
}

function finish() {
  if (!game || game.finished) return;
  game.finished = true;
  clearInterval(gameTimer);
  game.time = elapsed();
  sfx('win');
  db.best ||= {};
  const key = `${game.deckId}:${game.mode}`, prev = db.best[key];
  let val, better;
  if (game.mode === 'match') { val = game.time; better = prev === undefined || val < prev; }
  else if (game.mode === 'memory') { val = game.s.moves; better = prev === undefined || val < prev; }
  else if (game.mode === 'tf') { val = game.correct; better = val > 0 && (prev === undefined || val > prev); }
  else if (game.mode === 'sprint') { val = game.score; better = val > 0 && (prev === undefined || val > prev); }
  else if (game.mode === 'survival') { val = game.correct; better = val > 0 && (prev === undefined || val > prev); }
  else { val = game.total ? Math.round((game.correct / game.total) * 100) : 0; better = prev === undefined || val > prev; }
  game.newRecord = better && prev !== undefined;
  if (better) db.best[key] = val;
  save();
  renderGame();
}

/* ---------- Утилита для «Заполни пропуск» ---------- */
function makeClozePrompt(card, isJa) {
  const ex = card.example || '';
  const base = cleanWord(card.front).split(',')[0].trim();
  let masked = ex;
  if (isJa) {
    if (base && ex.includes(base)) masked = ex.replace(base, '＿＿＿');
    else if (base.length > 1 && ex.includes(base.slice(0, -1))) masked = ex.replace(base.slice(0, -1), '＿＿＿');
    else masked = '＿＿＿';
  } else {
    const w = base.replace(/^to\s+/i, '');
    const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const reExact = new RegExp(`\\b${escRe(w)}\\w*\\b`, 'i');
    const stem = w.length > 4 ? w.slice(0, -1) : w;
    const reStem = new RegExp(`\\b${escRe(stem)}\\w*\\b`, 'i');
    if (reExact.test(ex)) masked = ex.replace(reExact, '_____');
    else if (reStem.test(ex)) masked = ex.replace(reStem, '_____');
    else masked = '_____';
  }
  return /^[_＿]+$/.test(masked) ? (card.back||base)+" · "+masked : masked;
}

/* ---------- Подготовка вопросов ---------- */
function buildQuizOptions(deckId, card, rev) {
  const a = rev ? card.front : card.back;
  const key = rev ? 'front' : 'back';
  const others = [...new Set(deckCards(deckId).filter(c => c.id !== card.id).map(c => c[key]))]
    .filter(t => norm(t) !== norm(a));
  return { a, options: shuffle([a, ...shuffle(others).slice(0, 3)]) };
}

function setupCloze(card) {
  const isJa = gLang() === 'ja-JP';
  const { options } = buildQuizOptions(game.deckId, card, true);
  return {
    card, type: 'cloze',
    masked: makeClozePrompt(card, isJa),
    a: card.front, options, picked: null,
  };
}

function setupHangman(card) {
  const lang = gLang();
  let raw = cleanWord(card.front).split(',')[0].trim();
  if (lang === 'ja-JP') raw = romajiOf(card, lang) || raw;
  const target = raw.toUpperCase();
  const isLatin = /^[A-Z\s'\-]+$/.test(target);
  let keys;
  if (isLatin) {
    keys = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  } else {
    const uniq = [...new Set([...target].filter(ch => !/[\s'\-]/.test(ch)))];
    const extras = [...new Set(deckCards(game.deckId).map(c => c.front.toUpperCase()).join(''))]
      .filter(ch => !uniq.includes(ch) && !/[\s'\-.,]/.test(ch));
    keys = shuffle([...uniq, ...shuffle(extras).slice(0, Math.max(8, 18 - uniq.length))]);
  }
  return { card, target, isLatin, keys, guessed: new Set(), mistakes: 0, maxMistakes: 6, result: null };
}

/* ---------- Утилита разбиения фраз для «Собери фразу» ---------- */
function splitSentenceTokens(text, lang) {
  const clean = String(text || '').trim().replace(/[.!?。？！]+$/g, '').trim();
  if (!clean) return [];
  if (lang === 'ja-JP' || lang === 'zh-CN') {
    if (/\s/.test(clean)) {
      const sp = clean.split(/\s+/).filter(Boolean);
      if (sp.length >= 2) return sp;
    }
    const raw = [];
    let cur = '';
    const chars = [...clean];
    const breakers = new Set(['は', 'が', 'を', 'に', 'で', 'へ', 'と', 'も', 'の', 'か', 'ね', 'よ', '、']);
    for (let i = 0; i < chars.length; i++) {
      const ch = chars[i];
      cur += ch;
      const next = chars[i + 1] || '';
      if (ch === '、') {
        raw.push(cur); cur = '';
      } else if (breakers.has(ch) && cur.length >= 2 && next && !breakers.has(next) && next !== 'す' && next !== 'し' && next !== 'い') {
        raw.push(cur); cur = '';
      } else if (cur.length >= 5 && i < chars.length - 2) {
        raw.push(cur); cur = '';
      }
    }
    if (cur) raw.push(cur);
    // Склеиваем слишком короткий хвост, если получилось > 1 блока
    if (raw.length > 1 && raw[raw.length - 1].length === 1) {
      raw[raw.length - 2] += raw.pop();
    }
    // Если фраза короткая и не разбилась — делим примерно по 2-3 символа
    if (raw.length < 2 && chars.length >= 4) {
      const step = Math.max(2, Math.ceil(chars.length / 4));
      const out = [];
      for (let i = 0; i < chars.length; i += step) out.push(chars.slice(i, i + step).join(''));
      return out;
    }
    return raw;
  }
  return clean.split(/\s+/).filter(Boolean);
}

function setupSentence(card) {
  const lang = gLang();
  const tokens = splitSentenceTokens(card.example, lang);
  let order = shuffle(tokens.map((_, i) => i));
  for (let t = 0; t < 10 && tokens.length > 1 && order.every((v, i) => tokens[v] === tokens[i]); t++) order = shuffle(order);
  return {
    card, lang, tokens,
    bank: order.map(i => tokens[i]),
    picked: [], result: null, shake: false,
  };
}

function setupQ() {
  const card = game.words[game.i];
  const d = getDeck(game.deckId);
  if (game.mode === 'cloze') { game.s = setupCloze(card); return; }
  if (game.mode === 'hangman') { game.s = setupHangman(card); return; }
  if (game.mode === 'sentence') { game.s = setupSentence(card); return; }

  const s = { card, result: null };
  if (game.mode === 'quiz') {
    s.rev = d.direction === 'reverse' || (d.direction === 'both' && Math.random() < 0.5);
    s.q = s.rev ? card.back : card.front;
    Object.assign(s, buildQuizOptions(game.deckId, card, s.rev));
    s.picked = null;
  } else if (game.mode === 'scramble') {
    s.target = gameTargetWord(card);
    const chars = [...s.target];
    let order = shuffle(chars.map((_, i) => i));
    for (let t = 0; t < 10 && chars.length > 1 && order.every((v, i) => chars[v] === chars[i]); t++) order = shuffle(order);
    s.letters = order.map(i => chars[i]);
    s.picked = []; s.failed = false;
  } else if (game.mode === 'speak') {
    s.listening = false; s.heard = ''; s.error = '';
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

function setupMemory() {
  const cards = shuffle(game.words.flatMap(c => [
    { cid: c.id, text: c.front, side: 'f' },
    { cid: c.id, text: c.back, side: 'b' },
  ]));
  game.s = { cards, open: [], matched: new Set(), moves: 0, lock: false };
}

function randomActiveCard(prevId) {
  const pool = activeDeckCards(game.deckId);
  let c;
  do { c = pool[Math.floor(Math.random() * pool.length)]; } while (pool.length > 1 && c.id === prevId);
  return c;
}

function setupTF() {
  const all = deckCards(game.deckId);
  const card = randomActiveCard(game.s.card?.id);
  let shown = card.back;
  if (Math.random() < 0.5) {
    const others = all.filter(c => norm(c.back) !== norm(card.back));
    if (others.length) shown = others[Math.floor(Math.random() * others.length)].back;
  }
  game.s = { combo: game.s.combo || 0, flash: game.s.flash || null, card, shown, isTrue: norm(shown) === norm(card.back) };
}

function setupSprint() {
  const card = randomActiveCard(game.s.card?.id);
  const rev = Math.random() < 0.35;
  const { a, options } = buildQuizOptions(game.deckId, card, rev);
  game.s = {
    combo: game.s.combo || 0,
    bonusFlash: game.s.bonusFlash || '',
    card, rev, q: rev ? card.back : card.front, a, options, picked: null,
  };
}

function setupSurvival() {
  const card = randomActiveCard(game.s.card?.id);
  const useCloze = card.example && Math.random() < 0.33;
  if (useCloze) {
    game.s = setupCloze(card);
  } else {
    const rev = Math.random() < 0.4;
    const { a, options } = buildQuizOptions(game.deckId, card, rev);
    game.s = { card, type: 'quiz', rev, q: rev ? card.back : card.front, a, options, picked: null };
  }
}

/* ---------- Отрисовка ---------- */
function gameTop() {
  const d = getDeck(game.deckId), m = modeOf(game.mode);
  let info, pct;
  if (game.mode === 'tf') {
    const left = Math.max(0, timeLeft());
    info = `⏱ <b id="g-timer">${Math.ceil(left)}</b> с · Счёт: <b>${game.correct}</b>${game.s.combo > 2 ? ` · 🔥×${game.s.combo}` : ''}`;
    pct = Math.min(100, (left / BLITZ_TIME) * 100);
  } else if (game.mode === 'sprint') {
    const left = Math.max(0, timeLeft());
    const mult = game.s.combo >= 10 ? 5 : game.s.combo >= 6 ? 3 : game.s.combo >= 3 ? 2 : 1;
    info = `⏱ <b id="g-timer">${Math.ceil(left)}</b> с · <b>${game.score}</b> очк.${mult > 1 ? ` · 🔥×${mult}` : ''}`;
    pct = Math.min(100, (left / BLITZ_TIME) * 100);
  } else if (game.mode === 'survival') {
    info = `${'❤️'.repeat(game.lives)}${'🖤'.repeat(3 - game.lives)} · Серия: <b>${game.correct}</b>`;
    pct = (game.lives / 3) * 100;
  } else if (game.mode === 'match') {
    info = `⏱ <b id="g-timer">${elapsed()}</b> с · Ошибок: <b>${game.s.errors}</b>`;
    pct = (game.s.done.size / game.s.tiles.length) * 100;
  } else if (game.mode === 'memory') {
    info = `Ходы: <b>${game.s.moves}</b> · Пары: <b>${game.s.matched.size / 2}/${game.s.cards.length / 2}</b>`;
    pct = (game.s.matched.size / game.s.cards.length) * 100;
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

function jaSub(card) {
  if (gLang() !== 'ja-JP') return '';
  const rd = card.reading && card.reading !== card.front ? card.reading : '';
  const rm = db.settings?.showRomaji !== false ? romajiOf(card, 'ja-JP') : '';
  if (!rd && !rm) return '';
  return `<div class="fc-reading">${esc(rd)}${rm ? ` <span class="romaji">(${esc(rm)})</span>` : ''}</div>`;
}

function quizView() {
  const s = game.s;
  const sub = !s.rev ? jaSub(s.card) : '';
  const bonus = s.bonusFlash ? `<div class="bonus-pop">${esc(s.bonusFlash)}</div>` : '';
  return `
  <div class="flashcard game-card">
    ${bonus}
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

function clozeView() {
  const s = game.s, c = s.card;
  const shown = s.picked !== null ? c.example : s.masked;
  return `
  <div class="flashcard game-card">
    <div class="muted">Вставьте пропущенное слово в предложение</div>
    <div class="cloze-sentence">${esc(shown)} ${s.picked !== null ? spk(c.example) : ''}</div>
    ${c.exampleRu ? `<div class="cloze-ru">${esc(c.exampleRu)}</div>` : `<div class="cloze-ru">Перевод слова: ${esc(c.back)}</div>`}
    ${s.picked !== null ? `<div class="g-result ${s.options[s.picked] === s.a ? 'correct' : 'wrong'}">${esc(c.front)} — ${esc(c.back)}</div>` : ''}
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
  const s = game.s, c = s.card, listen = game.mode === 'listen', isJa = gLang() === 'ja-JP';
  const prompt = listen
    ? `<div class="muted">Послушайте и напишите слово${isJa ? ' (кандзи, хираганой или ромадзи)' : ''}</div>
       <div class="btns" style="justify-content:center;margin:14px 0">
         <button class="btn big" data-act="g-say">🔊 Прослушать</button>
         <button class="btn" data-act="g-say-slow">🐢 Медленно</button>
       </div>`
    : `<div class="muted">Напишите слово${isJa ? ' (можно хираганой или ромадзи)' : ''}</div><div class="q">${esc(c.back)}</div>`;
  let res = '';
  if (s.result) {
    const [cls, txt] = { ok: ['correct', '✅ Правильно!'], almost: ['almost', '👌 Почти! Небольшая опечатка'], wrong: ['wrong', '❌ Неверно'] }[s.result];
    const rd = c.reading && c.reading !== c.front ? ` <span class="meta-pill">${esc(c.reading)}</span>` : '';
    const rm = isJa && db.settings?.showRomaji !== false ? romajiOf(c, 'ja-JP') : '';
    res = `<div class="g-result ${cls}">${txt}
      <div class="g-answer">${esc(c.front)}${rd}${rm ? ` <span class="romaji">(${esc(rm)})</span>` : ''} ${spk(c.front)} <span class="muted">— ${esc(c.back)}</span></div>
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

function hangmanView() {
  const s = game.s, c = s.card, isJa = gLang() === 'ja-JP';
  const hearts = '❤️'.repeat(s.maxMistakes - s.mistakes) + '🖤'.repeat(s.mistakes);
  const chars = [...s.target];
  const slots = chars.map(ch => {
    const sep = /[\s'\-]/.test(ch);
    const open = sep || s.guessed.has(ch) || s.result;
    const miss = s.result === 'wrong' && !sep && !s.guessed.has(ch);
    return `<span class="slot ${open ? 'filled' : ''} ${miss ? 'miss-char' : ''}">${open ? (ch === ' ' ? '&nbsp;' : esc(ch)) : ''}</span>`;
  }).join('');
  const rd = isJa ? ` (${esc(c.front)}${c.reading && c.reading !== c.front ? ' · ' + esc(c.reading) : ''})` : '';
  let res = '';
  if (s.result === 'ok') res = `<div class="g-result correct">✅ Угадано! <b>${esc(c.front)}</b>${isJa && c.reading ? ` (${esc(c.reading)})` : ''} ${spk(c.front)}</div>`;
  else if (s.result === 'wrong') res = `<div class="g-result wrong">Загаданное слово: <b>${esc(s.target)}</b>${rd} ${spk(c.front)}</div>`;

  return `
  <div class="flashcard game-card">
    <div class="hm-hearts">${hearts}</div>
    <div class="muted">Угадайте слово по буквам${isJa ? ' (ромадзи)' : ''}</div>
    <div class="q">${esc(c.back)}</div>
    <div class="slots ${s.result || ''}">${slots}</div>
    ${res}
  </div>
  <div class="hm-keys">${s.keys.map(k => {
    const used = s.guessed.has(k);
    const hit = used && s.target.includes(k);
    const cls = used ? (hit ? 'hit' : 'miss') : '';
    return `<button class="hm-key ${cls}" data-act="g-hkey" data-k="${esc(k)}" ${used || s.result ? 'disabled' : ''}>${esc(k)}</button>`;
  }).join('')}</div>
  ${s.result === 'wrong' ? '<div class="answer-bar"><button class="btn primary big" data-act="g-next">Дальше <kbd>Enter</kbd></button></div>' : ''}`;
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

function memoryView() {
  const s = game.s;
  return `
  <p class="muted" style="text-align:center">Открывайте по две карточки и запоминайте, где слово и его перевод</p>
  <div class="match-grid mem-grid">${s.cards.map((c, i) => {
    const matched = s.matched.has(i);
    const opened = matched || s.open.includes(i);
    const cls = [opened ? 'open' : 'closed', matched ? 'matched' : '', c.side === 'f' ? 'side-f' : 'side-b'].join(' ');
    return `<button class="mem-card ${cls}" data-act="g-mem" data-i="${i}" ${opened ? 'disabled' : ''}>
      ${opened ? esc(c.text) : '<span class="mem-q">?</span>'}
    </button>`;
  }).join('')}</div>`;
}

function speakGameView() {
  const s = game.s, c = s.card, lang = gLang();
  const supported = typeof speechRecSupported === 'function' && speechRecSupported();
  let res = '';
  if (s.result === 'ok') res = `<div class="g-result correct">✅ Отличное произношение!${s.heard ? ` <span class="muted">(«${esc(s.heard)}»)</span>` : ''}</div>`;
  else if (s.result === 'almost') res = `<div class="g-result almost">👌 Почти точно! <span class="muted">Услышано: «${esc(s.heard)}»</span></div>`;
  else if (s.result === 'wrong') res = `<div class="g-result wrong">❌ Попробуй ещё раз <span class="muted">${s.heard ? `· услышано: «${esc(s.heard)}»` : ''}</span></div>`;
  else if (s.error) res = `<div class="g-result wrong">${esc(s.error)}</div>`;

  return `
  <div class="flashcard game-card">
    <div class="muted">Произнесите слово вслух (${esc(langName(lang))})</div>
    <div class="q">${esc(c.front)} ${spk(c.front)}</div>
    ${jaSub(c)}
    <div class="a" style="margin-top:8px">${esc(c.back)}</div>
    ${c.example ? `<div class="ex">${esc(c.example)}</div>` : ''}
    ${supported ? `
      <button class="mic-big ${s.listening ? 'listening' : ''}" data-act="g-mic">
        ${s.listening ? '🔴 Слушаю… говорите!' : '🎤 Нажми и скажи'}
      </button>`
      : '<div class="g-result wrong">Ваш браузер не поддерживает распознавание речи. Откройте сайт в Chrome, Edge или Safari.</div>'}
    ${res}
  </div>
  <div class="answer-bar">
    ${s.result === 'ok' || s.result === 'almost'
      ? '<button class="btn primary big" data-act="g-next">Дальше <kbd>Enter</kbd></button>'
      : `<button class="btn" data-act="g-say">🔊 Послушать образец</button>
         <button class="btn" data-act="g-speak-skip">Пропустить</button>`}
  </div>`;
}

function sentenceView() {
  const s = game.s, c = s.card;
  const isJa = s.lang === 'ja-JP';
  const builtChips = s.picked.length
    ? s.picked.map((bi, pos) => `<button class="sb-chip placed" data-act="g-sb-unpick" data-pos="${pos}" ${s.result ? 'disabled' : ''}>${esc(s.bank[bi])}</button>`).join('')
    : '<span class="sb-placeholder">Нажимайте на блоки ниже, чтобы собрать фразу…</span>';
  const bankChips = s.bank.map((tok, i) => {
    const used = s.picked.includes(i);
    return `<button class="sb-chip ${used ? 'used' : ''}" data-act="g-sb-pick" data-i="${i}" ${used || s.result ? 'disabled' : ''}>${esc(tok)}</button>`;
  }).join('');
  let res = '';
  if (s.result === 'ok') {
    res = `<div class="g-result correct">✅ Отлично! <b>${esc(c.example)}</b> ${spk(c.example)}</div>`;
  } else if (s.result === 'wrong') {
    res = `<div class="g-result wrong">Правильно: <b>${esc(c.example)}</b> ${spk(c.example)}</div>`;
  } else if (s.shake) {
    res = '<div class="g-result wrong">Порядок слов другой — нажмите на блок сверху, чтобы убрать его, или воспользуйтесь подсказкой</div>';
  }
  return `
  <div class="flashcard game-card sb-card">
    <div class="muted">Соберите фразу на ${isJa ? 'японском' : esc(langName(s.lang).toLowerCase())}</div>
    <div class="sb-answer ${s.result || ''} ${s.shake ? 'shake' : ''}">${builtChips}</div>
    ${res}
    <div class="sb-ru-box">
      <div class="sb-ru-label">🇷🇺 Переведите эту фразу:</div>
      <div class="sb-ru-text">${esc(c.exampleRu)}</div>
    </div>
  </div>
  <div class="sb-bank">${bankChips}</div>
  <div class="answer-bar">${s.result
    ? '<button class="btn primary big" data-act="g-next">Дальше <kbd>Enter</kbd></button>'
    : `<button class="btn" data-act="g-sb-erase">⌫ Стереть</button>
       <button class="btn" data-act="g-sb-hint">💡 Подсказка</button>
       <button class="btn" data-act="g-sb-giveup">Не знаю</button>
       <button class="btn primary big" data-act="g-sb-check" ${s.picked.length ? '' : 'disabled'}>Проверить <kbd>Enter</kbd></button>`}
  </div>`;
}

function sentencePick(i) {
  const s = game.s;
  if (s.result || s.picked.includes(i)) return;
  s.picked.push(i); s.shake = false;
  sfx('flip');
  renderGame();
}

function sentenceUnpick(pos) {
  const s = game.s;
  if (s.result || pos < 0 || pos >= s.picked.length) return;
  s.picked.splice(pos, 1); s.shake = false;
  renderGame();
}

function sentenceErase() {
  const s = game.s;
  if (s.result || !s.picked.length) return;
  s.picked.pop(); s.shake = false;
  renderGame();
}

function sentenceHint() {
  const s = game.s;
  if (s.result) return;
  // Оставляем только верный префикс
  let keep = 0;
  while (keep < s.picked.length && s.bank[s.picked[keep]] === s.tokens[keep]) keep++;
  s.picked = s.picked.slice(0, keep);
  if (keep < s.tokens.length) {
    const need = s.tokens[keep];
    const idx = s.bank.findIndex((tok, i) => tok === need && !s.picked.includes(i));
    if (idx >= 0) s.picked.push(idx);
  }
  s.shake = false;
  sfx('flip');
  renderGame();
}

function sentenceCheck(giveUp) {
  const s = game.s;
  if (s.result) return next();
  if (giveUp) {
    s.result = 'wrong'; s.shake = false;
    record(false, s.card);
    renderGame();
    speak(s.card.example, s.lang);
    return;
  }
  const joiner = (s.lang === 'ja-JP' || s.lang === 'zh-CN') ? '' : ' ';
  const built = s.picked.map(i => s.bank[i]).join(joiner);
  const expected = s.tokens.join(joiner);
  const ok = (s.lang === 'ja-JP' || s.lang === 'zh-CN')
    ? built.replace(/\s+/g, '') === expected.replace(/\s+/g, '')
    : norm(built) === norm(expected);
  if (ok) {
    s.result = 'ok'; s.shake = false;
    record(true, s.card);
    renderGame();
    speak(s.card.example, s.lang);
    later(next, 1100);
  } else {
    s.shake = true;
    sfx('bad');
    renderGame();
  }
}

function tfView() {
  const s = game.s;
  return `
  <div class="flashcard game-card tf-card ${s.flash || ''}">
    <div class="q">${esc(s.card.front)}</div>
    ${jaSub(s.card)}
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
  if (game.mode === 'tf') main = `<div class="score-big">${game.correct}</div><p class="muted">правильных ответов за ${BLITZ_TIME} с · точность ${acc}%</p>`;
  else if (game.mode === 'sprint') main = `<div class="score-big">${game.score}</div><p class="muted">очков · верных ответов: ${game.correct} · точность ${acc}%</p>`;
  else if (game.mode === 'survival') main = `<div class="score-big">${game.correct}</div><p class="muted">слов пройдено до 3 ошибок</p>`;
  else if (game.mode === 'match') main = `<div class="score-big">${game.time} с</div><p class="muted">Ошибок: ${game.s.errors}</p>`;
  else if (game.mode === 'memory') main = `<div class="score-big">${game.s.moves}</div><p class="muted">ходов за ${game.time} с</p>`;
  else main = `<div class="score-big">${game.correct} / ${game.total}</div><p class="muted">точность ${acc}%</p>`;

  const best = bestText(game.deckId, game.mode);
  const rec = game.newRecord ? '<div class="record">🏅 Новый рекорд!</div>' : best ? `<p class="muted">Рекорд: ${best}</p>` : '';
  const mistakes = game.wrong.length ? `
    <div class="panel mistakes"><h3>Над этими словами стоит поработать (${game.wrong.length})</h3>
    ${game.wrong.map(c => `<div class="mistake"><b>${esc(c.front)}</b> ${c.reading && c.reading !== c.front ? `<span class="meta-pill">${esc(c.reading)}</span>` : ''} ${spk(c.front)} <span class="muted">— ${esc(c.back)}</span></div>`).join('')}</div>` : '';
  const canRetry = game.wrong.length && !['tf', 'sprint', 'survival'].includes(game.mode);
  return `
  <a href="#/deck/${d.id}" class="back">← ${esc(d.name)}</a>
  <div class="panel done result">
    <div class="big-emoji">${emoji}</div>
    <h2>${m.icon} ${m.name}</h2>
    ${main}${rec}
    <div class="btns">
      <button class="btn primary" data-act="g-restart">↻ Ещё раз <kbd>Enter</kbd></button>
      ${canRetry ? '<button class="btn" data-act="g-retry">Повторить ошибки</button>' : ''}
      <a class="btn" href="#/deck/${d.id}">Другой режим</a>
    </div>
  </div>
  ${mistakes}`;
}

function renderGame() {
  if (!game) return;
  if (game.finished) { $('#app').innerHTML = resultView(); enhanceButtons($('#app')); return; }
  let view;
  if (game.mode === 'survival') view = game.s.type === 'cloze' ? clozeView : quizView;
  else view = {
    quiz: quizView, cloze: clozeView, sprint: quizView,
    sentence: sentenceView,
    write: writeView, listen: writeView, speak: speakGameView,
    scramble: scrambleView, hangman: hangmanView,
    match: matchView, memory: memoryView, tf: tfView,
  }[game.mode];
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
  if (game.mode === 'sprint') {
    if (ok) {
      s.combo++;
      const mult = s.combo >= 10 ? 5 : s.combo >= 6 ? 3 : s.combo >= 3 ? 2 : 1;
      game.score += 10 * mult;
      if (s.combo % 5 === 0) { game.bonusSec += 2; s.bonusFlash = '+2 сек! 🔥'; }
      else s.bonusFlash = mult > 1 ? `+${10 * mult} (×${mult})` : '';
    } else { s.combo = 0; s.bonusFlash = ''; }
    renderGame();
    later(next, ok ? 380 : 1100);
    return;
  }
  if (game.mode === 'survival') {
    if (!ok) game.lives = Math.max(0, game.lives - 1);
    renderGame();
    later(next, ok ? 650 : 1400);
    return;
  }
  renderGame();
  later(next, ok ? 700 : 1800);
}

function writeCheck(giveUp) {
  const s = game.s;
  if (s.result) return next();
  const inp = $('#g-input');
  s.input = inp ? inp.value : '';
  if (!giveUp && !s.input.trim()) { inp && inp.focus(); return; }
  const isJa = gLang() === 'ja-JP';
  s.result = giveUp ? 'wrong' : checkAnswer(s.input, s.card.front, isJa ? s.card.reading : '', isJa);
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
      later(next, 950);
    } else {
      s.failed = true; s.shake = true; sfx('bad');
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

function hangmanPick(k) {
  const s = game.s;
  if (!s || s.result || s.guessed.has(k)) return;
  s.guessed.add(k);
  if (s.target.includes(k)) {
    sfx('flip');
    const won = [...s.target].every(ch => /[\s'\-]/.test(ch) || s.guessed.has(ch));
    if (won) {
      s.result = 'ok';
      record(true, s.card);
      speak(s.card.front, gLang());
      later(next, 1000);
    }
  } else {
    s.mistakes++;
    sfx('bad');
    if (s.mistakes >= s.maxMistakes) {
      s.result = 'wrong';
      record(false, s.card);
      speak(s.card.front, gLang());
    }
  }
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
    if (s.done.size === s.tiles.length) later(finish, 450);
  } else {
    s.errors++; s.bad = [s.sel, i]; s.lock = true;
    record(false, card);
    renderGame();
    later(() => { s.bad = []; s.sel = null; s.lock = false; renderGame(); }, 600);
  }
}

function memoryPick(i) {
  const s = game.s;
  if (s.lock || s.matched.has(i) || s.open.includes(i)) return;
  s.open.push(i);
  sfx('flip');
  renderGame();
  if (s.open.length < 2) return;
  s.moves++;
  s.lock = true;
  const [i1, i2] = s.open;
  const a = s.cards[i1], b = s.cards[i2];
  const card = game.words.find(c => c.id === a.cid);
  if (a.cid === b.cid && a.side !== b.side) {
    s.matched.add(i1); s.matched.add(i2);
    s.open = []; s.lock = false;
    record(true, card);
    renderGame();
    if (s.matched.size === s.cards.length) later(finish, 500);
  } else {
    record(false, card);
    later(() => { s.open = []; s.lock = false; renderGame(); }, 750);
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

function checkSpokenAlts(alts, card, lang) {
  const isJa = lang === 'ja-JP';
  let best = 'wrong';
  for (const alt of alts) {
    const r = checkAnswer(alt, card.front, isJa ? card.reading : '', isJa);
    if (r === 'ok') return 'ok';
    if (r === 'almost') best = 'almost';
    if (isJa && card.reading) {
      const hAlt = typeof toHiragana === 'function' ? toHiragana(alt) : alt;
      const r2 = checkAnswer(hAlt, card.reading, card.front, true);
      if (r2 === 'ok') return 'ok';
      if (r2 === 'almost') best = 'almost';
    }
  }
  return best;
}

function gameMicStart() {
  if (!game || game.mode !== 'speak') return;
  const s = game.s;
  if (s.listening) { if (typeof stopSpeechRec === 'function') stopSpeechRec(); s.listening = false; return renderGame(); }
  s.error = '';
  startSpeechRec(gLang(), {
    onStart: () => { s.listening = true; renderGame(); },
    onResult: alts => {
      s.listening = false;
      s.heard = alts[0] || '';
      const res = checkSpokenAlts(alts, s.card, gLang());
      s.result = res;
      if (res === 'ok' || res === 'almost') {
        record(true, s.card);
        renderGame();
        later(next, 1150);
      } else {
        sfx('bad');
        renderGame();
      }
    },
    onError: msg => { s.listening = false; s.error = msg; renderGame(); },
    onEnd: () => { if (s.listening) { s.listening = false; renderGame(); } },
  });
}

/* ---------- Клики и клавиши ---------- */
const gameActions = {
  'g-opt': el => quizPick(+el.dataset.i),
  'g-check': () => writeCheck(false),
  'g-giveup': () => writeCheck(true),
  'g-mic': gameMicStart,
  'g-speak-skip': () => {
    if (!game || game.mode !== 'speak') return;
    record(false, game.s.card);
    next();
  },
  'g-hint': () => {
    const s = game.s;
    s.input = $('#g-input')?.value || '';
    s.hint = Math.min((s.hint || 0) + 1, gameTargetWord(s.card).length);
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
  'g-hkey': el => hangmanPick(el.dataset.k),
  'g-sb-pick': el => sentencePick(+el.dataset.i),
  'g-sb-unpick': el => sentenceUnpick(+el.dataset.pos),
  'g-sb-erase': () => sentenceErase(),
  'g-sb-hint': () => sentenceHint(),
  'g-sb-check': () => sentenceCheck(false),
  'g-sb-giveup': () => sentenceCheck(true),
  'g-mtile': el => matchPick(+el.dataset.i),
  'g-mem': el => memoryPick(+el.dataset.i),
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
    case 'cloze':
    case 'sprint':
    case 'survival':
      if (/^[1-4]$/.test(e.key)) quizPick(+e.key - 1);
      break;
    case 'tf':
      if (e.key === 'ArrowLeft') tfAnswer(false);
      else if (e.key === 'ArrowRight') tfAnswer(true);
      break;
    case 'hangman':
      if (e.key === 'Enter' && s.result === 'wrong') { e.preventDefault(); next(); }
      else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const up = e.key.toUpperCase();
        if (s.keys.includes(up)) { e.preventDefault(); hangmanPick(up); }
      }
      break;
    case 'scramble':
      if (e.key === 'Enter' && s.result === 'wrong') { e.preventDefault(); next(); }
      else if (e.key === 'Backspace') { e.preventDefault(); scrambleErase(); }
      else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const i = s.letters.findIndex((ch, k) => !s.picked.includes(k) && ch.toLowerCase() === e.key.toLowerCase());
        if (i >= 0) { e.preventDefault(); scrambleTile(i); }
      }
      break;
    case 'sentence':
      if (e.key === 'Enter') { e.preventDefault(); if (s.result) next(); else if (s.picked.length) sentenceCheck(false); }
      else if (e.key === 'Backspace') { e.preventDefault(); sentenceErase(); }
      break;
    case 'write':
    case 'listen':
      if (e.key === 'Enter') { e.preventDefault(); writeCheck(false); }
      else $('#g-input')?.focus();
      break;
    case 'speak':
      if (e.code === 'Space') { e.preventDefault(); gameMicStart(); }
      else if (e.key === 'Enter' && (s.result === 'ok' || s.result === 'almost')) { e.preventDefault(); next(); }
      break;
  }
}
