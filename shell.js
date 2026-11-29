'use strict';
/* ================== MankiZ Shell: навигация, дашборд, колоды, хаб «Учиться» ================== */

/* ---------- Дополнительные строки интерфейса (4 языка) ---------- */
(function extendI18n() {
  if (typeof I18N === 'undefined') return;
  const add = {
    ru: {
      nav_dash: 'Главная', nav_decks: 'Колоды', nav_learn: 'Учиться', nav_reading: 'Чтение', nav_songs: 'Песни', nav_grammar: 'Грамматика',
      nav_sec_main: 'Обучение', nav_sec_practice: 'Практика', nav_sec_me: 'Профиль',
      hello_morning: 'Доброе утро', hello_day: 'Добрый день', hello_evening: 'Добрый вечер', hello_night: 'Доброй ночи',
      dash_due: 'Сегодня к повторению: <b>{n}</b> карточек',
      dash_nodue: 'На сегодня всё повторено — самое время почитать или послушать песню 🎧',
      dash_start: '▶ Начать повторение',
      dash_goal: 'цель дня',
      dash_streak: 'дней подряд', dash_acc: 'точность', dash_known: 'знаю слов', dash_read: 'историй',
      dash_reco: 'Рекомендуем сегодня',
      dash_reco_read: 'Чтение', dash_reco_gram: 'Грамматика', dash_reco_song: 'Песня',
      dash_go: 'Открыть →',
      dash_sections: 'Все разделы',
      dash_decks: 'Мои колоды', dash_all_decks: 'Все колоды →',
      dash_activity: 'Активность за 14 дней',
      tile_decks: 'Мои колоды', tile_decks_d: 'Anki, Quizlet и 13 игр',
      tile_oxford: 'Oxford 3000', tile_oxford_d: '3000 слов · A1–B2',
      tile_jlpt: 'JLPT N5', tile_jlpt_d: '765 японских слов',
      tile_read: 'Чтение', tile_read_d: '80 историй · A1–B2',
      tile_songs: 'Песни', tile_songs_d: 'The Weeknd, Tame Impala',
      tile_gr_en: 'Грамматика EN', tile_gr_en_d: '80 уроков · A1–B2',
      tile_gr_jp: 'Грамматика N5', tile_gr_jp_d: '80 уроков японского',
      tile_kana: 'Кана', tile_kana_d: 'Хирагана и катакана',
      tile_known: 'Знаю', tile_known_d: 'Выученные слова',
      learn_title: 'Учиться', learn_sub: 'Все курсы и тренажёры Zere Aldar Kose в одном месте',
      learn_dicts: '📚 Словари', learn_practice: '🎧 Практика', learn_grammar: '📐 Грамматика', learn_alpha: 'あ Японская азбука',
      decks_title: 'Мои колоды', decks_sub: 'Ваши колоды, интервальные повторения и игры',
      decks_empty: 'Пока нет колод — создайте свою или добавьте тему из библиотеки',
      done_of: '{done} из {total}',
    },
    kk: {
      nav_dash: 'Басты бет', nav_decks: 'Колодалар', nav_learn: 'Оқу', nav_reading: 'Оқылым', nav_songs: 'Әндер', nav_grammar: 'Грамматика',
      nav_sec_main: 'Оқу', nav_sec_practice: 'Тәжірибе', nav_sec_me: 'Профиль',
      hello_morning: 'Қайырлы таң', hello_day: 'Қайырлы күн', hello_evening: 'Қайырлы кеш', hello_night: 'Қайырлы түн',
      dash_due: 'Бүгін қайталау керек: <b>{n}</b> карточка',
      dash_nodue: 'Бүгінгі қайталау аяқталды — оқиға оқып немесе ән тыңдауға уақыт 🎧',
      dash_start: '▶ Қайталауды бастау',
      dash_goal: 'күндік мақсат',
      dash_streak: 'күн қатарынан', dash_acc: 'дәлдік', dash_known: 'білетін сөз', dash_read: 'оқиға',
      dash_reco: 'Бүгінге ұсыныс',
      dash_reco_read: 'Оқылым', dash_reco_gram: 'Грамматика', dash_reco_song: 'Ән',
      dash_go: 'Ашу →',
      dash_sections: 'Барлық бөлімдер',
      dash_decks: 'Менің колодаларым', dash_all_decks: 'Барлық колодалар →',
      dash_activity: 'Соңғы 14 күн',
      tile_decks: 'Колодалар', tile_decks_d: 'Anki, Quizlet және 13 ойын',
      tile_oxford: 'Oxford 3000', tile_oxford_d: '3000 сөз · A1–B2',
      tile_jlpt: 'JLPT N5', tile_jlpt_d: '765 жапон сөзі',
      tile_read: 'Оқылым', tile_read_d: '80 оқиға · A1–B2',
      tile_songs: 'Әндер', tile_songs_d: 'The Weeknd, Tame Impala',
      tile_gr_en: 'Ағылшын грамматикасы', tile_gr_en_d: '80 сабақ · A1–B2',
      tile_gr_jp: 'N5 грамматикасы', tile_gr_jp_d: '80 жапон сабағы',
      tile_kana: 'Кана', tile_kana_d: 'Хирагана мен катакана',
      tile_known: 'Білемін', tile_known_d: 'Меңгерілген сөздер',
      learn_title: 'Оқу', learn_sub: 'Zere Aldar Kose курстары мен тренажёрлары бір жерде',
      learn_dicts: '📚 Сөздіктер', learn_practice: '🎧 Тәжірибе', learn_grammar: '📐 Грамматика', learn_alpha: 'あ Жапон әліпбиі',
      decks_title: 'Менің колодаларым', decks_sub: 'Колодалар, аралық қайталау және ойындар',
      decks_empty: 'Әзірге колода жоқ — өзіңіз жасаңыз немесе кітапханадан тақырып қосыңыз',
      done_of: '{done} / {total}',
    },
    en: {
      nav_dash: 'Home', nav_decks: 'Decks', nav_learn: 'Learn', nav_reading: 'Reading', nav_songs: 'Songs', nav_grammar: 'Grammar',
      nav_sec_main: 'Study', nav_sec_practice: 'Practice', nav_sec_me: 'Profile',
      hello_morning: 'Good morning', hello_day: 'Good afternoon', hello_evening: 'Good evening', hello_night: 'Good night',
      dash_due: 'Due today: <b>{n}</b> cards',
      dash_nodue: 'All caught up for today — perfect time to read a story or play a song 🎧',
      dash_start: '▶ Start review',
      dash_goal: 'daily goal',
      dash_streak: 'day streak', dash_acc: 'accuracy', dash_known: 'known words', dash_read: 'stories',
      dash_reco: 'Picked for you today',
      dash_reco_read: 'Reading', dash_reco_gram: 'Grammar', dash_reco_song: 'Song',
      dash_go: 'Open →',
      dash_sections: 'All sections',
      dash_decks: 'My decks', dash_all_decks: 'All decks →',
      dash_activity: '14-day activity',
      tile_decks: 'My decks', tile_decks_d: 'Anki, Quizlet & 13 games',
      tile_oxford: 'Oxford 3000', tile_oxford_d: '3000 words · A1–B2',
      tile_jlpt: 'JLPT N5', tile_jlpt_d: '765 Japanese words',
      tile_read: 'Reading', tile_read_d: '80 stories · A1–B2',
      tile_songs: 'Songs', tile_songs_d: 'The Weeknd, Tame Impala',
      tile_gr_en: 'English Grammar', tile_gr_en_d: '80 lessons · A1–B2',
      tile_gr_jp: 'N5 Grammar', tile_gr_jp_d: '80 Japanese lessons',
      tile_kana: 'Kana', tile_kana_d: 'Hiragana & Katakana',
      tile_known: 'Known', tile_known_d: 'Words you know',
      learn_title: 'Learn', learn_sub: 'Every Zere Aldar Kose course and trainer in one place',
      learn_dicts: '📚 Vocabulary', learn_practice: '🎧 Practice', learn_grammar: '📐 Grammar', learn_alpha: 'あ Japanese alphabet',
      decks_title: 'My Decks', decks_sub: 'Your decks, spaced repetition & games',
      decks_empty: 'No decks yet — create one or add a topic from the library',
      done_of: '{done} of {total}',
    },
    ja: {
      nav_dash: 'ホーム', nav_decks: 'デッキ', nav_learn: '学ぶ', nav_reading: 'リーディング', nav_songs: '洋楽', nav_grammar: '文法',
      nav_sec_main: '学習', nav_sec_practice: '実践', nav_sec_me: 'プロフィール',
      hello_morning: 'おはようございます', hello_day: 'こんにちは', hello_evening: 'こんばんは', hello_night: 'おやすみなさい',
      dash_due: '今日の復習：<b>{n}</b>枚',
      dash_nodue: '今日の復習は完了！ストーリーを読んだり曲を聴いたりしましょう 🎧',
      dash_start: '▶ 復習を始める',
      dash_goal: '今日の目標',
      dash_streak: '日連続', dash_acc: '正答率', dash_known: '既知の単語', dash_read: '読了',
      dash_reco: '今日のおすすめ',
      dash_reco_read: 'リーディング', dash_reco_gram: '文法', dash_reco_song: '曲',
      dash_go: '開く →',
      dash_sections: 'すべてのセクション',
      dash_decks: 'マイデッキ', dash_all_decks: 'すべてのデッキ →',
      dash_activity: '過去14日間',
      tile_decks: 'マイデッキ', tile_decks_d: 'Anki・Quizlet・13ゲーム',
      tile_oxford: 'Oxford 3000', tile_oxford_d: '3000語 · A1–B2',
      tile_jlpt: 'JLPT N5', tile_jlpt_d: '日本語765語',
      tile_read: 'リーディング', tile_read_d: '80話 · A1–B2',
      tile_songs: '洋楽', tile_songs_d: 'The Weeknd・Tame Impala',
      tile_gr_en: '英語文法', tile_gr_en_d: '80レッスン · A1–B2',
      tile_gr_jp: 'N5文法', tile_gr_jp_d: '日本語80レッスン',
      tile_kana: 'かな', tile_kana_d: 'ひらがな・カタカナ',
      tile_known: '既知', tile_known_d: '覚えた単語',
      learn_title: '学ぶ', learn_sub: 'Zere Aldar Koseのすべてのコースとトレーナー',
      learn_dicts: '📚 単語帳', learn_practice: '🎧 実践', learn_grammar: '📐 文法', learn_alpha: 'あ かな',
      decks_title: 'マイデッキ', decks_sub: 'デッキ・間隔反復・ゲーム',
      decks_empty: 'デッキがありません。作成するかライブラリから追加しましょう',
      done_of: '{done} / {total}',
    },
  };
  for (const [lang, dict] of Object.entries(add)) Object.assign(I18N[lang] ||= {}, dict);
})();

/* ---------- Иконки (лёгкие SVG в стиле Lucide) ---------- */
const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9.5 21v-6h5v6"/>',
  decks: '<rect x="3" y="7" width="14" height="14" rx="2.5"/><path d="M7 3h11.5A2.5 2.5 0 0 1 21 5.5V17"/>',
  learn: '<path d="M12 3 2 8l10 5 10-5-10-5Z"/><path d="M6 10.5V16c0 1.7 2.7 3 6 3s6-1.3 6-3v-5.5"/>',
  reading: '<path d="M2 5.5A1.5 1.5 0 0 1 3.5 4H9a3 3 0 0 1 3 3v13a2.5 2.5 0 0 0-2.5-2.5H3.5A1.5 1.5 0 0 1 2 16Z"/><path d="M22 5.5A1.5 1.5 0 0 0 20.5 4H15a3 3 0 0 0-3 3v13a2.5 2.5 0 0 1 2.5-2.5h6a1.5 1.5 0 0 0 1.5-1.5Z"/>',
  songs: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
  grammar: '<path d="M4 20h16"/><path d="m6 16 6-12 6 12"/><path d="M8.5 11h7"/>',
  known: '<circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.8 2.8L16.5 9.5"/>',
  profile: '<circle cx="12" cy="8" r="4"/><path d="M5 20a7 7 0 0 1 14 0"/>',
  mistakes: '<circle cx="12" cy="12" r="9"/><path d="M12 8v5"/><circle cx="12" cy="16.5" r=".7" fill="currentColor"/>',
  test: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/>',
  flame: '<path d="M12 22c4 0 7-2.8 7-7 0-3.5-2.2-5.6-3.6-7.4-.6 1.6-1.6 2.6-2.9 3C12.9 7.4 11.2 4.6 8.5 2c.2 3.1-1.5 5-2.9 6.9A8.3 8.3 0 0 0 5 15c0 4.2 3 7 7 7Z"/>',
};
const icon = (name, cls = '') => `<svg class="ico ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;

/* ---------- Навигация ---------- */
function navKeyFor(name) {
  if (!name) return 'home';
  if (['decks', 'deck', 'study', 'play', 'quizlet'].includes(name)) return 'decks';
  if (['library', 'kana', 'kanji', 'triage'].includes(name)) return 'learn';
  if (name === 'reading' || name === 'jp-reading') return 'reading';
  if (name === 'songs') return 'songs';
  if (name === 'grammar') return 'grammar';
  if (name === 'mistakes') return 'mistakes';
  if (name === 'profile') return 'profile';
  if (name === 'test') return 'test';
  if (name === 'known') return 'known';
  if (name === 'settings') return 'settings';
  return 'home';
}

function renderNav(activeKey) {
  const side = $('#side-nav');
  const mob = $('#mobile-nav');
  const mistCnt = typeof totalMistakesCount === 'function' ? totalMistakesCount() : 0;
  const groups = [
    [null, [['home', '#/', 'nav_dash'], ['decks', '#/decks', 'nav_decks'], ['learn', '#/library', 'nav_learn']]],
    ['nav_sec_practice', [['reading', '#/reading', 'nav_reading'], ['songs', '#/songs', 'nav_songs'], ['grammar', '#/grammar', 'nav_grammar']]],
    ['nav_sec_me', [
      ['profile', '#/profile', 'Профиль'],
      ['mistakes', '#/mistakes', mistCnt ? `Ошибки (${mistCnt})` : 'Ошибки'],
      ['test', '#/test', 'Тест уровня'],
      ['known', '#/known', 'nav_known'],
      ['settings', '#/settings', 'nav_settings'],
    ]],
  ];
  const lbl = k => (I18N[uiLang()]?.[k] || I18N.ru?.[k] || k);
  if (side && side.innerHTML !== undefined) {
    side.innerHTML = groups.map(([title, items]) => `
      ${title ? `<div class="side-sec">${esc(t(title))}</div>` : ''}
      ${items.map(([key, href, label]) => `
        <a href="${href}" class="side-link ${activeKey === key ? 'active' : ''}">${icon(key)}<span>${esc(lbl(label))}</span></a>`).join('')}
    `).join('');
  }
  if (mob && mob.innerHTML !== undefined) {
    const learnActive = ['learn', 'reading', 'songs', 'grammar', 'test'].includes(activeKey);
    const profActive = ['profile', 'mistakes', 'known'].includes(activeKey);
    const mItems = [
      ['home', '#/', 'nav_dash', activeKey === 'home'],
      ['decks', '#/decks', 'nav_decks', activeKey === 'decks'],
      ['learn', '#/library', 'nav_learn', learnActive],
      ['profile', '#/profile', 'Профиль', profActive],
      ['settings', '#/settings', 'nav_more', activeKey === 'settings'],
    ];
    mob.innerHTML = mItems.map(([key, href, label, on]) =>
      `<a href="${href}" class="${on ? 'active' : ''}">${icon(key)}<span>${esc(lbl(label))}</span></a>`).join('');
  }
  const st = typeof streak === 'function' ? streak() : 0;
  const rk = typeof userRank === 'function' ? userRank() : { lvl: 1, xp: 0, icon: '🌱' };
  const sideStreak = $('#side-streak');
  if (sideStreak && sideStreak.innerHTML !== undefined) {
    sideStreak.href = '#/profile';
    sideStreak.innerHTML = `${icon('flame', 'flame')}<div><b>${st} · ${rk.xp} XP</b><span>Ур. ${rk.lvl} · ${esc(t('dash_streak'))}</span></div>`;
  }
  const topStreak = $('#top-streak');
  if (topStreak && topStreak.innerHTML !== undefined) {
    topStreak.innerHTML = `${icon('flame', 'flame')}<b>${st}</b>`;
  }
}

/* ---------- Общие блоки ---------- */
function pageHead(title, sub, right = '') {
  return `
  <header class="page-head">
    <div class="page-head-txt">
      <h1>${title}</h1>
      ${sub ? `<p class="muted">${sub}</p>` : ''}
    </div>
    ${right ? `<div class="page-head-right">${right}</div>` : ''}
  </header>`;
}

function hubTile({ href, emoji, title, desc, tone = 't1', meta = '', pct = null }) {
  return `
  <a class="hub-tile ${tone}" href="${href}">
    <div class="hub-tile-top">
      <div class="hub-tile-ic">${emoji}</div>
      ${meta ? `<span class="hub-tile-meta">${esc(meta)}</span>` : ''}
    </div>
    <div class="hub-tile-body">
      <b>${esc(title)}</b>
      <span>${esc(desc)}</span>
    </div>
    ${pct !== null ? `<div class="hub-tile-bar"><div style="width:${Math.max(0, Math.min(100, pct))}%"></div></div>` : ''}
  </a>`;
}

function sectionTiles() {
  const rd = typeof readingData === 'function' ? readingData() : { stories: [] };
  const rDone = typeof readingDoneCount === 'function' ? readingDoneCount() : 0;
  const enTot = typeof grammarCourseData === 'function' ? grammarCourseData('en').lessons.length : 0;
  const jpTot = typeof grammarCourseData === 'function' ? grammarCourseData('jp').lessons.length : 0;
  const enDone = typeof grammarDoneCount === 'function' ? grammarDoneCount('en') : 0;
  const jpDone = typeof grammarDoneCount === 'function' ? grammarDoneCount('jp') : 0;
  const songs = typeof allSongs === 'function' ? allSongs() : [];
  const sDone = songs.filter(s => typeof isSongDone === 'function' && isSongDone(s.id)).length;
  const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
  const kDone = Object.keys(db.kanjiDone || {}).length;
  const jpRDone = Object.keys(db.jpReadingDone || {}).length;
  const mistCnt = typeof totalMistakesCount === 'function' ? totalMistakesCount() : 0;
  const kTot = typeof kanjiData === 'function' ? kanjiData().items.length : 1000;
  const jpWordsTot = window.MANKIZ_JLPT_N5?.words?.length || 4900;
  return {
    decks: hubTile({ href: '#/decks', emoji: '🗂', title: t('tile_decks'), desc: t('tile_decks_d'), tone: 't1', meta: `${db.decks.length}` }),
    oxford: hubTile({ href: '#/library/oxford-3000', emoji: '🇬🇧', title: t('tile_oxford'), desc: t('tile_oxford_d'), tone: 't2' }),
    jlpt: hubTile({ href: '#/library/jlpt-n5', emoji: '🇯🇵', title: 'JLPT N5–N2', desc: `${jpWordsTot.toLocaleString('ru-RU')} японских слов`, tone: 't3' }),
    reading: hubTile({ href: '#/reading', emoji: '📖', title: t('tile_read'), desc: t('tile_read_d'), tone: 't4', meta: t('done_of', { done: rDone, total: rd.stories.length }), pct: pct(rDone, rd.stories.length) }),
    jpRead: hubTile({ href: '#/jp-reading', emoji: '⛩️', title: 'Чтение N5–N3 (JP)', desc: '50 японских историй', tone: 't3', meta: t('done_of', { done: jpRDone, total: (window.MANKIZ_JP_READING || []).length || 50 }), pct: pct(jpRDone, (window.MANKIZ_JP_READING || []).length || 50) }),
    songs: hubTile({ href: '#/songs', emoji: '🎧', title: t('tile_songs'), desc: t('tile_songs_d'), tone: 't5', meta: t('done_of', { done: sDone, total: songs.length }), pct: pct(sDone, songs.length) }),
    dialogues: hubTile({ href: '#/dialogues', emoji: '🗣️', title: 'Диалоги и аудирование', desc: '24 живых диалога EN + JP', tone: 't2', meta: `${(window.MANKIZ_DIALOGUES || []).length || 24}` }),
    jpConj: hubTile({ href: '#/jp-conj', emoji: '⚡', title: 'Спряжения JP', desc: 'ます / て / た / ない / 可能', tone: 't7', meta: 'JP' }),
    enVerbs: hubTile({ href: '#/en-verbs', emoji: '🔁', title: 'Глаголы EN', desc: '80 неправ. + 60 фразовых', tone: 't6', meta: '140' }),
    draw: hubTile({ href: '#/draw', emoji: '✍️', title: 'Пропись кандзи/каны', desc: 'Рисование на экране', tone: 't8' }),
    exam: hubTile({ href: '#/exam', emoji: '🎓', title: 'Пробные экзамены', desc: 'JLPT N5–N2 · EN A1–B2 · Тест JP', tone: 't1' }),
    daily: hubTile({ href: '#/daily', emoji: '🗓', title: 'План на сегодня', desc: '10-минутная тренировка дня', tone: 't4' }),
    grEn: hubTile({ href: '#/grammar/en', emoji: '📐', title: t('tile_gr_en'), desc: t('tile_gr_en_d'), tone: 't6', meta: t('done_of', { done: enDone, total: enTot }), pct: pct(enDone, enTot) }),
    grJp: hubTile({ href: '#/grammar/jp', emoji: '🇯🇵', title: 'Грамматика N5–N3', desc: '140 уроков японского', tone: 't7', meta: t('done_of', { done: jpDone, total: jpTot }), pct: pct(jpDone, jpTot) }),
    kanji: hubTile({ href: '#/kanji', emoji: '漢', title: 'Кандзи N5–N2', desc: `${kTot} иероглифов + тест`, tone: 't8', meta: t('done_of', { done: kDone, total: kTot }), pct: pct(kDone, kTot) }),
    kanjiBuild: hubTile({ href: '#/kanji-build', emoji: '🧩', title: 'Слова из кандзи', desc: '電 + 車 = 電車 · 60 формул', tone: 't1', meta: '60' }),
    kana: hubTile({ href: '#/kana', emoji: 'あ', title: t('tile_kana'), desc: t('tile_kana_d'), tone: 't8' }),
    test: hubTile({ href: '#/test', emoji: '🎯', title: 'Тест уровня', desc: db.profile?.level ? `Ваш уровень: ${db.profile.level}` : 'Определить A1–B2 за 2 мин', tone: 't1' }),
    mistakes: hubTile({ href: '#/mistakes', emoji: '🩺', title: 'Ошибки', desc: 'Работа над слабыми местами', tone: 't5', meta: `${mistCnt}` }),
    known: hubTile({ href: '#/known', emoji: '✓', title: t('tile_known'), desc: t('tile_known_d'), tone: 't3', meta: `${knownList().length}` }),
  };
}

function deckCardHtml(d, c) {
  const due = c.new + c.learn + c.review;
  return `
  <div class="deck-card">
    <div class="deck-card-top">
      <a class="deck-name" href="#/deck/${d.id}">${esc(d.name)}</a>
      ${due ? `<span class="deck-due">${due}</span>` : '<span class="deck-due ok">✓</span>'}
    </div>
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
  </div>`;
}

/* ---------- Главная-дашборд (#/) ---------- */
function greeting() {
  const h = new Date().getHours();
  if (h < 5) return t('hello_night');
  if (h < 12) return t('hello_morning');
  if (h < 18) return t('hello_day');
  if (h < 23) return t('hello_evening');
  return t('hello_night');
}

function recoCards() {
  const out = [];
  const prefLvl = db.profile?.level || null;
  const rd = typeof readingData === 'function' ? readingData() : null;
  if (rd?.stories?.length) {
    const s = (prefLvl && rd.stories.find(x => x.level === prefLvl && !isStoryDone(x.id)))
      || rd.stories.find(x => !isStoryDone(x.id))
      || rd.stories[0];
    out.push(`
    <a class="reco" href="#/reading/${s.id}">
      <div class="reco-tag">📖 ${esc(t('dash_reco_read'))} · ${esc(s.level)}</div>
      <div class="reco-title">${esc(s.icon || '')} ${esc(s.title)}</div>
      <div class="reco-sub">${esc(typeof rField === 'function' ? rField(s, 'titleRu', 'titleKk') : s.titleRu)}</div>
      <span class="reco-go">${esc(t('dash_go'))}</span>
    </a>`);
  }
  if (typeof grammarCourseData === 'function') {
    const en = grammarCourseData('en').lessons;
    const l = (prefLvl && en.find(x => x.level === prefLvl && !isGrammarDone('en', x.id)))
      || en.find(x => !isGrammarDone('en', x.id))
      || en[0];
    if (l) out.push(`
    <a class="reco" href="#/grammar/en/${l.id}">
      <div class="reco-tag">📐 ${esc(t('dash_reco_gram'))} · ${esc(l.level)}</div>
      <div class="reco-title">${esc(l.title)}</div>
      <div class="reco-sub">${esc(typeof grField === 'function' ? grField(l, 'meaning', 'meaningKk') : l.meaning)}</div>
      <span class="reco-go">${esc(t('dash_go'))}</span>
    </a>`);
  }
  if (typeof allSongs === 'function') {
    const songs = allSongs();
    const s = songs.find(x => !isSongDone(x.id)) || songs[0];
    if (s) out.push(`
    <a class="reco reco-song" href="#/songs/${esc(s.id)}" style="${s.ytId ? `--thumb:url('https://i.ytimg.com/vi/${esc(s.ytId)}/mqdefault.jpg')` : ''}">
      <div class="reco-tag">🎧 ${esc(t('dash_reco_song'))} · ${esc(s.level || '')}</div>
      <div class="reco-title">${esc(s.title)}</div>
      <div class="reco-sub">${esc(s.artist)}</div>
      <span class="reco-go">${esc(t('dash_go'))}</span>
    </a>`);
  }
  return out.join('');
}

function viewDashboard() {
  const items = db.decks.map(d => ({ d, c: deckCounts(d.id) }));
  const dueAll = items.reduce((s, { c }) => s + c.new + c.learn + c.review, 0);
  const hardN = hardCards().length;
  const h = db.history[dateKey()] || {};
  const reviews = (h.reviews || 0) + (h.games || 0);
  const correct = (h.correct || 0) + (h.gamesCorrect || 0);
  const acc = reviews ? Math.round((correct / reviews) * 100) + '%' : '—';
  const goal = db.settings.dailyGoal || 25;
  const goalPct = Math.min(100, Math.round((reviews / goal) * 100));
  const goalDone = reviews >= goal;
  const rDone = typeof readingDoneCount === 'function' ? readingDoneCount() : 0;
  const tiles = sectionTiles();
  const topDecks = [...items].sort((a, b) => (b.c.new + b.c.learn + b.c.review) - (a.c.new + a.c.learn + a.c.review)).slice(0, 3);

  return `
  <section class="dash-hero ${goalDone ? 'is-done' : ''}">
    <div class="dash-hero-main">
      <div class="dash-kicker">${new Date().toLocaleDateString(uiLang() === 'kk' ? 'kk-KZ' : uiLang() === 'en' ? 'en-US' : uiLang() === 'ja' ? 'ja-JP' : 'ru-RU', { weekday: 'long', day: 'numeric', month: 'long' })}</div>
      <h1>${esc(greeting())} 👋</h1>
      <p class="dash-lead">${dueAll ? t('dash_due', { n: dueAll }) : esc(t('dash_nodue'))}</p>
      <div class="dash-cta">
        ${dueAll
          ? `<button class="btn primary big" data-act="choose-study" data-id="all">${esc(t('dash_start'))}</button>`
          : `<a class="btn primary big" href="#/reading">📖 ${esc(t('nav_reading'))}</a>`}
        ${hardN ? `<button class="btn big" data-act="choose-study" data-id="hard">${esc(t('hard_btn', { n: hardN }))}</button>` : `<a class="btn big" href="#/songs">🎧 ${esc(t('nav_songs'))}</a>`}
      </div>
    </div>
    <div class="dash-ring-wrap">
      <div class="dash-ring" style="--p:${goalPct}">
        <div class="dash-ring-in">
          <b>${reviews}<small>/${goal}</small></b>
          <span>${esc(t('dash_goal'))}</span>
        </div>
      </div>
    </div>
  </section>

  <section class="dash-stats">
    <div class="mini-stat s1"><b>${streak()} 🔥</b><span>${esc(t('dash_streak'))}</span></div>
    <div class="mini-stat s2"><b>${acc}</b><span>${esc(t('dash_acc'))}</span></div>
    <a class="mini-stat s3" href="#/known"><b>${knownList().length}</b><span>${esc(t('dash_known'))}</span></a>
    <a class="mini-stat s4" href="#/reading"><b>${rDone}</b><span>${esc(t('dash_read'))}</span></a>
  </section>

  ${typeof dailyPlanCardHtml === 'function' ? dailyPlanCardHtml() : ''}

  <div class="sec-head"><h2>✨ ${esc(t('dash_reco'))}</h2></div>
  <section class="reco-row">${recoCards()}</section>

  <div class="sec-head"><h2>${esc(t('dash_sections'))}</h2></div>
  <section class="hub-grid">
    ${tiles.decks}${tiles.reading}${tiles.songs}${tiles.grEn}${tiles.oxford}${tiles.jlpt}${tiles.grJp}${tiles.kana}
  </section>

  <div class="sec-head">
    <h2>${esc(t('dash_decks'))}</h2>
    <a class="sec-link" href="#/decks">${esc(t('dash_all_decks'))}</a>
  </div>
  <div class="decks">
    ${topDecks.map(({ d, c }) => deckCardHtml(d, c)).join('')}
    <button class="deck-card add-deck" data-act="new-deck"><span>＋</span>${esc(t('create_deck'))}</button>
  </div>

  <div class="sec-head"><h2>${esc(t('dash_activity'))}</h2></div>
  ${chart()}`;
}

/* ---------- Колоды (#/decks) ---------- */
function viewDecks() {
  const items = db.decks.map(d => ({ d, c: deckCounts(d.id) }));
  const dueAll = items.reduce((s, { c }) => s + c.new + c.learn + c.review, 0);
  const hardN = hardCards().length;
  return `
  ${pageHead(esc(t('decks_title')), esc(t('decks_sub')), `
    <div class="btns">
      ${dueAll ? `<button class="btn primary" data-act="choose-study" data-id="all">${esc(t('repeat_all', { n: dueAll }))}</button>` : ''}
      ${hardN ? `<button class="btn" data-act="choose-study" data-id="hard">${esc(t('hard_btn', { n: hardN }))}</button>` : ''}
      <button class="btn" data-act="new-deck">${esc(t('new_deck'))}</button>
    </div>`)}
  <div class="legend"><span><i style="background:var(--new)"></i>${esc(t('leg_new'))}</span><span><i style="background:var(--learn)"></i>${esc(t('leg_learn'))}</span><span><i style="background:var(--review)"></i>${esc(t('leg_review'))}</span></div>
  <div class="decks">
    ${items.map(({ d, c }) => deckCardHtml(d, c)).join('')}
    <button class="deck-card add-deck" data-act="new-deck"><span>＋</span>${esc(t('create_deck'))}</button>
  </div>
  ${!items.length ? `<div class="empty" style="margin-top:16px">${esc(t('decks_empty'))}</div>` : ''}`;
}

/* ---------- Хаб «Учиться» (#/library) ---------- */
function viewLearnHub() {
  const tiles = sectionTiles();
  return `
  ${pageHead(esc(t('learn_title')), esc(t('learn_sub')))}

  <div class="sec-head"><h2>${esc(t('learn_dicts'))}</h2></div>
  <section class="hub-grid">${tiles.oxford}${tiles.jlpt}${tiles.decks}${tiles.known}</section>

  <div class="sec-head"><h2>${esc(t('learn_practice'))}</h2></div>
  <section class="hub-grid">${tiles.reading}${tiles.jpRead}${tiles.dialogues}${tiles.songs}${tiles.exam}${tiles.test}</section>

  <div class="sec-head"><h2>${esc(t('learn_grammar'))}</h2></div>
  <section class="hub-grid">${tiles.grEn}${tiles.grJp}${tiles.jpConj}${tiles.enVerbs}${tiles.mistakes}</section>

  <div class="sec-head"><h2>${esc(t('learn_alpha'))}</h2></div>
  <section class="hub-grid">${tiles.kanjiBuild}${tiles.kanji}${tiles.draw}${tiles.kana}</section>

  <div class="panel lib-search-box" style="margin-top:28px">
    <h3>${esc(t('lib_search_title'))}</h3>
    <input id="lib-global-search" placeholder="${esc(t('lib_search_ph'))}">
    <div id="lib-search-results" class="lib-word-list"></div>
  </div>`;
}
