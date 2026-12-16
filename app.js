'use strict';

/* ================== Константы и утилиты ================== */
const STORE = 'mankiz-v1';
const MIN = 60e3, HOUR = 36e5, DAY = 864e5;
const STEPS = [1 * MIN, 10 * MIN];      // шаги изучения новых карточек
const LEARN_AHEAD = 20 * MIN;

const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const pad = n => String(n).padStart(2, '0');
const dateKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const endOfDay = () => { const d = new Date(); d.setHours(23, 59, 59, 999); return d.getTime(); };
const isLearn = c => c.state === 'learning' || c.state === 'relearning';
const byDue = (a, b) => a.due - b.due;

const LANGS = [
  ['en-US', 'Английский'], ['de-DE', 'Немецкий'], ['fr-FR', 'Французский'], ['es-ES', 'Испанский'],
  ['it-IT', 'Итальянский'], ['tr-TR', 'Турецкий'], ['zh-CN', 'Китайский'], ['ja-JP', 'Японский'],
  ['ko-KR', 'Корейский'], ['ar-SA', 'Арабский'], ['kk-KZ', 'Казахский'], ['ru-RU', 'Русский'],
];
const DIRS = [['forward', 'Слово → перевод'], ['reverse', 'Перевод → слово'], ['both', 'В обе стороны (случайно)']];
const langName = v => (LANGS.find(l => l[0] === v) || [, v])[1];
const dirName = v => (DIRS.find(l => l[0] === v) || [, v])[1];

function fmt(ms) {
  if (ms < HOUR) return `${Math.max(1, Math.round(ms / MIN))} мин`;
  if (ms < DAY) return `${Math.round(ms / HOUR)} ч`;
  const d = ms / DAY;
  if (d < 30) return `${Math.round(d)} дн`;
  if (d < 365) return `${(d / 30).toFixed(1).replace('.0', '')} мес`;
  return `${(d / 365).toFixed(1).replace('.0', '')} г`;
}

/* ================== Хранилище ================== */
function newCard(deckId, front, back, example = '', reading = '', exampleRu = '') {
  return {
    id: uid(), deckId, front: front.trim(), back: back.trim(),
    example: (example || '').trim(),
    reading: (reading || '').trim(),
    exampleRu: (exampleRu || '').trim(),
    state: 'new', ease: 2.5, interval: 0, step: 0, reps: 0, lapses: 0, due: 0, created: Date.now(),
  };
}

const DEFAULT_SETTINGS = { newPerDay: 20, dailyGoal: 25, sound: true, haptics: true, autoSpeak: false, showRomaji: true, shuffleStudy: true, theme: 'light', uiLang: 'ru', grammarLang: '', syncUrl: '', syncKey: '', syncId: '' };

function seed() {
  const id = uid();
  const words = [
    ['apple', 'яблоко', 'I eat an apple every day.', '', 'Я ем яблоко каждый день.'],
    ['house', 'дом', 'They live in a big house.', '', 'Они живут в большом доме.'],
    ['to run', 'бежать', 'I run every morning.', '', 'Я бегаю каждое утро.'],
    ['beautiful', 'красивый', 'What a beautiful day!', '', 'Какой прекрасный день!'],
    ['friend', 'друг', 'She is my best friend.', '', 'Она моя лучшая подруга.'],
    ['water', 'вода', 'Can I have some water?', '', 'Можно мне немного воды?'],
    ['to learn', 'учить, изучать', 'I want to learn English.', '', 'Я хочу учить английский.'],
    ['book', 'книга', 'This book is really interesting.', '', 'Эта книга очень интересная.'],
    ['always', 'всегда', 'He is always late.', '', 'Он всегда опаздывает.'],
    ['to understand', 'понимать', "Sorry, I don't understand.", '', 'Извините, я не понимаю.'],
    ['weather', 'погода', 'The weather is nice today.', '', 'Сегодня хорошая погода.'],
    ['journey', 'путешествие, поездка', 'It was a long journey.', '', 'Это было долгое путешествие.'],
  ];
  return {
    decks: [{ id, name: 'English — базовые слова', lang: 'en-US', direction: 'forward', created: Date.now() }],
    cards: words.map(w => newCard(id, ...w)),
    settings: { ...DEFAULT_SETTINGS },
    history: {},
    known: {},
    grammarDone: {},
    grammarEnDone: {},
  };
}

function load() {
  try {
    const raw = localStorage.getItem(STORE) || localStorage.getItem('slovarik-v1');
    const d = JSON.parse(raw);
    if (d && Array.isArray(d.decks) && Array.isArray(d.cards)) {
      d.settings = { ...DEFAULT_SETTINGS, ...(d.settings || {}) };
      d.history ||= {};
      d.known ||= {};
      d.grammarDone ||= {};
      d.grammarEnDone ||= {};
      return d;
    }
  } catch (e) { /* ignore */ }
  return seed();
}

let db = load();
function save(){
 try{localStorage.setItem(STORE,JSON.stringify(db));companion.queue();return true}
 catch{toast('Не удалось сохранить прогресс. Экспортируйте данные в настройках.');return false}
}
function portable(source=db){
 const settings={...source.settings};delete settings.syncKey;delete settings.syncId;delete settings.syncUrl;
 return {...source,settings};
}
function onceXP(key,amount){
 db.awarded ||= {};
 if(db.awarded[key])return;
 db.awarded[key]=true; addXp(amount);
}
function activity(h){return (h?.reviews||0)+(h?.games||0)+(h?.practice||0)}
function markPractice(n=1){const h=dayLog();h.practice=(h.practice||0)+n;save()}

const getDeck = id => db.decks.find(d => d.id === id);
const deckCards = id => db.cards.filter(c => c.deckId === id);
const dayLog = () => (db.history[dateKey()] ||= { reviews: 0, correct: 0, newSeen: {} });
const newSeenToday = deckId => db.history[dateKey()]?.newSeen?.[deckId] || 0;
const hardCards = () => glass.decks().flatMap(d=>deckCards(d.id)).filter(c => c.state !== 'known' && (c.lapses > 0 || c.state === 'relearning' || (c.reps > 1 && c.ease < 2.2)));
const jaRomaji = (reading, front, lang) => {
  if (lang !== 'ja-JP' || db.settings?.showRomaji === false || typeof kanaToRomaji !== 'function') return '';
  const src = String(reading || front || '').split('/')[0].trim();
  const r = kanaToRomaji(src);
  return r && r !== src ? r : '';
};

/* ================== Известные слова («Я знаю») ================== */
const knownKey = (lang, front) => `${lang || 'en-US'}:${String(front || '').trim().toLowerCase()}`;
const isWordKnown = (lang, front) => Boolean(db.known && db.known[knownKey(lang, front)]);
const knownList = () => Object.values(db.known || {}).sort((a, b) => (b.at || 0) - (a.at || 0));

function markWordKnown(lang, front, back, reading = '', example = '', exampleRu = '') {
  db.known ||= {};
  const key = knownKey(lang, front);
  db.known[key] = { lang: lang || 'en-US', front: front.trim(), back: (back || '').trim(), reading: (reading || '').trim(), example: (example || '').trim(), exampleRu: (exampleRu || '').trim(), at: Date.now() };
  db.cards.forEach(c => {
    const d = getDeck(c.deckId);
    if (d && knownKey(d.lang, c.front) === key) c.state = 'known';
  });
  save();
}

function unmarkWordKnown(lang, front) {
  const key = knownKey(lang, front);
  if (db.known) delete db.known[key];
  db.cards.forEach(c => {
    const d = getDeck(c.deckId);
    if (d && knownKey(d.lang, c.front) === key && c.state === 'known') {
      Object.assign(c, { state: 'new', ease: 2.5, interval: 0, step: 0, due: 0 });
    }
  });
  save();
}

/* ================== Интервальные повторения (SM-2 как в Anki) ================== */
function graduate(c, days, now) {
  c.state = 'review'; c.step = 0; c.interval = days; c.due = now + days * DAY;
}

function schedule(card, rating, now = Date.now()) {
  const c = { ...card };
  if (c.state === 'review') {
    if (rating === 1) {                       // Снова
      c.lapses++; c.ease = Math.max(1.3, c.ease - 0.2);
      c.interval = Math.max(1, Math.round(c.interval * 0.5));
      c.state = 'relearning'; c.step = 0; c.due = now + STEPS[0];
    } else {
      let iv;
      if (rating === 2) { iv = c.interval * 1.2; c.ease = Math.max(1.3, c.ease - 0.15); }
      else if (rating === 3) { iv = c.interval * c.ease; }
      else { iv = c.interval * c.ease * 1.3; c.ease += 0.15; }
      c.interval = Math.max(c.interval + 1, Math.round(iv));
      c.due = now + c.interval * DAY;
    }
  } else {
    const relearn = c.state === 'relearning';
    if (c.state === 'new') { c.state = 'learning'; c.step = 0; }
    if (rating === 1) { c.lapses = (c.lapses || 0) + 1; c.step = 0; c.due = now + STEPS[0]; }
    else if (rating === 2) { c.due = now + STEPS[c.step] * 1.5; }
    else if (rating === 3) {
      c.step++;
      if (c.step >= STEPS.length) graduate(c, relearn ? Math.max(1, c.interval) : 1, now);
      else c.due = now + STEPS[c.step];
    } else {
      graduate(c, relearn ? Math.max(1, c.interval) + 1 : 4, now);
    }
  }
  c.reps++;
  return c;
}

function deckCounts(deckId) {
  const now = Date.now(), eod = endOfDay();
  const cs = deckCards(deckId);
  const newLeft = Math.max(0, db.settings.newPerDay - newSeenToday(deckId));
  return {
    new: Math.min(newLeft, cs.filter(c => c.state === 'new').length),
    learn: cs.filter(c => isLearn(c) && c.due <= now + LEARN_AHEAD).length,
    review: cs.filter(c => c.state === 'review' && c.due <= eod).length,
    known: cs.filter(c => c.state === 'known').length,
    total: cs.length,
    mature: cs.filter(c => c.state === 'review' || c.state === 'known').length,
  };
}

function pickFrom(arr, shuffled, excludeId) {
  if (!arr.length) return null;
  if (!shuffled) return arr[0];
  const pool = arr.length > 1 && excludeId ? arr.filter(c => c.id !== excludeId) : arr;
  return pool[Math.floor(Math.random() * pool.length)];
}

function nextCard(deckId, shuffled = false, excludeId = null) {
  const now = Date.now(), eod = endOfDay();
  const cs = deckCards(deckId);
  const learnDue = cs.filter(c => isLearn(c) && c.due <= now).sort(byDue);
  if (learnDue.length) return pickFrom(learnDue, shuffled, excludeId);

  const rev = cs.filter(c => c.state === 'review' && c.due <= eod).sort(byDue);
  const newLeft = Math.max(0, db.settings.newPerDay - newSeenToday(deckId));
  const news = newLeft > 0 ? cs.filter(c => c.state === 'new').sort((a, b) => a.created - b.created) : [];
  if (rev.length && news.length) {
    const n = Math.min(news.length, newLeft);
    return Math.random() < n / (n + rev.length) ? pickFrom(news, shuffled, excludeId) : pickFrom(rev, shuffled, excludeId);
  }
  if (rev.length) return pickFrom(rev, shuffled, excludeId);
  if (news.length) return pickFrom(news, shuffled, excludeId);
  const soon = cs.filter(c => isLearn(c) && c.due <= now + LEARN_AHEAD).sort(byDue);
  return pickFrom(soon, shuffled, excludeId);
}

function streak() {
  let n = 0; const d = new Date();
  const active = x => { const h = db.history[dateKey(x)]; return activity(h)>0 || h?.xp>0 || h?.freeze; };
  if (!active(d)) d.setDate(d.getDate() - 1);
  while (active(d)) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

/* ================== UI-хелперы ================== */
let toastTimer;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
}
function openModal(html, onMount) {
  const box = $('#modal-box');
  box.innerHTML = html;
  enhanceButtons(box);
  $('#modal').classList.remove('hidden');
  onMount && onMount(box);
  const first = $('#modal-box input, #modal-box textarea'); first && first.focus();
}
const closeModal = () => $('#modal').classList.add('hidden');
const modalOpen = () => !$('#modal').classList.contains('hidden');

function speak(text, lang, rate = 0.9) {
  if (!('speechSynthesis' in window)) return toast('Озвучка не поддерживается браузером');
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang?.startsWith('en') ? db.settings.accent||lang : lang || 'en-US'; u.rate = rate;
  speechSynthesis.speak(u);
}

/* ================== Тема (тёмная / светлая) ================== */
function applyTheme(theme) {
  const th = theme === 'light' ? 'light' : 'dark';
  if (document.documentElement?.dataset) document.documentElement.dataset.theme = th;
  const meta = $('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', getComputedStyle(document.documentElement).getPropertyValue('--bg').trim());
  document.querySelectorAll('.theme-btn').forEach(btn => {
    btn.innerHTML = typeof icon === 'function' ? icon(th === 'light' ? 'moon' : 'sun') : (th === 'light' ? '🌙' : '☀️');
    btn.title = th === 'light' ? 'Включить тёмную тему' : 'Включить светлую тему';
  });
  if (typeof redrawCanvas === 'function') redrawCanvas();
}

/* ================== Распознавание речи (проверка произношения) ================== */
let activeRec = null;
const SpeechRecCtor = () => window.SpeechRecognition || window.webkitSpeechRecognition || null;
const speechRecSupported = () => Boolean(SpeechRecCtor());

function stopSpeechRec() {
  if (activeRec) {
    try { activeRec.abort(); } catch { /* ignore */ }
    activeRec = null;
  }
}

function startSpeechRec(lang, handlers = {}) {
  const Ctor = SpeechRecCtor();
  if (!Ctor) {
    handlers.onError && handlers.onError('Распознавание речи не поддерживается этим браузером');
    return false;
  }
  stopSpeechRec();
  try {
    const rec = new Ctor();
    activeRec = rec;
    rec.lang = lang || 'en-US';
    rec.interimResults = false;
    rec.maxAlternatives = 6;
    rec.onstart = () => handlers.onStart && handlers.onStart();
    rec.onresult = e => {
      const res = e.results?.[0];
      const alts = [];
      if (res) for (let i = 0; i < res.length; i++) alts.push(res[i].transcript);
      handlers.onResult && handlers.onResult(alts);
    };
    rec.onerror = e => {
      const map = {
        'not-allowed': 'Нет доступа к микрофону — разрешите микрофон в браузере',
        'no-speech': 'Речь не распознана — попробуйте сказать чётче',
        'audio-capture': 'Микрофон не найден',
        'network': 'Ошибка сети при распознавании речи',
      };
      if (e.error !== 'aborted') handlers.onError && handlers.onError(map[e.error] || `Ошибка: ${e.error}`);
    };
    rec.onend = () => {
      if (activeRec === rec) activeRec = null;
      handlers.onEnd && handlers.onEnd();
    };
    rec.start();
    return true;
  } catch {
    handlers.onError && handlers.onError('Не удалось запустить микрофон');
    return false;
  }
}

function checkCardPronunciation(card, lang, btnEl) {
  if (!card) return;
  if (!speechRecSupported()) return toast('Микрофон работает в Chrome, Edge и Safari');
  if (activeRec) { stopSpeechRec(); btnEl?.classList.remove('mic-active'); return; }
  startSpeechRec(lang, {
    onStart: () => { btnEl?.classList.add('mic-active'); toast('🎤 Говорите…'); },
    onResult: alts => {
      btnEl?.classList.remove('mic-active');
      const res = typeof checkSpokenAlts === 'function' ? checkSpokenAlts(alts, card, lang) : 'wrong';
      const heard = alts[0] || '';
      if (res === 'ok') { if (typeof playSfx === 'function') playSfx('ok'); toast(`✅ Отлично! («${heard}»)`); }
      else if (res === 'almost') { if (typeof playSfx === 'function') playSfx('ok'); toast(`👌 Почти! Услышано: «${heard}»`); }
      else { if (typeof playSfx === 'function') playSfx('bad'); toast(`❌ Услышано: «${heard}»`); }
    },
    onError: msg => { btnEl?.classList.remove('mic-active'); toast(msg); },
    onEnd: () => { btnEl?.classList.remove('mic-active'); },
  });
}

/* ================== Главная ================== */
function chart() {
  const days = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const h = db.history[dateKey(d)];
    days.push({ k: dateKey(d), label: d.getDate(), v: activity(h) });
  }
  const max = Math.max(1, ...days.map(x => x.v));
  return `<div class="chart panel">${days.map(x => `
    <div class="bar-col" title="${x.k}: ${x.v} ответов">
      <em>${x.v || ''}</em>
      <div class="bar-wrap"><div class="bar" style="height:${(x.v / max) * 100}%"></div></div>
      <span>${x.label}</span>
    </div>`).join('')}</div>`;
}

function viewHome() {
  if (typeof viewDashboard === 'function') return viewDashboard();
  const items = db.decks.map(d => ({ d, c: deckCounts(d.id) }));
  const dueAll = items.reduce((s, { c }) => s + c.new + c.learn + c.review, 0);
  const hardN = hardCards().length;
  const h = db.history[dateKey()] || {};
  const log = { reviews: (h.reviews || 0) + (h.games || 0), correct: (h.correct || 0) + (h.gamesCorrect || 0) };
  const acc = log.reviews ? Math.round((log.correct / log.reviews) * 100) + '%' : '—';
  const goal = db.settings.dailyGoal || 25;
  const goalPct = Math.min(100, Math.round((log.reviews / goal) * 100));
  const goalDone = log.reviews >= goal;
  return `
  <section class="goal-card ${goalDone ? 'goal-done' : ''}">
    <div class="goal-head">
      <div>
        <div class="goal-title">${goalDone ? esc(t('goal_done')) : esc(t('goal_title'))}</div>
        <div class="muted">${t('goal_sub', { done: log.reviews, goal, streak: streak() })}</div>
      </div>
      <div class="goal-actions">
        ${dueAll ? `<button class="btn primary" data-act="choose-study" data-id="all">${esc(t('repeat_all', { n: dueAll }))}</button>` : `<span class="badge review">${esc(t('all_done_badge'))}</span>`}
        ${hardN ? `<button class="btn" data-act="choose-study" data-id="hard">${esc(t('hard_btn', { n: hardN }))}</button>` : ''}
      </div>
    </div>
    <div class="goal-bar"><div style="width:${goalPct}%"></div></div>
  </section>

  <section class="hero" style="margin-top:14px">
    <div class="stat"><b>${dueAll}</b><span>${esc(t('stat_due'))}</span></div>
    <div class="stat"><b>${log.reviews}</b><span>${esc(t('stat_today', { acc }))}</span></div>
    <div class="stat"><b>${streak()} 🔥</b><span>${esc(t('stat_streak'))}</span></div>
    <a class="stat stat-link" href="#/known"><b>${knownList().length} ✓</b><span>${esc(t('stat_known'))}</span></a>
  </section>

  ${catalogBanner()}

  <div class="row-between" style="margin-top:28px">
    <h2 style="margin:0">${esc(t('my_decks'))}</h2>
    <button class="btn primary" data-act="new-deck">${esc(t('new_deck'))}</button>
  </div>
  <div class="legend"><span><i style="background:var(--new)"></i>${esc(t('leg_new'))}</span><span><i style="background:var(--learn)"></i>${esc(t('leg_learn'))}</span><span><i style="background:var(--review)"></i>${esc(t('leg_review'))}</span></div>
  <div class="decks">
    ${items.length ? items.map(({ d, c }) => `
      <div class="deck-card">
        <a class="deck-name" href="#/deck/${d.id}">${esc(d.name)}</a>
        <div class="deck-meta">${esc(t('words_count', { n: c.total }))} · ${langName(d.lang)}</div>
        <div class="progress" title="${c.mature} / ${c.total}"><div style="width:${c.total ? (c.mature / c.total) * 100 : 0}%"></div></div>
        <div class="counts">
          <span class="cnt new" title="${esc(t('leg_new'))}">${c.new}</span>
          <span class="cnt learn" title="${esc(t('leg_learn'))}">${c.learn}</span>
          <span class="cnt review" title="${esc(t('leg_review'))}">${c.review}</span>
        </div>
        <div class="deck-actions">
          <button class="btn primary" data-act="choose-study" data-id="${d.id}">${esc(t('learn_btn'))}</button>
          <a class="btn" href="#/quizlet/${d.id}" title="${esc(t('fast_quizlet'))}">⚡ Quizlet</a>
          <a class="btn" href="#/deck/${d.id}">${esc(t('games_btn'))}</a>
        </div>
      </div>`).join('') : ''}
    <button class="deck-card add-deck" data-act="new-deck"><span>＋</span>${esc(t('create_deck'))}</button>
  </div>

  <h2>${esc(t('activity_14'))}</h2>
  ${chart()}`;
}

/* ================== Колода ================== */
function deckHead(d) {
  const c = deckCounts(d.id);
  const due = c.new + c.learn + c.review;
  return `
  <div class="row-between">
    <div>
      <h1>${esc(d.name)}</h1>
      <div class="muted">${langName(d.lang)} · ${dirName(d.direction)} · ${c.total} слов${c.known ? ` · знаю ${c.known}` : ''}</div>
    </div>
    <div class="btns">
      <a class="btn primary big" href="#/quizlet/${d.id}">⚡ Быстрый (Quizlet)</a>
      <button class="btn big" data-act="choose-study" data-id="${d.id}">▶ Учить${due ? ` (${due})` : ''}</button>
    </div>
  </div>
  <div class="row-between" style="margin-top:16px">
    <div class="counts big">
      <span class="cnt new" title="Новые">${c.new}</span>
      <span class="cnt learn" title="Изучаются">${c.learn}</span>
      <span class="cnt review" title="Повторить">${c.review}</span>
    </div>
    <div class="btns">
      ${c.known ? `<button class="btn" data-act="deck-unmark-all" data-id="${d.id}" title="Вернуть все слова из «Знаю» обратно в изучение">↩ Вернуть «Знаю» (${c.known})</button>` : ''}
      <button class="btn" data-act="import" data-id="${d.id}">📥 Импорт CSV / список</button>
      <button class="btn" data-act="export-csv" data-id="${d.id}">📤 Экспорт CSV</button>
      <button class="btn" data-act="deck-settings" data-id="${d.id}">⚙ Настройки</button>
      <button class="btn danger" data-act="delete-deck" data-id="${d.id}">Удалить</button>
    </div>
  </div>`;
}

function viewDeck(d) {
  return `
  <a href="#/decks" class="back">${esc(t('all_decks'))}</a>
  <div id="deck-head">${deckHead(d)}</div>
  <div id="deck-modes">${modesGrid(d)}</div>
  <form id="add-form" class="panel add-form" autocomplete="off">
    <h3>Добавить слово</h3>
    <div class="grid2">
      <input name="front" placeholder="Слово (например: apple или 食べる)" required>
      <input name="back" placeholder="Перевод (например: яблоко)" required>
    </div>
    <div class="grid2">
      <input name="reading" placeholder="Чтение / часть речи (например: たべる или v.)">
      <input name="example" placeholder="Пример использования (необязательно)">
    </div>
    <input name="exampleRu" placeholder="Перевод примера на русский (необязательно)">
    <button class="btn primary">Добавить <kbd>Enter</kbd></button>
  </form>
  <div class="row-between">
    <h3 style="margin:0">Слова в колоде</h3>
    <div class="deck-list-tools">
      <button class="btn small" data-act="shuffle-deck-list" data-id="${d.id}" title="Перемешать порядок слов">🔀 Перемешать</button>
      <input id="search" placeholder="🔍 Поиск…">
    </div>
  </div>
  <div id="card-list" class="card-list"></div>`;
}

let deckShuffleOrder = {};

function cardStatus(c) {
  const now = Date.now();
  if (c.state === 'known') return ['known', 'знаю ✓'];
  if (c.state === 'new') return ['new', 'новое'];
  if (isLearn(c)) return [c.state, 'изучается'];
  return ['review', c.due <= endOfDay() ? 'сегодня' : `через ${fmt(c.due - now)}`];
}

function renderCardList(deckId) {
  const q = ($('#search')?.value || '').toLowerCase().trim();
  let list = deckCards(deckId)
    .filter(c => !q || c.front.toLowerCase().includes(q) || c.back.toLowerCase().includes(q) || (c.reading || '').toLowerCase().includes(q));
  const order = deckShuffleOrder[deckId];
  if (order) {
    const pos = new Map(order.map((id, idx) => [id, idx]));
    list.sort((a, b) => (pos.has(a.id) ? pos.get(a.id) : 99999) - (pos.has(b.id) ? pos.get(b.id) : 99999));
  } else {
    list.sort((a, b) => b.created - a.created);
  }
  $('#card-list').innerHTML = list.length ? list.map(c => {
    const [cls, txt] = cardStatus(c);
    const meta = c.reading && c.reading !== c.front ? `<span class="meta-pill">${esc(c.reading)}</span>` : '';
    const ex = c.example ? `<div class="card-ex">${esc(c.example)}${c.exampleRu ? ` <span>— ${esc(c.exampleRu)}</span>` : ''}</div>` : '';
    const isK = c.state === 'known';
    return `<div class="card-row ${isK ? 'is-known' : ''}">
      <div class="front-col"><div class="front">${esc(c.front)} ${meta}</div>${ex}</div>
      <div class="back-t">${esc(c.back)}</div>
      <span class="badge ${cls}">${txt}</span>
      <div class="card-tools">
        <button class="icon-btn ${isK ? 'known-on' : ''}" data-act="toggle-card-known" data-id="${c.id}" title="${isK ? 'Вернуть в изучение' : 'Я уже знаю это слово'}">✓</button>
        <button class="icon-btn" data-act="speak-word" data-id="${c.id}" title="Произнести">🔊</button>
        <button class="icon-btn" data-act="edit-card" data-id="${c.id}" title="Изменить">✏️</button>
        <button class="icon-btn" data-act="del-card" data-id="${c.id}" title="Удалить">🗑</button>
      </div>
    </div>`;
  }).join('') : `<div class="empty">${q ? 'Ничего не найдено' : 'В колоде пока нет слов. Добавьте их выше или импортируйте списком.'}</div>`;
}

function refreshDeck(deckId) {
  const d = getDeck(deckId);
  if (!d) return;
  const head = $('#deck-head');
  head.innerHTML = deckHead(d);
  enhanceButtons(head);
  $('#deck-modes').innerHTML = modesGrid(d);
  renderCardList(deckId);
}

function mountDeck(d) {
  const form = $('#add-form');
  form.onsubmit = e => {
    e.preventDefault();
    const f = form.elements;
    const front = f.front.value.trim(), back = f.back.value.trim();
    if (!front || !back) return;
    if (deckCards(d.id).some(c => c.front.toLowerCase() === front.toLowerCase())
      && !confirm(`Слово «${front}» уже есть в колоде. Добавить ещё раз?`)) return;
    db.cards.push(newCard(d.id, front, back, f.example.value, f.reading?.value, f.exampleRu?.value));
    save(); form.reset(); f.front.focus();
    toast(`Добавлено: ${front}`);
    refreshDeck(d.id);
  };
  $('#search').oninput = () => renderCardList(d.id);
  renderCardList(d.id);
}

/* ================== Модалки ================== */
function deckForm(d) {
  d = d || {};
  return `
  <h2>${d.id ? 'Настройки колоды' : 'Новая колода'}</h2>
  <form id="deck-form">
    <label>Название<input name="name" required value="${esc(d.name || '')}" placeholder="Например: English — путешествия"></label>
    <label>Язык слов (для озвучки)
      <select name="lang">${LANGS.map(([v, n]) => `<option value="${v}" ${v === (d.lang || (glass.jp()?'ja-JP':'en-US')) ? 'selected' : ''}>${n}</option>`).join('')}</select>
    </label>
    <label>Направление карточек
      <select name="direction">${DIRS.map(([v, n]) => `<option value="${v}" ${v === (d.direction || 'forward') ? 'selected' : ''}>${n}</option>`).join('')}</select>
    </label>
    ${d.id ? '' : `<label>Слова сразу (необязательно, по одному на строку)
      <textarea name="words" style="min-height:130px" placeholder="dog - собака&#10;cat - кошка - I have a cat.&#10;to go - идти"></textarea>
    </label>`}
    <div class="modal-actions">
      <button type="button" class="btn" data-act="close">Отмена</button>
      <button class="btn primary">${d.id ? 'Сохранить' : 'Создать'}</button>
    </div>
  </form>`;
}

function openDeckForm(deck) {
  openModal(deckForm(deck), box => {
    $('#deck-form', box).onsubmit = e => {
      e.preventDefault();
      const f = e.target.elements;
      const data = { name: f.name.value.trim(), lang: f.lang.value, direction: f.direction.value };
      if (!data.name) return;
      if (deck) { Object.assign(deck, data); save(); closeModal(); refreshDeck(deck.id); toast('Сохранено'); }
      else {
        const nd = { id: uid(), created: Date.now(), ...data };
        db.decks.push(nd);
        const rows = f.words ? parseLines(f.words.value) : [];
        rows.forEach(([w, t, ex]) => db.cards.push(newCard(nd.id, w, t, ex)));
        save(); closeModal();
        toast(rows.length ? `Колода создана, слов: ${rows.length}` : 'Колода создана — добавьте слова');
        location.hash = `#/deck/${nd.id}`;
      }
    };
  });
}

function splitCSVRow(line, sep) {
  const out = []; let cur = '', q = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (q) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') q = false;
      else cur += ch;
    } else if (ch === '"') q = true;
    else if (ch === sep) { out.push(cur.trim()); cur = ''; }
    else cur += ch;
  }
  out.push(cur.trim());
  return out;
}

function parseLines(text) {
  const clean = String(text || '').replace(/^\uFEFF/, '');
  const lines = clean.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  const rows = [];
  const headerWords = new Set(['word', 'front', 'term', 'слово', 'термин', 'вопрос']);
  const headerBacks = new Set(['translation', 'back', 'definition', 'meaning', 'перевод', 'значение', 'ответ']);
  lines.forEach((l, idx) => {
    let parts;
    if (l.includes('\t')) parts = splitCSVRow(l, '\t');
    else if (l.includes(';')) parts = splitCSVRow(l, ';');
    else if (/\s[-–—]\s/.test(l)) parts = l.split(/\s[-–—]\s/).map(s => s.trim());
    else if (l.includes('=') && !l.includes(',')) parts = l.split('=').map(s => s.trim());
    else if (l.includes(',')) parts = splitCSVRow(l, ',');
    else return;
    if (parts.length < 2) return;
    const f = parts[0], b = parts[1];
    if (!f || !b) return;
    if (idx === 0 && headerWords.has(f.toLowerCase()) && headerBacks.has(b.toLowerCase())) return;
    if (parts.length >= 4) rows.push([f, b, parts[3] || '', parts[2] || '', parts[4] || '']);
    else rows.push([f, b, parts[2] || '', '', '']);
  });
  return rows;
}

function csvCell(v) {
  const s = String(v ?? '');
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function exportDeckCSV(deckId) {
  const d = getDeck(deckId);
  if (!d) return;
  const cs = deckCards(deckId);
  const head = ['word', 'translation', 'reading', 'example', 'example_ru'].join(',');
  const body = cs.map(c => [c.front, c.back, c.reading || '', c.example || '', c.exampleRu || ''].map(csvCell).join(',')).join('\r\n');
  const blob = new Blob(['\uFEFF' + head + '\r\n' + body], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  const safe = d.name.replace(/[^\p{L}\p{N}_-]+/gu, '_').slice(0, 40) || 'deck';
  a.href = URL.createObjectURL(blob);
  a.download = `mankiz-${safe}.csv`;
  a.click(); URL.revokeObjectURL(a.href);
  toast(`Экспортировано слов: ${cs.length}`);
}

let csvImportTargetTa = null;

function openImport(deckId) {
  openModal(`
    <h2>Импорт из CSV / списка</h2>
    <p class="muted">Загрузите <b>.csv / .tsv / .txt</b> (как в Anki, Quizlet, Excel) или вставьте текст. Колонки: <i>слово, перевод, [пример]</i> или <i>слово, перевод, чтение, пример, перевод примера</i>.</p>
    <div class="btns" style="margin-bottom:12px">
      <button type="button" class="btn" id="imp-file-btn">📂 Выбрать файл (.csv / .tsv / .txt)</button>
    </div>
    <textarea id="imp-text" placeholder="apple, яблоко, I eat an apple.&#10;dog - собака - I have a dog.&#10;食べる&#9;есть&#9;たべる&#9;朝ごはんを食べます。&#9;Я ем завтрак."></textarea>
    <p class="muted" id="imp-info">Распознано: 0</p>
    <label class="check"><input type="checkbox" id="imp-skip" checked> Пропускать слова, которые уже есть в колоде</label>
    <div class="modal-actions">
      <button type="button" class="btn" data-act="close">Отмена</button>
      <button type="button" class="btn primary" id="imp-go">Импортировать</button>
    </div>`, box => {
    const ta = $('#imp-text', box);
    const updateInfo = () => { $('#imp-info', box).textContent = `Распознано: ${parseLines(ta.value).length}`; };
    ta.oninput = updateInfo;
    $('#imp-file-btn', box).onclick = () => {
      csvImportTargetTa = { ta, updateInfo };
      $('#csv-input').click();
    };
    $('#imp-go', box).onclick = () => {
      const rows = parseLines(ta.value);
      const existing = new Set(deckCards(deckId).map(c => c.front.toLowerCase()));
      const skip = $('#imp-skip', box).checked;
      let added = 0;
      rows.forEach(([f, b, ex, rd, exRu]) => {
        if (skip && existing.has(f.toLowerCase())) return;
        existing.add(f.toLowerCase());
        db.cards.push(newCard(deckId, f, b, ex, rd, exRu)); added++;
      });
      save(); closeModal(); refreshDeck(deckId);
      toast(`Добавлено слов: ${added}`);
    };
  });
}

function openEditCard(card) {
  openModal(`
    <h2>Изменить слово</h2>
    <form id="edit-form" autocomplete="off">
      <label>Слово<input name="front" required value="${esc(card.front)}"></label>
      <label>Чтение / часть речи<input name="reading" value="${esc(card.reading || '')}" placeholder="Например: たべる или v."></label>
      <label>Перевод<input name="back" required value="${esc(card.back)}"></label>
      <label>Пример использования<input name="example" value="${esc(card.example)}"></label>
      <label>Перевод примера<input name="exampleRu" value="${esc(card.exampleRu || '')}"></label>
      <label class="check"><input type="checkbox" name="reset"> Сбросить прогресс (сделать новым)</label>
      <div class="modal-actions">
        <button type="button" class="btn" data-act="close">Отмена</button>
        <button class="btn primary">Сохранить</button>
      </div>
    </form>`, box => {
    $('#edit-form', box).onsubmit = e => {
      e.preventDefault();
      const f = e.target.elements;
      Object.assign(card, {
        front: f.front.value.trim(),
        reading: (f.reading?.value || '').trim(),
        back: f.back.value.trim(),
        example: f.example.value.trim(),
        exampleRu: (f.exampleRu?.value || '').trim(),
      });
      if (f.reset.checked) Object.assign(card, { state: 'new', ease: 2.5, interval: 0, step: 0, reps: 0, lapses: 0, due: 0 });
      save(); closeModal();
      if (currentRoute === 'study') renderStudy(); else refreshDeck(card.deckId);
      toast('Сохранено');
    };
  });
}

/* ================== Свайпы для карточек (тач + мышь) ================== */
let justSwiped = false;
function attachSwipe(el, opts) {
  if (!el) return;
  let sx = 0, sy = 0, dx = 0, dy = 0, active = false;
  const badge = el.querySelector('.swipe-badge');

  function start(x, y, target) {
    if (target.closest('button, a, input')) return;
    sx = x; sy = y; dx = 0; dy = 0; active = true;
    el.style.transition = 'none';
  }
  function move(x, y) {
    if (!active) return;
    dx = x - sx; dy = y - sy;
    if (Math.abs(dx) < 12 && Math.abs(dy) < 12) return;
    const isUp = opts.onUp && dy < -30 && Math.abs(dy) > Math.abs(dx) * 1.15;
    if (isUp) {
      el.style.transform = `translate3d(0, ${Math.max(dy, -120)}px, 0)`;
      if (badge) { badge.textContent = opts.upLabel || '★ Знаю'; badge.className = 'swipe-badge show up'; }
    } else if (Math.abs(dx) > Math.abs(dy)) {
      const clamped = Math.max(-160, Math.min(160, dx));
      el.style.transform = `translate3d(${clamped}px, 0, 0) rotate(${clamped * 0.045}deg)`;
      if (badge) {
        if (dx > 28 && opts.onRight) { badge.textContent = opts.rightLabel || '✓ Знаю'; badge.className = 'swipe-badge show right'; }
        else if (dx < -28 && opts.onLeft) { badge.textContent = opts.leftLabel || '↻ Повторить'; badge.className = 'swipe-badge show left'; }
        else { badge.className = 'swipe-badge'; }
      }
    }
  }
  function end() {
    if (!active) return;
    active = false;
    el.style.transition = 'transform .2s ease-out';
    const isUp = opts.onUp && dy < -75 && Math.abs(dy) > Math.abs(dx) * 1.15;
    const isRight = opts.onRight && dx > 78 && Math.abs(dx) > Math.abs(dy);
    const isLeft = opts.onLeft && dx < -78 && Math.abs(dx) > Math.abs(dy);
    if (isUp || isRight || isLeft) {
      justSwiped = true;
      setTimeout(() => { justSwiped = false; }, 220);
      if (isUp) opts.onUp();
      else if (isRight) opts.onRight();
      else opts.onLeft();
    } else {
      el.style.transform = '';
      if (badge) badge.className = 'swipe-badge';
    }
  }

  el.addEventListener('touchstart', e => { if (e.touches.length === 1) start(e.touches[0].clientX, e.touches[0].clientY, e.target); }, { passive: true });
  el.addEventListener('touchmove', e => { if (active && e.touches.length === 1) move(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
  el.addEventListener('touchend', end, { passive: true });

  if (opts.allowMouse) {
    el.addEventListener('mousedown', e => { if (e.button === 0) start(e.clientX, e.clientY, e.target); });
    const onMM = e => { if (active) move(e.clientX, e.clientY); };
    const onMU = () => { if (active) end(); };
    window.addEventListener('mousemove', onMM);
    window.addEventListener('mouseup', onMU);
    el._cleanupSwipe = () => { window.removeEventListener('mousemove', onMM); window.removeEventListener('mouseup', onMU); };
  }
}

/* ================== Выбор режима изучения (Anki vs Quizlet) ================== */
function openStudyChooser(deckId) {
  const info = studyDeckInfo(deckId);
  if (!info) return;
  const shuf = db.settings.shuffleStudy !== false;
  openModal(`
    <h2>Выберите режим изучения</h2>
    <p class="muted" style="margin-bottom:16px">${esc(info.name)}</p>
    <div class="chooser-grid">
      <button type="button" class="chooser-card" data-act="start-mode" data-mode="study" data-id="${esc(deckId)}">
        <div class="chooser-icon">🧠</div>
        <b>1. Режим Anki</b>
        <span>Интервальные повторения: Снова / Трудно / Хорошо / Легко. Запоминание надолго.</span>
      </button>
      <button type="button" class="chooser-card accent" data-act="start-mode" data-mode="quizlet" data-id="${esc(deckId)}">
        <div class="chooser-icon">⚡</div>
        <b>2. Быстрый (как Quizlet)</b>
        <span>Свайп вправо = Знаю, свайп влево = Повторить снова. Быстро и без таймеров.</span>
      </button>
    </div>
    <label class="check" style="margin-top:16px"><input type="checkbox" id="chooser-shuffle" ${shuf ? 'checked' : ''}> 🔀 Перемешать слова (чтобы не запоминать по порядку)</label>
    <div class="modal-actions">
      <button type="button" class="btn" data-act="close">Отмена</button>
    </div>`, box => {
    const chk = $('#chooser-shuffle', box);
    if (chk) chk.onchange = e => { db.settings.shuffleStudy = e.target.checked; save(); };
  });
}

/* ================== Быстрый режим карточек (Quizlet) ================== */
let qz = null;
let lastSwipeEl = null;

function cleanupSwipe() {
  if (lastSwipeEl && lastSwipeEl._cleanupSwipe) { lastSwipeEl._cleanupSwipe(); lastSwipeEl = null; }
}

function shuffleArr(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function getQuizletPool(deckId) {
  if (deckId === 'all') {
    const pool=glass.decks().flatMap(d=>deckCards(d.id));const nonK=pool.filter(c=>c.state!=='known');return nonK.length?nonK:pool;
  }
  if (deckId === 'hard') return hardCards();
  const all = deckCards(deckId);
  const nonK = all.filter(c => c.state !== 'known');
  return nonK.length ? nonK : all;
}

function deckUnmarkAllKnown(deckId) {
  const cs = deckId === 'all' ? glass.decks().flatMap(d=>deckCards(d.id)) : deckCards(deckId);
  let n = 0;
  cs.forEach(c => {
    if (c.state === 'known') {
      const d = getDeck(c.deckId);
      if (d) unmarkWordKnown(d.lang, c.front);
      else c.state = 'new';
      n++;
    }
  });
  save();
  return n;
}

function startQuizlet(deckId, customCards) {
  cleanupSwipe();
  const info = studyDeckInfo(deckId);
  if (!info) { location.hash = '#/'; return; }
  const pool = customCards ? [...customCards] : getQuizletPool(deckId);
  const shuffled = db.settings.shuffleStudy !== false;
  qz = {
    deckId,
    queue: shuffled ? shuffleArr(pool) : pool,
    idx: 0,
    knownCards: [],
    againCards: [],
    revealed: false,
    showReading: false,
    shuffled,
    flippedSides: false,
    undo: null,
  };
  renderQuizlet();
}

function qzShuffleRemaining() {
  if (!qz) return;
  const head = qz.queue.slice(0, qz.idx);
  const tail = shuffleArr(qz.queue.slice(qz.idx));
  qz.queue = head.concat(tail);
  qz.shuffled = true;
  qz.revealed = false;
  qz.showReading = false;
  if (typeof playSfx === 'function') playSfx('flip');
  toast('Слова перемешаны 🔀');
  renderQuizlet();
}

function qzDecide(knew) {
  if (!qz || qz.idx >= qz.queue.length) return;
  const card = qz.queue[qz.idx];
  const log = dayLog();
  qz.undo = { idx: qz.idx, knew, log: JSON.stringify(log), card: { ...card } };
  log.reviews++;
  if (knew) {
    qz.knownCards.push(card);
    log.correct++;
    if (typeof playSfx === 'function') playSfx('ok');
  } else {
    qz.againCards.push(card);
    const live = db.cards.find(x => x.id === card.id);
    if (live) live.lapses = (live.lapses || 0) + 1;
    if (typeof playSfx === 'function') playSfx('bad');
  }
  qz.idx++;
  qz.revealed = false;
  qz.showReading = false;
  save();
  renderQuizlet();
  const nxt = qz.queue[qz.idx];
  if (nxt && db.settings.autoSpeak) {
    const nd = getDeck(nxt.deckId);
    if (nd) setTimeout(() => qz?.queue?.[qz.idx]?.id === nxt.id && speak(nxt.front, nd.lang), 180);
  }
}

function qzUndo() {
  const u = qz?.undo;
  if (!u) return;
  qz.idx = u.idx;
  if (u.knew) qz.knownCards.pop();
  else qz.againCards.pop();
  const i = db.cards.findIndex(x => x.id === u.card.id);
  if (i >= 0) db.cards[i] = u.card;
  db.history[dateKey()] = JSON.parse(u.log);
  qz.revealed = false;
  qz.undo = null;
  save(); renderQuizlet(); toast('Отменено');
}

function qzKnowForever() {
  if (!qz || qz.idx >= qz.queue.length) return;
  const card = qz.queue[qz.idx];
  const d = getDeck(card.deckId);
  markWordKnown(d.lang, card.front, card.back, card.reading, card.example, card.exampleRu);
  if (typeof playSfx === 'function') playSfx('know');
  toast(`«${card.front}» — навсегда в «Знаю»`);
  qz.queue.splice(qz.idx, 1);
  qz.revealed = false;
  renderQuizlet();
}

function renderQuizlet() {
  cleanupSwipe();
  const app = $('#app');
  if (!qz || !app) return;
  const info = studyDeckInfo(qz.deckId);
  const backHref = info.virtual ? '#/' : `#/deck/${info.id}`;
  const total = qz.queue.length;
  const pct = total ? (qz.idx / total) * 100 : 100;

  const top = `
  <div class="study-top">
    <a href="${backHref}" class="back">← ${esc(info.name)}</a>
    <div class="qz-counters">
      <span class="cnt learn" title="Повторить снова">↻ ${qz.againCards.length}</span>
      <span class="qz-pos">${Math.min(qz.idx + 1, total)} / ${total}</span>
      <span class="cnt review" title="Знаю">✓ ${qz.knownCards.length}</span>
    </div>
    <div class="btns">
      ${qz.undo ? '<button class="btn small" data-act="qz-undo">↶</button>' : ''}
      <a class="btn small" href="#/study/${qz.deckId}" title="Переключиться на режим Anki">🧠 Anki</a>
      ${qz.idx < total ? `<button class="btn small ${qz.shuffled ? 'shuf-on' : ''}" data-act="qz-shuffle" title="Перемешать оставшиеся слова">🔀 Перемешать</button>` : ''}
      ${qz.idx < total ? '<button class="btn small" data-act="qz-sides" title="Поменять стороны местами">⇅</button>' : ''}
      ${qz.idx < total ? '<button class="btn small know-action" data-act="qz-forever" title="Убрать слово навсегда в «Знаю»">★</button>' : ''}
    </div>
  </div>
  <div class="g-progress"><div style="width:${pct}%"></div></div>`;

  if (total === 0) {
    app.innerHTML = top + `
    <div class="panel done">
      <div class="big-emoji">📭</div>
      <h2>Нет слов на изучении</h2>
      <p class="muted">Все слова в этой колоде уже отмечены «Знаю» или колода пуста.</p>
      <div class="btns"><a class="btn primary" href="${backHref}">Назад</a></div>
    </div>`;
    enhanceButtons(app);
    return;
  }

  if (qz.idx >= total) {
    const acc = Math.round((qz.knownCards.length / total) * 100);
    const emoji = qz.againCards.length === 0 ? '🏆' : acc >= 70 ? '🎉' : '💪';
    const hasKnownInDeck = qz.deckId !== 'hard' && (qz.deckId === 'all' ? db.cards : deckCards(qz.deckId)).some(c => c.state === 'known');
    app.innerHTML = top + `
    <div class="panel done">
      <div class="big-emoji">${emoji}</div>
      <h2>${qz.againCards.length === 0 ? 'Идеально! Все слова знаешь!' : 'Раунд завершён'}</h2>
      <div class="score-big">${acc}%</div>
      <p class="muted">✓ Знаю: <b>${qz.knownCards.length}</b> · ↻ Повторить: <b>${qz.againCards.length}</b></p>
      <div class="btns">
        ${qz.againCards.length ? `<button class="btn primary big" data-act="qz-retry-again">↻ Повторить сложные (${qz.againCards.length})</button>` : ''}
        <button class="btn ${qz.againCards.length ? '' : 'primary big'}" data-act="qz-restart-shuf">🔀 Всё заново вперемешку</button>
        ${qz.knownCards.length ? `<button class="btn know-action" data-act="qz-save-known">★ Перенести ${qz.knownCards.length} в «Знаю» навсегда</button>` : ''}
        ${hasKnownInDeck ? `<button class="btn" data-act="deck-unmark-all" data-id="${qz.deckId}" data-restart="1">↩ Вернуть «Знаю» в изучение</button>` : ''}
        <a class="btn" href="${backHref}">Назад</a>
      </div>
    </div>`;
    enhanceButtons(app);
    return;
  }

  const card = qz.queue[qz.idx];
  const d = getDeck(card.deckId);
  const rev = qz.flippedSides !== (d?.direction === 'reverse');
  const q = rev ? card.back : card.front;
  const a = rev ? card.front : card.back;
  const isJa = d?.lang === 'ja-JP';
  const hasReading = card.reading && card.reading !== card.front;
  const rm = jaRomaji(card.reading, card.front, d?.lang);
  const readingHtml = `<div class="fc-reading">${hasReading ? esc(card.reading) : ''}${rm ? ` <span class="romaji">(${esc(rm)})</span>` : ''}</div>`;
  const spk = `<button class="icon-btn" data-act="speak-text" data-t="${esc(card.front)}" data-lang="${esc(d?.lang || 'en-US')}" title="Произнести (R)">🔊</button><button class="icon-btn" data-act="qz-mic" title="Проверить произношение">🎤</button>`;
  const frontMeta = !rev && (hasReading || rm)
    ? (isJa
      ? (qz.showReading ? readingHtml : '<button class="hint-chip" data-act="qz-reading">👁 Показать чтение</button>')
      : `<div class="fc-pos">${esc(card.reading)}</div>`)
    : '';
  const backReading = (hasReading || rm) && (rev || isJa) ? readingHtml : '';
  const usageBox = card.example ? `
    <div class="usage-box">
      <div class="usage-label">Как использовать</div>
      <div class="usage-ex">${esc(card.example)} <button class="icon-btn" data-act="speak-text" data-t="${esc(card.example)}" data-lang="${esc(d?.lang || 'en-US')}" title="Озвучить пример">🔊</button></div>
      ${card.exampleRu ? `<div class="usage-ru">${esc(card.exampleRu)}</div>` : ''}
    </div>` : '';

  app.innerHTML = top + `
  <div class="flashcard qz-card" id="qz-fc" data-act="qz-flip">
    <div class="swipe-badge"></div>
    ${info.virtual && d ? `<div class="fc-deck-tag">${esc(d.name)}</div>` : ''}
    <div class="q">${esc(q)} ${rev ? '' : spk}</div>
    ${frontMeta}
    ${qz.revealed ? `
      <hr>
      ${backReading}
      <div class="a">${esc(a)} ${rev ? spk : ''}</div>
      ${usageBox}`
      : '<div class="hint">Нажми, чтобы перевернуть · Свайп ← Повторить / Свайп → Знаю</div>'}
  </div>
  <div class="qz-bar">
    <button class="tf-btn no" data-act="qz-again">↻ Повторить <kbd>←</kbd></button>
    <button class="tf-btn yes" data-act="qz-know">✓ Знаю <kbd>→</kbd></button>
  </div>
  <div class="shortcuts">Пробел — перевернуть · ← — Повторить · → — Знаю · S — перемешать · R — озвучить · Ctrl+Z — отмена</div>`;
  enhanceButtons(app);

  const fc = $('#qz-fc');
  lastSwipeEl = fc;
  attachSwipe(fc, {
    allowMouse: true,
    onLeft: () => qzDecide(false), leftLabel: '↻ Повторить',
    onRight: () => qzDecide(true), rightLabel: '✓ Знаю',
  });
}

/* ================== Режим обучения ================== */
let session = null;

function studyDeckInfo(deckId) {
  if (deckId === 'all') return { id: 'all', name: 'Все колоды на сегодня', virtual: true };
  if (deckId === 'hard') return { id: 'hard', name: 'Сложные слова', virtual: true };
  return getDeck(deckId);
}

function studyCounts(deckId) {
  if (deckId === 'all') {
    return glass.decks().reduce((acc, d) => {
      const c = deckCounts(d.id);
      acc.new += c.new; acc.learn += c.learn; acc.review += c.review;
      return acc;
    }, { new: 0, learn: 0, review: 0 });
  }
  if (deckId === 'hard') {
    const left = hardCards().filter(c => !session?.hardDone?.has(c.id)).length;
    return { new: 0, learn: left, review: 0 };
  }
  return deckCounts(deckId);
}

function pickNext() {
  const prevId = session.card?.id || null;
  const shuf = Boolean(session.shuffled);
  if (session.deckId === 'all') {
    const pools = glass.decks().map(d => nextCard(d.id, shuf, prevId)).filter(Boolean);
    session.card = pools.length ? (shuf ? pools[Math.floor(Math.random() * pools.length)] : pools[0]) : null;
  } else if (session.deckId === 'hard') {
    session.hardDone ||= new Set();
    const pool = hardCards().filter(c => !session.hardDone.has(c.id)).sort((a, b) => b.lapses - a.lapses || a.ease - b.ease);
    session.card = pickFrom(pool, shuf, prevId);
  } else {
    session.card = nextCard(session.deckId, shuf, prevId);
  }
  session.revealed = false;
  session.showReading = false;
  const cardDeck = session.card ? getDeck(session.card.deckId) : null;
  const dir = cardDeck?.direction || 'forward';
  session.reversed = dir === 'reverse' || (dir === 'both' && Math.random() < 0.5);
  if (session.card && db.settings.autoSpeak && !session.reversed && cardDeck) {
    setTimeout(() => session?.card && speak(session.card.front, cardDeck.lang), 180);
  }
}

function renderStudy() {
  const info = studyDeckInfo(session.deckId);
  if (!info) { location.hash = '#/'; return; }
  const c = studyCounts(session.deckId);
  const card = session.card;
  const d = card ? getDeck(card.deckId) : (info.virtual ? null : info);
  const st = card ? (card.state === 'new' ? 'new' : isLearn(card) ? 'learn' : 'review') : '';
  const backHref = info.virtual ? '#/' : `#/deck/${info.id}`;
  const top = `
  <div class="study-top">
    <a href="${backHref}" class="back">← ${esc(info.name)}</a>
    <div class="counts">
      <span class="cnt new ${st === 'new' ? 'active' : ''}" title="Новые">${c.new}</span>
      <span class="cnt learn ${st === 'learn' ? 'active' : ''}" title="Изучаются">${c.learn}</span>
      <span class="cnt review ${st === 'review' ? 'active' : ''}" title="Повторить">${c.review}</span>
    </div>
    <div class="btns">
      ${session.undo ? '<button class="btn small" data-act="undo">↶</button>' : ''}
      <a class="btn small" href="#/quizlet/${session.deckId}" title="Переключиться на быстрый режим (Quizlet)">⚡ Quizlet</a>
      ${card ? `<button class="btn small ${session.shuffled ? 'shuf-on' : ''}" data-act="toggle-study-shuffle" title="Перемешать слова (S)">🔀 Перемешать</button>` : ''}
      ${card ? '<button class="btn small know-action" data-act="know-current" title="Не изучать это слово (K)">✓ Знаю</button>' : ''}
      ${card ? '<button class="btn small" data-act="edit-current">✏️</button>' : ''}
    </div>
  </div>`;

  if (!card) {
    const nxt = !info.virtual ? deckCards(info.id).filter(x => x.state !== 'new' && x.state !== 'known').sort(byDue)[0] : null;
    const hasNew = !info.virtual && deckCards(info.id).some(x => x.state === 'new');
    $('#app').innerHTML = top + `
    <div class="panel done">
      <div class="big-emoji">🎉</div>
      <h2>Отлично! На сегодня всё.</h2>
      <p class="muted">За эту сессию отвечено карточек: <b>${session.done}</b>.
      ${nxt ? `<br>Следующее повторение через ${fmt(Math.max(0, nxt.due - Date.now()))}.` : ''}</p>
      <div class="btns">
        <a class="btn" href="#/">К колодам</a>
        ${hasNew ? '<button class="btn primary" data-act="more-new">+10 новых слов сверх лимита</button>' : (!info.virtual ? `<a class="btn primary" href="#/deck/${info.id}">К колоде</a>` : '<a class="btn primary" href="#/library">Библиотека</a>')}
      </div>
    </div>`;
    enhanceButtons($('#app'));
    return;
  }

  const q = session.reversed ? card.back : card.front;
  const a = session.reversed ? card.front : card.back;
  const spk = '<button class="icon-btn" data-act="speak" title="Произнести (R)">🔊</button><button class="icon-btn" data-act="study-mic" title="Проверить произношение">🎤</button>';
  const now = Date.now();
  const rates = [[1, 'Снова', 'again'], [2, 'Трудно', 'hard'], [3, 'Хорошо', 'good'], [4, 'Легко', 'easy']];
  const isJa = d.lang === 'ja-JP';
  const hasReading = card.reading && card.reading !== card.front;
  const rm = jaRomaji(card.reading, card.front, d.lang);
  const readingHtml = `<div class="fc-reading">${hasReading ? esc(card.reading) : ''}${rm ? ` <span class="romaji">(${esc(rm)})</span>` : ''}</div>`;
  const frontMeta = !session.reversed && (hasReading || rm)
    ? (isJa
      ? (session.showReading ? readingHtml : '<button class="hint-chip" data-act="toggle-reading">👁 Показать чтение</button>')
      : `<div class="fc-pos">${esc(card.reading)}</div>`)
    : '';
  const backReading = (hasReading || rm) && (session.reversed || isJa) ? readingHtml : '';
  const deckTag = info.virtual ? `<div class="fc-deck-tag">${esc(d.name)}</div>` : '';
  const usageBox = card.example ? `
    <div class="usage-box">
      <div class="usage-label">Как использовать</div>
      <div class="usage-ex">${esc(card.example)} <button class="icon-btn" data-act="speak-text" data-t="${esc(card.example)}" data-lang="${esc(d.lang)}" title="Озвучить пример">🔊</button></div>
      ${card.exampleRu ? `<div class="usage-ru">${esc(card.exampleRu)}</div>` : ''}
    </div>` : '';

  $('#app').innerHTML = top + `
  <div class="flashcard" id="active-fc" data-act="flip">
    <div class="swipe-badge"></div>
    ${deckTag}
    <div class="q">${esc(q)} ${session.reversed ? '' : spk}</div>
    ${frontMeta}
    ${session.revealed ? `
      <hr>
      ${backReading}
      <div class="a">${esc(a)} ${session.reversed ? spk : ''}</div>
      ${usageBox}`
      : '<div class="hint">Нажмите, чтобы проверить · свайп вверх = «Знаю»</div>'}
  </div>
  <div class="answer-bar">
    ${session.revealed
      ? rates.map(([r, l, cls]) => `
        <button class="rate ${cls}" data-act="rate" data-r="${r}">
          <small>${fmt(schedule(card, r, now).due - now)}</small>${l} <kbd>${r}</kbd>
        </button>`).join('')
      : '<button class="btn primary big" data-act="flip">Показать ответ <kbd>Пробел</kbd></button>'}
  </div>
  <div class="shortcuts">Пробел — показать / «Хорошо» · 1–4 — оценка · K — знаю слово · R — озвучить · Ctrl+Z — отменить</div>`;
  enhanceButtons($('#app'));

  attachSwipe($('#active-fc'), {
    onUp: markCurrentKnown,
    upLabel: '★ Знаю',
    onRight: session.revealed ? () => answer(3) : null,
    rightLabel: '✓ Хорошо',
    onLeft: session.revealed ? () => answer(1) : null,
    leftLabel: '✕ Снова',
  });
}

function reveal() {
  if (justSwiped || !session?.card || session.revealed) return;
  session.revealed = true;
  if (typeof playSfx === 'function') playSfx('flip');
  renderStudy();
  const d = getDeck(session.card.deckId);
  if (session.reversed && d) speak(session.card.front, d.lang);
}

function answer(r) {
  const card = session.card;
  if (!card || !session.revealed) return;
  const log = dayLog();
  session.undo = { card: { ...card }, log: JSON.stringify(log), done: session.done, xp:db.xp||0 };
  if (card.state === 'new') log.newSeen[card.deckId] = (log.newSeen[card.deckId] || 0) + 1;
  log.reviews++;
  if (r > 1) { log.correct++; if (typeof playSfx === 'function') playSfx('ok'); if (typeof addXp === 'function') addXp(5); }
  else { if (typeof playSfx === 'function') playSfx('bad'); }
  const i = db.cards.findIndex(x => x.id === card.id);
  db.cards[i] = schedule(card, r);
  if (session.deckId === 'hard' && r >= 3) { session.hardDone ||= new Set(); session.hardDone.add(card.id); }
  session.done++;
  save(); pickNext(); renderStudy();
}

function markCurrentKnown() {
  const card = session?.card;
  if (!card) return;
  const d = getDeck(card.deckId);
  const log = dayLog();
  session.undo = { card: { ...card }, log: JSON.stringify(log), done: session.done, knownLang: d.lang, wasKnown: isWordKnown(d.lang, card.front) };
  markWordKnown(d.lang, card.front, card.back, card.reading, card.example, card.exampleRu);
  if (typeof playSfx === 'function') playSfx('know');
  toast(`«${card.front}» — в списке «Знаю»`);
  pickNext(); renderStudy();
}

function undo() {
  const u = session?.undo;
  if (!u) return;
  if (u.knownLang && !u.wasKnown) unmarkWordKnown(u.knownLang, u.card.front);
  const i = db.cards.findIndex(x => x.id === u.card.id);
  if (i >= 0) db.cards[i] = u.card;
  if (session.hardDone) session.hardDone.delete(u.card.id);
  db.history[dateKey()] = JSON.parse(u.log);
  if(u.xp!==undefined) db.xp=u.xp;
  session.done = u.done; session.card = u.card; session.revealed = false; session.undo = null;
  save(); renderStudy(); toast('Отменено');
}

/* ================== Настройки и синхронизация ================== */
function encodeBackup(obj) {
  const bytes = new TextEncoder().encode(JSON.stringify(obj));
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return 'MKZ1:' + btoa(bin);
}

function decodeBackup(str) {
  const s = String(str || '').trim();
  const b64 = s.startsWith('MKZ1:') ? s.slice(5) : s;
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return JSON.parse(new TextDecoder().decode(bytes));
}

function applyImportedData(data) {
  if (!data || !Array.isArray(data.decks) || !Array.isArray(data.cards)) throw new Error('bad');
  if(!data.decks.every(d=>d?.id && typeof d.name==='string')|| !data.cards.every(c=>c?.id && typeof c.front==='string' && typeof c.back==='string'))throw Error('format');
  const {syncUrl,syncId,syncKey}=db.settings;
  if(data.moki && (!Array.isArray(data.moki.owned)||!Array.isArray(data.moki.stamps)||!data.moki.routes||!data.moki.skills))throw Error('format');
  localStorage.setItem(STORE+'-backup',JSON.stringify(portable()));
  data.settings = { ...DEFAULT_SETTINGS, ...(data.settings || {}),syncUrl,syncId,syncKey };
  data.history ||= {}; data.known ||= {};
  const prev=db; db = data; if(!save()){db=prev;throw Error("storage")} applyTheme(db.settings.theme);
}

async function cloudPush() {
  const { syncUrl, syncKey, syncId } = db.settings;
  if (!syncUrl || !syncKey || !syncId) return toast('Заполните URL, ключ и код синхронизации');
  try {
    const cleanUrl = syncUrl.replace(/\/+$/, '');
    const payload = portable();
    const res = await fetch(`${cleanUrl}/rest/v1/mankiz_sync?on_conflict=id`, {
      method: 'POST',
      headers: {
        'apikey': syncKey, 'Authorization': `Bearer ${syncKey}`,
        'Content-Type': 'application/json', 'Prefer': 'resolution=merge-duplicates',
      },
      body: JSON.stringify({ id: syncId.trim(), data: payload, updated_at: new Date().toISOString() }),
    });
    if (!res.ok) throw new Error(res.status);
    toast('☁️ Данные сохранены в облако');
  } catch (e) { toast('Ошибка выгрузки — проверьте настройки Supabase'); }
}

async function cloudPull() {
  const { syncUrl, syncKey, syncId } = db.settings;
  if (!syncUrl || !syncKey || !syncId) return toast('Заполните URL, ключ и код синхронизации');
  try {
    const cleanUrl = syncUrl.replace(/\/+$/, '');
    const res = await fetch(`${cleanUrl}/rest/v1/mankiz_sync?id=eq.${encodeURIComponent(syncId.trim())}&select=data`, {
      headers: { 'apikey': syncKey, 'Authorization': `Bearer ${syncKey}` },
    });
    if (!res.ok) throw new Error(res.status);
    const rows = await res.json();
    if (!rows.length || !rows[0].data) return toast('В облаке нет данных для этого кода');
    if (!confirm('Заменить локальный прогресс данными из облака?')) return;
    const savedCreds = { syncUrl, syncKey, syncId };
    applyImportedData(rows[0].data);
    Object.assign(db.settings, savedCreds); save();
    toast('☁️ Прогресс загружен из облака');
    render();
  } catch (e) { toast('Ошибка загрузки — проверьте настройки Supabase'); }
}

function viewSettings() {
  const st = db.settings;
  const deckOpts = db.decks.map(d => `<option value="${d.id}">${esc(d.name)} (${deckCards(d.id).length})</option>`).join('');
  const curUi = uiLang();
  const curGr = gramLang();
  return `
  <h1>${esc(t('settings_title'))}</h1>
  <div class="settings">
    ${moki.settings()}${companion.html()}
    <section class="panel">
      <h3>🌐 ${esc(t('ui_lang_label'))}</h3>
      <p class="muted">${esc(t('ui_lang_desc'))}</p>
      <div class="lvl-switch" style="margin-bottom:14px">
        ${UI_LANGS.map(([code, label]) => `<button class="lvl-tab ${curUi === code ? 'active' : ''}" data-act="set-ui-lang" data-lang="${code}">${esc(label)}</button>`).join('')}
      </div>
      <div class="muted" style="font-size:.86rem;margin-bottom:8px"><b>📖 ${esc(t('gram_lang_label'))}:</b> ${esc(t('gram_lang_desc'))}</div>
      <div class="lvl-switch">
        <button class="lvl-tab ${curGr === 'ru' ? 'active' : ''}" data-act="set-gr-lang" data-lang="ru">🇷🇺 Русский</button>
        <button class="lvl-tab ${curGr === 'kk' ? 'active' : ''}" data-act="set-gr-lang" data-lang="kk">🇰🇿 Қазақша</button>
      </div>
    </section>

    <section class="panel">
      <h3>📥 Импорт и экспорт слов (CSV / список)</h3>
      <p class="muted">Загрузите готовый CSV / TSV / TXT файл (из Anki, Quizlet, Excel) или вставьте слова списком.</p>
      <label>Колода для импорта / экспорта
        <select id="settings-deck">
          ${deckOpts}
          <option value="__new__">➕ Создать новую колоду…</option>
        </select>
      </label>
      <div class="btns">
        <button class="btn primary" data-act="settings-import">📥 Импорт CSV / список</button>
        <button class="btn" data-act="settings-export-csv">📤 Экспорт в CSV</button>
      </div>
    </section>

    <section class="panel">
      <h3>Обучение и удобство</h3>
      <div class="grid2">
        <label>Новых слов в день (на колоду)
          <input type="number" id="new-per-day" min="1" max="500" value="${st.newPerDay}">
        </label>
        <label>Дневная цель (учебных действий)
          <input type="number" id="daily-goal" min="5" max="1000" value="${st.dailyGoal || 25}">
        </label>
      </div>
      <label class="check"><input type="checkbox" id="opt-light" ${st.theme === 'light' ? 'checked' : ''}> ☀️ Светлая тема (для чтения днём)</label>
      <label class="check"><input type="checkbox" id="opt-sound" ${st.sound !== false ? 'checked' : ''}> Звуковые эффекты при ответах</label>
      <label class="check"><input type="checkbox" id="opt-haptics" ${st.haptics !== false ? 'checked' : ''}> Лёгкая вибрация на телефоне</label>
      <label class="check"><input type="checkbox" id="opt-autospeak" ${st.autoSpeak ? 'checked' : ''}> Автоозвучка слова при показе карточки</label>
      <label class="check"><input type="checkbox" id="opt-romaji" ${st.showRomaji !== false ? 'checked' : ''}> Показывать ромадзи рядом с хираганой (японский)</label>
    </section>

    <section class="panel">
      <h3>📱 Быстрый перенос между телефоном и ПК</h3>
      <p class="muted">Скопируйте код переноса (отправьте себе в «Избранное» в Telegram) или сохраните файл JSON.</p>
      <div class="btns">
        <button class="btn primary" data-act="copy-code">📋 Скопировать код</button>
        <button class="btn" data-act="paste-code">📥 Вставить код</button>
        <button class="btn" data-act="export">💾 Скачать JSON</button>
        <button class="btn" data-act="import-json">📂 Загрузить JSON</button>
      </div>
    </section>

    <section class="panel">
      <h3>☁️ Облачная синхронизация (Supabase)</h3>
      <p class="muted">Бесплатная синхронизация между устройствами через ваш проект Supabase. Создайте таблицу: <code>create table mankiz_sync (id text primary key, data jsonb, updated_at timestamptz);</code></p>
      <label>Project URL<input id="sync-url" placeholder="https://xxxx.supabase.co" value="${esc(st.syncUrl || '')}"></label>
      <label>Anon Public Key<input id="sync-key" type="password" placeholder="eyJhbGci..." value="${esc(st.syncKey || '')}"></label>
      <label>Ваш секретный код профиля<input id="sync-id" placeholder="например: madiy-2026" value="${esc(st.syncId || '')}"></label>
      <div class="btns">
        <button class="btn primary" data-act="sync-push">⬆ Выгрузить в облако</button>
        <button class="btn" data-act="sync-pull">⬇ Загрузить из облака</button>
      </div>
    </section>

    <section class="panel">
      <h3>Опасная зона</h3>
      <button class="btn danger" data-act="reset-all">Удалить все данные</button>
    </section>
  </div>`;
}

function mountSettings() {moki.mountSettings();companion.mount();
  $('#new-per-day').onchange = e => {
    const v = Math.max(1, Math.min(500, parseInt(e.target.value, 10) || 20));
    db.settings.newPerDay = v; e.target.value = v; save(); toast('Сохранено');
  };
  $('#daily-goal').onchange = e => {
    const v = Math.max(5, Math.min(1000, parseInt(e.target.value, 10) || 25));
    db.settings.dailyGoal = v; e.target.value = v; save(); toast('Сохранено');
  };
  $('#opt-light').onchange = e => { db.settings.theme = e.target.checked ? 'light' : 'dark'; applyTheme(db.settings.theme); save(); };
  $('#opt-sound').onchange = e => { db.settings.sound = e.target.checked; save(); if (e.target.checked && typeof playSfx === 'function') playSfx('ok'); };
  $('#opt-haptics').onchange = e => { db.settings.haptics = e.target.checked; save(); };
  $('#opt-autospeak').onchange = e => { db.settings.autoSpeak = e.target.checked; save(); };
  $('#opt-romaji').onchange = e => { db.settings.showRomaji = e.target.checked; save(); };
  ['sync-url:syncUrl', 'sync-key:syncKey', 'sync-id:syncId'].forEach(pair => {
    const [id, key] = pair.split(':');
    const inp = $('#' + id);
    if (inp) inp.onchange = e => { db.settings[key] = e.target.value.trim(); save(); };
  });
}

$('#file-input').onchange = e => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(reader.result);
      if (!Array.isArray(data.decks) || !Array.isArray(data.cards)) throw new Error();
      if (!confirm(`Заменить текущие данные? В файле: колод ${data.decks.length}, слов ${data.cards.length}.`)) return;
      data.settings ||= { newPerDay: 20 }; data.history ||= {}; data.known ||= {};
      applyImportedData(data); toast('Данные загружены'); location.hash = '#/';
      render();
    } catch { toast('Неверный файл'); }
  };
  reader.readAsText(file);
  e.target.value = '';
};

const csvInput = $('#csv-input');
if (csvInput) {
  csvInput.onchange = e => {
    const file = e.target.files[0];
    if (!file || !csvImportTargetTa) return;
    const reader = new FileReader();
    reader.onload = () => {
      csvImportTargetTa.ta.value = String(reader.result || '');
      csvImportTargetTa.updateInfo();
      toast(`Файл загружен: ${file.name}`);
    };
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  };
}

/* ================== Действия (делегирование кликов) ================== */
const actions = {
  'close': closeModal,
  'new-deck': () => openDeckForm(null),
  'deck-settings': el => openDeckForm(getDeck(el.dataset.id)),
  'delete-deck': el => {
    const d = getDeck(el.dataset.id);
    if (!confirm(`Удалить колоду «${d.name}» и все её слова?`)) return;
    db.decks = db.decks.filter(x => x.id !== d.id);
    db.cards = db.cards.filter(x => x.deckId !== d.id);
    save(); toast('Колода удалена'); location.hash = '#/';
  },
  'import': el => openImport(el.dataset.id),
  'export-csv': el => exportDeckCSV(el.dataset.id),
  'settings-import': () => {
    let deckId = $('#settings-deck')?.value;
    if (!deckId || deckId === '__new__' || !getDeck(deckId)) {
      const name = prompt('Название новой колоды:', 'Моя колода');
      if (!name || !name.trim()) return;
      const nd = { id: uid(), name: name.trim(), lang: 'en-US', direction: 'forward', created: Date.now() };
      db.decks.push(nd); save(); deckId = nd.id;
    }
    openImport(deckId);
  },
  'settings-export-csv': () => {
    const deckId = $('#settings-deck')?.value;
    if (!deckId || deckId === '__new__' || !getDeck(deckId)) return toast('Выберите существующую колоду');
    exportDeckCSV(deckId);
  },
  'toggle-theme': () => {
    db.settings.theme = db.settings.theme === 'light' ? 'dark' : 'light';
    applyTheme(db.settings.theme); save();
  },
  'study-mic': el => {
    if (!session?.card) return;
    const d = getDeck(session.card.deckId);
    checkCardPronunciation(session.card, d?.lang, el);
  },
  'qz-mic': el => {
    if (!qz || qz.idx >= qz.queue.length) return;
    const c = qz.queue[qz.idx];
    const d = getDeck(c.deckId);
    checkCardPronunciation(c, d?.lang, el);
  },
  'edit-card': el => openEditCard(db.cards.find(c => c.id === el.dataset.id)),
  'del-card': el => {
    const c = db.cards.find(x => x.id === el.dataset.id);
    if (!confirm(`Удалить «${c.front}»?`)) return;
    db.cards = db.cards.filter(x => x.id !== c.id);
    save(); refreshDeck(c.deckId);
  },
  'speak-word': el => {
    const c = db.cards.find(x => x.id === el.dataset.id);
    speak(c.front, getDeck(c.deckId).lang);
  },
  'toggle-card-known': el => {
    const c = db.cards.find(x => x.id === el.dataset.id);
    if (!c) return;
    const d = getDeck(c.deckId);
    if (c.state === 'known') {
      unmarkWordKnown(d.lang, c.front);
      toast(`«${c.front}» возвращено в изучение`);
    } else {
      markWordKnown(d.lang, c.front, c.back, c.reading, c.example, c.exampleRu);
      toast(`«${c.front}» — в списке «Знаю»`);
    }
    refreshDeck(c.deckId);
  },
  'know-current': markCurrentKnown,
  'toggle-lib-known': el => {
    const { lang, word, ru, reading, ex, exru } = el.dataset;
    if (isWordKnown(lang, word)) {
      unmarkWordKnown(lang, word);
      el.classList.remove('active');
      el.closest('.lib-word-card')?.classList.remove('is-known');
      toast(`«${word}» возвращено в изучение`);
    } else {
      markWordKnown(lang, word, ru, reading, ex, exru);
      el.classList.add('active');
      el.closest('.lib-word-card')?.classList.add('is-known');
      toast(`«${word}» — в списке «Знаю»`);
    }
  },
  'unmark-known': el => {
    const { lang, word } = el.dataset;
    unmarkWordKnown(lang, word);
    toast(`«${word}» возвращено в изучение`);
    if (currentRoute === 'known') renderKnownList();
  },
  'known-filter': el => {
    knownLangFilter = el.dataset.lang || 'all';
    document.querySelectorAll('.known-tab').forEach(b => b.classList.toggle('active', b.dataset.lang === knownLangFilter));
    renderKnownList();
  },
  'flip': () => (session?.revealed ? null : reveal()),
  'toggle-reading': () => { if (!session) return; session.showReading = !session.showReading; renderStudy(); },
  'speak-text': el => speak(el.dataset.t, el.dataset.lang),
  'add-topic': el => addTopicDeck(el.dataset.course, el.dataset.level, el.dataset.topic, false),
  'study-topic': el => addTopicDeck(el.dataset.course, el.dataset.level, el.dataset.topic, 'study'),
  'play-topic': el => addTopicDeck(el.dataset.course, el.dataset.level, el.dataset.topic, 'deck'),
  'rate': el => answer(+el.dataset.r),
  'speak': () => session?.card && speak(session.card.front, getDeck(session.card.deckId).lang),
  'undo': undo,
  'edit-current': () => openEditCard(db.cards.find(c => c.id === session.card.id)),
  'more-new': () => {
    const log = dayLog();
    log.newSeen[session.deckId] = (log.newSeen[session.deckId] || 0) - 10;
    save(); pickNext(); renderStudy();
  },
  'choose-study': el => openStudyChooser(el.dataset.id),
  'start-mode': el => {
    const chk = $('#chooser-shuffle');
    if (chk) { db.settings.shuffleStudy = chk.checked; save(); }
    closeModal();
    location.hash = `#/${el.dataset.mode}/${el.dataset.id}`;
  },
  'toggle-study-shuffle': () => {
    if (!session) return;
    session.shuffled = !session.shuffled;
    db.settings.shuffleStudy = session.shuffled;
    save();
    pickNext(); renderStudy();
    toast(session.shuffled ? 'Слова перемешаны 🔀' : 'По порядку');
  },
  'shuffle-deck-list': el => {
    const id = el.dataset.id;
    deckShuffleOrder[id] = shuffleArr(deckCards(id).map(c => c.id));
    renderCardList(id);
    if (typeof playSfx === 'function') playSfx('flip');
    toast('Список слов перемешан 🔀');
  },
  'qz-flip': () => {
    if (justSwiped || !qz || qz.idx >= qz.queue.length) return;
    qz.revealed = !qz.revealed;
    if (typeof playSfx === 'function') playSfx('flip');
    renderQuizlet();
  },
  'qz-reading': () => { if (!qz) return; qz.showReading = !qz.showReading; renderQuizlet(); },
  'qz-again': () => qzDecide(false),
  'qz-know': () => qzDecide(true),
  'qz-shuffle': qzShuffleRemaining,
  'qz-sides': () => { if (!qz) return; qz.flippedSides = !qz.flippedSides; qz.revealed = false; renderQuizlet(); toast('Стороны перевёрнуты ⇅'); },
  'qz-undo': qzUndo,
  'qz-forever': qzKnowForever,
  'qz-retry-again': () => qz && startQuizlet(qz.deckId, qz.againCards),
  'qz-restart-shuf': () => { if (!qz) return; db.settings.shuffleStudy = true; save(); startQuizlet(qz.deckId); },
  'deck-unmark-all': el => {
    const id = el.dataset.id;
    const n = deckUnmarkAllKnown(id);
    if (typeof playSfx === 'function') playSfx('flip');
    toast(n ? `Возвращено в изучение: ${n}` : 'Нет слов с отметкой «Знаю»');
    if (el.dataset.restart) startQuizlet(id);
    else if (currentRoute === 'deck') refreshDeck(id);
    else render();
  },
  'qz-save-known': () => {
    if (!qz || !qz.knownCards.length) return;
    qz.knownCards.forEach(c => {
      const d = getDeck(c.deckId);
      if (d) markWordKnown(d.lang, c.front, c.back, c.reading, c.example, c.exampleRu);
    });
    const n = qz.knownCards.length;
    qz.knownCards = [];
    if (typeof playSfx === 'function') playSfx('know');
    toast(`В «Знаю» навсегда добавлено: ${n}`);
    renderQuizlet();
  },
  'triage-learn': () => triageDecide(false),
  'triage-know': () => triageDecide(true),
  'triage-finish': () => triageFinish(),
  'copy-code': () => {
    const code = encodeBackup(portable());
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(code).then(() => toast('Код скопирован в буфер!'), () => openModal(`<h2>Код переноса</h2><textarea readonly>${code}</textarea><div class="modal-actions"><button class="btn primary" data-act="close">Закрыть</button></div>`));
    } else {
      openModal(`<h2>Код переноса</h2><textarea readonly>${code}</textarea><div class="modal-actions"><button class="btn primary" data-act="close">Закрыть</button></div>`);
    }
  },
  'paste-code': () => {
    openModal(`
      <h2>Вставить код переноса</h2>
      <p class="muted">Вставьте код, скопированный с другого устройства:</p>
      <textarea id="code-inp" placeholder="MKZ1:..."></textarea>
      <div class="modal-actions">
        <button type="button" class="btn" data-act="close">Отмена</button>
        <button type="button" class="btn primary" id="code-go">Загрузить</button>
      </div>`, box => {
      $('#code-go', box).onclick = () => {
        try {
          const data = decodeBackup($('#code-inp', box).value);
          if (!confirm(`Заменить текущие данные? Колод: ${data.decks.length}, слов: ${data.cards.length}.`)) return;
          applyImportedData(data); closeModal(); toast('Данные перенесены!'); location.hash = '#/'; render();
        } catch { toast('Неверный код переноса'); }
      };
    });
  },
  'sync-push': cloudPush,
  'sync-pull': cloudPull,
  'export': () => {
    const blob = new Blob([JSON.stringify(portable(), null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `mankiz-${dateKey()}.json`;
    a.click(); URL.revokeObjectURL(a.href);
  },
  'import-json': () => $('#file-input').click(),
  'open-cmd': () => { if (typeof openCommandPalette === 'function') openCommandPalette(); },
  'cycle-lang': () => { if (typeof cycleUiLang === 'function') cycleUiLang(); },
  'set-ui-lang': el => { if (typeof setUiLang === 'function') setUiLang(el.dataset.lang); },
  'reset-all': () => {
    if (!confirm('Точно удалить ВСЕ колоды, слова и статистику?')) return;
    localStorage.removeItem(STORE); localStorage.removeItem(STORE+"-backup"); db = seed(); save(); toast('Данные сброшены'); location.hash = '#/';
  },
};

Object.assign(actions, gameActions, typeof kanaActions !== 'undefined' ? kanaActions : {}, typeof grammarActions !== 'undefined' ? grammarActions : {}, typeof songActions !== 'undefined' ? songActions : {}, typeof readingActions !== 'undefined' ? readingActions : {}, typeof extraActions !== 'undefined' ? extraActions : {}, typeof kbActions !== 'undefined' ? kbActions : {}, typeof trainerActions !== 'undefined' ? trainerActions : {}, typeof genkiActions !== 'undefined' ? genkiActions : {}, typeof vocabCheckActions !== 'undefined' ? vocabCheckActions : {});

document.addEventListener('click', e => {
  if (e.target.id === 'modal') return closeModal();
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const fn = actions[el.dataset.act];
  if (fn) { e.stopPropagation(); fn(el, e); }
});

document.addEventListener('keydown', e => {
  if (currentRoute==='choose')return;
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    if (modalOpen()) closeModal();
    else if (typeof openCommandPalette === 'function') openCommandPalette();
    return;
  }
  if (modalOpen()) { if (e.key === 'Escape') closeModal(); return; }
  if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
  if (currentRoute === 'play') return gameKey(e);
  if (currentRoute === 'quizlet' && qz) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); return qzUndo(); }
    if (qz.idx >= qz.queue.length) return;
    if (e.code === 'Space' || e.key === 'Enter') { e.preventDefault(); actions['qz-flip'](); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); qzDecide(false); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); qzDecide(true); }
    else if (e.code === 'KeyS') { qzShuffleRemaining(); }
    else if (e.code === 'KeyR') { const c = qz.queue[qz.idx]; const d = getDeck(c.deckId); if (d) speak(c.front, d.lang); }
    return;
  }
  if (currentRoute === 'triage') {
    if (e.key === 'ArrowLeft') triageDecide(false);
    else if (e.key === 'ArrowRight') triageDecide(true);
    return;
  }
  if (currentRoute === 'vocab-check' && typeof vcRun !== 'undefined' && vcRun && !vcRun.finished) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); return vcUndo(); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); vcDecide(false); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); vcDecide(true); }
    else if (e.code === 'Space' || e.key === 'Enter') { e.preventDefault(); vcRun.showTr = !vcRun.showTr; renderVocabCheck(); }
    else if (e.code === 'KeyR' && vcRun.items[vcRun.i]) { speak(vcRun.items[vcRun.i][0], vcRun.langCode); }
    return;
  }
  if (currentRoute === 'kana' && typeof kanaState !== 'undefined' && kanaState.mode === 'quiz') {
    if (/^[1-4]$/.test(e.key)) kanaActions['kana-pick']({ dataset: { i: String(+e.key - 1) } });
    return;
  }
  if (currentRoute === 'grammar' && typeof grammarKey === 'function') {
    grammarKey(e);
    return;
  }
  if (currentRoute !== 'study' || !session) return;
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); return undo(); }
  if (!session.card) return;
  const isSpace = e.code === 'Space' || e.key === 'Enter';
  if (isSpace) {
    e.preventDefault();
    session.revealed ? answer(3) : reveal();
  } else if (session.revealed && ['1', '2', '3', '4'].includes(e.key)) {
    answer(+e.key);
  } else if (e.code === 'KeyR') {
    actions.speak();
  } else if (e.code === 'KeyK') {
    markCurrentKnown();
  } else if (e.code === 'KeyS') {
    actions['toggle-study-shuffle']();
  }
});

/* ================== Библиотека курсов (Oxford 5000 + JLPT N5) ================== */
function getCourses() {
  return [window.MANKIZ_OXFORD, window.MANKIZ_JLPT_N5].filter(Boolean);
}
const findCourse = id => getCourses().find(c => c.id === id);
const topicSourceKey = (cId, lvl, topic) => `${cId}:${lvl}:${topic}`;
const findImportedDeck = (cId, lvl, topic) => db.decks.find(d => d.sourceKey === topicSourceKey(cId, lvl, topic));

function catalogBanner() {
  const courses = getCourses();
  if (!courses.length) return '';
  const total = courses.reduce((s, c) => s + c.words.length, 0);
  return `
  <section class="lib-banner">
    <div class="lib-banner-info">
      <div class="lib-pill">${esc(t('lib_pill', { n: total.toLocaleString('ru-RU') }))}</div>
      <h3>${esc(t('lib_banner_title'))}</h3>
      <p class="muted">${esc(t('lib_banner_desc'))}</p>
    </div>
    <div class="btns">
      <a class="btn primary" href="#/library/oxford-3000">🇬🇧 Oxford 5000</a>
      <a class="btn" href="#/library/jlpt-n5">🇯🇵 JLPT N5</a>
      <a class="btn" href="#/reading">${esc(t('read_btn'))}</a>
      <a class="btn" href="#/songs">${esc(t('songs_btn'))}</a>
      <a class="btn" href="#/grammar/en">${esc(t('grammar_en_btn'))}</a>
      <a class="btn" href="#/grammar/jp">${esc(t('grammar_jp_btn'))}</a>
      <a class="btn" href="#/kana">${esc(t('kana_btn'))}</a>
    </div>
  </section>`;
}

function libWordTr(w, lang) {
  if (lang === 'ja-JP' && w[7] && typeof gramLang === 'function' && gramLang() === 'kk') return w[7];
  return w[4];
}

function addTopicDeck(courseId, levelId, topicId, after) {
  const course = findCourse(courseId);
  if (!course) return;
  let deck = findImportedDeck(courseId, levelId, topicId);
  if (!deck) {
    const tInfo = course.topics[topicId] || ['📚', topicId];
    const words = course.words.filter(w => w[2] === levelId && w[3] === topicId);
    if (!words.length) return toast('В теме нет слов');
    const deckName = `${course.flag} ${course.title} · ${levelId} — ${tInfo[1]}`;
    deck = { id: uid(), name: deckName, lang: course.lang, direction: 'forward', sourceKey: topicSourceKey(courseId, levelId, topicId), created: Date.now() };
    db.decks.push(deck);
    words.forEach(w => {
      const [word, meta, , , , ex, exRu] = w;
      const tr = libWordTr(w, course.lang);
      const card = newCard(deck.id, word, tr, ex, meta, exRu);
      if (isWordKnown(course.lang, word)) card.state = 'known';
      db.cards.push(card);
    });
    save();
    toast(`Добавлена колода: ${words.length} слов`);
  }
  if (after === 'study') openStudyChooser(deck.id);
  else if (after === 'deck') location.hash = `#/deck/${deck.id}`;
  else render();
}

function viewLibraryRoot() {
  const courses = getCourses();
  return `
  <div class="row-between">
    <div>
      <h1>${esc(t('lib_title'))}</h1>
      <div class="muted">${esc(t('lib_sub'))}</div>
    </div>
  </div>
  <div class="lib-courses">
    ${courses.map(c => {
      const lvls = c.levels.map(l => `<span class="lvl-chip">${esc(l.id)}</span>`).join('');
      const href = c.levels.length === 1 ? `#/library/${c.id}/${c.levels[0].id}` : `#/library/${c.id}`;
      return `
      <a class="lib-course-card" href="${href}">
        <div class="lib-course-top">
          <span class="lib-flag">${c.flag}</span>
          <span class="lib-count">${c.words.length.toLocaleString('ru-RU')} слов</span>
        </div>
        <h2>${esc(c.title)}</h2>
        <p class="muted">${esc(c.subtitle)}</p>
        <div class="lvl-chips">${lvls}</div>
      </a>`;
    }).join('')}
  </div>

  <a class="kana-banner" href="#/reading">
    <div>
      <div class="lib-pill">📖 A1–C2 · 82 истории</div>
      <h3>${esc(t('read_title'))}</h3>
      <p class="muted">${esc(t('read_sub', { n: 80 }))}</p>
    </div>
    <span class="btn primary">${esc(t('open_btn'))}</span>
  </a>

  <a class="kana-banner" href="#/songs">
    <div>
      <div class="lib-pill">🎵 YouTube · The Weeknd & Tame Impala</div>
      <h3>${esc(t('songs_title'))}</h3>
      <p class="muted">${esc(t('songs_sub'))}</p>
    </div>
    <span class="btn primary">${esc(t('open_btn'))}</span>
  </a>

  <a class="kana-banner" href="#/grammar/en">
    <div>
      <div class="lib-pill">🇬🇧 English · A1–C2 · 90 уроков</div>
      <h3>${esc(t('gr_en_title'))}</h3>
      <p class="muted">${esc(t('gr_en_sub', { n: 80 }))}</p>
    </div>
    <span class="btn primary">${esc(t('open_btn'))}</span>
  </a>

  <a class="kana-banner" href="#/grammar/jp">
    <div>
      <div class="lib-pill">🇯🇵 JLPT N5–N1 · 150 уроков</div>
      <h3>${esc(t('gr_jp_title'))}</h3>
      <p class="muted">${esc(t('gr_jp_sub', { n: 140 }))}</p>
    </div>
    <span class="btn primary">${esc(t('open_btn'))}</span>
  </a>

  <a class="kana-banner" href="#/kana">
    <div>
      <div class="lib-pill">🇯🇵 Японские азбуки</div>
      <h3>Тренажёр Хираганы и Катаканы</h3>
      <p class="muted">Интерактивные таблицы с озвучкой каждого знака и тест на запоминание.</p>
    </div>
    <span class="btn primary">Открыть</span>
  </a>

  <div class="panel lib-search-box">
    <h3>🔍 Быстрый поиск по всей библиотеке</h3>
    <input id="lib-global-search" placeholder="Введите слово на английском, японском, хирагане или русском…">
    <div id="lib-search-results" class="lib-word-list"></div>
  </div>`;
}

function mountLibraryRoot() {
  const inp = $('#lib-global-search');
  const box = $('#lib-search-results');
  if (!inp || !box) return;
  let timer;
  inp.oninput = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      const q = inp.value.trim().toLowerCase();
      if (q.length < 2) { box.innerHTML = ''; return; }
      const hits = [];
      for (const c of getCourses()) {
        for (const w of c.words) {
          if (w[0].toLowerCase().includes(q) || w[1].toLowerCase().includes(q) || w[4].toLowerCase().includes(q) || (w[7] && w[7].toLowerCase().includes(q))) {
            hits.push({ c, w });
            if (hits.length >= 40) break;
          }
        }
        if (hits.length >= 40) break;
      }
      box.innerHTML = hits.length
        ? hits.map(({ c, w }) => renderLibWordRow(w, c.lang, `${c.flag} ${w[2]}`)).join('')
        : '<div class="empty">Ничего не найдено</div>';
    }, 120);
  };
}

function viewLibraryCourse(course) {
  return `
  <a href="#/library" class="back">← ${esc(t('nav_library'))}</a>
  <div class="row-between">
    <div>
      <h1>${course.flag} ${esc(course.title)}</h1>
      <div class="muted">${esc(course.subtitle)}</div>
    </div>
    ${course.id === 'oxford-3000' ? `<a class="btn primary" href="#/grammar/en">${esc(t('grammar_en_btn'))}</a>` : ''}
  </div>
  <div class="lib-levels">
    ${course.levels.map(l => {
      const words = course.words.filter(w => w[2] === l.id);
      const topicIds = [...new Set(words.map(w => w[3]))];
      const addedTopics = topicIds.filter(tid => findImportedDeck(course.id, l.id, tid)).length;
      return `
      <a class="lib-level-card" href="#/library/${course.id}/${l.id}">
        <div class="row-between">
          <span class="lvl-big">${esc(l.id)}</span>
          <span class="badge new">${words.length} слов · ${topicIds.length} тем</span>
        </div>
        <h3>${esc(l.name)}</h3>
        <p class="muted">${esc(l.desc)}</p>
        <div class="progress"><div style="width:${topicIds.length ? (addedTopics / topicIds.length) * 100 : 0}%"></div></div>
        <div class="deck-meta">В моих колодах: ${addedTopics} из ${topicIds.length} тем</div>
      </a>`;
    }).join('')}
  </div>`;
}

function viewLibraryLevel(course, levelId) {
  const lvl = course.levels.find(l => l.id === levelId);
  if (!lvl) return viewLibraryCourse(course);
  const backHref = course.levels.length === 1 ? '#/library' : `#/library/${course.id}`;
  const backTxt = course.levels.length === 1 ? 'Вся библиотека' : course.title;
  const words = course.words.filter(w => w[2] === levelId);
  const topicEntries = Object.entries(course.topics).map(([tid, [icon, name]]) => {
    const tw = words.filter(w => w[3] === tid);
    return { tid, icon, name, words: tw };
  }).filter(t => t.words.length > 0);

  return `
  <a href="${backHref}" class="back">← ${esc(backTxt)}</a>
  <div class="row-between">
    <div>
      <h1>${course.flag} ${esc(lvl.name)}</h1>
      <div class="muted">${words.length} слов · ${topicEntries.length} тем — выберите тему для изучения</div>
    </div>
    ${course.levels.length > 1 ? `<div class="lvl-switch">${course.levels.map(l =>
      `<a class="lvl-tab ${l.id === levelId ? 'active' : ''}" href="#/library/${course.id}/${l.id}">${esc(l.id)}</a>`
    ).join('')}</div>` : '<div class="btns"><a class="btn primary" href="#/grammar">📖 Грамматика N5</a><a class="btn" href="#/kana">あ Кана</a></div>'}
  </div>
  <div class="lib-topics">
    ${topicEntries.map(t => {
      const deck = findImportedDeck(course.id, levelId, t.tid);
      const preview = t.words.slice(0, 4).map(w => w[0]).join(', ');
      return `
      <div class="topic-card">
        <a class="topic-link" href="#/library/${course.id}/${levelId}/${t.tid}">
          <div class="row-between">
            <span class="mode-icon">${t.icon}</span>
            <span class="badge ${deck ? 'review' : 'new'}">${deck ? '✓ В колодах' : `${t.words.length} слов`}</span>
          </div>
          <b>${esc(t.name)}</b>
          <div class="topic-preview">${esc(preview)}…</div>
        </a>
        <div class="topic-actions">
          ${deck
            ? `<button class="btn primary small" data-act="choose-study" data-id="${deck.id}">▶ Учить</button>
               <a class="btn small" href="#/deck/${deck.id}">🎮 Игры</a>`
            : `<button class="btn primary small" data-act="study-topic" data-course="${course.id}" data-level="${levelId}" data-topic="${t.tid}">▶ Учить</button>
               <button class="btn small" data-act="add-topic" data-course="${course.id}" data-level="${levelId}" data-topic="${t.tid}">+ В колоды</button>`}
        </div>
      </div>`;
    }).join('')}
  </div>`;
}

function renderLibWordRow(w, lang, badgeText = '') {
  const [word, meta, , , , ex, exRu] = w;
  const ru = libWordTr(w, lang);
  const showMeta = meta && meta !== word;
  const rm = jaRomaji(meta, word, lang);
  const known = isWordKnown(lang, word);
  return `
  <div class="lib-word-card ${known ? 'is-known' : ''}">
    <div class="lib-word-head">
      <div class="lib-word-main">
        <span class="lib-w">${esc(word)}</span>
        ${showMeta ? `<span class="meta-pill">${esc(meta)}</span>` : ''}
        ${rm ? `<span class="romaji">(${esc(rm)})</span>` : ''}
        ${badgeText ? `<span class="badge">${esc(badgeText)}</span>` : ''}
        <button class="icon-btn" data-act="speak-text" data-t="${esc(word)}" data-lang="${esc(lang)}" title="Произнести слово">🔊</button>
      </div>
      <div class="lib-word-right">
        <div class="lib-ru">${esc(ru)}</div>
        <button class="know-btn ${known ? 'active' : ''}" data-act="toggle-lib-known"
          data-lang="${esc(lang)}" data-word="${esc(word)}" data-ru="${esc(ru)}"
          data-reading="${esc(meta || '')}" data-ex="${esc(ex || '')}" data-exru="${esc(exRu || '')}"
          title="Отметить «Я знаю это слово»">✓ Знаю</button>
      </div>
    </div>
    ${ex ? `
    <div class="lib-usage">
      <div class="lib-ex">${esc(ex)} <button class="icon-btn" data-act="speak-text" data-t="${esc(ex)}" data-lang="${esc(lang)}" title="Произнести пример">🔊</button></div>
      ${exRu ? `<div class="lib-ex-ru">${esc(exRu)}</div>` : ''}
    </div>` : ''}
  </div>`;
}

function viewLibraryTopic(course, levelId, topicId) {
  const tInfo = course.topics[topicId];
  if (!tInfo) return viewLibraryLevel(course, levelId);
  const words = course.words.filter(w => w[2] === levelId && w[3] === topicId);
  const deck = findImportedDeck(course.id, levelId, topicId);
  return `
  <a href="#/library/${course.id}/${levelId}" class="back">← ${esc(course.title)} · ${esc(levelId)}</a>
  <div class="row-between">
    <div>
      <h1>${tInfo[0]} ${esc(tInfo[1])}</h1>
      <div class="muted">${course.flag} ${esc(course.title)} · уровень ${esc(levelId)} · ${words.length} слов</div>
    </div>
    <div class="btns">
      ${course.lang === 'ja-JP' && typeof grLangToggleHtml === 'function' ? grLangToggleHtml() : ''}
      ${deck
        ? `<button class="btn primary big" data-act="choose-study" data-id="${deck.id}">▶ Учить карточки</button>
           <a class="btn big" href="#/deck/${deck.id}">🎮 Игры и колода</a>`
        : `<button class="btn primary big" data-act="study-topic" data-course="${course.id}" data-level="${levelId}" data-topic="${topicId}">▶ Учить сразу</button>
           <button class="btn" data-act="play-topic" data-course="${course.id}" data-level="${levelId}" data-topic="${topicId}">🎮 Игры</button>
           <button class="btn" data-act="add-topic" data-course="${course.id}" data-level="${levelId}" data-topic="${topicId}">+ В мои колоды</button>`}
      <a class="btn" href="#/triage/${course.id}/${levelId}/${topicId}">⚡ Быстрый отбор</a>
    </div>
  </div>
  <div class="row-between" style="margin-top:22px">
    <h3 style="margin:0">Слова и примеры использования (${words.length})</h3>
    <input id="lib-topic-search" placeholder="🔍 Фильтр по теме…" style="max-width:280px">
  </div>
  <div id="lib-topic-words" class="lib-word-list"></div>`;
}

function mountLibraryTopic(course, levelId, topicId) {
  const words = course.words.filter(w => w[2] === levelId && w[3] === topicId);
  const box = $('#lib-topic-words');
  const inp = $('#lib-topic-search');
  const draw = () => {
    const q = (inp?.value || '').trim().toLowerCase();
    const list = q ? words.filter(w => w[0].toLowerCase().includes(q) || w[1].toLowerCase().includes(q) || w[4].toLowerCase().includes(q) || (w[7] && w[7].toLowerCase().includes(q))) : words;
    box.innerHTML = list.length
      ? list.map(w => renderLibWordRow(w, course.lang)).join('')
      : '<div class="empty">Ничего не найдено</div>';
  };
  if (inp) inp.oninput = draw;
  draw();
}

/* ================== Страница «Знаю» ================== */
let knownLangFilter = 'all';

function viewKnown() {
  const all = knownList().filter(x=>(x.lang==='ja-JP')===glass.jp());
  const langs = [...new Set(all.map(x => x.lang))];
  if (knownLangFilter !== 'all' && !langs.includes(knownLangFilter)) knownLangFilter = 'all';
  return `
  <div class="row-between">
    <div>
      <h1>${esc(t('known_title'))}</h1>
      <div class="muted" id="known-subtitle">${esc(t('known_sub', { n: all.length }))}</div>
    </div>
    <a class="btn" href="#/library">${esc(t('to_library'))}</a>
  </div>
  ${all.length ? `
  <div class="row-between known-toolbar">
    <div class="lvl-switch">
      <button class="lvl-tab known-tab ${knownLangFilter === 'all' ? 'active' : ''}" data-act="known-filter" data-lang="all">Все (${all.length})</button>
      ${langs.map(l => {
        const cnt = all.filter(x => x.lang === l).length;
        return `<button class="lvl-tab known-tab ${knownLangFilter === l ? 'active' : ''}" data-act="known-filter" data-lang="${esc(l)}">${esc(langName(l))} (${cnt})</button>`;
      }).join('')}
    </div>
    <input id="known-search" placeholder="🔍 Поиск среди изученных…" style="max-width:280px">
  </div>
  <div id="known-list" class="lib-word-list"></div>`
  : `<div class="panel done" style="margin-top:20px">
      <div class="big-emoji">✨</div>
      <h2>Список пока пуст</h2>
      <p class="muted">Нажимайте <b>«✓ Знаю»</b> на карточках, в колоде или в библиотеке — слово попадёт сюда и больше не будет тратить ваше время.</p>
      <div class="btns"><a class="btn primary" href="#/library">Открыть библиотеку</a></div>
    </div>`}`;
}

function renderKnownList() {
  const all = knownList().filter(x=>(x.lang==='ja-JP')===glass.jp());
  const sub = $('#known-subtitle');
  if (sub) sub.textContent = `Всего отмечено: ${all.length} · они не попадаются в карточках и играх`;
  const box = $('#known-list');
  if (!box) return;
  if (!all.length) { render(); return; }
  const q = ($('#known-search')?.value || '').trim().toLowerCase();
  const list = all.filter(x =>
    (knownLangFilter === 'all' || x.lang === knownLangFilter) &&
    (!q || x.front.toLowerCase().includes(q) || x.back.toLowerCase().includes(q) || (x.reading || '').toLowerCase().includes(q))
  );
  box.innerHTML = list.length ? list.map(x => {
    const showMeta = x.reading && x.reading !== x.front;
    return `
    <div class="lib-word-card is-known">
      <div class="lib-word-head">
        <div class="lib-word-main">
          <span class="lib-w">${esc(x.front)}</span>
          ${showMeta ? `<span class="meta-pill">${esc(x.reading)}</span>` : ''}
          <span class="badge">${esc(langName(x.lang))}</span>
          <button class="icon-btn" data-act="speak-text" data-t="${esc(x.front)}" data-lang="${esc(x.lang)}" title="Произнести">🔊</button>
        </div>
        <div class="lib-word-right">
          <div class="lib-ru">${esc(x.back)}</div>
          <button class="know-btn undo-know" data-act="unmark-known" data-lang="${esc(x.lang)}" data-word="${esc(x.front)}" title="Вернуть слово в изучение">↩ Учить снова</button>
        </div>
      </div>
      ${x.example ? `
      <div class="lib-usage">
        <div class="lib-ex">${esc(x.example)} <button class="icon-btn" data-act="speak-text" data-t="${esc(x.example)}" data-lang="${esc(x.lang)}" title="Озвучить пример">🔊</button></div>
        ${x.exampleRu ? `<div class="lib-ex-ru">${esc(x.exampleRu)}</div>` : ''}
      </div>` : ''}
    </div>`;
  }).join('') : '<div class="empty">Ничего не найдено</div>';
}

function mountKnown() {
  const inp = $('#known-search');
  if (inp) inp.oninput = renderKnownList;
  renderKnownList();
}

/* ================== Быстрая сортировка темы (Triage) ================== */
let triage = null;

function startTriage(courseId, levelId, topicId) {
  const course = findCourse(courseId);
  const tInfo = course?.topics?.[topicId];
  if (!course || !tInfo) { location.hash = '#/library'; return; }
  const words = course.words.filter(w => w[2] === levelId && w[3] === topicId && !isWordKnown(course.lang, w[0]));
  triage = { course, levelId, topicId, tInfo, words, i: 0, learned: 0, known: 0 };
  renderTriage();
}

function triageDecide(know) {
  if (!triage || triage.i >= triage.words.length) return;
  const w = triage.words[triage.i];
  if (know) {
    markWordKnown(triage.course.lang, w[0], libWordTr(w, triage.course.lang), w[1], w[5], w[6]);
    triage.known++;
    if (typeof playSfx === 'function') playSfx('know');
  } else {
    triage.learned++;
    if (typeof playSfx === 'function') playSfx('flip');
  }
  triage.i++;
  renderTriage();
}

function triageFinish() {
  if (!triage) return;
  addTopicDeck(triage.course.id, triage.levelId, triage.topicId, 'deck');
}

function renderTriage() {
  const app = $('#app');
  if (!triage || !app) return;
  const { course, levelId, topicId, tInfo, words, i, learned, known } = triage;
  const back = `#/library/${course.id}/${levelId}/${topicId}`;
  if (i >= words.length) {
    app.innerHTML = `
    <a href="${back}" class="back">← ${esc(tInfo[1])}</a>
    <div class="panel done">
      <div class="big-emoji">⚡</div>
      <h2>Отбор завершён!</h2>
      <p class="muted">Отмечено «Знаю»: <b>${known}</b> · На изучение: <b>${learned}</b></p>
      <div class="btns">
        <button class="btn primary big" data-act="triage-finish">▶ Перейти к колоде и играм</button>
        <a class="btn" href="${back}">Назад к теме</a>
      </div>
    </div>`;
    enhanceButtons(app);
    return;
  }
  const w = words[i];
  const rm = jaRomaji(w[1], w[0], course.lang);
  const pct = (i / words.length) * 100;
  app.innerHTML = `
  <div class="study-top">
    <a href="${back}" class="back">← ${esc(tInfo[1])}</a>
    <div class="game-title">⚡ Быстрый отбор</div>
    <div class="muted">${i + 1} / ${words.length} · ✓ ${known}</div>
  </div>
  <div class="g-progress"><div style="width:${pct}%"></div></div>
  <div class="flashcard game-card" id="triage-card">
    <div class="swipe-badge"></div>
    <div class="q">${esc(w[0])} <button class="icon-btn" data-act="speak-text" data-t="${esc(w[0])}" data-lang="${esc(course.lang)}">🔊</button></div>
    ${w[1] && w[1] !== w[0] ? `<div class="fc-reading">${esc(w[1])}${rm ? ` <span class="romaji">(${esc(rm)})</span>` : ''}</div>` : ''}
    <hr>
    <div class="a">${esc(libWordTr(w, course.lang))}</div>
    ${w[5] ? `<div class="ex">${esc(w[5])}${w[6] ? `<br><span class="muted">${esc(w[6])}</span>` : ''}</div>` : ''}
  </div>
  <div class="answer-bar">
    <button class="tf-btn no" data-act="triage-learn">📚 Учить <kbd>←</kbd></button>
    <button class="tf-btn yes" data-act="triage-know">✓ Знаю <kbd>→</kbd></button>
  </div>
  <div class="shortcuts">Свайп влево / ← — Учить · Свайп вправо / → — Знаю</div>`;
  enhanceButtons(app);
  attachSwipe($('#triage-card'), {
    onLeft: () => triageDecide(false), leftLabel: '📚 Учить',
    onRight: () => triageDecide(true), rightLabel: '✓ Знаю',
  });
}

/* ================== Роутер ================== */
let currentRoute = 'home';

function render() {
  if (typeof stopExamTimer==="function") stopExamTimer();
  window.speechSynthesis?.cancel();
  const [name, p1, p2, p3, p4] = location.hash.replace(/^#\/?/, '').split('/');
  closeModal();
  stopGame();
  cleanupSwipe();
  stopSpeechRec();
  if (typeof applyStaticI18n === 'function') applyStaticI18n();
  if(glass.prepare(name)){currentRoute='choose';return}
  const app = $('#app');

  if(name==='practice'){currentRoute='practice';app.innerHTML=glass.directory('practice')}else if (['trail','studio','locker','journey','lab','practice','coach','world','duel','notebook'].includes(name)) {currentRoute=name; moki.render(name,p1,p2)} else if (name === 'story') { currentRoute='story'; radio.show(p1,p2); } else if (name === 'decks' && typeof viewDecks === 'function') {
    currentRoute = 'decks';
    app.innerHTML = viewDecks();
  } else if (name === 'profile' && typeof renderProfile === 'function') {
    currentRoute = 'profile';
    renderProfile();
  } else if (name === 'test' && typeof renderPlacementTest === 'function') {
    currentRoute = 'test';
    renderPlacementTest();
  } else if (name === 'mistakes' && typeof renderMistakes === 'function') {
    currentRoute = 'mistakes';
    renderMistakes();
  } else if (name === 'kanji-build' && typeof renderKanjiBuild === 'function') {
    currentRoute = 'kanji-build';
    renderKanjiBuild();
  } else if (name === 'kanji' && typeof renderKanji === 'function') {
    currentRoute = 'kanji';
    renderKanji();
  } else if (name === 'jp-conj' && typeof renderJpConj === 'function') {
    currentRoute = 'jp-conj';
    renderJpConj();
  } else if (name === 'draw' && typeof renderDraw === 'function') {
    currentRoute = 'draw';
    renderDraw(p1, p2);
  } else if (name === 'dialogues' && typeof renderDialoguesList === 'function') {
    currentRoute = 'dialogues';
    renderDialoguesList();
  } else if (name === 'dialogue' && typeof renderDialoguePage === 'function') {
    currentRoute = 'dialogues';
    renderDialoguePage(p1);
  } else if (name === 'exam' && typeof renderExamHub === 'function') {
    currentRoute = 'exam';
    renderExamHub();
  } else if (name === 'en-verbs' && typeof renderEnVerbs === 'function') {
    currentRoute = 'en-verbs';
    renderEnVerbs();
  } else if (name === 'daily' && typeof renderDailyPlan === 'function') {
    currentRoute = 'daily';
    renderDailyPlan();
  } else if (name === 'genki' && typeof renderGenkiHub === 'function') {
    currentRoute = 'genki';
    if (p1) renderGenkiLesson(p1);
    else renderGenkiHub();
  } else if (name === 'vocab-check' && typeof renderVocabCheck === 'function') {
    currentRoute = 'vocab-check';
    if (p1 === 'en' || p1 === 'jp' || !p1) {
      if (typeof vcCfg !== 'undefined') { vcCfg.lang = moki.lang(); vcCfg.level = 'all'; }
      if (typeof vcRun !== 'undefined') vcRun = null;
    }
    renderVocabCheck();
  } else if (name === 'jp-reading' && typeof renderJpReadingList === 'function') {
    currentRoute = 'jp-reading';
    if (p1) renderJpReadingStory(p1);
    else renderJpReadingList();
  } else if (name === 'quizlet') {
    currentRoute = 'quizlet';
    startQuizlet(p1);
  } else if (name === 'reading' && typeof renderReadingList === 'function') {
    currentRoute = 'reading';
    if (p1) renderReadingStory(p1);
    else renderReadingList();
  } else if (name === 'album' && typeof renderAlbumPage === 'function') {
    currentRoute = 'songs';
    renderAlbumPage(p1);
  } else if (name === 'songs' && typeof renderSongsList === 'function') {
    currentRoute = 'songs';
    if (p1) renderSongPage(p1, false);
    else renderSongsList();
  } else if (name === 'grammar' && typeof renderGrammarHub === 'function') {
    currentRoute = 'grammar';
    if (p1 === 'en' || p1 === 'jp') {
      if (p2 === 'train') startGrammarTrain(p1, p3 || 'quiz', p4 || 'all');
      else if (p2) renderGrammarLesson(p1, p2);
      else renderGrammarList(p1);
    } else if (p1 === 'train') {
      startGrammarTrain('jp', p2 || 'quiz', p3 || 'all');
    } else if (p1 && /^\d+$/.test(p1)) {
      renderGrammarLesson('jp', p1);
    } else {
      renderGrammarHub();
    }
  } else if (name === 'kana' && typeof renderKana === 'function') {
    currentRoute = 'kana';
    renderKana();
  } else if (name === 'triage') {
    currentRoute = 'triage';
    startTriage(p1, p2, p3);
  } else if (name === 'known') {
    knownLangFilter=glass.jp()?'ja-JP':'en-US';
    currentRoute = 'known';
    app.innerHTML = viewKnown(); mountKnown();
  } else if (name === 'library') {
    currentRoute = 'library';
    const course = p1 ? findCourse(p1) : null;
    if (!course) {
      app.innerHTML = glass.directory('library');
      mountLibraryRoot();
    } else if (p2 && p3) {
      app.innerHTML = viewLibraryTopic(course, p2, p3); mountLibraryTopic(course, p2, p3);
    } else if (p2) {
      app.innerHTML = viewLibraryLevel(course, p2);
    } else if (course.levels.length === 1) {
      app.innerHTML = viewLibraryLevel(course, course.levels[0].id);
    } else {
      app.innerHTML = viewLibraryCourse(course);
    }
  } else if (name === 'deck' || name === 'study' || name === 'play') {
    if (name === 'study' && (p1 === 'all' || p1 === 'hard')) {
      currentRoute = 'study';
      session = { deckId: p1, done: 0, undo: null, hardDone: new Set(), shuffled: db.settings.shuffleStudy !== false };
      pickNext(); renderStudy();
    } else {
      const d = getDeck(p1);
      if (!d) { location.hash = '#/'; return; }
      if (name === 'play') {
        currentRoute = 'play';
        startGame(p1, p2);
      } else if (name === 'deck') {
        currentRoute = 'deck';
        app.innerHTML = viewDeck(d); mountDeck(d);
      } else {
        currentRoute = 'study';
        session = { deckId: p1, done: 0, undo: null, shuffled: db.settings.shuffleStudy !== false };
        pickNext(); renderStudy();
      }
    }
  } else if (name === 'settings') {
    currentRoute = 'settings';
    app.innerHTML = viewSettings(); mountSettings();
  } else {
    currentRoute = 'home';
    app.innerHTML = glass.home();
  }
  enhanceButtons(app);
  bookmarks();
  window.scrollTo(0, 0);
}

/* ================== Хук инициализации кнопок (совместимость) ================== */
function enhanceButtons() {
  /* Тактильные стили .btn теперь работают через чистый CSS без скрытия текста стрелкой */
}

window.addEventListener('hashchange', render);
if (!localStorage.getItem(STORE)) save();
applyTheme(db.settings.theme);
render();

if ('serviceWorker' in navigator && /^https?:/.test(location.protocol)) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}



