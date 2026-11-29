'use strict';
/* ================== Локализация интерфейса (RU, KK, EN, JA) ================== */
const UI_LANGS = [
  ['ru', '🇷🇺 Русский', 'RU'],
  ['kk', '🇰🇿 Қазақша', 'KZ'],
  ['en', '🇬🇧 English', 'EN'],
  ['ja', '🇯🇵 日本語', 'JA'],
];

const I18N = {
  ru: {
    nav_home: 'Колоды', nav_library: 'Библиотека', nav_courses: 'Курсы', nav_known: 'Знаю', nav_settings: 'Настройки', nav_more: 'Ещё',
    theme_title: 'Переключить тему', lang_title: 'Язык интерфейса',
    goal_done: '🏆 Дневная цель выполнена!', goal_title: '🎯 Цель на сегодня',
    goal_sub: '<b>{done}</b> из <b>{goal}</b> ответов · серия {streak} 🔥',
    repeat_all: '▶ Повторить всё ({n})', all_done_badge: '✓ Всё повторено', hard_btn: '🔥 Сложные ({n})',
    stat_due: 'карточек на сегодня', stat_today: 'ответов сегодня · {acc}', stat_streak: 'дней подряд', stat_known: 'знаю слов →',
    my_decks: 'Мои колоды', new_deck: '+ Новая колода', create_deck: 'Создать свою колоду',
    leg_new: 'Новые', leg_learn: 'Изучаются', leg_review: 'Повторить',
    words_count: '{n} слов', learn_btn: '▶ Учить', games_btn: '🎮 Игры', activity_14: 'Активность за 14 дней',
    lib_pill: '📚 Библиотека словарей · {n} слов',
    lib_banner_title: 'Oxford 3000 (A1–B2), JLPT N5 и Грамматика',
    lib_banner_desc: 'Словари по уровням и темам, а также полная грамматика английского (A1–B2) и японского (N5) с тренажёрами.',
    grammar_en_btn: '🇬🇧 Грамматика EN', grammar_jp_btn: '🇯🇵 Грамматика N5', kana_btn: 'あ Кана',
    all_decks: '← Все колоды', fast_quizlet: '⚡ Быстрый (Quizlet)', import_csv: '📥 Импорт CSV / список',
    export_csv: '📤 Экспорт CSV', settings_btn: '⚙ Настройки', delete_btn: 'Удалить',
    add_word_title: 'Добавить слово', add_btn: 'Добавить', words_in_deck: 'Слова в колоде',
    shuffle_btn: '🔀 Перемешать', search_ph: '🔍 Поиск…',
    study_modes: '🎮 Способы изучения ({n})',
    back: 'Назад', next: 'Дальше', check: 'Проверить', hint: '💡 Подсказка', erase: '⌫ Стереть', idk: 'Не знаю',
    again: 'Снова', hard: 'Трудно', good: 'Хорошо', easy: 'Легко', show_answer: 'Показать ответ',
    know_btn: '✓ Знаю', repeat_btn: '↺ Повторить', undo_btn: '↩ Отменить', flip_btn: '⇅ Стороны',
    lib_title: 'Библиотека курсов', lib_sub: 'Готовые программы: словари, грамматика и тренажёры',
    lib_search_title: '🔍 Быстрый поиск по всей библиотеке', lib_search_ph: 'Введите слово на английском, японском, хирагане или русском…',
    open_btn: 'Открыть', nothing_found: 'Ничего не найдено',
    known_title: 'Слова, которые я знаю', known_sub: 'Всего отмечено: {n} · они не попадаются в карточках и играх',
    to_library: '📚 В библиотеку', all_filter: 'Все ({n})', return_learn: '↩ Учить снова',
    settings_title: 'Настройки', settings_sub: 'Интерфейс, импорт, расписание и синхронизация',
    ui_lang_label: 'Язык интерфейса', ui_lang_desc: 'Меню и кнопки: русский, казахский, английский или японский',
    gram_lang_label: 'Язык объяснений грамматики', gram_lang_desc: 'Объяснения, формулы и примеры доступны на русском и казахском',
    mode_cards: 'Карточки Anki', mode_cards_d: 'Интервальные повторения по расписанию',
    mode_quizlet: 'Быстрый (Quizlet)', mode_quizlet_d: 'Свайп вправо = Знаю, влево = Повторить',
    mode_sentence: 'Собери фразу', mode_sentence_d: 'Снизу фраза на русском — соберите на английском или японском',
    mode_quiz: 'Выбор ответа', mode_quiz_d: 'Выберите перевод из 4 вариантов',
    mode_cloze: 'Заполни пропуск', mode_cloze_d: 'Вставьте слово в живой пример',
    mode_match: 'Найди пары', mode_match_d: 'Соедините слова с переводами на время',
    mode_memory: 'Мемори', mode_memory_d: 'Открывайте пары карточек по памяти',
    mode_write: 'Напиши слово', mode_write_d: 'По переводу напишите слово (можно ромадзи)',
    mode_scramble: 'Собери слово', mode_scramble_d: 'Соберите слово из перемешанных букв',
    mode_hangman: 'Виселица', mode_hangman_d: 'Угадайте слово по буквам за 6 попыток',
    mode_listen: 'Аудирование', mode_listen_d: 'Послушайте и напишите услышанное',
    mode_speak: 'Произношение', mode_speak_d: 'Произнесите слово в микрофон — проверка голосом',
    mode_tf: 'Правда или ложь', mode_tf_d: 'Блиц-проверка пар за 60 секунд',
    mode_sprint: 'Спринт 60 сек', mode_sprint_d: 'Тест на скорость с комбо и бонус-временем',
    mode_survival: 'Выживание', mode_survival_d: 'Бесконечный микс до 3 ошибок',
    // Grammar
    gr_hub_title: '📖 Грамматика и тренажёры',
    gr_hub_sub: 'Чёткие объяснения на русском и казахском, живые примеры и практика',
    gr_en_title: '🇬🇧 Английская грамматика (A1–B2)',
    gr_en_sub: 'Полный курс из {n} тем по уровням A1, A2, B1 и B2 с примерами и тренажёром',
    gr_jp_title: '🇯🇵 Грамматика JLPT N5',
    gr_jp_sub: 'Все {n} тем уровня N5 с формулами, примерами, тестом и сборкой фраз',
    gr_progress: 'Изучено <b>{done}</b> из <b>{total}</b> уроков ({pct}%)',
    gr_train_quiz: '🎯 Тренажёр (тест)',
    gr_train_sentence: '🧱 Собери фразу',
    gr_only_todo: 'Только неизученные',
    gr_only_todo_on: '✓ Неизученные',
    gr_done_badge: '✓ Изучено',
    gr_mark_done: '✓ Отметить изученным',
    gr_formula: '📐 Формула образования',
    gr_explain: '💡 Как это работает',
    gr_examples: '📝 Примеры с озвучкой',
    gr_build_lesson: '🧱 Собрать эти фразы',
    gr_mini_quiz: '🎯 Мини-проверка урока',
    gr_correct: '✅ Верно!',
    gr_wrong_ans: '❌ Правильный ответ:',
    gr_lesson_of: 'Урок {i} из {n}',
    gr_all_lessons: '← Все уроки',
    gr_all_grammar: '← Вся грамматика',
    gr_quiz_prompt: 'Выберите правильную грамматику для пропуска',
    gr_sb_prompt: 'Соберите эту фразу:',
    gr_sb_placeholder: 'Нажимайте на блоки ниже, чтобы собрать фразу…',
    gr_sb_shake: 'Неверный порядок — нажмите на блок сверху, чтобы убрать, или возьмите подсказку',
    gr_sb_ok: '✅ Отлично!',
    gr_sb_correct: 'Правильно:',
    gr_open_lesson: '📖 Открыть урок #{id}',
    gr_topic: 'Тема:',
    gr_retry_round: '↻ Ещё раунд',
    gr_retry_wrong: 'Повторить ошибки',
    gr_accuracy: 'точность {acc}%',
    gr_review_mistakes: 'Стоит повторить ({n})',
    gr_search_ph: '🔍 Поиск по темам грамматики…',
    gr_expl_lang: 'Объяснения:',
  },
  kk: {
    nav_home: 'Колодалар', nav_library: 'Кітапхана', nav_courses: 'Курстар', nav_known: 'Білемін', nav_settings: 'Баптаулар', nav_more: 'Тағы',
    theme_title: 'Тақырыпты ауыстыру', lang_title: 'Интерфейс тілі',
    goal_done: '🏆 Күндік мақсат орындалды!', goal_title: '🎯 Бүгінгі мақсат',
    goal_sub: '<b>{done}</b> / <b>{goal}</b> жауап · серия {streak} 🔥',
    repeat_all: '▶ Бәрін қайталау ({n})', all_done_badge: '✓ Бәрі қайталанды', hard_btn: '🔥 Қиын сөздер ({n})',
    stat_due: 'бүгінгі карточкалар', stat_today: 'бүгін жауап · {acc}', stat_streak: 'күн қатарынан', stat_known: 'білетін сөздер →',
    my_decks: 'Менің колодаларым', new_deck: '+ Жаңа колода', create_deck: 'Өз колодаңды жасау',
    leg_new: 'Жаңа', leg_learn: 'Үйренуде', leg_review: 'Қайталау',
    words_count: '{n} сөз', learn_btn: '▶ Оқу', games_btn: '🎮 Ойындар', activity_14: 'Соңғы 14 күндегі белсенділік',
    lib_pill: '📚 Сөздіктер кітапханасы · {n} сөз',
    lib_banner_title: 'Oxford 3000 (A1–B2), JLPT N5 және Грамматика',
    lib_banner_desc: 'Деңгейлер мен тақырыптар бойынша сөздіктер, сондай-ақ ағылшын (A1–B2) және жапон (N5) грамматикасы.',
    grammar_en_btn: '🇬🇧 Ағылшын грамматикасы', grammar_jp_btn: '🇯🇵 N5 грамматикасы', kana_btn: 'あ Кана',
    all_decks: '← Барлық колодалар', fast_quizlet: '⚡ Жылдам (Quizlet)', import_csv: '📥 CSV / тізім импорттау',
    export_csv: '📤 CSV экспорттау', settings_btn: '⚙ Баптаулар', delete_btn: 'Жою',
    add_word_title: 'Сөз қосу', add_btn: 'Қосу', words_in_deck: 'Колодадағы сөздер',
    shuffle_btn: '🔀 Араластыру', search_ph: '🔍 Іздеу…',
    study_modes: '🎮 Оқу тәсілдері ({n})',
    back: 'Артқа', next: 'Келесі', check: 'Тексеру', hint: '💡 Көмек', erase: '⌫ Өшіру', idk: 'Білмеймін',
    again: 'Қайтадан', hard: 'Қиын', good: 'Жақсы', easy: 'Оңай', show_answer: 'Жауапты көрсету',
    know_btn: '✓ Білемін', repeat_btn: '↺ Қайталау', undo_btn: '↩ Қайтару', flip_btn: '⇅ Аудару',
    lib_title: 'Курстар кітапханасы', lib_sub: 'Дайын бағдарламалар: сөздіктер, грамматика және тренажёрлар',
    lib_search_title: '🔍 Кітапхана бойынша жылдам іздеу', lib_search_ph: 'Ағылшын, жапон немесе орыс тілінде сөз енгізіңіз…',
    open_btn: 'Ашу', nothing_found: 'Ештеңе табылмады',
    known_title: 'Мен білетін сөздер', known_sub: 'Барлығы белгіленген: {n} · олар карточкалар мен ойындарда шықпайды',
    to_library: '📚 Кітапханаға', all_filter: 'Барлығы ({n})', return_learn: '↩ Қайта оқу',
    settings_title: 'Баптаулар', settings_sub: 'Интерфейс, импорт, кесте және синхрондау',
    ui_lang_label: 'Интерфейс тілі', ui_lang_desc: 'Мәзір мен батырмалар: орысша, қазақша, ағылшынша немесе жапонша',
    gram_lang_label: 'Грамматика түсіндірме тілі', gram_lang_desc: 'Түсіндірмелер, формулалар мен мысалдар орыс және қазақ тілдерінде',
    mode_cards: 'Anki карточкалары', mode_cards_d: 'Кесте бойынша аралық қайталау',
    mode_quizlet: 'Жылдам (Quizlet)', mode_quizlet_d: 'Оңға свайп = Білемін, солға = Қайталау',
    mode_sentence: 'Сөйлем құрастыр', mode_sentence_d: 'Аударылған сөйлемді блоктардан жинаңыз',
    mode_quiz: 'Жауап таңдау', mode_quiz_d: '4 нұсқадан аудармасын таңдаңыз',
    mode_cloze: 'Бос орынды толтыр', mode_cloze_d: 'Сөйлемге сөзді қойыңыз',
    mode_match: 'Жұптарды тап', mode_match_d: 'Сөздер мен аудармаларды уақытқа сәйкестендіріңіз',
    mode_memory: 'Мемори', mode_memory_d: 'Жұп карточкаларды есте сақтап ашыңыз',
    mode_write: 'Сөзді жаз', mode_write_d: 'Аудармасы бойынша сөзді жазыңыз',
    mode_scramble: 'Сөз құрастыр', mode_scramble_d: 'Араласқан әріптерден сөз жинаңыз',
    mode_hangman: 'Дар ағашы', mode_hangman_d: '6 талпыныста сөзді әріптеп табыңыз',
    mode_listen: 'Тыңдалым', mode_listen_d: 'Тыңдап, естіген сөзіңізді жазыңыз',
    mode_speak: 'Айтылым', mode_speak_d: 'Микрофонға сөзді айтып тексеріңіз',
    mode_tf: 'Шын не жалған', mode_tf_d: '60 секундта блиц-тексеру',
    mode_sprint: 'Спринт 60 сек', mode_sprint_d: 'Комбо және бонус-уақытпен жылдамдыққа тест',
    mode_survival: 'Төзімділік', mode_survival_d: '3 қатеге дейін шексіз ойын',
    // Grammar
    gr_hub_title: '📖 Грамматика және тренажёрлар',
    gr_hub_sub: 'Қазақ және орыс тілдеріндегі нақты түсіндірмелер, мысалдар және тәжірибе',
    gr_en_title: '🇬🇧 Ағылшын грамматикасы (A1–B2)',
    gr_en_sub: 'A1, A2, B1 және B2 деңгейлері бойынша {n} тақырып, мысалдар мен тренажёр',
    gr_jp_title: '🇯🇵 JLPT N5 грамматикасы',
    gr_jp_sub: 'N5 деңгейінің барлық {n} тақырыбы: формулалар, мысалдар және тренажёр',
    gr_progress: '<b>{done}</b> / <b>{total}</b> сабақ меңгерілді ({pct}%)',
    gr_train_quiz: '🎯 Тренажёр (тест)',
    gr_train_sentence: '🧱 Сөйлем құрастыр',
    gr_only_todo: 'Тек оқылмағандар',
    gr_only_todo_on: '✓ Оқылмағандар',
    gr_done_badge: '✓ Меңгерілді',
    gr_mark_done: '✓ Меңгерілді деп белгілеу',
    gr_formula: '📐 Жасалу формуласы',
    gr_explain: '💡 Қалай қолданылады',
    gr_examples: '📝 Дыбысталған мысалдар',
    gr_build_lesson: '🧱 Осы сөйлемдерді жинау',
    gr_mini_quiz: '🎯 Сабақты бекіту тесті',
    gr_correct: '✅ Дұрыс!',
    gr_wrong_ans: '❌ Дұрыс жауап:',
    gr_lesson_of: '{i}-сабақ / {n}',
    gr_all_lessons: '← Барлық сабақтар',
    gr_all_grammar: '← Барлық грамматика',
    gr_quiz_prompt: 'Бос орынға дұрыс грамматиканы таңдаңыз',
    gr_sb_prompt: 'Осы сөйлемді құрастырыңыз:',
    gr_sb_placeholder: 'Сөйлемді жинау үшін төмендегі блоктарды басыңыз…',
    gr_sb_shake: 'Реті дұрыс емес — алып тастау үшін жоғарғы блокты басыңыз немесе көмек алыңыз',
    gr_sb_ok: '✅ Керемет!',
    gr_sb_correct: 'Дұрыс нұсқа:',
    gr_open_lesson: '📖 #{id}-сабақты ашу',
    gr_topic: 'Тақырып:',
    gr_retry_round: '↻ Тағы раунд',
    gr_retry_wrong: 'Қателерді қайталау',
    gr_accuracy: 'дәлдік {acc}%',
    gr_review_mistakes: 'Қайталау керек ({n})',
    gr_search_ph: '🔍 Грамматика тақырыптарын іздеу…',
    gr_expl_lang: 'Түсіндірме тілі:',
  },
  en: {
    nav_home: 'Decks', nav_library: 'Library', nav_courses: 'Courses', nav_known: 'Known', nav_settings: 'Settings', nav_more: 'More',
    theme_title: 'Toggle theme', lang_title: 'Interface language',
    goal_done: '🏆 Daily goal completed!', goal_title: '🎯 Daily goal',
    goal_sub: '<b>{done}</b> of <b>{goal}</b> reviews · streak {streak} 🔥',
    repeat_all: '▶ Review all ({n})', all_done_badge: '✓ All caught up', hard_btn: '🔥 Hard ({n})',
    stat_due: 'cards due today', stat_today: 'reviews today · {acc}', stat_streak: 'day streak', stat_known: 'known words →',
    my_decks: 'My Decks', new_deck: '+ New deck', create_deck: 'Create your own deck',
    leg_new: 'New', leg_learn: 'Learning', leg_review: 'Review',
    words_count: '{n} words', learn_btn: '▶ Study', games_btn: '🎮 Games', activity_14: '14-Day Activity',
    lib_pill: '📚 Course Library · {n} words',
    lib_banner_title: 'Oxford 3000 (A1–B2), JLPT N5 & Grammar',
    lib_banner_desc: 'Curated vocabulary by level & topic, plus complete English (A1–B2) & Japanese (N5) grammar with trainers.',
    grammar_en_btn: '🇬🇧 EN Grammar', grammar_jp_btn: '🇯🇵 N5 Grammar', kana_btn: 'あ Kana',
    all_decks: '← All decks', fast_quizlet: '⚡ Fast (Quizlet)', import_csv: '📥 Import CSV / list',
    export_csv: '📤 Export CSV', settings_btn: '⚙ Settings', delete_btn: 'Delete',
    add_word_title: 'Add word', add_btn: 'Add', words_in_deck: 'Words in deck',
    shuffle_btn: '🔀 Shuffle', search_ph: '🔍 Search…',
    study_modes: '🎮 Study Modes ({n})',
    back: 'Back', next: 'Next', check: 'Check', hint: '💡 Hint', erase: '⌫ Undo', idk: "Don't know",
    again: 'Again', hard: 'Hard', good: 'Good', easy: 'Easy', show_answer: 'Show answer',
    know_btn: '✓ Know', repeat_btn: '↺ Repeat', undo_btn: '↩ Undo', flip_btn: '⇅ Flip sides',
    lib_title: 'Course Library', lib_sub: 'Ready-made courses: vocabulary, grammar & interactive trainers',
    lib_search_title: '🔍 Quick library search', lib_search_ph: 'Type a word in English, Japanese, hiragana or Russian…',
    open_btn: 'Open', nothing_found: 'Nothing found',
    known_title: 'Words I Know', known_sub: 'Total marked: {n} · skipped in flashcards and games',
    to_library: '📚 Library', all_filter: 'All ({n})', return_learn: '↩ Study again',
    settings_title: 'Settings', settings_sub: 'Interface, import, schedule & sync',
    ui_lang_label: 'Interface language', ui_lang_desc: 'Menus & buttons: Russian, Kazakh, English or Japanese',
    gram_lang_label: 'Grammar explanation language', gram_lang_desc: 'Grammar explanations, formulas & examples are in Russian or Kazakh',
    mode_cards: 'Anki Flashcards', mode_cards_d: 'Spaced repetition on schedule',
    mode_quizlet: 'Fast (Quizlet)', mode_quizlet_d: 'Swipe right = Know, left = Repeat',
    mode_sentence: 'Sentence Builder', mode_sentence_d: 'Build the sentence in English or Japanese from blocks',
    mode_quiz: 'Multiple Choice', mode_quiz_d: 'Pick the right translation out of 4',
    mode_cloze: 'Fill the Blank', mode_cloze_d: 'Insert the missing word into a sentence',
    mode_match: 'Match Pairs', mode_match_d: 'Connect words and translations against the clock',
    mode_memory: 'Memory', mode_memory_d: 'Flip matching word pairs from memory',
    mode_write: 'Type the Word', mode_write_d: 'Type the word from translation (romaji ok)',
    mode_scramble: 'Word Scramble', mode_scramble_d: 'Assemble the word from shuffled letters',
    mode_hangman: 'Hangman', mode_hangman_d: 'Guess the word letter by letter in 6 tries',
    mode_listen: 'Listening', mode_listen_d: 'Listen and type what you hear',
    mode_speak: 'Speaking', mode_speak_d: 'Say the word aloud to check pronunciation',
    mode_tf: 'True or False', mode_tf_d: '60-second blitz check',
    mode_sprint: '60s Sprint', mode_sprint_d: 'Speed quiz with combos & bonus time',
    mode_survival: 'Survival', mode_survival_d: 'Endless mix until 3 mistakes',
    // Grammar
    gr_hub_title: '📖 Grammar & Trainers',
    gr_hub_sub: 'Clear explanations (RU / KZ), live examples & interactive practice',
    gr_en_title: '🇬🇧 English Grammar (A1–B2)',
    gr_en_sub: 'Complete {n}-lesson course across A1, A2, B1 & B2 with examples & trainer',
    gr_jp_title: '🇯🇵 JLPT N5 Grammar',
    gr_jp_sub: 'All {n} N5 grammar points with formulas, examples, quiz & sentence builder',
    gr_progress: 'Completed <b>{done}</b> of <b>{total}</b> lessons ({pct}%)',
    gr_train_quiz: '🎯 Grammar Quiz',
    gr_train_sentence: '🧱 Sentence Builder',
    gr_only_todo: 'Unfinished only',
    gr_only_todo_on: '✓ Unfinished',
    gr_done_badge: '✓ Done',
    gr_mark_done: '✓ Mark as learned',
    gr_formula: '📐 Formula',
    gr_explain: '💡 Explanation',
    gr_examples: '📝 Examples with Audio',
    gr_build_lesson: '🧱 Practice these sentences',
    gr_mini_quiz: '🎯 Quick Lesson Check',
    gr_correct: '✅ Correct!',
    gr_wrong_ans: '❌ Correct answer:',
    gr_lesson_of: 'Lesson {i} of {n}',
    gr_all_lessons: '← All lessons',
    gr_all_grammar: '← All grammar',
    gr_quiz_prompt: 'Choose the correct grammar for the blank',
    gr_sb_prompt: 'Build this sentence:',
    gr_sb_placeholder: 'Tap the blocks below to build the sentence…',
    gr_sb_shake: 'Wrong order — tap a placed block to remove it, or use Hint',
    gr_sb_ok: '✅ Great job!',
    gr_sb_correct: 'Correct:',
    gr_open_lesson: '📖 Open lesson #{id}',
    gr_topic: 'Topic:',
    gr_retry_round: '↻ Play again',
    gr_retry_wrong: 'Retry mistakes',
    gr_accuracy: 'accuracy {acc}%',
    gr_review_mistakes: 'Review these ({n})',
    gr_search_ph: '🔍 Search grammar topics…',
    gr_expl_lang: 'Explanations:',
  },
  ja: {
    nav_home: 'デッキ', nav_library: 'ライブラリ', nav_courses: 'コース', nav_known: '既知', nav_settings: '設定', nav_more: 'その他',
    theme_title: 'テーマ切替', lang_title: '表示言語',
    goal_done: '🏆 今日の目標達成！', goal_title: '🎯 今日の目標',
    goal_sub: '<b>{done}</b> / <b>{goal}</b> 回答 · 連続 {streak}日 🔥',
    repeat_all: '▶ すべて復習 ({n})', all_done_badge: '✓ 復習完了', hard_btn: '🔥 苦手 ({n})',
    stat_due: '今日のカード', stat_today: '今日の回答 · {acc}', stat_streak: '日連続', stat_known: '知っている単語 →',
    my_decks: 'マイデッキ', new_deck: '+ 新規デッキ', create_deck: '新しいデッキを作成',
    leg_new: '新規', leg_learn: '学習中', leg_review: '復習',
    words_count: '{n}語', learn_btn: '▶ 学習', games_btn: '🎮 ゲーム', activity_14: '過去14日間の学習',
    lib_pill: '📚 単語ライブラリ · {n}語',
    lib_banner_title: 'Oxford 3000 (A1–B2)・JLPT N5・文法',
    lib_banner_desc: 'レベル別単語帳と、英語(A1–B2)・日本語(N5)の文法解説＆トレーニング。',
    grammar_en_btn: '🇬🇧 英語文法', grammar_jp_btn: '🇯🇵 N5文法', kana_btn: 'あ かな',
    all_decks: '← デッキ一覧', fast_quizlet: '⚡ 高速 (Quizlet)', import_csv: '📥 CSVインポート',
    export_csv: '📤 CSVエクスポート', settings_btn: '⚙ 設定', delete_btn: '削除',
    add_word_title: '単語を追加', add_btn: '追加', words_in_deck: 'デッキの単語',
    shuffle_btn: '🔀 シャッフル', search_ph: '🔍 検索…',
    study_modes: '🎮 学習モード ({n})',
    back: '戻る', next: '次へ', check: '確認', hint: '💡 ヒント', erase: '⌫ 戻す', idk: 'わからない',
    again: 'もう一度', hard: '難しい', good: '良い', easy: '簡単', show_answer: '答えを見る',
    know_btn: '✓ 知っている', repeat_btn: '↺ 復習', undo_btn: '↩ 元に戻す', flip_btn: '⇅ 表裏反転',
    lib_title: 'コースライブラリ', lib_sub: 'レベル別の単語帳・文法・トレーナー',
    lib_search_title: '🔍 ライブラリ全体検索', lib_search_ph: '英語・日本語・ひらがな・ロシア語で検索…',
    open_btn: '開く', nothing_found: '見つかりませんでした',
    known_title: '知っている単語', known_sub: '登録済み: {n}語 · カードやゲームでスキップされます',
    to_library: '📚 ライブラリへ', all_filter: 'すべて ({n})', return_learn: '↩ 再学習',
    settings_title: '設定', settings_sub: '表示言語・インポート・スケジュール・同期',
    ui_lang_label: '表示言語', ui_lang_desc: 'メニューとボタン：ロシア語・カザフ語・英語・日本語',
    gram_lang_label: '文法解説の言語', gram_lang_desc: '文法解説はロシア語またはカザフ語で表示されます',
    mode_cards: 'Ankiカード', mode_cards_d: '間隔反復で効率よく暗記',
    mode_quizlet: '高速 (Quizlet)', mode_quizlet_d: '右スワイプ＝知っている、左＝復習',
    mode_sentence: '文づくり', mode_sentence_d: 'ブロックを並べて英語・日本語の文を作る',
    mode_quiz: '4択クイズ', mode_quiz_d: '4つの選択肢から意味を選ぶ',
    mode_cloze: '穴埋め', mode_cloze_d: '例文の空欄に正しい単語を入れる',
    mode_match: 'ペア探し', mode_match_d: '単語と訳を素早くマッチさせる',
    mode_memory: '神経衰弱', mode_memory_d: '記憶力でペアカードをめくる',
    mode_write: 'スペル入力', mode_write_d: '訳を見て単語を入力（ローマ字可）',
    mode_scramble: '文字並べ替え', mode_scramble_d: 'バラバラの文字から単語を作る',
    mode_hangman: 'ハングマン', mode_hangman_d: '6回以内に文字を当てる',
    mode_listen: 'リスニング', mode_listen_d: '音声を聞いて単語を入力',
    mode_speak: '発音チェック', mode_speak_d: 'マイクで発音して確認',
    mode_tf: '○×クイズ', mode_tf_d: '60秒のスピード判定',
    mode_sprint: '60秒スプリント', mode_sprint_d: 'コンボとボーナス時間付き早押し',
    mode_survival: 'サバイバル', mode_survival_d: '3ミスまで続くエンドレス',
    // Grammar
    gr_hub_title: '📖 文法とトレーナー',
    gr_hub_sub: 'わかりやすい解説（RU / KZ）・例文・練習問題',
    gr_en_title: '🇬🇧 英語文法 (A1–B2)',
    gr_en_sub: 'A1・A2・B1・B2の全{n}レッスン＋例文＆トレーナー',
    gr_jp_title: '🇯🇵 JLPT N5 文法',
    gr_jp_sub: 'N5の全{n}項目：公式・例文・クイズ・文づくり',
    gr_progress: '学習済み <b>{done}</b> / <b>{total}</b> レッスン ({pct}%)',
    gr_train_quiz: '🎯 文法クイズ',
    gr_train_sentence: '🧱 文づくり練習',
    gr_only_todo: '未学習のみ',
    gr_only_todo_on: '✓ 未学習のみ',
    gr_done_badge: '✓ 学習済',
    gr_mark_done: '✓ 学習済みにする',
    gr_formula: '📐 接続・公式',
    gr_explain: '💡 解説',
    gr_examples: '📝 音声付き例文',
    gr_build_lesson: '🧱 この例文を組み立てる',
    gr_mini_quiz: '🎯 確認ミニテスト',
    gr_correct: '✅ 正解！',
    gr_wrong_ans: '❌ 正解：',
    gr_lesson_of: 'レッスン {i} / {n}',
    gr_all_lessons: '← レッスン一覧',
    gr_all_grammar: '← 文法トップ',
    gr_quiz_prompt: '空欄に入る正しい文法を選んでください',
    gr_sb_prompt: 'この文を組み立ててください：',
    gr_sb_placeholder: '下のブロックをタップして文を組み立てましょう…',
    gr_sb_shake: '語順が違います。上のブロックをタップして外すか、ヒントを使ってください',
    gr_sb_ok: '✅ すばらしい！',
    gr_sb_correct: '正解：',
    gr_open_lesson: '📖 レッスン #{id} を開く',
    gr_topic: 'テーマ：',
    gr_retry_round: '↻ もう一度',
    gr_retry_wrong: '間違いを復習',
    gr_accuracy: '正答率 {acc}%',
    gr_review_mistakes: '復習ポイント ({n})',
    gr_search_ph: '🔍 文法トピックを検索…',
    gr_expl_lang: '解説言語：',
  },
};

function uiLang() {
  const l = typeof db !== 'undefined' && db?.settings?.uiLang;
  return I18N[l] ? l : 'ru';
}

function gramLang() {
  const explicit = typeof db !== 'undefined' && db?.settings?.grammarLang;
  if (explicit === 'kk' || explicit === 'ru') return explicit;
  return uiLang() === 'kk' ? 'kk' : 'ru';
}

function t(key, vars) {
  const dict = I18N[uiLang()] || I18N.ru;
  let str = dict[key] ?? I18N.ru[key] ?? key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      str = str.replaceAll(`{${k}}`, String(v));
    }
  }
  return str;
}

function applyStaticI18n() {
  const lang = uiLang();
  if (document.documentElement) document.documentElement.lang = lang;
  const setText = (sel, key) => { const el = $(sel); if (el) el.textContent = t(key); };
  setText('.top-nav [data-nav="home"]', 'nav_home');
  setText('.top-nav [data-nav="library"]', 'nav_library');
  setText('.top-nav [data-nav="known"]', 'nav_known');
  setText('.top-nav [data-nav="settings"]', 'nav_settings');
  setText('.mobile-nav [data-nav="home"] span', 'nav_home');
  setText('.mobile-nav [data-nav="library"] span', 'nav_courses');
  setText('.mobile-nav [data-nav="known"] span', 'nav_known');
  setText('.mobile-nav [data-nav="settings"] span', 'nav_more');
  const langBtn = $('#lang-btn');
  if (langBtn) {
    const info = UI_LANGS.find(x => x[0] === lang) || UI_LANGS[0];
    langBtn.textContent = info[2];
    langBtn.title = `${t('lang_title')}: ${info[1]}`;
  }
}

function cycleUiLang() {
  const cur = uiLang();
  const idx = UI_LANGS.findIndex(x => x[0] === cur);
  const next = UI_LANGS[(idx + 1) % UI_LANGS.length];
  setUiLang(next[0]);
}

function setUiLang(code) {
  if (!I18N[code]) return;
  db.settings.uiLang = code;
  // Если выбран казахский интерфейс, по умолчанию включаем казахские объяснения грамматики
  if (code === 'kk') db.settings.grammarLang = 'kk';
  else if (code === 'ru') db.settings.grammarLang = 'ru';
  save();
  applyStaticI18n();
  const info = UI_LANGS.find(x => x[0] === code);
  if (typeof toast === 'function' && info) toast(`${info[1]}`);
  if (typeof render === 'function') render();
}

function setGrammarLang(code) {
  if (code !== 'ru' && code !== 'kk') return;
  db.settings.grammarLang = code;
  save();
  if (typeof render === 'function') render();
}
