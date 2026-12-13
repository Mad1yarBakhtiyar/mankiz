'use strict';
/* ================== MankiZ Studio Shell (v24): Навигация, Дашборд, Колоды, Поиск Ctrl+K ================== */

/* ---------- Дополнительные строки интерфейса (4 языка) ---------- */
(function extendI18n() {
  if (typeof I18N === 'undefined') return;
  const add = {
    ru: {
      nav_dash: 'Главная', nav_decks: 'Колоды', nav_learn: 'Библиотека', nav_reading: 'Чтение', nav_songs: 'Песни и альбомы', nav_grammar: 'Грамматика',
      nav_genki: 'Учебник Genki I', nav_vocab_check: 'Проверка словаря',
      nav_profile: 'Профиль и XP', nav_mistakes: 'Ошибки', nav_test: 'Тест уровня',
      nav_sec_main: 'Студия', nav_sec_practice: 'Практика', nav_sec_me: 'Прогресс',
      cmd_ph: 'Поиск слов и курсов…', cmd_input_ph: 'Введите слово (EN / JP / RU) или название раздела…',
      cmd_sec_nav: 'Быстрый переход', cmd_sec_words: 'Словарь и карточки',
      hello_morning: 'Доброе утро', hello_day: 'Добрый день', hello_evening: 'Добрый вечер', hello_night: 'Доброй ночи',
      dash_due: 'Сегодня по расписанию: <b>{n}</b> карточек к повторению',
      dash_nodue: 'Все карточки на сегодня повторены — отличное время для истории, грамматики или любимого трека.',
      dash_start: '▶ Начать тренировку',
      dash_goal: 'цель дня',
      dash_streak: 'дней подряд', dash_acc: 'точность сегодня', dash_known: 'выучено слов', dash_read: 'прочитано историй',
      dash_tracks: 'Языковые направления',
      track_en_tag: 'English Studio · CEFR A1–C1',
      track_en_title: 'Английский язык',
      track_en_desc: 'Oxford 5000 (A1–C1), проверка словарного запаса, 80 уроков грамматики, рассказы, глаголы и альбомы.',
      track_jp_tag: 'Japanese Studio · Genki I & JLPT N5–N2',
      track_jp_title: 'Японский язык',
      track_jp_desc: 'Учебник Genki I с письменными заданиями и проверкой в ИИ, словарь JLPT, проверка словаря, 1000 кандзи и пропись.',
      dash_reco: 'Рекомендуем сегодня',
      dash_reco_read: 'Чтение', dash_reco_gram: 'Грамматика', dash_reco_song: 'Музыка',
      dash_go: 'Открыть →',
      dash_sections: 'Инструменты и тренажёры',
      dash_decks: 'Мои колоды', dash_all_decks: 'Все колоды →',
      dash_activity: 'Активность за 14 дней',
      tile_decks: 'Мои колоды', tile_decks_d: 'Anki SM-2, Quizlet и 15 режимов',
      tile_oxford: 'Oxford 5000', tile_oxford_d: '5 000 главных слов · A1–C1',
      tile_jlpt: 'JLPT N5–N2', tile_jlpt_d: 'Японская лексика по темам',
      tile_read: 'Чтение EN', tile_read_d: '80 историй с переводом по клику',
      tile_songs: 'Песни и альбомы', tile_songs_d: 'YouTube, сленг и истории альбомов',
      tile_gr_en: 'Грамматика EN', tile_gr_en_d: '80 уроков и сборка фраз',
      tile_gr_jp: 'Грамматика JP', tile_gr_jp_d: '140 уроков N5–N3 с формулами',
      tile_kana: 'Хирагана и Катакана', tile_kana_d: 'Азбука с озвучкой и блиц-тестом',
      tile_known: 'Выученные слова', tile_known_d: 'Архив уже знакомой лексики',
      learn_title: 'Библиотека и тренажёры', learn_sub: 'Все курсы, словари и интерактивные практики MankiZ в одном пространстве',
      learn_dicts: 'Словари и лексика', learn_practice: 'Чтение, музыка и экзамены', learn_grammar: 'Грамматика и глаголы', learn_alpha: 'Кандзи, кана и пропись',
      decks_title: 'Мои колоды', decks_sub: 'Персональные наборы карточек, интервальные повторения и 15 игровых режимов',
      decks_empty: 'Пока нет колод — создайте свою или добавьте готовую тему из библиотеки',
      done_of: '{done} / {total}',
    },
    kk: {
      nav_dash: 'Басты бет', nav_decks: 'Колодалар', nav_learn: 'Кітапхана', nav_reading: 'Оқылым', nav_songs: 'Әндер мен альбомдар', nav_grammar: 'Грамматика',
      nav_profile: 'Профиль және XP', nav_mistakes: 'Қателер', nav_test: 'Деңгей тесті',
      nav_sec_main: 'Студия', nav_sec_practice: 'Тәжірибе', nav_sec_me: 'Прогресс',
      cmd_ph: 'Сөздер мен курстарды іздеу…', cmd_input_ph: 'Сөзді (EN / JP / RU / KZ) немесе бөлімді жазыңыз…',
      cmd_sec_nav: 'Жылдам өту', cmd_sec_words: 'Сөздік және карточкалар',
      hello_morning: 'Қайырлы таң', hello_day: 'Қайырлы күн', hello_evening: 'Қайырлы кеш', hello_night: 'Қайырлы түн',
      dash_due: 'Бүгін қайталауға: <b>{n}</b> карточка дайын',
      dash_nodue: 'Бүгінгі карточкалар қайталанды — оқиға оқып немесе ән талдауға тамаша уақыт.',
      dash_start: '▶ Жаттығуды бастау',
      dash_goal: 'күндік мақсат',
      dash_streak: 'күн қатарынан', dash_acc: 'бүгінгі дәлдік', dash_known: 'білетін сөздер', dash_read: 'оқылған оқиға',
      dash_tracks: 'Тілдік бағыттар',
      track_en_tag: 'English Studio · CEFR A1–B2',
      track_en_title: 'Ағылшын тілі',
      track_en_desc: 'Oxford 3000 сөздігі, 80 грамматика сабағы, деңгейлік әңгімелер, етістіктер және альбомдар.',
      track_jp_tag: 'Japanese Studio · JLPT N5–N2',
      track_jp_title: 'Жапон тілі',
      track_jp_desc: 'JLPT сөздігі, 1000 кандзи, иероглиф формулалары, етістік жіктелуі, жазу және диалогтар.',
      dash_reco: 'Бүгінге ұсыныс',
      dash_reco_read: 'Оқылым', dash_reco_gram: 'Грамматика', dash_reco_song: 'Музыка',
      dash_go: 'Ашу →',
      dash_sections: 'Құралдар мен тренажёрлар',
      dash_decks: 'Менің колодаларым', dash_all_decks: 'Барлық колодалар →',
      dash_activity: 'Соңғы 14 күн белсенділігі',
      tile_decks: 'Колодалар', tile_decks_d: 'Anki SM-2, Quizlet және 15 ойын',
      tile_oxford: 'Oxford 3000', tile_oxford_d: '3 000 негізгі сөз · A1–B2',
      tile_jlpt: 'JLPT N5–N2', tile_jlpt_d: 'Тақырыптық жапон сөздері',
      tile_read: 'Оқылым EN', tile_read_d: '80 оқиға · клик арқылы аударма',
      tile_songs: 'Әндер мен альбомдар', tile_songs_d: 'YouTube, сленг және альбом тарихы',
      tile_gr_en: 'Ағылшын грамматикасы', tile_gr_en_d: '80 сабақ · A1–B2',
      tile_gr_jp: 'Жапон грамматикасы', tile_gr_jp_d: '140 сабақ · N5–N3',
      tile_kana: 'Хирагана мен Катакана', tile_kana_d: 'Дыбысталған кесте және тест',
      tile_known: 'Білемін', tile_known_d: 'Меңгерілген сөздер тізімі',
      learn_title: 'Кітапхана және тренажёрлар', learn_sub: 'MankiZ барлық курстары мен жаттығулары бір жерде',
      learn_dicts: 'Сөздіктер мен лексика', learn_practice: 'Оқылым, музыка және емтихан', learn_grammar: 'Грамматика және етістіктер', learn_alpha: 'Кандзи, кана және жазу',
      decks_title: 'Менің колодаларым', decks_sub: 'Жеке карточкалар, аралық қайталау және ойын режимдері',
      decks_empty: 'Әзірге колода жоқ — өзіңіз жасаңыз немесе кітапханадан тақырып қосыңыз',
      done_of: '{done} / {total}',
    },
    en: {
      nav_dash: 'Studio', nav_decks: 'Decks', nav_learn: 'Library', nav_reading: 'Reading', nav_songs: 'Songs & Albums', nav_grammar: 'Grammar',
      nav_profile: 'Profile & XP', nav_mistakes: 'Mistakes', nav_test: 'Placement Test',
      nav_sec_main: 'Studio', nav_sec_practice: 'Immersion', nav_sec_me: 'Progress',
      cmd_ph: 'Search words & courses…', cmd_input_ph: 'Search any word (EN / JP / RU) or jump to a trainer…',
      cmd_sec_nav: 'Quick Jump', cmd_sec_words: 'Dictionary & Flashcards',
      hello_morning: 'Good morning', hello_day: 'Good afternoon', hello_evening: 'Good evening', hello_night: 'Good night',
      dash_due: 'Scheduled for today: <b>{n}</b> cards due for review',
      dash_nodue: 'All caught up on reviews — ideal time for a graded story, grammar lesson, or music track.',
      dash_start: '▶ Start Session',
      dash_goal: 'daily goal',
      dash_streak: 'day streak', dash_acc: 'accuracy today', dash_known: 'mastered words', dash_read: 'stories read',
      dash_tracks: 'Language Tracks',
      track_en_tag: 'English Studio · CEFR A1–B2',
      track_en_title: 'English Track',
      track_en_desc: 'Oxford 3000 vocabulary, 80 grammar lessons, graded stories, irregular verbs & album stories.',
      track_jp_tag: 'Japanese Studio · JLPT N5–N2',
      track_jp_title: 'Japanese Track',
      track_jp_desc: 'JLPT vocabulary, 1,000 kanji, compound builder, verb conjugation, stroke pad & live dialogues.',
      dash_reco: 'Curated for Today',
      dash_reco_read: 'Reading', dash_reco_gram: 'Grammar', dash_reco_song: 'Music',
      dash_go: 'Open →',
      dash_sections: 'Trainers & Modules',
      dash_decks: 'My Decks', dash_all_decks: 'All decks →',
      dash_activity: '14-Day Activity',
      tile_decks: 'My Decks', tile_decks_d: 'Anki SM-2, Quizlet & 15 modes',
      tile_oxford: 'Oxford 3000', tile_oxford_d: '3,000 core words · A1–B2',
      tile_jlpt: 'JLPT N5–N2', tile_jlpt_d: 'Japanese vocabulary by topic',
      tile_read: 'Reading EN', tile_read_d: '80 stories · tap-to-translate',
      tile_songs: 'Songs & Albums', tile_songs_d: 'YouTube, slang & album lore',
      tile_gr_en: 'English Grammar', tile_gr_en_d: '80 lessons · A1–B2',
      tile_gr_jp: 'Japanese Grammar', tile_gr_jp_d: '140 lessons · N5–N3',
      tile_kana: 'Hiragana & Katakana', tile_kana_d: 'Audio chart & speed quiz',
      tile_known: 'Mastered Words', tile_known_d: 'Words you already know',
      learn_title: 'Library & Trainers', learn_sub: 'Every MankiZ course, dictionary, and interactive drill in one workspace',
      learn_dicts: 'Core Dictionaries', learn_practice: 'Reading, Music & Mock Exams', learn_grammar: 'Grammar & Verb Drills', learn_alpha: 'Kanji, Kana & Calligraphy',
      decks_title: 'My Decks', decks_sub: 'Custom flashcard sets, spaced repetition & 15 study games',
      decks_empty: 'No decks yet — create your own or import a topic from the library',
      done_of: '{done} / {total}',
    },
    ja: {
      nav_dash: 'スタジオ', nav_decks: 'デッキ', nav_learn: 'ライブラリ', nav_reading: 'リーディング', nav_songs: '洋楽・アルバム', nav_grammar: '文法',
      nav_profile: 'プロフィール', nav_mistakes: '弱点復習', nav_test: 'レベル診断',
      nav_sec_main: 'スタジオ', nav_sec_practice: '実践', nav_sec_me: '記録',
      cmd_ph: '単語・コースを検索…', cmd_input_ph: '英語・日本語・ロシア語の単語やコースを検索…',
      cmd_sec_nav: 'クイック移動', cmd_sec_words: '辞書・カード検索',
      hello_morning: 'おはようございます', hello_day: 'こんにちは', hello_evening: 'こんばんは', hello_night: 'おやすみなさい',
      dash_due: '今日の復習予定：<b>{n}</b>枚のカード',
      dash_nodue: '今日の復習は完了しました！ストーリーや文法、音楽で楽しく学びましょう。',
      dash_start: '▶ セッション開始',
      dash_goal: '今日の目標',
      dash_streak: '日連続', dash_acc: '今日の正答率', dash_known: '習得した単語', dash_read: '読了ストーリー',
      dash_tracks: '学習トラック',
      track_en_tag: 'English Studio · CEFR A1–B2',
      track_en_title: '英語トラック',
      track_en_desc: 'Oxford 3000単語、80文法レッスン、レベル別ストーリー、動詞活用、洋楽アルバム解説。',
      track_jp_tag: 'Japanese Studio · JLPT N5–N2',
      track_jp_title: '日本語トラック',
      track_jp_desc: 'JLPT語彙、漢字1000字、熟語パズル、動詞活用トレーナー、手書き練習、会話リスニング。',
      dash_reco: '今日のおすすめ',
      dash_reco_read: 'リーディング', dash_reco_gram: '文法', dash_reco_song: '音楽',
      dash_go: '開く →',
      dash_sections: 'すべてのトレーナー',
      dash_decks: 'マイデッキ', dash_all_decks: 'すべて見る →',
      dash_activity: '過去14日間のアクティビティ',
      tile_decks: 'マイデッキ', tile_decks_d: 'Anki・Quizlet・15ゲーム',
      tile_oxford: 'Oxford 3000', tile_oxford_d: '最重要3000語 · A1–B2',
      tile_jlpt: 'JLPT N5–N2', tile_jlpt_d: 'レベル別日本語単語',
      tile_read: '英語リーディング', tile_read_d: '全80話・タップ翻訳付き',
      tile_songs: '洋楽＆アルバム', tile_songs_d: 'YouTube・スラング・解説',
      tile_gr_en: '英語文法', tile_gr_en_d: '80レッスン · A1–B2',
      tile_gr_jp: '日本語文法', tile_gr_jp_d: '140レッスン · N5–N3',
      tile_kana: 'ひらがな・カタカナ', tile_kana_d: '音声付き五十音＆クイズ',
      tile_known: '習得済み', tile_known_d: '覚えた単語アーカイブ',
      learn_title: 'ライブラリ＆トレーナー', learn_sub: 'MankiZのすべてのコースと練習ツール',
      learn_dicts: '単語帳・辞書', learn_practice: 'リーディング・音楽・模試', learn_grammar: '文法・活用トレーニング', learn_alpha: '漢字・かな・手書き練習',
      decks_title: 'マイデッキ', decks_sub: '間隔反復カードと15種類の学習ゲーム',
      decks_empty: 'デッキがありません。新規作成するかライブラリから追加してください',
      done_of: '{done} / {total}',
    },
  };
  for (const [lang, dict] of Object.entries(add)) Object.assign(I18N[lang] ||= {}, dict);
})();

/* ---------- Чистые векторные иконки ---------- */
const ICONS = {
  home: '<rect x="3" y="3" width="7.5" height="9" rx="2"/><rect x="13.5" y="3" width="7.5" height="5.5" rx="2"/><rect x="13.5" y="11.5" width="7.5" height="9.5" rx="2"/><rect x="3" y="15" width="7.5" height="6" rx="2"/>',
  decks: '<rect x="3" y="7" width="14" height="14" rx="2.5"/><path d="M7 3h11.5A2.5 2.5 0 0 1 21 5.5V17"/>',
  learn: '<path d="M12 3 2 8l10 5 10-5-10-5Z"/><path d="M6 10.5V16c0 1.7 2.7 3 6 3s6-1.3 6-3v-5.5"/><path d="M22 8v6"/>',
  reading: '<path d="M2 5.5A1.5 1.5 0 0 1 3.5 4H9a3 3 0 0 1 3 3v13a2.5 2.5 0 0 0-2.5-2.5H3.5A1.5 1.5 0 0 1 2 16Z"/><path d="M22 5.5A1.5 1.5 0 0 0 20.5 4H15a3 3 0 0 0-3 3v13a2.5 2.5 0 0 1 2.5-2.5h6a1.5 1.5 0 0 0 1.5-1.5Z"/>',
  songs: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
  grammar: '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/><path d="m9 10 2 2 4-4"/>',
  genki: '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/><path d="M8 7h8"/><path d="M8 11h5"/>',
  'vocab-check': '<circle cx="12" cy="12" r="9"/><path d="m9 12 2 2 4-4"/>',
  known: '<circle cx="12" cy="12" r="9"/><path d="m8.2 12.4 2.6 2.6 5.2-5.4"/>',
  profile: '<circle cx="12" cy="8" r="4"/><path d="M5 20a7 7 0 0 1 14 0"/>',
  mistakes: '<path d="M12 9v4"/><path d="M12 17h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/>',
  test: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/>',
  flame: '<path d="M12 22c4 0 7-2.8 7-7 0-3.5-2.2-5.6-3.6-7.4-.6 1.6-1.6 2.6-2.9 3C12.9 7.4 11.2 4.6 8.5 2c.2 3.1-1.5 5-2.9 6.9A8.3 8.3 0 0 0 5 15c0 4.2 3 7 7 7Z"/>',
  search: '<circle cx="11" cy="11" r="7.5"/><path d="m20 20-3.6-3.6"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  zap: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
  message: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  award: '<circle cx="12" cy="8" r="6"/><path d="M15.5 12.9 17 22l-5-3-5 3 1.5-9.1"/>',
  repeat: '<path d="m17 2 4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/>',
  puzzle: '<path d="M19.4 14.4a2.4 2.4 0 1 0-2.8-2.8V7a2 2 0 0 0-2-2h-4.6a2.4 2.4 0 1 0-2.8 2.8V12a2 2 0 0 0 2 2h4.6a2.4 2.4 0 1 0 2.8 2.8V19a2 2 0 0 0 2 2h1"/>',
  play: '<polygon points="6 4 20 12 6 20 6 4"/>',
};
const icon = (name, cls = '') => `<svg class="ico ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;

/* ---------- Навигация ---------- */
function navKeyFor(name) {
  if (!name) return 'home';
  if (['decks', 'deck', 'study', 'play', 'quizlet'].includes(name)) return 'decks';
  if (name === 'genki') return 'genki';
  if (name === 'vocab-check') return 'vocab-check';
  if (['library', 'kana', 'kanji', 'kanji-build', 'triage', 'draw', 'dialogues', 'dialogue', 'exam', 'daily'].includes(name)) return 'learn';
  if (name === 'reading' || name === 'jp-reading') return 'reading';
  if (name === 'songs' || name === 'album') return 'songs';
  if (['grammar', 'jp-conj', 'en-verbs'].includes(name)) return 'grammar';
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
  const cmdLbl = $('#cmd-trigger-label');
  if (cmdLbl) cmdLbl.textContent = t('cmd_ph');

  const dueAll = typeof db !== 'undefined' && Array.isArray(db.decks)
    ? db.decks.reduce((s, d) => { const c = deckCounts(d.id); return s + c.new + c.learn + c.review; }, 0)
    : 0;
  const mistCnt = typeof totalMistakesCount === 'function' ? totalMistakesCount() : 0;
  const knownCnt = typeof knownList === 'function' ? knownList().length : 0;

  const groups = [
    ['nav_sec_main', [
      ['home', '#/', 'nav_dash', ''],
      ['decks', '#/decks', 'nav_decks', dueAll ? `<em class="side-badge hot">${dueAll}</em>` : ''],
      ['learn', '#/library', 'nav_learn', ''],
    ]],
    ['nav_sec_practice', [
      ['genki', '#/genki', 'nav_genki', '<em class="side-badge">12</em>'],
      ['vocab-check', '#/vocab-check', 'nav_vocab_check', ''],
      ['reading', '#/reading', 'nav_reading', ''],
      ['songs', '#/songs', 'nav_songs', ''],
      ['grammar', '#/grammar', 'nav_grammar', ''],
    ]],
    ['nav_sec_me', [
      ['profile', '#/profile', 'nav_profile', ''],
      ['mistakes', '#/mistakes', 'nav_mistakes', mistCnt ? `<em class="side-badge hot">${mistCnt}</em>` : ''],
      ['test', '#/test', 'nav_test', db?.profile?.level ? `<em class="side-badge">${esc(db.profile.level)}</em>` : ''],
      ['known', '#/known', 'nav_known', knownCnt ? `<em class="side-badge">${knownCnt}</em>` : ''],
      ['settings', '#/settings', 'nav_settings', ''],
    ]],
  ];
  const lbl = k => (I18N[uiLang()]?.[k] || I18N.ru?.[k] || k);
  if (side && side.innerHTML !== undefined) {
    side.innerHTML = groups.map(([title, items]) => `
      ${title ? `<div class="side-sec">${esc(t(title))}</div>` : ''}
      ${items.map(([key, href, label, badge]) => `
        <a href="${href}" class="side-link ${activeKey === key ? 'active' : ''}">${icon(key)}<span>${esc(lbl(label))}</span>${badge}</a>`).join('')}
    `).join('');
  }
  if (mob && mob.innerHTML !== undefined) {
    const learnActive = ['learn', 'reading', 'songs', 'grammar', 'test'].includes(activeKey);
    const profActive = ['profile', 'mistakes', 'known'].includes(activeKey);
    const mItems = [
      ['home', '#/', 'nav_dash', activeKey === 'home'],
      ['decks', '#/decks', 'nav_decks', activeKey === 'decks'],
      ['learn', '#/library', 'nav_learn', learnActive],
      ['profile', '#/profile', uiLang() === 'en' ? 'Profile' : uiLang() === 'ja' ? 'プロフィール' : 'Профиль', profActive],
      ['settings', '#/settings', 'nav_more', activeKey === 'settings'],
    ];
    mob.innerHTML = mItems.map(([key, href, label, on]) =>
      `<a href="${href}" class="${on ? 'active' : ''}">${icon(key)}<span>${esc(lbl(label))}</span></a>`).join('');
  }

  const st = typeof streak === 'function' ? streak() : 0;
  const rk = typeof userRank === 'function' ? userRank() : { lvl: 1, xp: 0, pct: 0, name: 'Beginner', icon: '🌱' };
  const sideStreak = $('#side-streak');
  if (sideStreak && sideStreak.innerHTML !== undefined) {
    sideStreak.href = '#/profile';
    sideStreak.innerHTML = `
      <div class="side-streak-row">
        ${icon('flame', 'flame')}
        <div>
          <b>${st} дн · ${rk.xp.toLocaleString('ru-RU')} XP</b>
          <span>Ур. ${rk.lvl} · ${esc(rk.name || '')}</span>
        </div>
      </div>
      <div class="side-streak-bar"><div style="width:${rk.pct || 0}%"></div></div>`;
  }
  const topStreak = $('#top-streak');
  if (topStreak && topStreak.innerHTML !== undefined) {
    topStreak.innerHTML = `${icon('flame', 'flame')}<b>${st}</b>`;
  }
}

/* ---------- Глобальный быстрый поиск и переходы (Ctrl+K) ---------- */
function openCommandPalette() {
  if (typeof openModal !== 'function') return;
  const quickLinks = [
    { ic: '🏠', title: t('nav_dash'), sub: 'Дашборд, цель дня и рекомендации', href: '#/' },
    { ic: '📘', title: 'Учебник Genki I (Уроки 1–12)', sub: 'Диалоги, словарь, грамматика, задания и экспорт для ИИ', href: '#/genki' },
    { ic: '🎯', title: 'Проверка словарного запаса (EN / JP)', sub: 'Слова A1–C1 и N5–N2 подряд: «Знаю / Не знаю»', href: '#/vocab-check' },
    { ic: '🗂', title: t('tile_decks'), sub: t('tile_decks_d'), href: '#/decks' },
    { ic: '🇬🇧', title: 'Oxford 5000 (A1–C1)', sub: '5 000 главных английских слов по уровням и темам', href: '#/library/oxford-3000' },
    { ic: '🇯🇵', title: 'JLPT N5–N2 Словарь', sub: 'Японские слова с чтением и примерами', href: '#/library/jlpt-n5' },
    { ic: '漢', title: 'Кандзи N5–N2 (1000)', sub: 'Таблица иероглифов, он/кун и тренажёр', href: '#/kanji' },
    { ic: '🧩', title: 'Конструктор слов из кандзи', sub: '電 + 車 = 電車 · 60 формул', href: '#/kanji-build' },
    { ic: '✍️', title: 'Пропись кандзи и каны', sub: 'Рисование черт на интерактивном холсте', href: '#/draw' },
    { ic: '⚡', title: 'Спряжения японских глаголов', sub: 'ます / て / た / ない / 可能 / 受身', href: '#/jp-conj' },
    { ic: '🔁', title: 'Неправильные и фразовые глаголы EN', sub: '80 irregular + 60 phrasal verbs', href: '#/en-verbs' },
    { ic: '📐', title: t('tile_gr_en'), sub: '80 уроков A1–B2 + сборка фраз', href: '#/grammar/en' },
    { ic: '🇯🇵', title: t('tile_gr_jp'), sub: '140 уроков JLPT N5–N3', href: '#/grammar/jp' },
    { ic: '📖', title: t('tile_read'), sub: '80 историй A1–B2 с переводом по клику', href: '#/reading' },
    { ic: '⛩️', title: 'Японское чтение (N5–N3)', sub: '50 историй на японском языке', href: '#/jp-reading' },
    { ic: '🗣️', title: 'Диалоги и аудирование', sub: '24 живых диалога EN + JP и ролевая игра', href: '#/dialogues' },
    { ic: '🎧', title: t('tile_songs'), sub: 'Клипы YouTube, сленг и истории альбомов', href: '#/songs' },
    { ic: '🎓', title: 'Пробные экзамены Mock Exam', sub: 'JLPT N5–N2 и English CEFR A1–B2', href: '#/exam' },
    { ic: '🎯', title: 'Тест уровня английского', sub: 'Определите свой CEFR за 2 минуты', href: '#/test' },
    { ic: '🩺', title: 'Работа над ошибками', sub: 'Разбор всех промахов из тестов и колод', href: '#/mistakes' },
  ];

  openModal(`
    <div class="cmd-head">
      ${icon('search')}
      <input id="cmd-inp" placeholder="${esc(t('cmd_input_ph'))}" autocomplete="off">
      <button type="button" class="icon-btn" data-act="close" aria-label="Закрыть">✕</button>
    </div>
    <div id="cmd-results" class="cmd-list"></div>
  `, box => {
    const inp = $('#cmd-inp', box);
    const out = $('#cmd-results', box);

    const draw = () => {
      const q = (inp?.value || '').trim().toLowerCase();
      const navHits = q
        ? quickLinks.filter(x => x.title.toLowerCase().includes(q) || x.sub.toLowerCase().includes(q)).slice(0, 6)
        : quickLinks.slice(0, 8);

      let wordHitsHtml = '';
      if (q.length >= 2 && typeof getCourses === 'function') {
        const hits = [];
        for (const c of getCourses()) {
          for (const w of c.words) {
            if (w[0].toLowerCase().includes(q) || w[1].toLowerCase().includes(q) || w[4].toLowerCase().includes(q) || (w[7] && w[7].toLowerCase().includes(q))) {
              hits.push({ c, w });
              if (hits.length >= 12) break;
            }
          }
          if (hits.length >= 12) break;
        }
        if (hits.length) {
          wordHitsHtml = `<div class="cmd-sec-label">${esc(t('cmd_sec_words'))}</div>` + hits.map(({ c, w }) => {
            const tr = typeof libWordTr === 'function' ? libWordTr(w, c.lang) : w[4];
            return `
            <div class="cmd-item">
              <a class="cmd-item-main" href="#/library/${esc(c.id)}/${esc(w[2])}/${esc(w[3])}" data-act="close" style="flex:1">
                <span class="cmd-item-ic">${c.flag}</span>
                <div class="cmd-item-txt">
                  <b>${esc(w[0])} ${w[1] && w[1] !== w[0] ? `<span class="romaji">(${esc(w[1])})</span>` : ''}</b>
                  <small>${esc(tr)} · ${esc(w[2])}</small>
                </div>
              </a>
              <button type="button" class="icon-btn" data-act="speak-text" data-t="${esc(w[0])}" data-lang="${esc(c.lang)}" title="🔊">🔊</button>
            </div>`;
          }).join('');
        }
      }

      const navHtml = navHits.length
        ? `<div class="cmd-sec-label">${esc(t('cmd_sec_nav'))}</div>` + navHits.map(x => `
          <a class="cmd-item" href="${x.href}" data-act="close">
            <div class="cmd-item-main">
              <span class="cmd-item-ic">${x.ic}</span>
              <div class="cmd-item-txt">
                <b>${esc(x.title)}</b>
                <small>${esc(x.sub)}</small>
              </div>
            </div>
            <span class="muted" style="font-size:.82rem">→</span>
          </a>`).join('')
        : '';

      out.innerHTML = (wordHitsHtml + navHtml) || `<div class="empty" style="padding:24px">${esc(t('nothing_found'))}</div>`;
    };

    if (inp) {
      inp.oninput = draw;
      inp.onkeydown = e => {
        if (e.key === 'Enter') {
          const firstLink = out.querySelector('a.cmd-item, .cmd-item a');
          if (firstLink) {
            closeModal();
            location.hash = firstLink.getAttribute('href');
          }
        }
      };
    }
    draw();
  });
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
  const oxTot = window.MANKIZ_OXFORD?.words?.length || 5000;
  const gDone = Object.keys(db.genkiDone || {}).length;
  return {
    decks: hubTile({ href: '#/decks', emoji: icon('decks'), title: t('tile_decks'), desc: t('tile_decks_d'), tone: 't1', meta: `${db.decks.length}` }),
    oxford: hubTile({ href: '#/library/oxford-3000', emoji: 'EN', title: 'Oxford 5000', desc: `${oxTot.toLocaleString('ru-RU')} слов · A1–C1`, tone: 't2', meta: 'A1–C1' }),
    genki: hubTile({ href: '#/genki', emoji: icon('genki'), title: 'Учебник Genki I', desc: '12 глав · задания + проверка в ИИ', tone: 't1', meta: t('done_of', { done: gDone, total: 12 }), pct: pct(gDone, 12) }),
    vocabCheck: hubTile({ href: '#/vocab-check', emoji: icon('vocab-check'), title: 'Проверка словаря', desc: 'EN (A1–C1) и JP (N5–N2): Знаю / Не знаю', tone: 't3', meta: 'EN · JP' }),
    jlpt: hubTile({ href: '#/library/jlpt-n5', emoji: 'JP', title: t('tile_jlpt'), desc: `${jpWordsTot.toLocaleString('ru-RU')} японских слов`, tone: 't1', meta: 'N5–N2' }),
    reading: hubTile({ href: '#/reading', emoji: icon('reading'), title: t('tile_read'), desc: t('tile_read_d'), tone: 't3', meta: t('done_of', { done: rDone, total: rd.stories.length }), pct: pct(rDone, rd.stories.length) }),
    jpRead: hubTile({ href: '#/jp-reading', emoji: icon('reading'), title: 'Чтение N5–N3 (JP)', desc: '50 японских историй', tone: 't1', meta: t('done_of', { done: jpRDone, total: (window.MANKIZ_JP_READING || []).length || 50 }), pct: pct(jpRDone, (window.MANKIZ_JP_READING || []).length || 50) }),
    songs: hubTile({ href: '#/songs', emoji: icon('songs'), title: t('tile_songs'), desc: t('tile_songs_d'), tone: 't4', meta: t('done_of', { done: sDone, total: songs.length }), pct: pct(sDone, songs.length) }),
    dialogues: hubTile({ href: '#/dialogues', emoji: icon('message'), title: 'Диалоги и слух', desc: '24 живых диалога EN + JP', tone: 't2', meta: `${(window.MANKIZ_DIALOGUES || []).length || 24}` }),
    jpConj: hubTile({ href: '#/jp-conj', emoji: icon('zap'), title: 'Спряжения JP', desc: 'ます / て / た / ない / 可能', tone: 't1', meta: 'JP' }),
    enVerbs: hubTile({ href: '#/en-verbs', emoji: icon('repeat'), title: 'Глаголы EN', desc: '80 неправ. + 60 фразовых', tone: 't2', meta: '140' }),
    draw: hubTile({ href: '#/draw', emoji: icon('pen'), title: 'Пропись кандзи/каны', desc: 'Каллиграфия на холсте', tone: 't4' }),
    exam: hubTile({ href: '#/exam', emoji: icon('award'), title: 'Пробные экзамены', desc: 'JLPT N5–N2 · EN A1–B2', tone: 't3' }),
    daily: hubTile({ href: '#/daily', emoji: icon('calendar'), title: 'План на сегодня', desc: '10-минутная тренировка дня', tone: 't4' }),
    grEn: hubTile({ href: '#/grammar/en', emoji: icon('grammar'), title: t('tile_gr_en'), desc: t('tile_gr_en_d'), tone: 't2', meta: t('done_of', { done: enDone, total: enTot }), pct: pct(enDone, enTot) }),
    grJp: hubTile({ href: '#/grammar/jp', emoji: icon('grammar'), title: t('tile_gr_jp'), desc: t('tile_gr_jp_d'), tone: 't1', meta: t('done_of', { done: jpDone, total: jpTot }), pct: pct(jpDone, jpTot) }),
    kanji: hubTile({ href: '#/kanji', emoji: '漢', title: 'Кандзи N5–N2', desc: `${kTot} иероглифов + тест`, tone: 't1', meta: t('done_of', { done: kDone, total: kTot }), pct: pct(kDone, kTot) }),
    kanjiBuild: hubTile({ href: '#/kanji-build', emoji: icon('puzzle'), title: 'Слова из кандзи', desc: '電 + 車 = 電車 · 60 формул', tone: 't4', meta: '60' }),
    kana: hubTile({ href: '#/kana', emoji: 'あ', title: t('tile_kana'), desc: t('tile_kana_d'), tone: 't3' }),
    test: hubTile({ href: '#/test', emoji: icon('test'), title: 'Тест уровня', desc: db.profile?.level ? `Ваш уровень: ${db.profile.level}` : 'Определить A1–B2 за 2 мин', tone: 't2' }),
    mistakes: hubTile({ href: '#/mistakes', emoji: icon('mistakes'), title: 'Ошибки', desc: 'Работа над слабыми местами', tone: 't5', meta: `${mistCnt}` }),
    known: hubTile({ href: '#/known', emoji: icon('known'), title: t('tile_known'), desc: t('tile_known_d'), tone: 't3', meta: `${knownList().length}` }),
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
  const jpRDone = Object.keys(db.jpReadingDone || {}).length;
  const rk = typeof userRank === 'function' ? userRank() : { lvl: 1, xp: 0, name: 'Новичок', icon: '🌱' };
  const tiles = sectionTiles();
  const topDecks = [...items].sort((a, b) => (b.c.new + b.c.learn + b.c.review) - (a.c.new + a.c.learn + a.c.review)).slice(0, 3);

  const ringC = 326.73; // 2 * pi * 52
  const ringOffset = (ringC - (ringC * goalPct) / 100).toFixed(2);
  const dateStr = new Date().toLocaleDateString(
    uiLang() === 'kk' ? 'kk-KZ' : uiLang() === 'en' ? 'en-US' : uiLang() === 'ja' ? 'ja-JP' : 'ru-RU',
    { weekday: 'long', day: 'numeric', month: 'long' }
  );

  return `
  <section class="dash-hero ${goalDone ? 'is-done' : ''}" data-enter>
    <div class="dash-hero-main">
      <div class="dash-kicker-row">
        <span class="dash-kicker">${esc(dateStr)}</span>
        <a class="dash-rank-chip" href="#/profile">Ур. ${rk.lvl} · ${esc(rk.name)} · ${rk.xp.toLocaleString('ru-RU')} XP</a>
      </div>
      <h1>${esc(greeting())}</h1>
      <p class="dash-lead">${dueAll ? t('dash_due', { n: dueAll }) : esc(t('dash_nodue'))}</p>
      <div class="dash-cta">
        ${dueAll
          ? `<button class="btn primary big" data-act="choose-study" data-id="all">${icon('play')}<span>Начать тренировку</span></button>`
          : `<a class="btn primary big" href="#/reading">${icon('reading')}<span>${esc(t('nav_reading'))}</span></a>`}
        <a class="btn big" href="#/vocab-check">${icon('vocab-check')}<span>Проверить словарь</span></a>
      </div>
    </div>
    <div class="dash-ring-wrap">
      <div class="dash-ring-card" title="${reviews} / ${goal}">
        <svg class="dash-svg-ring" viewBox="0 0 120 120" aria-hidden="true">
          <circle class="ring-track" cx="60" cy="60" r="52"/>
          <circle class="ring-prog" cx="60" cy="60" r="52" stroke-dasharray="${ringC}" stroke-dashoffset="${ringOffset}"/>
        </svg>
        <div class="dash-ring-in">
          <b>${reviews}<small>/${goal}</small></b>
          <span>${esc(t('dash_goal'))}</span>
        </div>
      </div>
    </div>
  </section>

  <section class="dash-stats">
    <a class="mini-stat s1" href="#/profile">
      <div class="mini-stat-top"><span>${esc(t('dash_streak'))}</span>${icon('flame', 'flame')}</div>
      <b>${streak()}</b>
    </a>
    <div class="mini-stat s2">
      <div class="mini-stat-top"><span>${esc(t('dash_acc'))}</span>${icon('test')}</div>
      <b>${acc}</b>
    </div>
    <a class="mini-stat s3" href="#/known">
      <div class="mini-stat-top"><span>${esc(t('dash_known'))}</span>${icon('known')}</div>
      <b>${knownList().length}</b>
    </a>
    <a class="mini-stat s4" href="#/reading">
      <div class="mini-stat-top"><span>${esc(t('dash_read'))}</span>${icon('reading')}</div>
      <b>${rDone + jpRDone}</b>
    </a>
  </section>

  ${typeof dailyPlanCardHtml === 'function' ? dailyPlanCardHtml() : ''}

  <div class="sec-head">
    <h2>${esc(t('dash_tracks'))}</h2>
    <a class="sec-link" href="#/library">${esc(t('nav_learn'))} →</a>
  </div>
  <section class="studio-tracks">
    <div class="studio-track en-track">
      <div class="studio-track-head">
        <span class="studio-track-tag">${esc(t('track_en_tag'))}</span>
        ${db.profile?.level ? `<span class="badge new">${esc(db.profile.level)}</span>` : `<a class="sec-link" href="#/test">Тест уровня →</a>`}
      </div>
      <h3>${esc(t('track_en_title'))}</h3>
      <p>${esc(t('track_en_desc'))}</p>
      <div class="studio-pills">
        <a class="studio-pill" href="#/library/oxford-3000">${icon('decks')}<span>Oxford 5000 (A1–C1)</span></a>
        <a class="studio-pill" href="#/vocab-check/en">${icon('vocab-check')}<span>Проверить словарь EN</span></a>
        <a class="studio-pill" href="#/grammar/en">${icon('grammar')}<span>Грамматика</span></a>
        <a class="studio-pill" href="#/reading">${icon('reading')}<span>80 историй</span></a>
        <a class="studio-pill" href="#/en-verbs">${icon('repeat')}<span>Глаголы</span></a>
        <a class="studio-pill" href="#/songs">${icon('songs')}<span>Песни и альбомы</span></a>
      </div>
    </div>

    <div class="studio-track jp-track">
      <div class="studio-track-head">
        <span class="studio-track-tag">${esc(t('track_jp_tag'))}</span>
        ${db.profile?.jpLevel ? `<span class="badge new">JLPT ${esc(db.profile.jpLevel)}</span>` : `<a class="sec-link" href="#/exam">Экзамен →</a>`}
      </div>
      <h3>${esc(t('track_jp_title'))}</h3>
      <p>${esc(t('track_jp_desc'))}</p>
      <div class="studio-pills">
        <a class="studio-pill" href="#/genki">${icon('genki')}<span>Учебник Genki I</span></a>
        <a class="studio-pill" href="#/vocab-check/jp">${icon('vocab-check')}<span>Проверить словарь JP</span></a>
        <a class="studio-pill" href="#/library/jlpt-n5">${icon('decks')}<span>Словарь JLPT</span></a>
        <a class="studio-pill" href="#/kanji">${icon('learn')}<span>1000 Кандзи</span></a>
        <a class="studio-pill" href="#/kanji-build">${icon('puzzle')}<span>Формулы слов</span></a>
        <a class="studio-pill" href="#/grammar/jp">${icon('grammar')}<span>Грамматика</span></a>
        <a class="studio-pill" href="#/jp-conj">${icon('zap')}<span>Спряжения</span></a>
        <a class="studio-pill" href="#/draw">${icon('pen')}<span>Пропись</span></a>
        <a class="studio-pill" href="#/kana">${icon('test')}<span>Кана</span></a>
      </div>
    </div>
  </section>

  <div class="sec-head"><h2>${esc(t('dash_reco'))}</h2></div>
  <section class="reco-row">${recoCards()}</section>

  <div class="sec-head">
    <h2>${esc(t('dash_sections'))}</h2>
    <a class="sec-link" href="#/library">${esc(t('dash_go'))}</a>
  </div>
  <section class="hub-grid">
    ${tiles.genki}${tiles.vocabCheck}${tiles.decks}${tiles.dialogues}${tiles.exam}${tiles.mistakes}${tiles.kanji}${tiles.draw}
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

/* ---------- Хаб «Учиться / Библиотека» (#/library) ---------- */
function viewLearnHub() {
  const tiles = sectionTiles();
  return `
  ${pageHead(esc(t('learn_title')), esc(t('learn_sub')), `
    <button class="btn primary" data-act="open-cmd">${icon('search')}<span>${esc(t('cmd_ph'))}</span></button>
  `)}

  <div class="sec-head"><h2>${esc(t('learn_dicts'))}</h2></div>
  <section class="hub-grid">${tiles.oxford}${tiles.jlpt}${tiles.vocabCheck}${tiles.decks}${tiles.known}</section>

  <div class="sec-head"><h2>${esc(t('learn_practice'))}</h2></div>
  <section class="hub-grid">${tiles.genki}${tiles.reading}${tiles.jpRead}${tiles.dialogues}${tiles.songs}${tiles.exam}${tiles.test}${tiles.daily}</section>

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
