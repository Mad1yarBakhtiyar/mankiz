'use strict';
/* ================== Изучение английского по песням (YouTube + Словарь + Сленг + Сборка фраз + Караоке) ================== */
let songFilter = 'all';
let songTab = 'vocab'; // 'vocab' | 'slang' | 'builder' | 'lyrics'
let songBuilder = null;
let songWordPopup = null;
let albumOpen = { id: null, showTr: false, popup: null };

function allAlbums() { return window.MANKIZ_ALBUMS || []; }
function findAlbum(id) { return allAlbums().find(a => a.id === id); }

const isSongKk = () => (typeof gramLang === 'function' ? gramLang() === 'kk' : false);
const sField = (obj, ruK, kkK) => (isSongKk() && obj?.[kkK] ? obj[kkK] : (obj?.[ruK] || obj?.[kkK] || ''));

function customSongs() {
  db.customSongs ||= [];
  return db.customSongs;
}
function allSongs() {
  return [...(window.MANKIZ_SONGS || []), ...customSongs()];
}
function findSong(id) {
  return allSongs().find(s => s.id === id);
}
function songDoneMap() {
  db.songsDone ||= {};
  return db.songsDone;
}
function isSongDone(id) { return Boolean(songDoneMap()[id]); }
function toggleSongDone(id) {
  const m = songDoneMap();
  if (m[id]) delete m[id]; else m[id] = true;
  save();
  if (typeof playSfx === 'function') playSfx(m[id] ? 'know' : 'flip');
  return Boolean(m[id]);
}
function songLyricsMap() {
  db.songLyrics ||= {};
  return db.songLyrics;
}
function extractYouTubeId(input) {
  const s = String(input || '').trim();
  if (/^[A-Za-z0-9_-]{11}$/.test(s)) return s;
  const m = s.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : '';
}

/* ---------- Добавление слова из песни в колоду «🎵 Слова из песен» ---------- */
function getSongsDeck(lang = 'en-US') {
  const key = `songs-vocab:${lang}`;
  let d = db.decks.find(x => x.sourceKey === key);
  if (!d) {
    d = {
      id: uid(),
      name: lang === 'ja-JP' ? '🎵 Слова из песен (JP)' : '🎵 Слова из песен (EN)',
      lang,
      direction: 'forward',
      sourceKey: key,
      created: Date.now(),
    };
    db.decks.push(d);
    save();
  }
  return d;
}

function isWordInSongsDeck(word, lang = 'en-US') {
  const w = String(word || '').trim().toLowerCase();
  const d = db.decks.find(x => x.sourceKey === `songs-vocab:${lang}`);
  return Boolean(d && deckCards(d.id).some(c => c.front.toLowerCase() === w));
}

function addSongWordToDeck(word, ru, pos = '', ex = '', lang = 'en-US') {
  const d = getSongsDeck(lang);
  const w = String(word || '').trim();
  if (!w) return false;
  if (deckCards(d.id).some(c => c.front.toLowerCase() === w.toLowerCase())) return false;
  const card = newCard(d.id, w, ru || w, ex, pos, '');
  db.cards.push(card);
  save();
  return true;
}

function lookupWordInBuiltins(word, song) {
  const clean = String(word || '').toLowerCase().replace(/^[^a-zа-яёәғқңөұүһі']+|[^a-zа-яёәғқңөұүһі']+$/gi, '');
  if (!clean) return null;
  // 1. Сначала ищем в словаре самой песни
  const inSong = (song?.vocab || []).find(v => v.w.toLowerCase() === clean || v.w.toLowerCase().split(/\s+/).includes(clean));
  if (inSong) return { word: inSong.w, pos: inSong.pos, ru: sField(inSong, 'ru', 'kk'), ex: inSong.ex };
  // 2. Затем ищем в Oxford 3000 (3000 слов!)
  const ox = window.MANKIZ_OXFORD?.words || [];
  let hit = ox.find(w => w[0].toLowerCase() === clean);
  if (!hit && clean.length > 3) {
    // Попробуем базовую форму (без s / ed / ing)
    const stems = [clean.replace(/s$/, ''), clean.replace(/ed$/, ''), clean.replace(/ing$/, ''), clean.replace(/ies$/, 'y')];
    hit = ox.find(w => stems.includes(w[0].toLowerCase()));
  }
  if (hit) return { word: hit[0], pos: hit[1], ru: hit[4], ex: hit[5] };
  return { word: clean, pos: '', ru: '', ex: '' };
}

/* ---------- 1. Каталог песен (#/songs) ---------- */
function renderSongsList() {
  const app = $('#app');
  const songs = allSongs();
  const artists = [...new Set(songs.map(s => s.artist))];
  const doneCnt = songs.filter(s => isSongDone(s.id)).length;
  const filtered = songs.filter(s => {
    if (songFilter === 'all') return true;
    if (songFilter === 'custom') return Boolean(s.custom);
    return s.artist === songFilter;
  });

  app.innerHTML = `
  <a href="#/library" class="back">← ${esc(t('nav_library'))}</a>
  <div class="row-between">
    <div>
      <h1>${esc(t('songs_title'))}</h1>
      <div class="muted">${esc(t('songs_sub'))}</div>
    </div>
    <div class="btns">
      ${typeof grLangToggleHtml === 'function' ? grLangToggleHtml() : ''}
      <button class="btn primary" data-act="song-new-modal">${esc(t('songs_add_btn'))}</button>
    </div>
  </div>

  ${allAlbums().length ? `
  <div class="sec-head" style="margin-top:18px"><h2>💿 Альбомы · Изучай историю альбомов на английском</h2></div>
  <div class="album-grid">
    ${allAlbums().map(a => {
      const tracks = (a.trackIds || []).map(id => findSong(id)).filter(Boolean);
      const doneT = tracks.filter(tr => isSongDone(tr.id)).length;
      const thumb = a.coverYtId ? `https://i.ytimg.com/vi/${esc(a.coverYtId)}/hqdefault.jpg` : '';
      return `
      <a class="album-card" href="#/album/${esc(a.id)}">
        <div class="album-cover" style="${thumb ? `background-image:url('${thumb}')` : ''}">
          <span class="badge new">💿 ${esc(a.year)} · ${esc(a.level)}</span>
        </div>
        <div class="album-info">
          <div class="song-artist">${esc(a.artist)} · ${esc(a.genre)}</div>
          <div class="album-title">${esc(a.title)}</div>
          <p class="muted" style="margin:6px 0 10px;font-size:.88rem">${esc((a.story?.[0]?.en || '').slice(0, 130))}…</p>
          <div class="album-foot">
            <span>🎵 ${tracks.length} треков · 📖 English Story</span>
            <span class="badge ${doneT === tracks.length && tracks.length ? 'review' : 'new'}">${doneT}/${tracks.length}</span>
          </div>
        </div>
      </a>`;
    }).join('')}
  </div>` : ''}

  <div class="sec-head" style="margin-top:22px"><h2>🎵 Все треки</h2></div>

  <div class="gr-filters">
    <div class="gr-cats">
      <button class="lvl-tab ${songFilter === 'all' ? 'active' : ''}" data-act="song-filter" data-f="all">${esc(t('all_filter', { n: songs.length }))}</button>
      ${artists.map(a => {
        const cnt = songs.filter(s => s.artist === a).length;
        return `<button class="lvl-tab ${songFilter === a ? 'active' : ''}" data-act="song-filter" data-f="${esc(a)}">🎤 ${esc(a)} (${cnt})</button>`;
      }).join('')}
      ${customSongs().length ? `<button class="lvl-tab ${songFilter === 'custom' ? 'active' : ''}" data-act="song-filter" data-f="custom">⭐ ${esc(t('songs_mine'))} (${customSongs().length})</button>` : ''}
    </div>
  </div>

  <div class="song-grid">
    ${filtered.map(s => {
      const done = isSongDone(s.id);
      const thumb = s.ytId ? `https://i.ytimg.com/vi/${esc(s.ytId)}/hqdefault.jpg` : '';
      return `
      <a class="song-card ${done ? 'is-done' : ''}" href="#/songs/${esc(s.id)}">
        <div class="song-thumb" style="${thumb ? `background-image:url('${thumb}')` : ''}">
          <span class="song-play-pill">▶ YouTube</span>
          <span class="badge ${done ? 'review' : 'new'}">${done ? '✓' : esc(s.level || 'EN')}</span>
        </div>
        <div class="song-body">
          <div class="song-artist">${esc(s.artist)} · ${esc(s.genre || 'Music')}</div>
          <div class="song-title">${esc(s.title)}</div>
          <div class="song-desc">${esc(sField(s, 'summary', 'summaryKk'))}</div>
          <div class="song-meta">
            <span>📖 ${(s.vocab || []).length}</span>
            <span>💬 ${(s.slang || []).length}</span>
            <span>🧱 ${(s.sentences || []).length}</span>
          </div>
        </div>
      </a>`;
    }).join('')}
  </div>

  ${doneCnt ? `<div class="muted" style="margin-top:16px;text-align:center">${esc(t('songs_progress', { done: doneCnt, total: songs.length }))}</div>` : ''}`;
  enhanceButtons(app);
}

/* ---------- 2. Страница одной песни (#/songs/:id) ---------- */
function setupSongBuilder(song) {
  const list = song.sentences || [];
  if (!list.length) { songBuilder = null; return; }
  songBuilder = { songId: song.id, list, i: 0, correct: 0, total: 0, finished: false, s: null };
  setupSongBuilderItem();
}

function setupSongBuilderItem() {
  if (!songBuilder || songBuilder.i >= songBuilder.list.length) return;
  const item = songBuilder.list[songBuilder.i];
  const tokens = (item.chunks && item.chunks.length >= 2) ? item.chunks : splitSentenceTokens(item.en, 'en-US');
  let order = shuffle(tokens.map((_, i) => i));
  for (let t0 = 0; t0 < 10 && tokens.length > 1 && order.every((v, i) => tokens[v] === tokens[i]); t0++) order = shuffle(order);
  songBuilder.s = { item, tokens, bank: order.map(i => tokens[i]), picked: [], result: null, shake: false };
}

function renderSongPage(id, preservePlayer = false) {
  const app = $('#app');
  const song = findSong(id);
  if (!song) { location.hash = '#/songs'; return; }
  if (!songBuilder || songBuilder.songId !== song.id) setupSongBuilder(song);

  // Если плеер уже на экране для этой песни, обновляем только вкладку, чтобы музыка НЕ прерывалась!
  if (preservePlayer && $('#song-tab-body') && $('#song-page-root')?.dataset?.songId === song.id) {
    renderSongTabContent(song);
    return;
  }

  const done = isSongDone(song.id);
  const ytEmbed = song.ytId
    ? `<div class="song-player-wrap">
         <iframe class="song-iframe" src="https://www.youtube-nocookie.com/embed/${esc(song.ytId)}?rel=0&modestbranding=1" title="${esc(song.artist)} — ${esc(song.title)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
       </div>`
    : `<div class="panel" style="text-align:center;margin-top:12px"><p class="muted">YouTube-ссылка не указана</p></div>`;

  app.innerHTML = `
  <div id="song-page-root" data-song-id="${esc(song.id)}">
    <div class="study-top">
      <a href="#/songs" class="back">← ${esc(t('songs_all'))}</a>
      <div class="muted">${esc(song.artist)} · ${esc(song.level || 'EN')}</div>
    </div>

    <div class="panel song-head-panel">
      <div class="row-between">
        <div>
          <h1 style="margin:0">${esc(song.title)}</h1>
          <div class="muted">${esc(song.artist)} · ${esc(song.genre || 'Music')} · ${esc(song.level || 'EN')}</div>
        </div>
        <div class="btns">
          ${typeof grLangToggleHtml === 'function' ? grLangToggleHtml() : ''}
          ${song.ytId ? `<a class="btn small" href="https://www.youtube.com/watch?v=${esc(song.ytId)}" target="_blank" rel="noopener">YouTube ↗</a>` : ''}
          <button class="btn small ${done ? 'primary' : ''}" data-act="song-toggle-done" data-id="${esc(song.id)}">${esc(done ? t('gr_done_badge') : t('gr_mark_done'))}</button>
          ${song.custom ? `<button class="btn small danger" data-act="song-delete" data-id="${esc(song.id)}">${esc(t('delete_btn'))}</button>` : ''}
        </div>
      </div>
      ${ytEmbed}
      <p class="muted" style="margin:12px 0 0">${esc(sField(song, 'summary', 'summaryKk'))}</p>
    </div>

    <div class="song-tabs" id="song-tabs"></div>
    <div id="song-tab-body"></div>
  </div>`;
  renderSongTabContent(song);
  enhanceButtons(app);
}

function renderSongTabContent(song) {
  const tabsEl = $('#song-tabs');
  const bodyEl = $('#song-tab-body');
  if (!tabsEl || !bodyEl) return;

  const tabs = [
    ['vocab', `📖 ${t('songs_tab_vocab')} (${(song.vocab || []).length})`],
    ['slang', `💬 ${t('songs_tab_slang')} (${(song.slang || []).length})`],
    ['builder', `🧱 ${t('songs_tab_builder')} (${(song.sentences || []).length})`],
    ['lyrics', `🎤 ${t('songs_tab_lyrics')}`],
  ];
  tabsEl.innerHTML = tabs.map(([k, lbl]) =>
    `<button class="lvl-tab ${songTab === k ? 'active' : ''}" data-act="song-tab" data-tab="${k}" data-id="${esc(song.id)}">${esc(lbl)}</button>`
  ).join('');

  if (songTab === 'vocab') {
    const vocab = song.vocab || [];
    bodyEl.innerHTML = `
    <div class="panel" style="margin-top:14px">
      <div class="row-between" style="margin-bottom:14px">
        <h3 style="margin:0">📖 ${esc(t('songs_tab_vocab'))}</h3>
        ${vocab.length ? `<button class="btn small primary" data-act="song-add-all" data-id="${esc(song.id)}">${esc(t('songs_add_all'))}</button>` : ''}
      </div>
      ${vocab.length ? `<div class="lib-word-list">${vocab.map((v, i) => {
        const added = isWordInSongsDeck(v.w, song.lang || 'en-US');
        return `
        <div class="lib-word-card ${added ? 'is-known' : ''}">
          <div class="lib-word-head">
            <div class="lib-word-main">
              <span class="lib-w">${esc(v.w)}</span>
              ${v.pos ? `<span class="meta-pill">${esc(v.pos)}</span>` : ''}
              <button class="icon-btn" data-act="speak-text" data-t="${esc(v.w)}" data-lang="${esc(song.lang || 'en-US')}">🔊</button>
            </div>
            <div class="lib-word-right">
              <div class="lib-ru">${esc(sField(v, 'ru', 'kk'))}</div>
              <button class="know-btn ${added ? 'active' : ''}" data-act="song-add-word" data-id="${esc(song.id)}" data-i="${i}">${added ? '✓ В колоде' : '+ В колоду'}</button>
            </div>
          </div>
          ${v.ex ? `<div class="lib-usage"><div class="lib-ex">${esc(v.ex)} <button class="icon-btn" data-act="speak-text" data-t="${esc(v.ex)}" data-lang="${esc(song.lang || 'en-US')}">🔊</button></div></div>` : ''}
        </div>`;
      }).join('')}</div>` : `<div class="empty">${esc(t('nothing_found'))}</div>`}
    </div>`;
  } else if (songTab === 'slang') {
    const list = song.slang || [];
    bodyEl.innerHTML = `
    <div class="panel" style="margin-top:14px">
      <h3 style="margin:0 0 14px">💬 ${esc(t('songs_tab_slang'))}</h3>
      ${list.length ? `<div class="gr-ex-list">${list.map(it => `
        <div class="gr-ex-item">
          <div class="gr-ex-jp">
            <span>${esc(it.term)}</span>
            <button class="icon-btn" data-act="speak-text" data-t="${esc(it.term.replace(/\([^)]*\)/g, ''))}" data-lang="${esc(song.lang || 'en-US')}">🔊</button>
          </div>
          <div class="gr-ex-ru" style="color:var(--text);margin-top:6px">${esc(sField(it, 'ru', 'kk'))}</div>
          ${it.ex ? `<div class="gr-ex-rm" style="margin-top:6px">💬 ${esc(it.ex)} <button class="icon-btn" data-act="speak-text" data-t="${esc(it.ex)}" data-lang="${esc(song.lang || 'en-US')}">🔊</button></div>` : ''}
        </div>`).join('')}</div>` : `<div class="empty">${esc(t('nothing_found'))}</div>`}
    </div>`;
  } else if (songTab === 'builder') {
    if (!songBuilder || !songBuilder.list.length) {
      bodyEl.innerHTML = `<div class="panel done" style="margin-top:14px"><p class="muted">${esc(t('nothing_found'))}</p></div>`;
    } else if (songBuilder.finished) {
      const acc = songBuilder.total ? Math.round((songBuilder.correct / songBuilder.total) * 100) : 0;
      bodyEl.innerHTML = `
      <div class="panel done result" style="margin-top:14px">
        <div class="big-emoji">${acc >= 80 ? '🏆' : '🎵'}</div>
        <h2>${esc(song.title)}</h2>
        <div class="score-big">${songBuilder.correct} / ${songBuilder.total}</div>
        <p class="muted">${esc(t('gr_accuracy', { acc }))}</p>
        <div class="btns">
          <button class="btn primary" data-act="song-sb-restart" data-id="${esc(song.id)}">${esc(t('gr_retry_round'))}</button>
        </div>
      </div>`;
    } else {
      const s = songBuilder.s;
      const builtChips = s.picked.length
        ? s.picked.map((bi, pos) => `<button class="sb-chip placed" data-act="song-sb-unpick" data-pos="${pos}" ${s.result ? 'disabled' : ''}>${esc(s.bank[bi])}</button>`).join('')
        : `<span class="sb-placeholder">${esc(t('gr_sb_placeholder'))}</span>`;
      const bankChips = s.bank.map((tok, i) => {
        const used = s.picked.includes(i);
        return `<button class="sb-chip ${used ? 'used' : ''}" data-act="song-sb-pick" data-i="${i}" ${used || s.result ? 'disabled' : ''}>${esc(tok)}</button>`;
      }).join('');
      let res = '';
      if (s.result === 'ok') res = `<div class="g-result correct">${esc(t('gr_sb_ok'))} <b>${esc(s.item.en)}</b> <button class="icon-btn" data-act="speak-text" data-t="${esc(s.item.en)}" data-lang="${esc(song.lang || 'en-US')}">🔊</button></div>`;
      else if (s.result === 'wrong') res = `<div class="g-result wrong">${esc(t('gr_sb_correct'))} <b>${esc(s.item.en)}</b> <button class="icon-btn" data-act="speak-text" data-t="${esc(s.item.en)}" data-lang="${esc(song.lang || 'en-US')}">🔊</button></div>`;
      else if (s.shake) res = `<div class="g-result wrong">${esc(t('gr_sb_shake'))}</div>`;

      bodyEl.innerHTML = `
      <div class="flashcard game-card sb-card" style="margin-top:14px">
        <div class="muted">${songBuilder.i + 1} / ${songBuilder.list.length} · ✅ ${songBuilder.correct}</div>
        <div class="sb-answer ${s.result || ''} ${s.shake ? 'shake' : ''}">${builtChips}</div>
        ${res}
        <div class="sb-ru-box">
          <div class="sb-ru-label">${isSongKk() ? '🇰🇿' : '🇷🇺'} ${esc(t('gr_sb_prompt'))}</div>
          <div class="sb-ru-text">${esc(sField(s.item, 'ru', 'kk'))}</div>
        </div>
      </div>
      <div class="sb-bank">${bankChips}</div>
      <div class="answer-bar">${s.result
        ? `<button class="btn primary big" data-act="song-sb-next" data-id="${esc(song.id)}">${esc(t('next'))}</button>`
        : `<button class="btn" data-act="song-sb-erase" data-id="${esc(song.id)}">${esc(t('erase'))}</button>
           <button class="btn" data-act="song-sb-hint" data-id="${esc(song.id)}">${esc(t('hint'))}</button>
           <button class="btn" data-act="song-sb-giveup" data-id="${esc(song.id)}">${esc(t('idk'))}</button>
           <button class="btn primary big" data-act="song-sb-check" data-id="${esc(song.id)}" ${s.picked.length ? '' : 'disabled'}>${esc(t('check'))}</button>`}
      </div>`;
    }
  } else if (songTab === 'lyrics') {
    const raw = songLyricsMap()[song.id] || '';
    const lines = raw.split(/\r?\n/).map(l => l.replace(/^\[\d+:\d+(?:\.\d+)?\]\s*/, '').trim()).filter(Boolean);
    const interactiveLines = lines.map(line => {
      const words = line.split(/(\s+)/).map(tok => {
        if (!tok.trim()) return tok;
        return `<button type="button" class="lyric-word" data-act="song-lyric-word" data-id="${esc(song.id)}" data-w="${esc(tok)}">${esc(tok)}</button>`;
      }).join('');
      return `<div class="lyric-line">${words}</div>`;
    }).join('');

    const pop = songWordPopup && songWordPopup.songId === song.id ? `
      <div class="lyric-popup">
        <div class="row-between">
          <div>
            <b>${esc(songWordPopup.word)}</b>
            ${songWordPopup.pos ? `<span class="meta-pill">${esc(songWordPopup.pos)}</span>` : ''}
            <button class="icon-btn" data-act="speak-text" data-t="${esc(songWordPopup.word)}" data-lang="${esc(song.lang || 'en-US')}">🔊</button>
          </div>
          <button class="btn small primary" data-act="song-popup-add" data-id="${esc(song.id)}">+ В колоду</button>
        </div>
        <div class="muted" style="margin-top:6px">${songWordPopup.ru ? esc(songWordPopup.ru) : 'Перевод не найден в базовом словаре — можно добавить слово и вписать свой перевод в колоде.'}</div>
      </div>` : '';

    bodyEl.innerHTML = `
    <div class="panel" style="margin-top:14px">
      <div class="row-between" style="margin-bottom:10px">
        <h3 style="margin:0">🎤 ${esc(t('songs_tab_lyrics'))}</h3>
        ${raw ? `<button class="btn small" data-act="song-edit-lyrics" data-id="${esc(song.id)}">✏️ Изменить текст</button>` : ''}
      </div>
      <p class="muted" style="margin-top:0">${esc(t('songs_lyrics_hint'))}</p>
      ${pop}
      ${lines.length
        ? `<div class="lyrics-box">${interactiveLines}</div>`
        : `<textarea id="song-lyrics-inp" rows="7" placeholder="Вставьте сюда текст песни (или .lrc) — каждое слово станет кликабельным…"></textarea>
           <div class="btns" style="margin-top:10px"><button class="btn primary" data-act="song-save-lyrics" data-id="${esc(song.id)}">💾 Сохранить и разобрать</button></div>`}
    </div>`;
  }
  enhanceButtons(bodyEl);
}

/* ---------- 3. Модалка «+ Добавить свою песню» ---------- */
function openNewSongModal() {
  openModal(`
    <h2>${esc(t('songs_add_btn'))}</h2>
    <p class="muted">Вставьте ссылку на любой клип или трек с YouTube (на английском или японском) и текст песни.</p>
    <form id="new-song-form" class="modal-form">
      <label>Исполнитель<input name="artist" placeholder="Например: The Weeknd, Tame Impala, YOASOBI" required></label>
      <label>Название песни<input name="title" placeholder="Например: After Hours" required></label>
      <label>Ссылка на YouTube<input name="yt" placeholder="https://www.youtube.com/watch?v=..." required></label>
      <div class="grid2">
        <label>Уровень
          <select name="level"><option>A1</option><option>A2</option><option selected>B1</option><option>B2</option><option>N5</option></select>
        </label>
        <label>Язык
          <select name="lang"><option value="en-US">Английский</option><option value="ja-JP">Японский</option></select>
        </label>
      </div>
      <label>Текст песни (необязательно — можно вставить позже)<textarea name="lyrics" rows="5" placeholder="Вставьте текст или .lrc…"></textarea></label>
      <div class="modal-actions">
        <button type="button" class="btn" data-act="close">${esc(t('back'))}</button>
        <button type="submit" class="btn primary">${esc(t('add_btn'))}</button>
      </div>
    </form>`, box => {
    $('#new-song-form', box).onsubmit = e => {
      e.preventDefault();
      const f = e.target.elements;
      const ytId = extractYouTubeId(f.yt.value);
      if (!ytId) return toast('Не удалось распознать ссылку YouTube');
      const id = 'custom-' + uid();
      const song = {
        id, custom: true,
        artist: f.artist.value.trim(),
        title: f.title.value.trim(),
        level: f.level.value,
        lang: f.lang.value,
        genre: 'Custom',
        ytId,
        summary: 'Пользовательский трек — нажимайте на слова в тексте, чтобы добавлять их в колоду.',
        summaryKk: 'Пайдаланушы трегі — сөздерді колодаға қосу үшін мәтіндегі сөздерді басыңыз.',
        vocab: [], slang: [], sentences: [],
      };
      customSongs().unshift(song);
      const lyr = f.lyrics.value.trim();
      if (lyr) songLyricsMap()[id] = lyr;
      save();
      closeModal();
      songTab = lyr ? 'lyrics' : 'vocab';
      toast('Песня добавлена 🎵');
      location.hash = `#/songs/${id}`;
    };
  });
}

const songActions = {
  'song-filter': el => { songFilter = el.dataset.f; renderSongsList(); },
  'song-new-modal': openNewSongModal,
  'song-toggle-done': el => {
    const v = toggleSongDone(el.dataset.id);
    toast(v ? t('gr_done_badge') : '↩');
    renderSongPage(el.dataset.id, false);
  },
  'song-delete': el => {
    if (!confirm('Удалить эту песню?')) return;
    db.customSongs = customSongs().filter(s => s.id !== el.dataset.id);
    delete songLyricsMap()[el.dataset.id];
    save();
    toast('Удалено');
    location.hash = '#/songs';
  },
  'song-tab': el => {
    songTab = el.dataset.tab;
    renderSongPage(el.dataset.id, true);
  },
  'song-add-word': el => {
    const song = findSong(el.dataset.id);
    const v = song?.vocab?.[Number(el.dataset.i)];
    if (!v) return;
    const ok = addSongWordToDeck(v.w, sField(v, 'ru', 'kk'), v.pos, v.ex, song.lang || 'en-US');
    if (typeof playSfx === 'function') playSfx(ok ? 'ok' : 'flip');
    toast(ok ? `«${v.w}» → 🎵 Слова из песен` : 'Слово уже в колоде');
    renderSongPage(song.id, true);
  },
  'song-add-all': el => {
    const song = findSong(el.dataset.id);
    if (!song) return;
    let n = 0;
    (song.vocab || []).forEach(v => {
      if (addSongWordToDeck(v.w, sField(v, 'ru', 'kk'), v.pos, v.ex, song.lang || 'en-US')) n++;
    });
    if (typeof playSfx === 'function') playSfx('know');
    toast(n ? `Добавлено в «🎵 Слова из песен»: ${n}` : 'Все слова уже в колоде');
    renderSongPage(song.id, true);
  },
  'song-sb-pick': el => {
    const s = songBuilder?.s;
    const i = Number(el.dataset.i);
    if (!s || s.result || s.picked.includes(i)) return;
    s.picked.push(i); s.shake = false;
    if (typeof playSfx === 'function') playSfx('flip');
    renderSongPage(songBuilder.songId, true);
  },
  'song-sb-unpick': el => {
    const s = songBuilder?.s;
    const pos = Number(el.dataset.pos);
    if (!s || s.result || pos < 0 || pos >= s.picked.length) return;
    s.picked.splice(pos, 1); s.shake = false;
    renderSongPage(songBuilder.songId, true);
  },
  'song-sb-erase': el => {
    const s = songBuilder?.s;
    if (!s || s.result || !s.picked.length) return;
    s.picked.pop(); s.shake = false;
    renderSongPage(el.dataset.id, true);
  },
  'song-sb-hint': el => {
    const s = songBuilder?.s;
    if (!s || s.result) return;
    let keep = 0;
    while (keep < s.picked.length && s.bank[s.picked[keep]] === s.tokens[keep]) keep++;
    s.picked = s.picked.slice(0, keep);
    if (keep < s.tokens.length) {
      const need = s.tokens[keep];
      const idx = s.bank.findIndex((tok, i) => tok === need && !s.picked.includes(i));
      if (idx >= 0) s.picked.push(idx);
    }
    s.shake = false;
    if (typeof playSfx === 'function') playSfx('flip');
    renderSongPage(el.dataset.id, true);
  },
  'song-sb-check': el => {
    const s = songBuilder?.s;
    if (!s) return;
    if (s.result) return songActions['song-sb-next'](el);
    const ok = norm(s.picked.map(i => s.bank[i]).join(' ')) === norm(s.tokens.join(' '));
    if (ok) {
      s.result = 'ok'; s.shake = false;
      songBuilder.total++; songBuilder.correct++;
      if (typeof playSfx === 'function') playSfx('ok');
      speak(s.item.en, 'en-US');
    } else {
      s.shake = true;
      if (typeof playSfx === 'function') playSfx('bad');
    }
    renderSongPage(el.dataset.id, true);
  },
  'song-sb-giveup': el => {
    const s = songBuilder?.s;
    if (!s || s.result) return;
    s.result = 'wrong'; s.shake = false;
    songBuilder.total++;
    if (typeof playSfx === 'function') playSfx('bad');
    speak(s.item.en, 'en-US');
    renderSongPage(el.dataset.id, true);
  },
  'song-sb-next': el => {
    if (!songBuilder) return;
    songBuilder.i++;
    if (songBuilder.i >= songBuilder.list.length) {
      songBuilder.finished = true;
      if (typeof playSfx === 'function') playSfx('win');
    } else {
      setupSongBuilderItem();
    }
    renderSongPage(el.dataset.id, true);
  },
  'song-sb-restart': el => {
    const song = findSong(el.dataset.id);
    if (song) setupSongBuilder(song);
    renderSongPage(el.dataset.id, true);
  },
  'song-save-lyrics': el => {
    const txt = ($('#song-lyrics-inp')?.value || '').trim();
    if (!txt) return toast('Вставьте текст песни');
    songLyricsMap()[el.dataset.id] = txt;
    save();
    songWordPopup = null;
    toast('Текст сохранён — нажимайте на слова!');
    renderSongPage(el.dataset.id, true);
  },
  'song-edit-lyrics': el => {
    const cur = songLyricsMap()[el.dataset.id] || '';
    openModal(`
      <h2>Текст песни</h2>
      <textarea id="edit-lyr-inp" rows="10">${esc(cur)}</textarea>
      <div class="modal-actions">
        <button type="button" class="btn" data-act="close">${esc(t('back'))}</button>
        <button type="button" class="btn primary" id="save-lyr-go">Сохранить</button>
      </div>`, box => {
      $('#save-lyr-go', box).onclick = () => {
        songLyricsMap()[el.dataset.id] = $('#edit-lyr-inp', box).value.trim();
        save(); closeModal(); songWordPopup = null;
        renderSongPage(el.dataset.id, true);
      };
    });
  },
  'song-lyric-word': el => {
    const song = findSong(el.dataset.id);
    const info = lookupWordInBuiltins(el.dataset.w, song);
    if (!info) return;
    songWordPopup = { songId: el.dataset.id, ...info };
    speak(info.word, song?.lang || 'en-US');
    renderSongPage(el.dataset.id, true);
  },
  'song-popup-add': el => {
    if (!songWordPopup) return;
    const song = findSong(el.dataset.id);
    const ok = addSongWordToDeck(songWordPopup.word, songWordPopup.ru || songWordPopup.word, songWordPopup.pos, songWordPopup.ex, song?.lang || 'en-US');
    if (typeof playSfx === 'function') playSfx(ok ? 'ok' : 'flip');
    toast(ok ? `«${songWordPopup.word}» → 🎵 Слова из песен` : 'Слово уже в колоде');
  },
  'album-tr': () => { albumOpen.showTr = !albumOpen.showTr; renderAlbumPage(albumOpen.id); },
  'album-word': el => {
    const a = findAlbum(el.dataset.id);
    if (!a) return;
    const raw = el.dataset.w;
    const clean = String(raw || '').toLowerCase().replace(/^[^a-z']+|[^a-z']+$/gi, '');
    const kv = (a.keyVocab || []).find(v => v.w.toLowerCase() === clean || v.w.toLowerCase().split(/\s+/).includes(clean));
    const info = kv
      ? { word: kv.w, pos: kv.pos, ru: sField(kv, 'ru', 'kk'), ex: kv.ex }
      : lookupWordInBuiltins(raw, null);
    if (!info) return;
    albumOpen.popup = info;
    speak(info.word, 'en-US');
    renderAlbumPage(a.id);
  },
  'album-pop-close': () => { albumOpen.popup = null; renderAlbumPage(albumOpen.id); },
  'album-pop-add': () => {
    if (!albumOpen.popup) return;
    const p = albumOpen.popup;
    const ok = addSongWordToDeck(p.word, p.ru || p.word, p.pos, p.ex, 'en-US');
    if (typeof playSfx === 'function') playSfx(ok ? 'ok' : 'flip');
    toast(ok ? `«${p.word}» → 🎵 Слова из песен` : 'Слово уже в колоде');
    renderAlbumPage(albumOpen.id);
  },
  'album-add-kv': el => {
    const a = findAlbum(el.dataset.id);
    const kv = a?.keyVocab?.[Number(el.dataset.i)];
    if (!kv) return;
    const ok = addSongWordToDeck(kv.w, sField(kv, 'ru', 'kk'), kv.pos, kv.ex, 'en-US');
    if (typeof playSfx === 'function') playSfx(ok ? 'ok' : 'flip');
    toast(ok ? `«${kv.w}» → 🎵 Слова из песен` : 'Слово уже в колоде');
    renderAlbumPage(a.id);
  },
};

function renderAlbumClickable(text, albumId) {
  return String(text || '').split(/(\s+)/).map(tok => {
    if (!tok.trim()) return tok;
    return `<span class="read-w" data-act="album-word" data-id="${esc(albumId)}" data-w="${esc(tok)}">${esc(tok)}</span>`;
  }).join('');
}

function renderAlbumPage(albumId) {
  const app = $('#app');
  const a = findAlbum(albumId);
  if (!a) { location.hash = '#/songs'; return; }
  if (albumOpen.id !== a.id) albumOpen = { id: a.id, showTr: false, popup: null };
  const tracks = (a.trackIds || []).map(id => findSong(id)).filter(Boolean);
  const doneT = tracks.filter(tr => isSongDone(tr.id)).length;
  const thumb = a.coverYtId ? `https://i.ytimg.com/vi/${esc(a.coverYtId)}/hqdefault.jpg` : '';
  const fullEn = (a.story || []).map(s => `${s.headingEn}. ${s.en}`).join(' ');
  const pop = albumOpen.popup;

  app.innerHTML = `
  <a href="#/songs" class="back">← Все песни и альбомы</a>

  <section class="panel album-hero">
    <div class="album-hero-cover" style="${thumb ? `background-image:url('${thumb}')` : ''}"></div>
    <div class="album-hero-body">
      <div class="lib-pill">💿 ALBUM · ${esc(a.year)} · ${esc(a.level)}</div>
      <h1 style="margin:6px 0 4px">${esc(a.title)}</h1>
      <div class="muted" style="font-size:1rem"><b>${esc(a.artist)}</b> · ${esc(a.label || '')} · ${esc(a.genre || '')}</div>
      <div class="album-facts">
        ${(a.facts || []).map(f => `<div class="album-fact"><span>${esc(f.label)}</span><b>${esc(f.value)}</b></div>`).join('')}
      </div>
      <div class="read-toolbar" style="margin-top:12px">
        <button class="btn primary small" data-act="speak-text" data-t="${esc(fullEn)}" data-lang="en-US">🔊 Listen to Album Story</button>
        <button class="btn small ${albumOpen.showTr ? 'primary' : ''}" data-act="album-tr">👁 ${albumOpen.showTr ? 'Скрыть перевод' : 'Показать перевод RU/ҚАЗ'}</button>
        ${typeof grLangToggleHtml === 'function' ? grLangToggleHtml() : ''}
      </div>
    </div>
  </section>

  ${pop ? `
  <div class="read-popup" style="margin-top:14px">
    <div class="read-popup-top">
      <div class="read-popup-word">
        <b>${esc(pop.word)}</b>
        ${pop.pos ? `<span class="meta-pill">${esc(pop.pos)}</span>` : ''}
        <button class="icon-btn" data-act="speak-text" data-t="${esc(pop.word)}" data-lang="en-US">🔊</button>
      </div>
      <button class="icon-btn" data-act="album-pop-close">✕</button>
    </div>
    <div style="margin:6px 0">${pop.ru ? esc(pop.ru) : '<span class="muted">Слово не найдено в словаре</span>'}</div>
    ${pop.ex ? `<div class="muted" style="font-size:.86rem">${esc(pop.ex)}</div>` : ''}
    <div class="btns" style="margin-top:8px">
      <button class="btn primary small" data-act="album-pop-add">+ В колоду песен</button>
    </div>
  </div>` : ''}

  <div class="panel" style="margin-top:16px">
    <div class="row-between">
      <h2 style="margin:0">📖 The Story Behind the Album (Read in English)</h2>
      <span class="muted" style="font-size:.84rem">Нажмите на любое слово для перевода</span>
    </div>
    ${(a.story || []).map(sec => `
      <div class="album-story-sec">
        <h3>${esc(sec.headingEn)}</h3>
        <p class="album-story-en">${renderAlbumClickable(sec.en, a.id)}</p>
        ${albumOpen.showTr ? `<p class="muted" style="margin-top:6px">${esc(sField(sec, 'ru', 'kk'))}</p>` : ''}
      </div>`).join('')}
  </div>

  <div class="panel" style="margin-top:16px">
    <div class="row-between">
      <h2 style="margin:0">🎵 Tracklist (${doneT}/${tracks.length})</h2>
      <span class="muted">Нажмите на трек, чтобы открыть видео, слова и тренажёр</span>
    </div>
    <div class="album-tracklist">
      ${tracks.map((tr, i) => {
        const done = isSongDone(tr.id);
        return `
        <a class="album-track-row ${done ? 'is-done' : ''}" href="#/songs/${esc(tr.id)}">
          <span class="album-track-num">${tr.trackNo || (i + 1)}</span>
          <div class="album-track-main">
            <b>${esc(tr.title)}</b>
            <small class="muted">${esc(sField(tr, 'summary', 'summaryKk'))}</small>
          </div>
          <div class="album-track-meta">
            <span class="badge ${done ? 'review' : 'new'}">${done ? '✓' : esc(tr.level)}</span>
            <span class="btn small primary">▶ Учить</span>
          </div>
        </a>`;
      }).join('')}
    </div>
  </div>

  ${(a.keyVocab || []).length ? `
  <div class="panel" style="margin-top:16px">
    <h2 style="margin:0 0 12px">✨ Key Vocabulary from the Album Story</h2>
    <div class="lib-word-list">
      ${a.keyVocab.map((v, idx) => {
        const saved = isWordInSongsDeck(v.w, 'en-US');
        return `
        <div class="lib-word-card">
          <div class="lib-word-head">
            <div class="lib-word-main">
              <span class="lib-w">${esc(v.w)}</span>
              ${v.pos ? `<span class="meta-pill">${esc(v.pos)}</span>` : ''}
              <button class="icon-btn" data-act="speak-text" data-t="${esc(v.w)}" data-lang="en-US">🔊</button>
            </div>
            <div class="lib-word-right">
              <div class="lib-ru">${esc(sField(v, 'ru', 'kk'))}</div>
              <button class="btn small ${saved ? '' : 'primary'}" data-act="album-add-kv" data-id="${esc(a.id)}" data-i="${idx}">${saved ? '✓ В колоде' : '+ Учить'}</button>
            </div>
          </div>
          ${v.ex ? `<div class="lib-usage"><div class="lib-ex">${esc(v.ex)}</div></div>` : ''}
        </div>`;
      }).join('')}
    </div>
  </div>` : ''}`;

  enhanceButtons(app);
}
