// Station, character, situation, response, alternative, consequence, missing word, gloss
const mailRoute = {
en:`Вокзал|Lily|Hi! Is this your red bag?|Yes, it's mine. Thank you!|Yes, it's Monday.|There's a letter for you inside.|bag|сумка
Почта|Max|This letter is for Moki. Do you know him?|Yes, he's my friend.|I'm fine, thanks.|He lives near the park.|letter|письмо
Парк|Ted|Are you looking for a red panda?|Yes! Where is he?|Yes, it's red and blue.|He's under the big tree.|tree|дерево
Старый дуб|Moki|Can you help me with the mail?|Sure. Give me a bag.|It's ten o'clock.|Great! We have five postcards.|help|помогать
Кафе|Ada|Would you like a drink before we go?|Some water, please.|I live in London.|Here's your water and a map.|water|вода
Автобус|Lee|Where are you going this morning?|To the harbour. How much is a ticket?|It was sunny yesterday.|Two pounds. Get off at the last stop.|ticket|билет
Причал|Noah|Did you bring the postcard for my sister?|Yes, here it is.|She's taller than me.|Thanks! She works on that boat.|boat|лодка
Паром|Zoe|We're leaving in ten minutes. Are you coming with us?|Yes. Can I buy a ticket here?|No, I didn't leave yesterday.|You can travel for free with a mail bag.|free|бесплатно
Рынок|Ali|I lost my keys on the ferry. Did you see them?|I saw some keys near the door.|I see him every Friday.|Those are mine! Take this orange as a thank-you.|keys|ключи
Маяк|Ella|It's getting dark. Shall we stay here tonight?|Good idea. Is there a spare room?|It was dark last year.|You can sleep upstairs. There's a note on the bed.|note|записка
Мастерская|Sam|The note says the lighthouse clock stopped during a storm.|Could we repair it before the next boat arrives?|I was wondering how much a ticket used to cost.|We'll need a part from the mainland.|storm|шторм
Рация|Bea|I've been trying to reach the mainland all morning. What else could we try?|Why don't we send a signal with a mirror?|I didn't know you could swim.|That might work if the sun comes out.|mirror|зеркало
Смотровая|Ash|A boat has just changed course. Do you think they saw us?|They must have seen the flash.|They usually travel on Fridays.|They're heading straight for the island.|flash|вспышка
Катер|Kai|If you tell me what broke, I might have a spare.|The clock needs a new spring.|The tower was built in spring.|I've got one in my toolbox.|spring|пружина
Башня|June|The clock's running again. How can we thank the crew?|Let's write them a letter together.|The captain has already left the cabin.|I'll get some paper. You tell the story.|crew|экипаж
Редакция|Nora|Would you mind turning your letter into a short article?|I'd be happy to, provided the crew agrees.|I wouldn't mind if I'd never read it.|I'll ask them for permission.|permission|разрешение
Архив|Ari|Two accounts of the rescue contradict each other. How should we handle that?|Let's check both against the ship's log.|Let's assume the longer account is accurate.|The log confirms the time of arrival.|log|журнал событий
Типография|Leo|We're running behind schedule. Which detail can we afford to cut?|We could drop the weather report without losing the main point.|We should remove the source of every quote.|That frees up a column for the photo.|column|колонка
Выставка|Iris|A reader has objected to the caption. How should we respond?|Let's find out which part they dispute.|Let's take their silence as approval.|It's the date. We printed the wrong month.|caption|подпись к фото
Студия|Jo|Could you set the record straight on air?|Certainly. I'll explain exactly what we got wrong.|I can set up a new record player.|Our listeners appreciate a clear correction.|correction|исправление
Совет|Evan|The council wants to decommission the lighthouse. Where do you stand?|I'd reserve judgement until we've seen the safety assessment.|I've been standing by the door since noon.|The assessment is due on Monday.|assessment|оценка
Лаборатория|Yara|The figures are preliminary. How would you qualify your claim?|I'd describe the trend as tentative pending further data.|I'd present our figures as definitive proof.|That caveat belongs in the opening paragraph.|tentative|предварительный
Слушания|Finn|Can we reconcile the need for savings with the crew's concerns?|A phased transition could address both priorities.|We could disregard either side without consequence.|I'll propose a six-month trial.|phased|поэтапный
Переговоры|Uma|The sponsor is insisting on a veto. What would you concede?|I'd offer consultation without surrendering editorial control.|I'd hand them the final say while promising total independence.|That distinction could salvage the agreement.|veto|право запрета
Решение|Ray|The vote was narrowly in our favour. Is a celebration in order?|Perhaps, though we should acknowledge how divided the town remains.|Clearly the decision was unanimous.|We'll invite both sides to the opening.|narrowly|с небольшим перевесом
Мемуары|Nina|Your account verges on hagiography. Could you temper the praise?|I'll weave in the captain's misgivings about his own judgement.|I'll omit the last remaining hint of criticism.|That should lend the portrait some nuance.|misgivings|сомнения
Перевод|Ren|The understatement in this passage is liable to get lost in translation.|A restrained turn of phrase might preserve the irony.|An unequivocal superlative should make it subtler.|Let's leave the reader to infer the rest.|restrained|сдержанный
Дискуссия|Owen|I take issue with the premise that hindsight absolves us of responsibility.|Fair enough. An explanation needn't amount to an excuse.|Then we agree that no one is accountable.|That's a distinction worth pursuing.|premise|исходное положение
Эпилог|Maya|The ending feels a shade too pat. Could we resist tying up every loose end?|We could let the unanswered letter speak for itself.|We ought to spell out the fate of every character.|That silence will linger with the reader.|linger|надолго оставаться
Возвращение|Moki|What, if anything, would you have the next courier take away from our journey?|That listening is as much a part of delivering a message as speaking.|The bag was delivered last Thursday.|Then this last letter is yours to keep.|courier|курьер`,
jp:`Вокзал|ゆい|これはあなたのかばんですか。|はい、そうです。|いいえ、三時です。|どうぞ。|かばん|сумка
Почта|けん|手紙はどこですか。|かばんの中です。|きのうです。|ありがとう。|手紙|письмо
Улица|あき|どこに行きますか。|公園に行きます。|パンを食べました。|私も行きます。|公園|парк
Парк|モキ|いっしょに行きませんか。|はい、行きましょう。|五百円です。|うれしいです。|いっしょに|вместе
Кафе|ゆき|何を飲みますか。|お茶をお願いします。|駅の前です。|はい、どうぞ。|お茶|чай
Остановка|れい|バスに乗ったことがありますか。|はい、一度あります。|二枚ください。|じゃあ、案内してください。|一度|один раз
Порт|りん|船に乗る前に何をしますか。|切符を買います。|海が青かったです。|売り場はあそこです。|切符|билет
Паром|はる|窓を開けてもいいですか。|ええ、どうぞ。|開けたことがあります。|風が気持ちいいですね。|窓|окно
Рынок|まい|かぎをなくしてしまいました。|いっしょに探しましょう。|いい天気でしたね。|助かります。|探し|искать (основа)
Маяк|そう|雨が降りそうですね。|傘を持ってきました。|三年前に建てました。|それなら安心です。|傘|зонт
Часы|ひろ|時計が止まったままなんです。|修理を頼みましょうか。|時間を守ってください。|お願いします。|修理|ремонт
Связь|さき|電話が通じないんですが。|無線を使ってみたらどうですか。|お電話ありがとうございました。|やってみます。|無線|радиосвязь
Спасатели|なお|船がこちらに向かっているようです。|合図に気づいたんですね。|船に乗ったことがありません。|もうすぐ着きますよ。|合図|сигнал
Ремонт|たく|部品が届き次第、作業を始めます。|では、道具を用意しておきます。|もう作業が終わったんですね。|準備をお願いします。|部品|деталь
Редакция|みき|この出来事を記事にしてみませんか。|ぜひ書かせてください。|新聞をとっていません。|では、明日までにお願いします。|記事|статья
Архив|りさ|証言と記録が食い違っています。|両方を調べ直す必要がありますね。|では、完全に一致していますね。|船長にも確認します。|証言|свидетельство
Радио|かい|誤解を招きかねない表現ですね。|もう少し具体的に言い換えましょう。|誤解の余地はありませんね。|そのほうが伝わります。|誤解|недопонимание
Совет|えみ|費用を考慮すると、計画の見直しが必要です。|まず予算の内訳を確認しましょう。|費用は考慮しなくていいんですね。|資料をお持ちします。|予算|бюджет
Слушания|けい|安全を確保した上で公開したいのです。|では、先に点検を行いましょう。|公開後に初めて点検しましょう。|業者に連絡します。|点検|проверка
Открытие|モキ|皆さんの協力なしには実現できませんでした。|支えてくれた方々にお礼を言いましょう。|一人で全部できたんですね。|手紙を書きましょう。|協力|сотрудничество
Рукопись|ゆり|事実を伝えるにあたって何に留意しましたか。|推測と事実を混同しないよう努めました。|推測も事実として扱いました。|その姿勢は大切ですね。|推測|предположение
Интервью|れん|本人の承諾を得ずに掲載するわけにはいきません。|許可が下りるまで掲載を見合わせましょう。|許可は不要ということですね。|その旨を編集部に伝えます。|承諾|согласие
Дебаты|あおい|一概に失敗とは言い切れないのではないでしょうか。|確かに、長期的な成果も考慮すべきですね。|全面的な失敗で異論はないんですね。|もう少し様子を見ましょう。|一概に|безоговорочно
Эпилог|そら|余韻を残すには結末をどうすべきでしょうか。|あえて答えを示さないのも一案です。|全ての疑問を細かく解説しましょう。|読者の想像に委ねましょう。|余韻|послевкусие
Домой|モキ|旅を終えた今、感慨もひとしおでしょう。|ええ、胸を打つ出会いの連続でした。|明日初めて出発します。|最後の手紙はあなた宛てです。|感慨|глубокое чувство`
};
for(const key in mailRoute)mailRoute[key]=mailRoute[key].split('\n').map(x=>x.split('|'));
