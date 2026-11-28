'use strict';
/* ================== Звуки (Web Audio) и вибрация ================== */
let audioCtx = null;
function playSfx(type) {
  try {
    if (typeof db !== 'undefined' && db.settings?.haptics !== false && navigator.vibrate) {
      if (type === 'ok') navigator.vibrate(14);
      else if (type === 'bad') navigator.vibrate([24, 30, 24]);
      else if (type === 'win') navigator.vibrate([18, 25, 18, 25, 32]);
    }
    if (typeof db !== 'undefined' && db.settings?.sound === false) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    audioCtx ||= new AC();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const now = audioCtx.currentTime;
    const tone = (freq, start, dur, gain = 0.06, wave = 'sine') => {
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = wave; o.frequency.setValueAtTime(freq, now + start);
      g.gain.setValueAtTime(0.0001, now + start);
      g.gain.linearRampToValueAtTime(gain, now + start + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, now + start + dur);
      o.connect(g); g.connect(audioCtx.destination);
      o.start(now + start); o.stop(now + start + dur + 0.02);
    };
    if (type === 'ok') { tone(523.25, 0, 0.09, 0.055); tone(659.25, 0.07, 0.13, 0.055); }
    else if (type === 'bad') { tone(220, 0, 0.14, 0.05, 'triangle'); tone(175, 0.09, 0.16, 0.05, 'triangle'); }
    else if (type === 'flip') { tone(390, 0, 0.05, 0.03); }
    else if (type === 'know') { tone(587.33, 0, 0.08, 0.05); tone(880, 0.07, 0.14, 0.05); }
    else if (type === 'win') { tone(523.25, 0, 0.1, 0.06); tone(659.25, 0.09, 0.1, 0.06); tone(783.99, 0.18, 0.18, 0.065); }
  } catch { /* ignore audio errors */ }
}

/* ================== Кана → Ромадзи ================== */
const KANA_DI = {
  きゃ:'kya',きゅ:'kyu',きょ:'kyo',しゃ:'sha',しゅ:'shu',しょ:'sho',ちゃ:'cha',ちゅ:'chu',ちょ:'cho',
  にゃ:'nya',にゅ:'nyu',にょ:'nyo',ひゃ:'hya',ひゅ:'hyu',ひょ:'hyo',みゃ:'mya',みゅ:'myu',みょ:'myo',
  りゃ:'rya',りゅ:'ryu',りょ:'ryo',ぎゃ:'gya',ぎゅ:'gyu',ぎょ:'gyo',じゃ:'ja',じゅ:'ju',じょ:'jo',
  びゃ:'bya',びゅ:'byu',びょ:'byo',ぴゃ:'pya',ぴゅ:'pyu',ぴょ:'pyo',
  ふぁ:'fa',ふぃ:'fi',ふぇ:'fe',ふぉ:'fo',てぃ:'ti',でぃ:'di',うぃ:'wi',うぇ:'we',ヴぁ:'va',ヴぃ:'vi',ヴぇ:'ve',ヴぉ:'vo',
};
const KANA_ONE = {
  あ:'a',い:'i',う:'u',え:'e',お:'o',か:'ka',き:'ki',く:'ku',け:'ke',こ:'ko',
  さ:'sa',し:'shi',す:'su',せ:'se',そ:'so',た:'ta',ち:'chi',つ:'tsu',て:'te',と:'to',
  な:'na',に:'ni',ぬ:'nu',ね:'ne',の:'no',は:'ha',ひ:'hi',ふ:'fu',へ:'he',ほ:'ho',
  ま:'ma',み:'mi',む:'mu',め:'me',も:'mo',や:'ya',ゆ:'yu',よ:'yo',
  ら:'ra',り:'ri',る:'ru',れ:'re',ろ:'ro',わ:'wa',を:'o',ん:'n',
  が:'ga',ぎ:'gi',ぐ:'gu',げ:'ge',ご:'go',ざ:'za',じ:'ji',ず:'zu',ぜ:'ze',ぞ:'zo',
  だ:'da',ぢ:'ji',づ:'zu',で:'de',ど:'do',ば:'ba',び:'bi',ぶ:'bu',べ:'be',ぼ:'bo',
  ぱ:'pa',ぴ:'pi',ぷ:'pu',ぺ:'pe',ぽ:'po',ぁ:'a',ぃ:'i',ぅ:'u',ぇ:'e',ぉ:'o',ゃ:'ya',ゅ:'yu',ょ:'yo',ヴ:'vu',
};

function toHiragana(str) {
  return String(str || '').replace(/[\u30A1-\u30F6]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 0x60));
}

function kanaToRomaji(str) {
  if (!str) return '';
  const h = toHiragana(str);
  let out = '';
  for (let i = 0; i < h.length; i++) {
    const ch = h[i], next2 = h.slice(i + 1, i + 3), next1 = h[i + 1];
    if (ch === 'っ') {
      const nxt = KANA_DI[next2] || KANA_ONE[next1] || '';
      if (nxt) out += nxt[0] === 'c' ? 't' : nxt[0];
      continue;
    }
    if (ch === 'ー') {
      const last = out.slice(-1);
      if ('aeiou'.includes(last)) out += last;
      continue;
    }
    const pair = h.slice(i, i + 2);
    if (KANA_DI[pair]) { out += KANA_DI[pair]; i++; continue; }
    if (KANA_ONE[ch]) { out += KANA_ONE[ch]; continue; }
    out += ch;
  }
  return out;
}

/* ================== Тренажёр Хираганы и Катаканы ================== */
const HIRA_BASE = [
  ['あ','a'],['い','i'],['う','u'],['え','e'],['お','o'],
  ['か','ka'],['き','ki'],['く','ku'],['け','ke'],['こ','ko'],
  ['さ','sa'],['し','shi'],['す','su'],['せ','se'],['そ','so'],
  ['た','ta'],['ち','chi'],['つ','tsu'],['て','te'],['と','to'],
  ['な','na'],['に','ni'],['ぬ','nu'],['ね','ne'],['の','no'],
  ['は','ha'],['ひ','hi'],['ふ','fu'],['へ','he'],['ほ','ho'],
  ['ま','ma'],['み','mi'],['む','mu'],['め','me'],['も','mo'],
  ['や','ya'],['',''],['ゆ','yu'],['',''],['よ','yo'],
  ['ら','ra'],['り','ri'],['る','ru'],['れ','re'],['ろ','ro'],
  ['わ','wa'],['',''],['',''],['',''],['を','wo'],
  ['ん','n'],['',''],['',''],['',''],['',''],
];
const KATA_BASE = HIRA_BASE.map(([k, r]) => [k ? String.fromCharCode(k.charCodeAt(0) + 0x60) : '', r]);
const HIRA_LIST = HIRA_BASE.filter(x => x[0]);
const KATA_LIST = KATA_BASE.filter(x => x[0]);

let kanaState = { tab: 'hiragana', mode: 'table', q: null, options: [], picked: null, ok: 0, total: 0, streak: 0, rev: false };

function kanaPool() {
  if (kanaState.tab === 'katakana') return KATA_LIST;
  if (kanaState.tab === 'both') return [...HIRA_LIST, ...KATA_LIST];
  return HIRA_LIST;
}

function nextKanaQ() {
  const pool = kanaPool();
  const prev = kanaState.q?.[0];
  let item;
  do { item = pool[Math.floor(Math.random() * pool.length)]; } while (pool.length > 1 && item[0] === prev);
  const others = [];
  const used = new Set([item[1]]);
  while (others.length < 3) {
    const cand = pool[Math.floor(Math.random() * pool.length)];
    if (!used.has(cand[1])) { used.add(cand[1]); others.push(cand); }
  }
  const opts = [item, ...others].sort(() => Math.random() - 0.5);
  kanaState.q = item;
  kanaState.options = opts;
  kanaState.picked = null;
}

function renderKana() {
  const app = $('#app');
  if (!app) return;
  const isQuiz = kanaState.mode === 'quiz';
  const tabs = [['hiragana', 'Хирагана (あ)'], ['katakana', 'Катакана (ア)'], ...(isQuiz ? [['both', 'Всё вместе']] : [])];
  let body = '';
  if (!isQuiz) {
    const grid = kanaState.tab === 'katakana' ? KATA_BASE : HIRA_BASE;
    body = `
    <p class="muted">Нажмите на любой знак, чтобы услышать произношение.</p>
    <div class="kana-grid">${grid.map(([k, r]) => k
      ? `<button class="kana-cell" data-act="speak-text" data-t="${k}" data-lang="ja-JP"><b>${k}</b><span>${r}</span></button>`
      : '<div class="kana-cell empty-cell"></div>').join('')}</div>`;
  } else {
    if (!kanaState.q) nextKanaQ();
    const q = kanaState.q;
    const prompt = kanaState.rev ? q[1] : q[0];
    const acc = kanaState.total ? Math.round((kanaState.ok / kanaState.total) * 100) + '%' : '—';
    body = `
    <div class="row-between" style="margin:14px 0">
      <div class="muted">Счёт: <b>${kanaState.ok}/${kanaState.total}</b> · Точность: <b>${acc}</b>${kanaState.streak > 2 ? ` · 🔥×${kanaState.streak}` : ''}</div>
      <button class="know-btn ${kanaState.rev ? 'active' : ''}" data-act="kana-dir">${kanaState.rev ? 'Ромадзи → Кана' : 'Кана → Ромадзи'}</button>
    </div>
    <div class="flashcard game-card">
      <div class="muted">Выберите правильное чтение</div>
      <div class="q kana-big">${esc(prompt)} ${kanaState.rev ? '' : `<button class="icon-btn" data-act="speak-text" data-t="${q[0]}" data-lang="ja-JP">🔊</button>`}</div>
    </div>
    <div class="options">${kanaState.options.map((o, i) => {
      const label = kanaState.rev ? o[0] : o[1];
      let cls = '';
      if (kanaState.picked !== null) cls = o[0] === q[0] ? 'correct' : i === kanaState.picked ? 'wrong' : 'dim';
      return `<button class="opt kana-opt ${cls}" data-act="kana-pick" data-i="${i}" ${kanaState.picked !== null ? 'disabled' : ''}><kbd>${i + 1}</kbd> ${esc(label)}</button>`;
    }).join('')}</div>`;
  }

  app.innerHTML = `
  <a href="#/library/jlpt-n5" class="back">← Японский JLPT N5</a>
  <div class="row-between">
    <div>
      <h1>🇯🇵 Тренажёр каны</h1>
      <div class="muted">Азбуки Хирагана и Катакана с озвучкой и тестом</div>
    </div>
    <div class="lvl-switch">
      <button class="lvl-tab ${!isQuiz ? 'active' : ''}" data-act="kana-mode" data-m="table">Таблица</button>
      <button class="lvl-tab ${isQuiz ? 'active' : ''}" data-act="kana-mode" data-m="quiz">🎮 Тест</button>
    </div>
  </div>
  <div class="lvl-switch" style="margin-top:14px">
    ${tabs.map(([id, name]) => `<button class="lvl-tab ${kanaState.tab === id ? 'active' : ''}" data-act="kana-tab" data-t="${id}">${name}</button>`).join('')}
  </div>
  ${body}`;
  enhanceButtons(app);
}

const kanaActions = {
  'kana-tab': el => {
    kanaState.tab = el.dataset.t;
    kanaState.q = null;
    renderKana();
  },
  'kana-mode': el => {
    kanaState.mode = el.dataset.m;
    if (kanaState.mode === 'table' && kanaState.tab === 'both') kanaState.tab = 'hiragana';
    kanaState.q = null;
    renderKana();
  },
  'kana-dir': () => {
    kanaState.rev = !kanaState.rev;
    kanaState.q = null;
    renderKana();
  },
  'kana-pick': el => {
    if (kanaState.picked !== null) return;
    const i = +el.dataset.i;
    kanaState.picked = i;
    const ok = kanaState.options[i][0] === kanaState.q[0];
    kanaState.total++;
    if (ok) { kanaState.ok++; kanaState.streak++; playSfx('ok'); speak(kanaState.q[0], 'ja-JP'); }
    else { kanaState.streak = 0; playSfx('bad'); }
    renderKana();
    setTimeout(() => { if (currentRoute === 'kana' && kanaState.mode === 'quiz') { nextKanaQ(); renderKana(); } }, ok ? 650 : 1400);
  },
};
