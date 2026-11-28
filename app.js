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

function seed() {
  const id = uid();
  const words = [
    ['apple', 'яблоко', 'I eat an apple every day.'],
    ['house', 'дом', 'They live in a big house.'],
    ['to run', 'бежать', 'I run every morning.'],
    ['beautiful', 'красивый', 'What a beautiful day!'],
    ['friend', 'друг', 'She is my best friend.'],
    ['water', 'вода', 'Can I have some water?'],
    ['to learn', 'учить, изучать', 'I want to learn English.'],
    ['book', 'книга', 'This book is really interesting.'],
    ['always', 'всегда', 'He is always late.'],
    ['to understand', 'понимать', "Sorry, I don't understand."],
    ['weather', 'погода', 'The weather is nice today.'],
    ['journey', 'путешествие, поездка', 'It was a long journey.'],
  ];
  return {
    decks: [{ id, name: 'English — базовые слова', lang: 'en-US', direction: 'forward', created: Date.now() }],
    cards: words.map(w => newCard(id, ...w)),
    settings: { newPerDay: 20 },
    history: {},
  };
}

function load() {
  try {
    const raw = localStorage.getItem(STORE) || localStorage.getItem('slovarik-v1');
    const d = JSON.parse(raw);
    if (d && Array.isArray(d.decks) && Array.isArray(d.cards)) {
      d.settings ||= { newPerDay: 20 };
      d.history ||= {};
      return d;
    }
  } catch (e) { /* ignore */ }
  return seed();
}

let db = load();
const save = () => localStorage.setItem(STORE, JSON.stringify(db));
const getDeck = id => db.decks.find(d => d.id === id);
const deckCards = id => db.cards.filter(c => c.deckId === id);
const dayLog = () => (db.history[dateKey()] ||= { reviews: 0, correct: 0, newSeen: {} });
const newSeenToday = deckId => db.history[dateKey()]?.newSeen?.[deckId] || 0;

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
    if (rating === 1) { c.step = 0; c.due = now + STEPS[0]; }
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
    total: cs.length,
    mature: cs.filter(c => c.state === 'review').length,
  };
}

function nextCard(deckId) {
  const now = Date.now(), eod = endOfDay();
  const cs = deckCards(deckId);
  const learnDue = cs.filter(c => isLearn(c) && c.due <= now).sort(byDue);
  if (learnDue.length) return learnDue[0];

  const rev = cs.filter(c => c.state === 'review' && c.due <= eod).sort(byDue);
  const newLeft = Math.max(0, db.settings.newPerDay - newSeenToday(deckId));
  const news = newLeft > 0 ? cs.filter(c => c.state === 'new').sort((a, b) => a.created - b.created) : [];
  if (rev.length && news.length) {
    const n = Math.min(news.length, newLeft);
    return Math.random() < n / (n + rev.length) ? news[0] : rev[0];
  }
  if (rev.length) return rev[0];
  if (news.length) return news[0];
  return cs.filter(c => isLearn(c) && c.due <= now + LEARN_AHEAD).sort(byDue)[0] || null;
}

function streak() {
  let n = 0; const d = new Date();
  const active = x => { const h = db.history[dateKey(x)]; return (h?.reviews || 0) + (h?.games || 0) > 0; };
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
  u.lang = lang || 'en-US'; u.rate = rate;
  speechSynthesis.speak(u);
}

/* ================== Главная ================== */
function chart() {
  const days = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const h = db.history[dateKey(d)];
    days.push({ k: dateKey(d), label: d.getDate(), v: (h?.reviews || 0) + (h?.games || 0) });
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
  const items = db.decks.map(d => ({ d, c: deckCounts(d.id) }));
  const dueAll = items.reduce((s, { c }) => s + c.new + c.learn + c.review, 0);
  const h = db.history[dateKey()] || {};
  const log = { reviews: (h.reviews || 0) + (h.games || 0), correct: (h.correct || 0) + (h.gamesCorrect || 0) };
  const acc = log.reviews ? Math.round((log.correct / log.reviews) * 100) + '%' : '—';
  return `
  <section class="hero">
    <div class="stat"><b>${dueAll}</b><span>карточек на сегодня</span></div>
    <div class="stat"><b>${log.reviews}</b><span>ответов сегодня · точность ${acc}</span></div>
    <div class="stat"><b>${streak()} 🔥</b><span>дней подряд</span></div>
    <div class="stat"><b>${db.cards.length}</b><span>всего слов</span></div>
  </section>

  ${catalogBanner()}

  <div class="row-between" style="margin-top:28px">
    <h2 style="margin:0">Мои колоды</h2>
    <button class="btn primary" data-act="new-deck">+ Новая колода</button>
  </div>
  <div class="legend"><span><i style="background:var(--new)"></i>Новые</span><span><i style="background:var(--learn)"></i>Изучаются</span><span><i style="background:var(--review)"></i>Повторить</span></div>
  <div class="decks">
    ${items.length ? items.map(({ d, c }) => `
      <div class="deck-card">
        <a class="deck-name" href="#/deck/${d.id}">${esc(d.name)}</a>
        <div class="deck-meta">${c.total} слов · ${langName(d.lang)}</div>
        <div class="progress" title="Выучено: ${c.mature} из ${c.total}"><div style="width:${c.total ? (c.mature / c.total) * 100 : 0}%"></div></div>
        <div class="counts">
          <span class="cnt new" title="Новые">${c.new}</span>
          <span class="cnt learn" title="Изучаются">${c.learn}</span>
          <span class="cnt review" title="Повторить">${c.review}</span>
        </div>
        <div class="deck-actions">
          <a class="btn primary" href="#/study/${d.id}">▶ Учить</a>
          <a class="btn" href="#/deck/${d.id}">🎮 Игры и слова</a>
        </div>
      </div>`).join('') : ''}
    <button class="deck-card add-deck" data-act="new-deck"><span>＋</span>Создать свою колоду</button>
  </div>

  <h2>Активность за 14 дней</h2>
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
      <div class="muted">${langName(d.lang)} · ${dirName(d.direction)} · ${c.total} слов, выучено ${c.mature}</div>
    </div>
    <a class="btn primary big" href="#/study/${d.id}">▶ Учить${due ? ` (${due})` : ''}</a>
  </div>
  <div class="row-between" style="margin-top:16px">
    <div class="counts big">
      <span class="cnt new" title="Новые">${c.new}</span>
      <span class="cnt learn" title="Изучаются">${c.learn}</span>
      <span class="cnt review" title="Повторить">${c.review}</span>
    </div>
    <div class="btns">
      <button class="btn" data-act="import" data-id="${d.id}">📥 Импорт списком</button>
      <button class="btn" data-act="deck-settings" data-id="${d.id}">⚙ Настройки</button>
      <button class="btn danger" data-act="delete-deck" data-id="${d.id}">Удалить</button>
    </div>
  </div>`;
}

function viewDeck(d) {
  return `
  <a href="#/" class="back">← Все колоды</a>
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
    <input id="search" placeholder="🔍 Поиск…">
  </div>
  <div id="card-list" class="card-list"></div>`;
}

function cardStatus(c) {
  const now = Date.now();
  if (c.state === 'new') return ['new', 'новое'];
  if (isLearn(c)) return [c.state, 'изучается'];
  return ['review', c.due <= endOfDay() ? 'сегодня' : `через ${fmt(c.due - now)}`];
}

function renderCardList(deckId) {
  const q = ($('#search')?.value || '').toLowerCase().trim();
  const list = deckCards(deckId)
    .filter(c => !q || c.front.toLowerCase().includes(q) || c.back.toLowerCase().includes(q) || (c.reading || '').toLowerCase().includes(q))
    .sort((a, b) => b.created - a.created);
  $('#card-list').innerHTML = list.length ? list.map(c => {
    const [cls, txt] = cardStatus(c);
    const meta = c.reading && c.reading !== c.front ? `<span class="meta-pill">${esc(c.reading)}</span>` : '';
    const ex = c.example ? `<div class="card-ex">${esc(c.example)}${c.exampleRu ? ` <span>— ${esc(c.exampleRu)}</span>` : ''}</div>` : '';
    return `<div class="card-row">
      <div class="front-col"><div class="front">${esc(c.front)} ${meta}</div>${ex}</div>
      <div class="back-t">${esc(c.back)}</div>
      <span class="badge ${cls}">${txt}</span>
      <div>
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
      <select name="lang">${LANGS.map(([v, n]) => `<option value="${v}" ${v === (d.lang || 'en-US') ? 'selected' : ''}>${n}</option>`).join('')}</select>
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

function parseLines(text) {
  return text.split(/\r?\n/).map(l => l.trim()).filter(Boolean).map(l => {
    let parts;
    if (l.includes('\t')) parts = l.split('\t');
    else if (l.includes(';')) parts = l.split(';');
    else if (/\s[-–—]\s/.test(l)) parts = l.split(/\s[-–—]\s/);
    else if (l.includes('=')) parts = l.split('=');
    else if (l.includes(',')) { const i = l.indexOf(','); parts = [l.slice(0, i), l.slice(i + 1)]; }
    else return null;
    const [f, b, ...ex] = parts.map(s => s.trim());
    return f && b ? [f, b, ex.join('; ')] : null;
  }).filter(Boolean);
}

function openImport(deckId) {
  openModal(`
    <h2>Импорт слов списком</h2>
    <p class="muted">Одно слово на строку. Разделитель: <b>–</b>, <b>;</b>, <b>=</b>, <b>Tab</b> или запятая. Третья часть — пример (необязательно).</p>
    <textarea id="imp-text" placeholder="apple - яблоко&#10;dog - собака - I have a dog.&#10;cat; кошка&#10;to go = идти"></textarea>
    <p class="muted" id="imp-info">Распознано: 0</p>
    <label class="check"><input type="checkbox" id="imp-skip" checked> Пропускать слова, которые уже есть в колоде</label>
    <div class="modal-actions">
      <button type="button" class="btn" data-act="close">Отмена</button>
      <button type="button" class="btn primary" id="imp-go">Импортировать</button>
    </div>`, box => {
    const ta = $('#imp-text', box);
    ta.oninput = () => { $('#imp-info', box).textContent = `Распознано: ${parseLines(ta.value).length}`; };
    $('#imp-go', box).onclick = () => {
      const rows = parseLines(ta.value);
      const existing = new Set(deckCards(deckId).map(c => c.front.toLowerCase()));
      const skip = $('#imp-skip', box).checked;
      let added = 0;
      rows.forEach(([f, b, ex]) => {
        if (skip && existing.has(f.toLowerCase())) return;
        existing.add(f.toLowerCase());
        db.cards.push(newCard(deckId, f, b, ex)); added++;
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

/* ================== Режим обучения ================== */
let session = null;

function pickNext() {
  const d = getDeck(session.deckId);
  session.card = nextCard(session.deckId);
  session.revealed = false;
  session.showReading = false;
  session.reversed = d.direction === 'reverse' || (d.direction === 'both' && Math.random() < 0.5);
}

function renderStudy() {
  const d = getDeck(session.deckId);
  const c = deckCounts(d.id);
  const card = session.card;
  const st = card ? (card.state === 'new' ? 'new' : isLearn(card) ? 'learn' : 'review') : '';
  const top = `
  <div class="study-top">
    <a href="#/deck/${d.id}" class="back">← ${esc(d.name)}</a>
    <div class="counts">
      <span class="cnt new ${st === 'new' ? 'active' : ''}" title="Новые">${c.new}</span>
      <span class="cnt learn ${st === 'learn' ? 'active' : ''}" title="Изучаются">${c.learn}</span>
      <span class="cnt review ${st === 'review' ? 'active' : ''}" title="Повторить">${c.review}</span>
    </div>
    <div class="btns">
      ${session.undo ? '<button class="btn small" data-act="undo">↶ Отменить</button>' : ''}
      ${card ? '<button class="btn small" data-act="edit-current">✏️ Изменить</button>' : ''}
    </div>
  </div>`;

  if (!card) {
    const nxt = deckCards(d.id).filter(x => x.state !== 'new').sort(byDue)[0];
    const hasNew = deckCards(d.id).some(x => x.state === 'new');
    $('#app').innerHTML = top + `
    <div class="panel done">
      <div class="big-emoji">🎉</div>
      <h2>Отлично! На сегодня всё.</h2>
      <p class="muted">За эту сессию отвечено карточек: <b>${session.done}</b>.
      ${nxt ? `<br>Следующее повторение через ${fmt(Math.max(0, nxt.due - Date.now()))}.` : ''}</p>
      <div class="btns">
        <a class="btn" href="#/">К колодам</a>
        ${hasNew ? '<button class="btn primary" data-act="more-new">+10 новых слов сверх лимита</button>' : `<a class="btn primary" href="#/deck/${d.id}">Добавить слова</a>`}
      </div>
    </div>`;
    enhanceButtons($('#app'));
    return;
  }

  const q = session.reversed ? card.back : card.front;
  const a = session.reversed ? card.front : card.back;
  const spk = '<button class="icon-btn" data-act="speak" title="Произнести (R)">🔊</button>';
  const now = Date.now();
  const rates = [[1, 'Снова', 'again'], [2, 'Трудно', 'hard'], [3, 'Хорошо', 'good'], [4, 'Легко', 'easy']];
  const isJa = d.lang === 'ja-JP';
  const hasReading = card.reading && card.reading !== card.front;
  const frontMeta = !session.reversed && hasReading
    ? (isJa
      ? (session.showReading ? `<div class="fc-reading">${esc(card.reading)}</div>` : '<button class="hint-chip" data-act="toggle-reading">👁 Показать чтение</button>')
      : `<div class="fc-pos">${esc(card.reading)}</div>`)
    : '';
  const backReading = hasReading && (session.reversed || isJa) ? `<div class="fc-reading">${esc(card.reading)}</div>` : '';
  const usageBox = card.example ? `
    <div class="usage-box">
      <div class="usage-label">Как использовать</div>
      <div class="usage-ex">${esc(card.example)} <button class="icon-btn" data-act="speak-text" data-t="${esc(card.example)}" data-lang="${esc(d.lang)}" title="Озвучить пример">🔊</button></div>
      ${card.exampleRu ? `<div class="usage-ru">${esc(card.exampleRu)}</div>` : ''}
    </div>` : '';

  $('#app').innerHTML = top + `
  <div class="flashcard" data-act="flip">
    <div class="q">${esc(q)} ${session.reversed ? '' : spk}</div>
    ${frontMeta}
    ${session.revealed ? `
      <hr>
      ${backReading}
      <div class="a">${esc(a)} ${session.reversed ? spk : ''}</div>
      ${usageBox}`
      : '<div class="hint">Вспомните перевод и нажмите, чтобы проверить</div>'}
  </div>
  <div class="answer-bar">
    ${session.revealed
      ? rates.map(([r, l, cls]) => `
        <button class="rate ${cls}" data-act="rate" data-r="${r}">
          <small>${fmt(schedule(card, r, now).due - now)}</small>${l} <kbd>${r}</kbd>
        </button>`).join('')
      : '<button class="btn primary big" data-act="flip">Показать ответ <kbd>Пробел</kbd></button>'}
  </div>
  <div class="shortcuts">Пробел — показать / «Хорошо» · 1–4 — оценка · R — озвучить · Ctrl+Z — отменить</div>`;
  enhanceButtons($('#app'));
}

function reveal() {
  if (!session?.card || session.revealed) return;
  session.revealed = true;
  renderStudy();
  if (!session.reversed) return;
  speak(session.card.front, getDeck(session.deckId).lang);
}

function answer(r) {
  const card = session.card;
  if (!card || !session.revealed) return;
  const log = dayLog();
  session.undo = { card: { ...card }, log: JSON.stringify(log), done: session.done };
  if (card.state === 'new') log.newSeen[card.deckId] = (log.newSeen[card.deckId] || 0) + 1;
  log.reviews++;
  if (r > 1) log.correct++;
  const i = db.cards.findIndex(x => x.id === card.id);
  db.cards[i] = schedule(card, r);
  session.done++;
  save(); pickNext(); renderStudy();
}

function undo() {
  const u = session?.undo;
  if (!u) return;
  const i = db.cards.findIndex(x => x.id === u.card.id);
  if (i >= 0) db.cards[i] = u.card;
  db.history[dateKey()] = JSON.parse(u.log);
  session.done = u.done; session.card = u.card; session.revealed = false; session.undo = null;
  save(); renderStudy(); toast('Ответ отменён');
}

/* ================== Настройки ================== */
function viewSettings() {
  return `
  <h1>Настройки</h1>
  <div class="settings">
    <section class="panel">
      <h3>Обучение</h3>
      <label>Новых слов в день (на колоду)
        <input type="number" id="new-per-day" min="1" max="500" value="${db.settings.newPerDay}">
      </label>
    </section>
    <section class="panel">
      <h3>Резервная копия</h3>
      <p class="muted">Все данные хранятся в вашем браузере. Сохраните копию, чтобы перенести их на другое устройство.</p>
      <div class="btns">
        <button class="btn" data-act="export">💾 Скачать копию (JSON)</button>
        <button class="btn" data-act="import-json">📂 Загрузить из файла</button>
      </div>
    </section>
    <section class="panel">
      <h3>Опасная зона</h3>
      <button class="btn danger" data-act="reset-all">Удалить все данные</button>
    </section>
  </div>`;
}

function mountSettings() {
  $('#new-per-day').onchange = e => {
    const v = Math.max(1, Math.min(500, parseInt(e.target.value, 10) || 20));
    db.settings.newPerDay = v; e.target.value = v; save(); toast('Сохранено');
  };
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
      data.settings ||= { newPerDay: 20 }; data.history ||= {};
      db = data; save(); toast('Данные загружены'); location.hash = '#/';
      render();
    } catch { toast('Неверный файл'); }
  };
  reader.readAsText(file);
  e.target.value = '';
};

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
  'flip': () => (session?.revealed ? null : reveal()),
  'toggle-reading': () => { if (!session) return; session.showReading = !session.showReading; renderStudy(); },
  'speak-text': el => speak(el.dataset.t, el.dataset.lang),
  'add-topic': el => addTopicDeck(el.dataset.course, el.dataset.level, el.dataset.topic, false),
  'study-topic': el => addTopicDeck(el.dataset.course, el.dataset.level, el.dataset.topic, 'study'),
  'play-topic': el => addTopicDeck(el.dataset.course, el.dataset.level, el.dataset.topic, 'deck'),
  'rate': el => answer(+el.dataset.r),
  'speak': () => speak(session.card.front, getDeck(session.deckId).lang),
  'undo': undo,
  'edit-current': () => openEditCard(db.cards.find(c => c.id === session.card.id)),
  'more-new': () => {
    const log = dayLog();
    log.newSeen[session.deckId] = (log.newSeen[session.deckId] || 0) - 10;
    save(); pickNext(); renderStudy();
  },
  'export': () => {
    const blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `mankiz-${dateKey()}.json`;
    a.click(); URL.revokeObjectURL(a.href);
  },
  'import-json': () => $('#file-input').click(),
  'reset-all': () => {
    if (!confirm('Точно удалить ВСЕ колоды, слова и статистику?')) return;
    localStorage.removeItem(STORE); db = seed(); save(); toast('Данные сброшены'); location.hash = '#/';
  },
};

Object.assign(actions, gameActions);

document.addEventListener('click', e => {
  if (e.target.id === 'modal') return closeModal();
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const fn = actions[el.dataset.act];
  if (fn) { e.stopPropagation(); fn(el, e); }
});

document.addEventListener('keydown', e => {
  if (modalOpen()) { if (e.key === 'Escape') closeModal(); return; }
  if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
  if (currentRoute === 'play') return gameKey(e);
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
  }
});

/* ================== Библиотека курсов (Oxford 3000 + JLPT N5) ================== */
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
      <div class="lib-pill">📚 Библиотека словарей · ${total.toLocaleString('ru-RU')} слов</div>
      <h3>Oxford 3000 (A1–B2) и Японский JLPT N5</h3>
      <p class="muted">Все слова разбиты на уровни и темы, с переводом на русский, чтением и примерами использования.</p>
    </div>
    <div class="btns">
      <a class="btn primary" href="#/library/oxford-3000">🇬🇧 Oxford 3000</a>
      <a class="btn" href="#/library/jlpt-n5">🇯🇵 JLPT N5</a>
    </div>
  </section>`;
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
    words.forEach(([word, meta, , , ru, ex, exRu]) => {
      db.cards.push(newCard(deck.id, word, ru, ex, meta, exRu));
    });
    save();
    toast(`Добавлена колода: ${words.length} слов`);
  }
  if (after === 'study') location.hash = `#/study/${deck.id}`;
  else if (after === 'deck') location.hash = `#/deck/${deck.id}`;
  else render();
}

function viewLibraryRoot() {
  const courses = getCourses();
  return `
  <div class="row-between">
    <div>
      <h1>Библиотека курсов</h1>
      <div class="muted">Готовые программы: уровни, темы, перевод на русский и примеры использования</div>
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
          if (w[0].toLowerCase().includes(q) || w[1].toLowerCase().includes(q) || w[4].toLowerCase().includes(q)) {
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
  <a href="#/library" class="back">← Вся библиотека</a>
  <div class="row-between">
    <div>
      <h1>${course.flag} ${esc(course.title)}</h1>
      <div class="muted">${esc(course.subtitle)} · выберите уровень</div>
    </div>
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
    ).join('')}</div>` : ''}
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
            ? `<a class="btn primary small" href="#/study/${deck.id}">▶ Учить</a>
               <a class="btn small" href="#/deck/${deck.id}">🎮 Игры</a>`
            : `<button class="btn primary small" data-act="study-topic" data-course="${course.id}" data-level="${levelId}" data-topic="${t.tid}">▶ Учить</button>
               <button class="btn small" data-act="add-topic" data-course="${course.id}" data-level="${levelId}" data-topic="${t.tid}">+ В колоды</button>`}
        </div>
      </div>`;
    }).join('')}
  </div>`;
}

function renderLibWordRow(w, lang, badgeText = '') {
  const [word, meta, , , ru, ex, exRu] = w;
  const showMeta = meta && meta !== word;
  return `
  <div class="lib-word-card">
    <div class="lib-word-head">
      <div class="lib-word-main">
        <span class="lib-w">${esc(word)}</span>
        ${showMeta ? `<span class="meta-pill">${esc(meta)}</span>` : ''}
        ${badgeText ? `<span class="badge">${esc(badgeText)}</span>` : ''}
        <button class="icon-btn" data-act="speak-text" data-t="${esc(word)}" data-lang="${esc(lang)}" title="Произнести слово">🔊</button>
      </div>
      <div class="lib-ru">${esc(ru)}</div>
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
      ${deck
        ? `<a class="btn primary big" href="#/study/${deck.id}">▶ Учить карточки</a>
           <a class="btn big" href="#/deck/${deck.id}">🎮 Игры и колода</a>`
        : `<button class="btn primary big" data-act="study-topic" data-course="${course.id}" data-level="${levelId}" data-topic="${topicId}">▶ Учить сразу</button>
           <button class="btn" data-act="play-topic" data-course="${course.id}" data-level="${levelId}" data-topic="${topicId}">🎮 Игры</button>
           <button class="btn" data-act="add-topic" data-course="${course.id}" data-level="${levelId}" data-topic="${topicId}">+ В мои колоды</button>`}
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
    const list = q ? words.filter(w => w[0].toLowerCase().includes(q) || w[1].toLowerCase().includes(q) || w[4].toLowerCase().includes(q)) : words;
    box.innerHTML = list.length
      ? list.map(w => renderLibWordRow(w, course.lang)).join('')
      : '<div class="empty">Ничего не найдено</div>';
  };
  if (inp) inp.oninput = draw;
  draw();
}

/* ================== Роутер ================== */
let currentRoute = 'home';

function render() {
  const [name, p1, p2, p3] = location.hash.replace(/^#\/?/, '').split('/');
  closeModal();
  stopGame();
  const app = $('#app');
  const activeNav = name === 'settings' ? 'settings' : name === 'library' ? 'library' : 'home';
  document.querySelectorAll('[data-nav]').forEach(a =>
    a.classList.toggle('active', a.dataset.nav === activeNav));

  if (name === 'library') {
    currentRoute = 'library';
    const course = p1 ? findCourse(p1) : null;
    if (!course) {
      app.innerHTML = viewLibraryRoot(); mountLibraryRoot();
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
      session = { deckId: p1, done: 0, undo: null };
      pickNext(); renderStudy();
    }
  } else if (name === 'settings') {
    currentRoute = 'settings';
    app.innerHTML = viewSettings(); mountSettings();
  } else {
    currentRoute = 'home';
    app.innerHTML = viewHome();
  }
  enhanceButtons(app);
  window.scrollTo(0, 0);
}

/* ================== ArrowButton анимация для всех .btn ================== */
const MOVE_RIGHT_SVG = '<svg class="ab-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8L22 12L18 16"/><path d="M2 12H22"/></svg>';

function enhanceButtons(root = document) {
  if (!root || !root.querySelectorAll) return;
  root.querySelectorAll('.btn:not(.ab-ready)').forEach(btn => {
    const html = btn.innerHTML;
    btn.classList.add('ab-ready');
    btn.innerHTML =
      `<span class="ab-overlay" aria-hidden="true">${MOVE_RIGHT_SVG}</span>` +
      `<span class="ab-label">${html}</span>` +
      `<span class="ab-spacer" aria-hidden="true">${html.replace(/\sid="[^"]*"/g, '')}</span>`;
  });
}

window.addEventListener('hashchange', render);
if (!localStorage.getItem(STORE)) save();
render();
