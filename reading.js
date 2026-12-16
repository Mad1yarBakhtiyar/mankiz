'use strict';
/* ================== Чтение по уровням (A1–B2 · 80 историй + клик по слову) ================== */
let readState = { level: 'all', q: '', onlyTodo: false };
let readOpen = { id: null, showTr: false, popup: null, quizPicked: {} };

const isReadKk = () => (typeof gramLang === 'function' ? gramLang() === 'kk' : false);
const rField = (obj, ruK, kkK) => (isReadKk() && obj?.[kkK] ? obj[kkK] : (obj?.[ruK] || obj?.[kkK] || ''));

function readingData() {
  return window.MANKIZ_READING || { levels: [], stories: [] };
}
function readingDoneMap() {
  db.readingDone ||= {};
  return db.readingDone;
}
function isStoryDone(id) { return Boolean(readingDoneMap()[id]); }
function toggleStoryDone(id) {
  const m = readingDoneMap();
  if (m[id]) delete m[id]; else { m[id] = true; if (typeof addXp === 'function') onceXP("read:"+id,30); bumpDaily("dialogue",1); }
  save();
  if (typeof playSfx === 'function') playSfx(m[id] ? 'know' : 'flip');
  return Boolean(m[id]);
}
function readingDoneCount() {
  const m = readingDoneMap();
  return readingData().stories.filter(s => m[s.id]).length;
}

/* ---------- Умный словарь для клика по ЛЮБОМУ слову в тексте ---------- */
const IRREGULAR_BASE = {
  am: 'be', is: 'be', are: 'be', was: 'be', were: 'be', been: 'be',
  has: 'have', had: 'have', did: 'do', does: 'do', done: 'do',
  went: 'go', gone: 'go', saw: 'see', seen: 'see', came: 'come',
  took: 'take', taken: 'take', made: 'make', gave: 'give', given: 'give',
  got: 'get', gotten: 'get', knew: 'know', known: 'know', thought: 'think',
  found: 'find', felt: 'feel', left: 'leave', told: 'tell', kept: 'keep',
  began: 'begin', begun: 'begin', wrote: 'write', written: 'write',
  spoke: 'speak', spoken: 'speak', ran: 'run', ate: 'eat', eaten: 'eat',
  drank: 'drink', drunk: 'drink', slept: 'sleep', met: 'meet', heard: 'hear',
  understood: 'understand', bought: 'buy', brought: 'bring', caught: 'catch',
  taught: 'teach', fought: 'fight', sat: 'sit', stood: 'stand', said: 'say',
  paid: 'pay', laid: 'lay', read: 'read', led: 'lead', fed: 'feed',
  held: 'hold', lost: 'lose', won: 'win', sent: 'send', spent: 'spend',
  built: 'build', lent: 'lend', meant: 'mean', dealt: 'deal', dreamed: 'dream',
  dreamt: 'dream', learned: 'learn', learnt: 'learn', burned: 'burn',
  broke: 'break', broken: 'break', chose: 'choose', chosen: 'choose',
  drove: 'drive', driven: 'drive', fell: 'fall', fallen: 'fall',
  flew: 'fly', flown: 'fly', forgot: 'forget', forgotten: 'forget',
  forgave: 'forgive', froze: 'freeze', frozen: 'freeze', grew: 'grow',
  grown: 'grow', hid: 'hide', hidden: 'hide', rode: 'ride', ridden: 'ride',
  rang: 'ring', rung: 'ring', rose: 'rise', risen: 'rise', shook: 'shake',
  shaken: 'shake', shone: 'shine', shot: 'shoot', showed: 'show', shown: 'show',
  sang: 'sing', sung: 'sing', sank: 'sink', sunk: 'sink', stole: 'steal',
  stolen: 'steal', swam: 'swim', swum: 'swim', threw: 'throw', thrown: 'throw',
  woke: 'wake', woken: 'wake', wore: 'wear', worn: 'wear', drawn: 'draw',
  drew: 'draw', blew: 'blow', blown: 'blow', cut: 'cut', put: 'put',
  children: 'child', men: 'man', women: 'woman', people: 'person',
  feet: 'foot', teeth: 'tooth', mice: 'mouse', lives: 'life', leaves: 'leaf',
  better: 'good', best: 'good', worse: 'bad', worst: 'bad',
};

const BASIC_WORDS = {
  the: ['артикль (определённый)', 'белгілі артикль'],
  a: ['артикль (один, какой-то)', 'белгісіз артикль'],
  an: ['артикль (один, какой-то)', 'белгісіз артикль'],
  i: ['я', 'мен'], you: ['ты, вы', 'сен, сіз'], he: ['он', 'ол'], she: ['она', 'ол'],
  it: ['оно, это', 'ол, бұл'], we: ['мы', 'біз'], they: ['они', 'олар'],
  me: ['меня, мне', 'мені, маған'], him: ['его, ему', 'оны, оған'], her: ['её, ей', 'оны, оған'],
  us: ['нас, нам', 'бізді, бізге'], them: ['их, им', 'оларды, оларға'],
  my: ['мой', 'менің'], your: ['твой, ваш', 'сенің, сіздің'], his: ['его', 'оның'],
  its: ['его, её', 'оның'], our: ['наш', 'біздің'], their: ['их', 'олардың'],
  in: ['в, внутри', 'ішінде, -да/-де'], on: ['на', 'үстінде, -да/-де'], at: ['у, в, на', 'жанында, -да/-де'],
  to: ['к, в, чтобы', '-ға/-ге, үшін'], for: ['для, за, в течение', 'үшін'],
  with: ['с, вместе с', 'бірге, -мен'], from: ['из, от', '-дан/-ден'],
  by: ['у, к, с помощью', 'арқылы, жанында'], of: ['из, от (принадлежность)', '-ның/-нің'],
  and: ['и', 'және'], but: ['но', 'бірақ'], or: ['или', 'немесе'], so: ['поэтому, так', 'сондықтан, солай'],
  not: ['не', 'емес'], no: ['нет', 'жоқ'], yes: ['да', 'иә'],
  if: ['если', 'егер'], when: ['когда', 'қашан'], while: ['пока, в то время как', 'кезінде'],
  this: ['этот, эта, это', 'бұл, осы'], that: ['тот, та, то; что', 'сол, анау; ... екенін'],
  these: ['эти', 'бұлар, осылар'], those: ['те', 'солар, аналар'],
  there: ['там; имеется', 'онда; бар'], here: ['здесь', 'мұнда'],
  be: ['быть, являться', 'болу'], have: ['иметь', 'бар болу'], do: ['делать', 'істеу'],
  will: ['будет (будущее время)', 'келер шақ көмекші етістігі'],
  would: ['бы', 'шартты рай көмекші етістігі'],
  can: ['мочь, уметь', 'аламын, істей алу'], could: ['мог, мог бы', 'істей алдым'],
  should: ['следует, должен', 'тиіс, керек'], must: ['должен, обязан', 'міндетті'],
  as: ['как, так как', 'сияқты, ретінде'], than: ['чем', '-дан/-ден (салыстыру)'],
  into: ['в, внутрь', 'ішіне'], out: ['наружу, из', 'сыртқа'], up: ['вверх', 'жоғары'],
  down: ['вниз', 'төмен'], about: ['о, около', 'туралы, шамамен'],
  didn: ['не (прошедшее время)', 'өткен шақтағы болымсыз'],
  don: ['не (настоящее время)', 'осы шақтағы болымсыз'],
  doesn: ['не (он/она)', 'осы шақтағы болымсыз'],
  wasn: ['не был', 'болмады'], weren: ['не были', 'болмады'],
  couldn: ['не мог', 'алмады'], wouldn: ['не стал бы', 'істемес еді'],
  won: ['не будет / выиграл', 'болмайды / жеңді'],
};

let oxMapCache = null;
function getOxMap() {
  if (oxMapCache) return oxMapCache;
  oxMapCache = new Map();
  const list = window.MANKIZ_OXFORD?.words || [];
  for (const w of list) {
    const key = String(w[0] || '').toLowerCase().trim();
    if (key && !oxMapCache.has(key)) oxMapCache.set(key, w);
  }
  return oxMapCache;
}

function candidateStems(clean) {
  const out = [clean];
  if (IRREGULAR_BASE[clean]) out.push(IRREGULAR_BASE[clean]);
  if (clean.endsWith("'s")) out.push(clean.slice(0, -2));
  if (clean.endsWith("n't")) out.push(clean.slice(0, -3));
  if (clean.endsWith('ies') && clean.length > 4) out.push(clean.slice(0, -3) + 'y');
  if (clean.endsWith('ied') && clean.length > 4) out.push(clean.slice(0, -3) + 'y');
  if (clean.endsWith('es') && clean.length > 3) out.push(clean.slice(0, -2));
  if (clean.endsWith('s') && clean.length > 3) out.push(clean.slice(0, -1));
  if (clean.endsWith('ed') && clean.length > 4) {
    out.push(clean.slice(0, -2), clean.slice(0, -1));
    if (clean[clean.length - 3] === clean[clean.length - 4]) out.push(clean.slice(0, -3));
  }
  if (clean.endsWith('ing') && clean.length > 5) {
    const b = clean.slice(0, -3);
    out.push(b, b + 'e');
    if (b.length > 2 && b[b.length - 1] === b[b.length - 2]) out.push(b.slice(0, -1));
  }
  if (clean.endsWith('ly') && clean.length > 4) out.push(clean.slice(0, -2));
  if (clean.endsWith('er') && clean.length > 4) out.push(clean.slice(0, -2), clean.slice(0, -1));
  if (clean.endsWith('est') && clean.length > 5) out.push(clean.slice(0, -3), clean.slice(0, -2));
  return [...new Set(out.filter(Boolean))];
}

function lookupReadingWord(rawToken, story, sentenceEn) {
  const clean = String(rawToken || '').toLowerCase().replace(/^[^a-z']+|[^a-z']+$/gi, '');
  if (!clean) return null;
  const stems = candidateStems(clean);

  // 1. Словарь самой истории (поддерживает RU и ҚАЗ!)
  const gl = story?.glossary || [];
  for (const st of stems) {
    const hit = gl.find(g => g.w.toLowerCase() === st || g.w.toLowerCase().split(/\s+/).includes(st));
    if (hit) {
      return {
        word: hit.w, surface: rawToken.replace(/^[^a-zA-Z']+|[^a-zA-Z']+$/g, ''),
        pos: hit.pos || '', ru: hit.ru, kk: hit.kk || hit.ru, ex: sentenceEn || '',
      };
    }
  }

  // 2. Oxford 3000 (3,000 слов)
  const ox = getOxMap();
  for (const st of stems) {
    const hit = ox.get(st);
    if (hit) {
      return {
        word: hit[0], surface: rawToken.replace(/^[^a-zA-Z']+|[^a-zA-Z']+$/g, ''),
        pos: hit[1] || '', ru: hit[4], kk: hit[4], ex: sentenceEn || hit[5] || '',
      };
    }
  }

  // 3. Базовые служебные слова
  for (const st of stems) {
    if (BASIC_WORDS[st]) {
      return {
        word: st, surface: rawToken.replace(/^[^a-zA-Z']+|[^a-zA-Z']+$/g, ''),
        pos: '', ru: BASIC_WORDS[st][0], kk: BASIC_WORDS[st][1], ex: sentenceEn || '',
      };
    }
  }

  return {
    word: clean, surface: rawToken.replace(/^[^a-zA-Z']+|[^a-zA-Z']+$/g, ''),
    pos: '', ru: '', kk: '', ex: sentenceEn || '',
  };
}

function getReadingDeck() {
  const key = 'reading-vocab:en-US';
  let d = db.decks.find(x => x.sourceKey === key);
  if (!d) {
    d = { id: uid(), name: '📖 Слова из чтения (EN)', lang: 'en-US', direction: 'forward', sourceKey: key, created: Date.now() };
    db.decks.push(d);
    save();
  }
  return d;
}

function isWordInReadingDeck(word) {
  const w = String(word || '').trim().toLowerCase();
  const d = db.decks.find(x => x.sourceKey === 'reading-vocab:en-US');
  return Boolean(d && deckCards(d.id).some(c => c.front.toLowerCase() === w));
}

function addReadingWordToDeck(info) {
  if (!info || !info.word) return false;
  const d = getReadingDeck();
  const w = info.word.trim();
  if (deckCards(d.id).some(c => c.front.toLowerCase() === w.toLowerCase())) return false;
  const tr = isReadKk() && info.kk ? info.kk : (info.ru || w);
  const card = newCard(d.id, w, tr, info.ex || '', info.pos || '', '');
  db.cards.push(card);
  save();
  return true;
}

/* ---------- 1. Каталог историй (#/reading) ---------- */
function renderReadingList() {
  const app = $('#app');
  const data = readingData();
  const stories = data.stories || [];
  const levels = data.levels || [];
  const total = stories.length;
  const done = readingDoneCount();
  const pct = total ? Math.round((done / total) * 100) : 0;

  app.innerHTML = `
  <a href="#/library" class="back">← ${esc(t('nav_library'))}</a>
  <div class="row-between">
    <div>
      <h1>${esc(t('read_title'))}</h1>
      <div class="muted">${esc(t('read_sub', { n: total }))}</div>
    </div>
    ${typeof grLangToggleHtml === 'function' ? grLangToggleHtml() : ''}
  </div>

  <section class="goal-card gr-hero">
    <div class="goal-head">
      <div>
        <div class="goal-title">📖 ${t('read_progress', { done, total, pct })}</div>
        <div class="muted">${esc(t('read_tip'))}</div>
      </div>
      ${db.decks.find(x => x.sourceKey === 'reading-vocab:en-US')
        ? `<a class="btn primary" href="#/deck/${db.decks.find(x => x.sourceKey === 'reading-vocab:en-US').id}">${esc(t('read_my_words'))}</a>`
        : ''}
    </div>
    <div class="goal-bar"><div style="width:${pct}%"></div></div>
  </section>

  <div class="gr-filters">
    <div class="gr-cats">
      <button class="lvl-tab ${readState.level === 'all' ? 'active' : ''}" data-act="read-lvl" data-lvl="all">${esc(t('all_filter', { n: total }))}</button>
      ${levels.map(lv => {
        const cnt = stories.filter(s => s.level === lv.id).length;
        const lbl = `${lv.id} · ${isReadKk() && lv.shortKk ? lv.shortKk : lv.short}`;
        return `<button class="lvl-tab ${readState.level === lv.id ? 'active' : ''}" data-act="read-lvl" data-lvl="${esc(lv.id)}">${esc(lbl)} (${cnt})</button>`;
      }).join('')}
    </div>
    <div class="gr-search-row">
      <input id="read-search" placeholder="${esc(t('read_search_ph'))}" value="${esc(readState.q)}">
      <button class="btn small ${readState.onlyTodo ? 'primary' : ''}" data-act="read-todo">${esc(readState.onlyTodo ? t('gr_only_todo_on') : t('gr_only_todo'))}</button>
    </div>
  </div>

  <div id="read-grid" class="gr-grid"></div>`;

  const inp = $('#read-search');
  if (inp) inp.oninput = () => { readState.q = inp.value; drawReadingCards(); };
  drawReadingCards();
  enhanceButtons(app);
}

function drawReadingCards() {
  const box = $('#read-grid');
  if (!box) return;
  const stories = readingData().stories || [];
  const q = (readState.q || '').trim().toLowerCase();
  const list = stories.filter(s => {
    if (readState.level !== 'all' && s.level !== readState.level) return false;
    if (readState.onlyTodo && isStoryDone(s.id)) return false;
    if (!q) return true;
    return (s.title || '').toLowerCase().includes(q)
      || (s.titleRu || '').toLowerCase().includes(q)
      || (s.titleKk || '').toLowerCase().includes(q)
      || String(s.id) === q;
  });

  box.innerHTML = list.length ? list.map(s => {
    const done = isStoryDone(s.id);
    const wordsCount = (s.paragraphs || []).map(p => p.en).join(' ').split(/\s+/).filter(Boolean).length;
    return `
    <a class="gr-card ${done ? 'is-done' : ''}" href="#/reading/${s.id}">
      <div class="gr-card-top">
        <span class="gr-num">${esc(s.icon || '📖')} #${s.id}</span>
        <span class="badge ${done ? 'review' : 'new'}">${done ? esc(t('read_done_badge')) : esc(s.level)}</span>
      </div>
      <div class="gr-jp">${esc(s.title)}</div>
      <div class="gr-meaning">${esc(rField(s, 'titleRu', 'titleKk'))}</div>
      <div class="muted" style="font-size:.78rem;margin-top:4px">~${wordsCount} words · ${(s.glossary || []).length} key words</div>
    </a>`;
  }).join('') : `<div class="empty" style="grid-column:1/-1">${esc(t('nothing_found'))}</div>`;
}

/* ---------- 2. Интерактивная читалка одной истории (#/reading/:id) ---------- */
function renderReadingStory(id) {
  const app = $('#app');
  const stories = readingData().stories || [];
  const idx = stories.findIndex(s => s.id === Number(id));
  if (idx < 0) { location.hash = '#/reading'; return; }
  const s = stories[idx];
  const prev = stories[idx - 1];
  const next = stories[idx + 1];
  if (readOpen.id !== s.id) {
    readOpen = { id: s.id, showTr: false, popup: null, quizPicked: {} };
  }
  const done = isStoryDone(s.id);
  const fullEn = (s.paragraphs || []).map(p => p.en).join(' ');

  const renderParagraph = (p, pi) => {
    const tokens = p.en.split(/(\s+)/).map(tok => {
      if (!tok.trim()) return tok;
      const clean = tok.toLowerCase().replace(/^[^a-z']+|[^a-z']+$/gi, '');
      const isSelected = readOpen.popup && readOpen.popup.surface?.toLowerCase() === clean;
      const inStudy = clean && isWordInReadingDeck(clean);
      const cls = `read-word${isSelected ? ' active' : ''}${inStudy ? ' saved' : ''}`;
      return `<button type="button" class="${cls}" data-act="read-word" data-id="${s.id}" data-pi="${pi}" data-w="${esc(tok)}">${esc(tok)}</button>`;
    }).join('');
    return `
    <div class="read-para">
      <div class="read-para-en">
        <div class="read-para-text">${tokens}</div>
        <button class="icon-btn read-para-spk" data-act="speak-text" data-t="${esc(p.en)}" data-lang="en-US" title="🔊">🔊</button>
      </div>
      ${readOpen.showTr ? `<div class="read-para-tr">${isReadKk() ? '🇰🇿' : '🇷🇺'} ${esc(rField(p, 'ru', 'kk'))}</div>` : ''}
    </div>`;
  };

  const pop = readOpen.popup;
  const popSaved = pop ? isWordInReadingDeck(pop.word) : false;
  const popKnown = pop ? isWordKnown('en-US', pop.word) : false;
  const popTr = pop ? (isReadKk() && pop.kk ? pop.kk : pop.ru) : '';
  const popupHtml = pop ? `
  <div class="read-popup" id="read-popup">
    <div class="read-popup-top">
      <div class="read-popup-word">
        <b>${esc(pop.word)}</b>
        ${pop.pos ? `<span class="meta-pill">${esc(pop.pos)}</span>` : ''}
        <button class="icon-btn" data-act="speak-text" data-t="${esc(pop.word)}" data-lang="en-US" title="🔊">🔊</button>
      </div>
      <button class="icon-btn" data-act="read-popup-close" title="✕">✕</button>
    </div>
    <div class="read-popup-tr">${popTr ? esc(popTr) : esc(t('read_no_tr'))}</div>
    <div class="read-popup-actions">
      <button class="btn small ${popSaved ? '' : 'primary'}" data-act="read-study-word">${popSaved ? esc(t('read_in_study')) : esc(t('read_study_btn'))}</button>
      <button class="btn small ${popKnown ? 'primary' : ''}" data-act="read-know-word">${popKnown ? '✓ ' + esc(t('nav_known')) : esc(t('know_btn'))}</button>
    </div>
  </div>` : '';

  app.innerHTML = `
  <div class="study-top">
    <a href="#/reading" class="back">← ${esc(t('read_all'))}</a>
    <div class="muted">${esc(s.level)} · #${s.id} / ${stories.length}</div>
  </div>

  <div class="panel read-story-head">
    <div class="row-between">
      <div>
        <h1 style="margin:0">${esc(s.icon || '📖')} ${esc(s.title)}</h1>
        <div class="muted">${esc(rField(s, 'titleRu', 'titleKk'))} · ${esc(s.level)}</div>
      </div>
      <div class="btns">
        ${typeof grLangToggleHtml === 'function' ? grLangToggleHtml() : ''}
        <button class="btn small ${done ? 'primary' : ''}" data-act="read-toggle-done" data-id="${s.id}">${esc(done ? t('read_done_badge') : t('read_mark_done'))}</button>
      </div>
    </div>

    <div class="read-toolbar">
      <button class="btn small" data-act="speak-text" data-t="${esc(fullEn)}" data-lang="en-US">🔊 ${esc(t('read_listen'))}</button>
      <button class="btn small" data-act="read-listen-slow" data-id="${s.id}">🐢 0.75×</button>
      <button class="btn small ${readOpen.showTr ? 'primary' : ''}" data-act="read-toggle-tr">👁 ${esc(readOpen.showTr ? t('read_hide_tr') : t('read_show_tr'))}</button>
    </div>
    <div class="muted" style="font-size:.82rem;margin-top:8px">👆 ${esc(t('read_tap_hint'))}</div>
  </div>

  ${popupHtml}

  <article class="panel read-article">
    ${(s.paragraphs || []).map(renderParagraph).join('')}
  </article>

  <div class="panel" style="margin-top:16px">
    <div class="row-between" style="margin-bottom:12px">
      <h3 style="margin:0">📚 ${esc(t('read_glossary'))} (${(s.glossary || []).length})</h3>
      <button class="btn small primary" data-act="read-add-all" data-id="${s.id}">${esc(t('read_add_all'))}</button>
    </div>
    <div class="lib-word-list">
      ${(s.glossary || []).map((g, gi) => {
        const saved = isWordInReadingDeck(g.w);
        return `
        <div class="lib-word-card ${saved ? 'is-known' : ''}">
          <div class="lib-word-head">
            <div class="lib-word-main">
              <span class="lib-w">${esc(g.w)}</span>
              ${g.pos ? `<span class="meta-pill">${esc(g.pos)}</span>` : ''}
              <button class="icon-btn" data-act="speak-text" data-t="${esc(g.w)}" data-lang="en-US">🔊</button>
            </div>
            <div class="lib-word-right">
              <div class="lib-ru">${esc(rField(g, 'ru', 'kk'))}</div>
              <button class="know-btn ${saved ? 'active' : ''}" data-act="read-add-gl" data-id="${s.id}" data-gi="${gi}">${saved ? esc(t('read_in_study')) : esc(t('read_study_btn'))}</button>
            </div>
          </div>
        </div>`;
      }).join('')}
    </div>
  </div>

  ${(s.quiz || []).length ? `
  <div class="panel" style="margin-top:16px">
    <h3 style="margin:0 0 12px">🎯 ${esc(t('read_quiz'))}</h3>
    ${s.quiz.map((q, qi) => {
      const picked = readOpen.quizPicked[qi];
      const answered = picked !== undefined;
      return `
      <div class="read-q-block">
        <div class="gr-quiz-q" style="font-size:1.05rem">${qi + 1}. ${esc(q.q)}</div>
        <div class="options">
          ${q.opts.map((opt, oi) => {
            let cls = '';
            if (answered) cls = oi === q.ans ? 'correct' : oi === picked ? 'wrong' : 'dim';
            return `<button class="opt ${cls}" data-act="read-q-pick" data-id="${s.id}" data-qi="${qi}" data-oi="${oi}" ${answered ? 'disabled' : ''}>${esc(opt)}</button>`;
          }).join('')}
        </div>
      </div>`;
    }).join('')}
  </div>` : ''}

  <div class="gr-nav-bottom">
    ${prev ? `<a class="btn" href="#/reading/${prev.id}">← #${prev.id} ${esc(prev.title)}</a>` : '<span></span>'}
    ${next ? `<a class="btn primary" href="#/reading/${next.id}">#${next.id} ${esc(next.title)} →</a>` : `<a class="btn primary" href="#/reading">${esc(t('read_all'))} →</a>`}
  </div>`;
  enhanceButtons(app);
}

const readingActions = {
  'read-lvl': el => { readState.level = el.dataset.lvl; renderReadingList(); },
  'read-todo': () => { readState.onlyTodo = !readState.onlyTodo; renderReadingList(); },
  'read-toggle-done': el => {
    const id = Number(el.dataset.id);
    const v = toggleStoryDone(id);
    toast(v ? t('read_done_badge') : '↩');
    renderReadingStory(id);
  },
  'read-toggle-tr': () => {
    readOpen.showTr = !readOpen.showTr;
    renderReadingStory(readOpen.id);
  },
  'read-listen-slow': el => {
    const s = readingData().stories.find(x => x.id === Number(el.dataset.id));
    if (s) speak((s.paragraphs || []).map(p => p.en).join(' '), 'en-US', 0.75);
  },
  'read-word': el => {
    const s = readingData().stories.find(x => x.id === Number(el.dataset.id));
    if (!s) return;
    if (readOpen.id !== s.id) readOpen = { id: s.id, showTr: false, popup: null, quizPicked: {} };
    const pi = Number(el.dataset.pi);
    const para = s.paragraphs?.[pi]?.en || '';
    const info = lookupReadingWord(el.dataset.w, s, para);
    if (!info) return;
    readOpen.popup = info;
    speak(info.word, 'en-US');
    renderReadingStory(s.id);
  },
  'read-popup-close': () => {
    readOpen.popup = null;
    renderReadingStory(readOpen.id);
  },
  'read-study-word': () => {
    if (!readOpen.popup) return;
    const ok = addReadingWordToDeck(readOpen.popup);
    if (typeof playSfx === 'function') playSfx(ok ? 'ok' : 'flip');
    toast(ok ? `«${readOpen.popup.word}» → 📖 Слова из чтения` : t('read_in_study'));
    renderReadingStory(readOpen.id);
  },
  'read-know-word': () => {
    if (!readOpen.popup) return;
    const p = readOpen.popup;
    const tr = isReadKk() && p.kk ? p.kk : (p.ru || p.word);
    if (isWordKnown('en-US', p.word)) {
      unmarkWordKnown('en-US', p.word);
      toast(`«${p.word}» ↩`);
    } else {
      markWordKnown('en-US', p.word, tr, p.pos, p.ex, '');
      if (typeof playSfx === 'function') playSfx('know');
      toast(`«${p.word}» ✓`);
    }
    renderReadingStory(readOpen.id);
  },
  'read-add-gl': el => {
    const s = readingData().stories.find(x => x.id === Number(el.dataset.id));
    const g = s?.glossary?.[Number(el.dataset.gi)];
    if (!g) return;
    const ok = addReadingWordToDeck({ word: g.w, pos: g.pos, ru: g.ru, kk: g.kk, ex: s.paragraphs?.[0]?.en || '' });
    if (typeof playSfx === 'function') playSfx(ok ? 'ok' : 'flip');
    toast(ok ? `«${g.w}» → 📖 Слова из чтения` : t('read_in_study'));
    renderReadingStory(s.id);
  },
  'read-add-all': el => {
    const s = readingData().stories.find(x => x.id === Number(el.dataset.id));
    if (!s) return;
    let n = 0;
    (s.glossary || []).forEach(g => {
      if (addReadingWordToDeck({ word: g.w, pos: g.pos, ru: g.ru, kk: g.kk, ex: s.paragraphs?.[0]?.en || '' })) n++;
    });
    if (typeof playSfx === 'function') playSfx('know');
    toast(n ? `Добавлено в «📖 Слова из чтения»: ${n}` : t('read_in_study'));
    renderReadingStory(s.id);
  },
  'read-q-pick': el => {
    const qi = Number(el.dataset.qi), oi = Number(el.dataset.oi), id = Number(el.dataset.id);
    if (readOpen.quizPicked[qi] !== undefined) return;
    readOpen.quizPicked[qi] = oi;
    const s = readingData().stories.find(x => x.id === id);
    const q = s?.quiz?.[qi];
    if (q && typeof playSfx === 'function') playSfx(oi === q.ans ? 'ok' : 'bad');
    renderReadingStory(id);
  },
};
