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
function newCard(deckId, front, back, example = '') {
  return {
    id: uid(), deckId, front: front.trim(), back: back.trim(), example: (example || '').trim(),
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
  $('#modal-box').innerHTML = html;
  $('#modal').classList.remove('hidden');
  onMount && onMount($('#modal-box'));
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
      <input name="front" placeholder="Слово (например: apple)" required>
      <input name="back" placeholder="Перевод (например: яблоко)" required>
    </div>
    <input name="example" placeholder="Пример использования (необязательно)">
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
    .filter(c => !q || c.front.toLowerCase().includes(q) || c.back.toLowerCase().includes(q))
    .sort((a, b) => b.created - a.created);
  $('#card-list').innerHTML = list.length ? list.map(c => {
    const [cls, txt] = cardStatus(c);
    return `<div class="card-row">
      <div class="front">${esc(c.front)}</div>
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
  $('#deck-head').innerHTML = deckHead(d);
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
    db.cards.push(newCard(d.id, front, back, f.example.value));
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
      <label>Перевод<input name="back" required value="${esc(card.back)}"></label>
      <label>Пример<input name="example" value="${esc(card.example)}"></label>
      <label class="check"><input type="checkbox" name="reset"> Сбросить прогресс (сделать новым)</label>
      <div class="modal-actions">
        <button type="button" class="btn" data-act="close">Отмена</button>
        <button class="btn primary">Сохранить</button>
      </div>
    </form>`, box => {
    $('#edit-form', box).onsubmit = e => {
      e.preventDefault();
      const f = e.target.elements;
      Object.assign(card, { front: f.front.value.trim(), back: f.back.value.trim(), example: f.example.value.trim() });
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
    return;
  }

  const q = session.reversed ? card.back : card.front;
  const a = session.reversed ? card.front : card.back;
  const spk = '<button class="icon-btn" data-act="speak" title="Произнести (R)">🔊</button>';
  const now = Date.now();
  const rates = [[1, 'Снова', 'again'], [2, 'Трудно', 'hard'], [3, 'Хорошо', 'good'], [4, 'Легко', 'easy']];

  $('#app').innerHTML = top + `
  <div class="flashcard" data-act="flip">
    <div class="q">${esc(q)} ${session.reversed ? '' : spk}</div>
    ${session.revealed ? `
      <hr>
      <div class="a">${esc(a)} ${session.reversed ? spk : ''}</div>
      ${card.example ? `<div class="ex">${esc(card.example)}</div>` : ''}`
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

/* ================== Роутер ================== */
let currentRoute = 'home';

function render() {
  const [name, id, mode] = location.hash.replace(/^#\/?/, '').split('/');
  closeModal();
  stopGame();
  const app = $('#app');
  document.querySelectorAll('[data-nav]').forEach(a =>
    a.classList.toggle('active', a.dataset.nav === (name === 'settings' ? 'settings' : 'home')));

  if (name === 'deck' || name === 'study' || name === 'play') {
    const d = getDeck(id);
    if (!d) { location.hash = '#/'; return; }
    if (name === 'play') {
      currentRoute = 'play';
      startGame(id, mode);
    } else if (name === 'deck') {
      currentRoute = 'deck';
      app.innerHTML = viewDeck(d); mountDeck(d);
    } else {
      currentRoute = 'study';
      session = { deckId: id, done: 0, undo: null };
      pickNext(); renderStudy();
    }
  } else if (name === 'settings') {
    currentRoute = 'settings';
    app.innerHTML = viewSettings(); mountSettings();
  } else {
    currentRoute = 'home';
    app.innerHTML = viewHome();
  }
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

if (typeof MutationObserver !== 'undefined') {
  new MutationObserver(() => enhanceButtons(document)).observe(document.body, { childList: true, subtree: true });
}

/* ================== Анимация дождя на фоне ================== */
function initRain() {
  const canvas = $('#rain-canvas');
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0, dpr = 1, drops = [], splashes = [];
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  function makeDrop(randomY) {
    const z = Math.random(); // глубина: 0 — далеко, 1 — близко
    return {
      x: Math.random() * (w + 160) - 80,
      y: randomY ? Math.random() * h : -Math.random() * 120 - 20,
      len: 10 + z * 22,
      speed: 7 + z * 11,
      wind: -1.2 - z * 1.4,
      alpha: 0.1 + z * 0.34,
      width: 0.6 + z * 1.1,
    };
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(180, Math.max(65, Math.floor((w * h) / 11000)));
    drops = Array.from({ length: count }, () => makeDrop(true));
  }

  function frame() {
    if (!document.hidden) {
      ctx.clearRect(0, 0, w, h);
      ctx.lineCap = 'round';
      for (const d of drops) {
        ctx.strokeStyle = `rgba(147, 213, 255, ${d.alpha})`;
        ctx.lineWidth = d.width;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x + d.wind * (d.len / d.speed), d.y + d.len);
        ctx.stroke();

        d.x += d.wind;
        d.y += d.speed;
        if (d.y > h) {
          if (Math.random() < 0.22 && splashes.length < 35) {
            splashes.push({ x: d.x, y: h - 2, r: 1, maxR: 6 + Math.random() * 8, alpha: d.alpha * 0.9 });
          }
          Object.assign(d, makeDrop(false));
        }
      }
      for (let i = splashes.length - 1; i >= 0; i--) {
        const s = splashes[i];
        ctx.strokeStyle = `rgba(165, 224, 255, ${s.alpha})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(s.x, s.y, s.r, s.r * 0.32, 0, Math.PI, Math.PI * 2);
        ctx.stroke();
        s.r += 0.65;
        s.alpha -= 0.025;
        if (s.alpha <= 0 || s.r > s.maxR) splashes.splice(i, 1);
      }
    }
    if (!reduced) requestAnimationFrame(frame);
  }

  resize();
  window.addEventListener('resize', resize);
  frame();
}

window.addEventListener('hashchange', render);
if (!localStorage.getItem(STORE)) save();
render();
enhanceButtons(document);
initRain();
