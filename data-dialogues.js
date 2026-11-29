window.MANKIZ_DIALOGUES = [
  {
    id: 1,
    lang: "en",
    level: "A1",
    icon: "☕",
    title: "В кофейне",
    titleKk: "Кофеханада",
    scene: "Заказ кофе и десерта утром",
    sceneKk: "Таңертең кофе мен десертке тапсырыс беру",
    lines: [
      { sp: "Barista", text: "Good morning! What can I get for you today?", ru: "Доброе утро! Что для вас приготовить сегодня?", kk: "Қайырлы таң! Бүгін сізге не дайындап берейін?" },
      { sp: "Customer", text: "Hi! Can I have a medium latte, please?", ru: "Привет! Можно мне средний латте, пожалуйста?", kk: "Сәлем! Орташа латте беріңізші, өтінемін." },
      { sp: "Barista", text: "Sure. Would you like that hot or iced?", ru: "Конечно. Вам горячий или со льдом?", kk: "Әрине. Ыстық па, әлде мұзбен бе?" },
      { sp: "Customer", text: "Hot, please. Also, one chocolate croissant.", ru: "Горячий, пожалуйста. И ещё один шоколадный круассан.", kk: "Ыстық болсын, өтінемін. Тағы бір шоколадты круассан беріңіз." },
      { sp: "Barista", text: "No problem. That's six dollars and fifty cents.", ru: "Без проблем. С вас шесть долларов пятьдесят центов.", kk: "Мәселе жоқ. Барлығы алты доллар елу цент." },
      { sp: "Customer", text: "Here is my card. Thank you!", ru: "Вот моя карта. Спасибо!", kk: "Міне, менің картам. Рақмет!" }
    ],
    quiz: [
      { q: "Какой напиток заказал клиент?", qKk: "Клиент қандай сусын тапсырыс берді?", opts: ["Горячий чай", "Средний горячий латте", "Холодный американо", "Апельсиновый сок"], optsKk: ["Ыстық шай", "Орташа ыстық латте", "Мұзды американо", "Апельсин шырыны"], ans: 1 },
      { q: "Сколько стоил заказ?", qKk: "Тапсырыс қанша тұрды?", opts: ["5 долларов", "6 долларов 50 центов", "7 долларов 20 центов", "4 доллара 50 центов"], optsKk: ["5 доллар", "6 доллар 50 цент", "7 доллар 20 цент", "4 доллар 50 цент"], ans: 1 }
    ],
    roleplay: [
      { prompt: "Would you like that hot or iced?", promptRu: "Вам горячий или со льдом?", promptKk: "Ыстық па, әлде мұзбен бе?", opts: ["Iced, please.", "Yesterday at five.", "My name is Alex.", "Turn left here."], ans: 0, explain: "«Iced, please.» — естественный и вежливый ответ на вопрос о напитке.", explainKk: "«Iced, please.» — сусын туралы сұраққа табиғи әрі сыпайы жауап." },
      { prompt: "Anything else for you today?", promptRu: "Что-нибудь ещё для вас сегодня?", promptKk: "Бүгін сізге тағы бірдеңе керек пе?", opts: ["Yes, I am twenty.", "No, that's all, thank you.", "It is sunny outside.", "I live in London."], ans: 1, explain: "«No, that's all, thank you.» используется, когда вы больше ничего не хотите заказывать.", explainKk: "«No, that's all, thank you.» — бұдан артық ештеңе тапсырыс бергіңіз келмегенде қолданылады." }
    ]
  },
  {
    id: 2,
    lang: "en",
    level: "A1",
    icon: "🗺️",
    title: "Как пройти?",
    titleKk: "Жол сұрау",
    scene: "Турист спрашивает дорогу к станции метро",
    sceneKk: "Турист метро станциясына баратын жолды сұрайды",
    lines: [
      { sp: "Tourist", text: "Excuse me, is there a metro station near here?", ru: "Извините, здесь поблизости есть станция метро?", kk: "Кешіріңіз, осы маңайда метро станциясы бар ма?" },
      { sp: "Local", text: "Yes, Central Station is just five minutes away.", ru: "Да, Центральная станция всего в пяти минутах ходьбы.", kk: "Иә, Орталық станция небәрі бес минуттық жерде." },
      { sp: "Tourist", text: "How do I get there?", ru: "Как мне туда добраться?", kk: "Онда қалай баруға болады?" },
      { sp: "Local", text: "Go straight down this street and turn left at the bank.", ru: "Идите прямо по этой улице и поверните налево у банка.", kk: "Осы көшемен тура жүріп, банктің жанынан солға бұрылыңыз." },
      { sp: "Tourist", text: "Straight, then left at the bank. Got it!", ru: "Прямо, потом налево у банка. Понятно!", kk: "Тура, сосын банктің жанынан солға. Түсінікті!" },
      { sp: "Local", text: "You'll see the big blue sign right in front of you.", ru: "Вы увидите большой синий знак прямо перед собой.", kk: "Алдыңыздан үлкен көк белгіні көресіз." }
    ],
    quiz: [
      { q: "Сколько времени идти до станции метро?", qKk: "Метро станциясына дейін жаяу қанша уақыт?", opts: ["Пятнадцать минут", "Пять минут", "Десять минут", "Полчаса"], optsKk: ["Он бес минут", "Бес минут", "Он минут", "Жарты сағат"], ans: 1 },
      { q: "Где нужно повернуть налево?", qKk: "Қай жерде солға бұрылу керек?", opts: ["У супермаркета", "У аптеки", "У банка", "У парка"], optsKk: ["Супермаркет жанында", "Дәріхана жанында", "Банк жанында", "Саябақ жанында"], ans: 2 }
    ],
    roleplay: [
      { prompt: "Excuse me, how do I get to the museum?", promptRu: "Извините, как мне добраться до музея?", promptKk: "Кешіріңіз, мұражайға қалай жетуге болады?", opts: ["I like coffee.", "Go straight and turn right.", "It costs ten dollars.", "See you tomorrow."], ans: 1, explain: "«Go straight and turn right.» — чёткое и простое объяснение маршрута.", explainKk: "«Go straight and turn right.» — бағытты нақты әрі қарапайым түсіндіру." },
      { prompt: "Is it far from here?", promptRu: "Это далеко отсюда?", promptKk: "Бұл жерден алыс па?", opts: ["No, it's about three minutes on foot.", "Yes, my bag is heavy.", "No, I don't have a ticket.", "It is Monday today."], ans: 0, explain: "«No, it's about three minutes on foot.» точно отвечает на вопрос о расстоянии.", explainKk: "«No, it's about three minutes on foot.» қашықтық туралы сұраққа дәл жауап береді." }
    ]
  },
  {
    id: 3,
    lang: "en",
    level: "A1",
    icon: "👕",
    title: "В магазине одежды",
    titleKk: "Киім дүкенінде",
    scene: "Выбор куртки и примерка",
    sceneKk: "Күртеше таңдау және киіп көру",
    lines: [
      { sp: "Clerk", text: "Hello! Can I help you find anything?", ru: "Здравствуйте! Могу я помочь вам что-нибудь найти?", kk: "Сәлеметсіз бе! Бірдеңе табуға көмектесейін бе?" },
      { sp: "Shopper", text: "Yes, I'm looking for a warm jacket.", ru: "Да, я ищу тёплую куртку.", kk: "Иә, мен жылы күртеше іздеп жүрмін." },
      { sp: "Clerk", text: "We have these black and navy ones. What size do you wear?", ru: "У нас есть такие чёрные и тёмно-синие. Какой размер вы носите?", kk: "Бізде мынадай қара және қою көк түстері бар. Сіз қандай өлшем киесіз?" },
      { sp: "Shopper", text: "Usually size M. Can I try the navy one on?", ru: "Обычно размер M. Можно примерить тёмно-синюю?", kk: "Әдетте M өлшемін киемін. Қою көгін киіп көруге бола ма?" },
      { sp: "Clerk", text: "Of course! The fitting rooms are over there on the right.", ru: "Конечно! Примерочные вон там, справа.", kk: "Әрине! Киіп көру бөлмелері ана жақта, оң жақта." }
    ],
    quiz: [
      { q: "Что ищет покупатель?", qKk: "Сатып алушы не іздеп жүр?", opts: ["Белую рубашку", "Тёплую куртку", "Джинсы", "Кроссовки"], optsKk: ["Ақ жейде", "Жылы күртеше", "Джинсы", "Спорттық аяқ киім"], ans: 1 },
      { q: "Где находятся примерочные?", qKk: "Киіп көру бөлмелері қайда орналасқан?", opts: ["Слева от входа", "На втором этаже", "Там, справа", "Рядом с кассой"], optsKk: ["Кіреберістің сол жағында", "Екінші қабатта", "Ана жақта, оң жақта", "Кассаның жанында"], ans: 2 }
    ],
    roleplay: [
      { prompt: "What size do you wear?", promptRu: "Какой размер вы носите?", promptKk: "Сіз қандай өлшем киесіз?", opts: ["I wear size M.", "I prefer blue.", "It is very warm.", "By credit card."], ans: 0, explain: "«I wear size M.» — прямой и правильный ответ о размере одежды.", explainKk: "«I wear size M.» — киім өлшемі туралы тікелей әрі дұрыс жауап." },
      { prompt: "How does it fit?", promptRu: "Как она сидит?", promptKk: "Қалай отыр (өлшемі келді ме)?", opts: ["I'm going home now.", "It fits really well, I'll take it!", "They open at nine.", "Here is my passport."], ans: 1, explain: "«It fits really well, I'll take it!» означает, что вещь подошла и вы её покупаете.", explainKk: "«It fits really well, I'll take it!» киімнің жақсы жарасқанын және сатып алатыныңызды білдіреді." }
    ]
  },
  {
    id: 4,
    lang: "en",
    level: "A2",
    icon: "✈️",
    title: "Регистрация в аэропорту",
    titleKk: "Әуежайда тіркелу",
    scene: "Сдача багажа и получение посадочного талона",
    sceneKk: "Жүк өткізу және отырғызу талонын алу",
    lines: [
      { sp: "Agent", text: "Good afternoon. May I see your passport and ticket, please?", ru: "Добрый день. Можно ваш паспорт и билет, пожалуйста?", kk: "Қайырлы күн. Паспортыңыз бен билетіңізді көрсетіңізші, өтінемін." },
      { sp: "Passenger", text: "Here you go. I'm flying to Amsterdam.", ru: "Вот, пожалуйста. Я лечу в Амстердам.", kk: "Міне, алыңыз. Мен Амстердамға ұшамын." },
      { sp: "Agent", text: "Thank you. Are you checking any bags today?", ru: "Спасибо. Вы сегодня сдаёте багаж?", kk: "Рақмет. Бүгін жүк өткізесіз бе?" },
      { sp: "Passenger", text: "Yes, just this one suitcase. Can I have a window seat?", ru: "Да, только этот чемодан. Можно место у окна?", kk: "Иә, тек осы бір шабадан. Терезе жанынан орын беруге бола ма?" },
      { sp: "Agent", text: "Sure, seat 14A is available. Here is your boarding pass.", ru: "Конечно, место 14A свободно. Вот ваш посадочный талон.", kk: "Әрине, 14A орны бос. Міне, отырғызу талоныңыз." },
      { sp: "Passenger", text: "Thanks! Which gate does the flight leave from?", ru: "Спасибо! От какого выхода отправляется рейс?", kk: "Рақмет! Рейс қай шығу қақпасынан ұшады?" }
    ],
    quiz: [
      { q: "Куда летит пассажир?", qKk: "Жолаушы қайда ұшады?", opts: ["В Берлин", "В Амстердам", "В Париж", "В Прагу"], optsKk: ["Берлинге", "Амстердамға", "Парижге", "Прагаға"], ans: 1 },
      { q: "Какое место получил пассажир?", qKk: "Жолаушы қандай орын алды?", opts: ["У прохода, 12C", "У окна, 14A", "В первом ряду, 1B", "В середине, 20B"], optsKk: ["Өткел жанында, 12C", "Терезе жанында, 14A", "Бірінші қатарда, 1B", "Ортада, 20B"], ans: 1 }
    ],
    roleplay: [
      { prompt: "Are you checking any bags today?", promptRu: "Вы сегодня сдаёте багаж?", promptKk: "Бүгін жүк өткізесіз бе?", opts: ["Yes, just one suitcase.", "No, I already ate.", "It's raining outside.", "My flight was yesterday."], ans: 0, explain: "«Yes, just one suitcase.» — естественный ответ на стойке регистрации.", explainKk: "«Yes, just one suitcase.» — тіркеу орнындағы табиғи жауап." },
      { prompt: "Would you prefer a window or an aisle seat?", promptRu: "Вы предпочитаете место у окна или у прохода?", promptKk: "Терезе жанындағы орынды қалайсыз ба, әлде өткел жанындағы ма?", opts: ["I like Italian food.", "An aisle seat, please.", "At seven o'clock.", "Here is my phone."], ans: 1, explain: "«An aisle seat, please.» — вежливый выбор места в самолёте.", explainKk: "«An aisle seat, please.» — ұшақтағы орынды сыпайы таңдау." }
    ]
  },
  {
    id: 5,
    lang: "en",
    level: "A2",
    icon: "🏨",
    title: "Заселение в отель",
    titleKk: "Қонақүйге орналасу",
    scene: "Регистрация на ресепшене и уточнение деталей",
    sceneKk: "Ресепшенде тіркелу және мәліметтерді нақтылау",
    lines: [
      { sp: "Receptionist", text: "Welcome to Grand Hotel! Do you have a reservation?", ru: "Добро пожаловать в Гранд Отель! У вас есть бронь?", kk: "Гранд Отельге қош келдіңіз! Бронь жасаған ба едіңіз?" },
      { sp: "Guest", text: "Yes, under the name Timur Akhmetov, for three nights.", ru: "Да, на имя Тимур Ахметов, на три ночи.", kk: "Иә, Тимур Ахметов атына, үш түнге." },
      { sp: "Receptionist", text: "I see it here. A double room with breakfast included.", ru: "Вижу вашу бронь. Двухместный номер с включённым завтраком.", kk: "Міне, таптым. Таңғы асы кіретін екі орынды бөлме." },
      { sp: "Guest", text: "Great! What time is breakfast served?", ru: "Отлично! Во сколько подают завтрак?", kk: "Тамаша! Таңғы ас сағат нешеде беріледі?" },
      { sp: "Receptionist", text: "From seven to ten in the morning on the first floor. Here is your key card for room 305.", ru: "С семи до десяти утра на первом этаже. Вот ваша ключ-карта от номера 305.", kk: "Таңғы жетіден онға дейін бірінші қабатта. Міне, 305-бөлменің кілт-картасы." }
    ],
    quiz: [
      { q: "На сколько ночей забронирован номер?", qKk: "Бөлме неше түнге брондалған?", opts: ["На две ночи", "На три ночи", "На пять ночей", "На одну ночь"], optsKk: ["Екі түнге", "Үш түнге", "Бес түнге", "Бір түнге"], ans: 1 },
      { q: "Когда подают завтрак в отеле?", qKk: "Қонақүйде таңғы ас қашан беріледі?", opts: ["С 6:00 до 9:00", "С 8:00 до 11:00", "С 7:00 до 10:00", "С 7:30 до 9:30"], optsKk: ["6:00-ден 9:00-ге дейін", "8:00-ден 11:00-ге дейін", "7:00-ден 10:00-ге дейін", "7:30-дан 9:30-ға дейін"], ans: 2 }
    ],
    roleplay: [
      { prompt: "Do you have a reservation with us?", promptRu: "У вас есть у нас бронь?", promptKk: "Бізде броныңыз бар ма?", opts: ["Yes, under the name Daniyar.", "The elevator is broken.", "I would like some water.", "No, I live nearby."], ans: 0, explain: "«Yes, under the name...» — стандартная фраза при заселении в отель.", explainKk: "«Yes, under the name...» — қонақүйге орналасқанда қолданылатын стандартты тіркес." },
      { prompt: "Could you fill out this registration form, please?", promptRu: "Не могли бы вы заполнить эту регистрационную форму?", promptKk: "Осы тіркеу парағын толтырып бересіз бе?", opts: ["Sure, do you have a pen?", "Yes, the room is too cold.", "I already checked out.", "Turn right at the corner."], ans: 0, explain: "«Sure, do you have a pen?» — естественная вежливая реакция на просьбу заполнить анкету.", explainKk: "«Sure, do you have a pen?» — сауалнама толтыру өтінішіне табиғи сыпайы жауап." }
    ]
  },
  {
    id: 6,
    lang: "en",
    level: "A2",
    icon: "🍽️",
    title: "Столик в ресторане",
    titleKk: "Мейрамханада үстел сұрау",
    scene: "Приход в ресторан без брони и заказ меню",
    sceneKk: "Мейрамханаға броньсыз келу және мәзір сұрау",
    lines: [
      { sp: "Host", text: "Good evening! Welcome. Do you have a table booked?", ru: "Добрый вечер! Добро пожаловать. Вы бронировали столик?", kk: "Қайырлы кеш! Қош келдіңіз. Үстел брондаған ба едіңіз?" },
      { sp: "Guest", text: "No, we don't. Do you have a table for two?", ru: "Нет, не бронировали. У вас есть столик на двоих?", kk: "Жоқ, брондамадық. Екі адамға арналған үстел бар ма?" },
      { sp: "Host", text: "Let me check. There's a free table near the window, or one on the terrace.", ru: "Сейчас проверю. Есть свободный столик у окна или на террасе.", kk: "Қазір қарайын. Терезе жанында немесе террасада бос үстел бар." },
      { sp: "Guest", text: "The terrace sounds lovely, thank you.", ru: "На террасе звучит замечательно, спасибо.", kk: "Террасада өте жақсы болар еді, рақмет." },
      { sp: "Host", text: "Please follow me. Here are your menus. A waiter will be right with you.", ru: "Прошу за мной. Вот ваши меню. Официант сейчас подойдёт.", kk: "Менің артымнан жүріңіздер. Міне, мәзірлеріңіз. Даяшы қазір келеді." }
    ],
    quiz: [
      { q: "На сколько человек нужен столик?", qKk: "Неше адамға үстел керек?", opts: ["На четверых", "На одного", "На двоих", "На троих"], optsKk: ["Төрт адамға", "Бір адамға", "Екі адамға", "Үш адамға"], ans: 2 },
      { q: "Где гости решили сесть?", qKk: "Қонақтар қайда отыруды таңдады?", opts: ["У входа", "На террасе", "У барной стойки", "В центре зала"], optsKk: ["Кіреберіс жанында", "Террасада", "Бар үстелі жанында", "Залдың ортасында"], ans: 1 }
    ],
    roleplay: [
      { prompt: "How many people are in your party?", promptRu: "На сколько человек вам нужен столик?", promptKk: "Қанша адамсыздар?", opts: ["Just two, please.", "The soup is delicious.", "At half past eight.", "We will pay by cash."], ans: 0, explain: "«Just two, please.» точно отвечает на вопрос о количестве гостей.", explainKk: "«Just two, please.» қонақтар саны туралы сұраққа нақты жауап береді." },
      { prompt: "Are you ready to order, or do you need a few more minutes?", promptRu: "Вы готовы сделать заказ или вам нужно ещё несколько минут?", promptKk: "Тапсырыс беруге дайынсыздар ма, әлде тағы біраз уақыт керек пе?", opts: ["We need a few more minutes, please.", "The terrace is closed.", "My coat is black.", "Yes, I am from Almaty."], ans: 0, explain: "«We need a few more minutes, please.» — вежливая просьба дать немного времени на выбор блюд.", explainKk: "«We need a few more minutes, please.» — тағам таңдауға біраз уақыт сұраудың сыпайы түрі." }
    ]
  },
  {
    id: 7,
    lang: "en",
    level: "B1",
    icon: "🩺",
    title: "На приёме у врача",
    titleKk: "Дәрігердің қабылдауында",
    scene: "Описание симптомов простуды и получение рекомендаций",
    sceneKk: "Тұмау белгілерін сипаттау және кеңес алу",
    lines: [
      { sp: "Doctor", text: "Hello, please have a seat. What seems to be the problem?", ru: "Здравствуйте, присаживайтесь. Что вас беспокоит?", kk: "Сәлеметсіз бе, отырыңыз. Сізді не мазалап жүр?" },
      { sp: "Patient", text: "I've had a sore throat and a mild fever since Tuesday.", ru: "У меня болит горло и небольшая температура со вторника.", kk: "Сейсенбіден бері тамағым ауырып, аздап қызуым көтеріліп тұр." },
      { sp: "Doctor", text: "Have you been coughing or feeling unusually tired?", ru: "У вас есть кашель или необычная усталость?", kk: "Жөтел немесе әдеттен тыс шаршау бар ма?" },
      { sp: "Patient", text: "Yes, a bit of a dry cough, especially at night.", ru: "Да, небольшой сухой кашель, особенно по ночам.", kk: "Иә, әсіресе түнде аздап құрғақ жөтел бар." },
      { sp: "Doctor", text: "Let me check your throat. It looks like a viral infection. Get plenty of rest and drink warm fluids.", ru: "Давайте посмотрю горло. Похоже на вирусную инфекцию. Больше отдыхайте и пейте тёплое питьё.", kk: "Тамағыңызды қарап көрейін. Вирустық инфекцияға ұқсайды. Көбірек демалып, жылы сұйықтық ішіңіз." },
      { sp: "Patient", text: "Should I take any medicine or antibiotics?", ru: "Мне нужно принимать какие-нибудь лекарства или антибиотики?", kk: "Маған қандай да бір дәрі немесе антибиотик ішу керек пе?" }
    ],
    quiz: [
      { q: "С какого дня у пациента болит горло?", qKk: "Науқастың тамағы қай күннен бері ауырып жүр?", opts: ["С понедельника", "Со вторника", "С пятницы", "С сегодняшнего утра"], optsKk: ["Дүйсенбіден", "Сейсенбіден", "Жұмадан", "Бүгін таңертеңнен"], ans: 1 },
      { q: "Что порекомендовал врач?", qKk: "Дәрігер қандай кеңес берді?", opts: ["Срочно сделать операцию", "Больше отдыхать и пить тёплое", "Заниматься спортом каждый день", "Прийти через месяц"], optsKk: ["Шұғыл ота жасауды", "Көбірек демалып, жылы сусын ішуді", "Күн сайын спортпен шұғылдануды", "Бір айдан кейін келуді"], ans: 1 }
    ],
    roleplay: [
      { prompt: "How long have you had these symptoms?", promptRu: "Как давно у вас эти симптомы?", promptKk: "Бұл белгілер сізде қанша уақыттан бері бар?", opts: ["For about three days.", "In the pharmacy nearby.", "No, I am not hungry.", "My doctor is very kind."], ans: 0, explain: "«For about three days.» грамматически и логически отвечает на вопрос «How long...?».", explainKk: "«For about three days.» — «How long...?» сұрағына грамматикалық және мағыналық тұрғыдан дұрыс жауап." },
      { prompt: "Are you allergic to any medications?", promptRu: "У вас есть аллергия на какие-либо лекарства?", promptKk: "Қандай да бір дәрілерге аллергияңыз бар ма?", opts: ["Yes, I live in an apartment.", "No, not that I know of.", "I take the bus to work.", "Two tablets after dinner."], ans: 1, explain: "«No, not that I know of.» — естественный ответ, если известных аллергий нет.", explainKk: "«No, not that I know of.» — белгілі аллергия болмаған кезде айтылатын табиғи жауап." }
    ]
  },
  {
    id: 8,
    lang: "en",
    level: "B1",
    icon: "🤝",
    title: "Новое знакомство",
    titleKk: "Жаңа таныстық",
    scene: "Непринуждённый разговор на курсах или мероприятии",
    sceneKk: "Курста немесе іс-шарада еркін әңгімелесу",
    lines: [
      { sp: "Maya", text: "Hi! Is this seat taken?", ru: "Привет! Это место занято?", kk: "Сәлем! Мына орын бос па?" },
      { sp: "Leo", text: "Not at all, go ahead. Are you here for the design workshop too?", ru: "Совсем нет, садитесь. Вы тоже пришли на воркшоп по дизайну?", kk: "Жоқ, бос, отырыңыз. Сіз де дизайн воркшопына келдіңіз бе?" },
      { sp: "Maya", text: "Yes, I'm Maya. I've been trying to get into UI design lately.", ru: "Да, я Майя. В последнее время пробую себя в UI-дизайне.", kk: "Иә, мен Майямын. Соңғы кезде UI-дизайнды меңгеріп жүрмін." },
      { sp: "Leo", text: "Nice to meet you, Maya! I'm Leo. I work as a front-end developer.", ru: "Приятно познакомиться, Майя! Я Лео. Я работаю фронтенд-разработчиком.", kk: "Танысқаныма қуаныштымын, Майя! Мен Леомын. Фронтенд-әзірлеуші болып жұмыс істеймін." },
      { sp: "Maya", text: "Oh, cool! Maybe we could grab coffee during the break and chat.", ru: "О, здорово! Может, выпьем кофе на перерыве и поболтаем?", kk: "О, керемет! Мүмкін, үзілісте кофе ішіп, әңгімелесерміз?" },
      { sp: "Leo", text: "I'd love that. Let's catch up after the first talk.", ru: "С удовольствием. Давай пообщаемся после первого выступления.", kk: "Қуана-қуана. Алғашқы баяндамадан кейін сөйлесейік." }
    ],
    quiz: [
      { q: "Кем работает Лео?", qKk: "Лео кім болып жұмыс істейді?", opts: ["Архитектором", "Фронтенд-разработчиком", "Учителем английского", "Фотографом"], optsKk: ["Сәулетші", "Фронтенд-әзірлеуші", "Ағылшын тілі мұғалімі", "Фотограф"], ans: 1 },
      { q: "Что Майя предложила сделать на перерыве?", qKk: "Майя үзілісте не істеуді ұсынды?", opts: ["Пойти домой", "Выпить кофе и пообщаться", "Пообедать в отеле", "Позвонить коллегам"], optsKk: ["Үйге қайтуды", "Кофе ішіп әңгімелесуді", "Қонақүйде түскі ас ішуді", "Әріптестерге қоңырау шалуды"], ans: 1 }
    ],
    roleplay: [
      { prompt: "What brought you to this event today?", promptRu: "Что привело вас сегодня на это мероприятие?", promptKk: "Бүгін бұл іс-шараға қалай келдіңіз?", opts: ["I wanted to meet people in the industry.", "It starts at ten o'clock.", "I brought my umbrella.", "No, I don't drink tea."], ans: 0, explain: "«I wanted to meet people in the industry.» — отличный естественный ответ для нетворкинга.", explainKk: "«I wanted to meet people in the industry.» — нетворкинг кезіндегі өте табиғи жауап." },
      { prompt: "Do you want to exchange contacts?", promptRu: "Хотите обменяться контактами?", promptKk: "Байланыс нөмірлерімен алмасайық па?", opts: ["Sure, here's my Instagram or phone number.", "The weather is getting colder.", "I left my jacket inside.", "Two coffees with milk."], ans: 0, explain: "«Sure, here's my Instagram or phone number.» — дружелюбное согласие обменяться контактами.", explainKk: "«Sure, here's my Instagram or phone number.» — байланыс алмасуға достық пейілмен келісу." }
    ]
  },
  {
    id: 9,
    lang: "en",
    level: "B1",
    icon: "🏋️",
    title: "Абонемент в спортзал",
    titleKk: "Спортзалға жазылу",
    scene: "Обсуждение тарифов и условий посещения фитнес-клуба",
    sceneKk: "Фитнес-клуб тарифтері мен шарттарын талқылау",
    lines: [
      { sp: "Staff", text: "Hi there! Are you interested in signing up for a membership?", ru: "Привет! Вы хотите оформить абонемент?", kk: "Сәлем! Абонемент рәсімдегіңіз келе ме?" },
      { sp: "Visitor", text: "Yes, I'd like to know what plans you offer.", ru: "Да, я хотел бы узнать, какие тарифы у вас есть.", kk: "Иә, сіздерде қандай тарифтер бар екенін білгім келеді." },
      { sp: "Staff", text: "We have a basic plan for forty dollars a month, or a full pass for sixty.", ru: "У нас есть базовый тариф за сорок долларов в месяц или полный за шестьдесят.", kk: "Бізде айына қырық доллар тұратын базалық тариф немесе алпыс долларлық толық абонемент бар." },
      { sp: "Visitor", text: "What's included in the full pass?", ru: "Что входит в полный абонемент?", kk: "Толық абонементке не кіреді?" },
      { sp: "Staff", text: "You get access to the pool, sauna, and all group fitness classes.", ru: "Вы получаете доступ в бассейн, сауну и на все групповые тренировки.", kk: "Бассейнге, саунаға және барлық топтық жаттығуларға кіру мүмкіндігі беріледі." },
      { sp: "Visitor", text: "That sounds great. Can I try a free trial session first?", ru: "Звучит отлично. Можно сначала сходить на бесплатное пробное занятие?", kk: "Керемет естіледі. Алдымен тегін сынақ жаттығуына қатысуға бола ма?" }
    ],
    quiz: [
      { q: "Сколько стоит базовый абонемент в месяц?", qKk: "Базалық абонемент айына қанша тұрады?", opts: ["30 долларов", "40 долларов", "50 долларов", "60 долларов"], optsKk: ["30 доллар", "40 доллар", "50 доллар", "60 доллар"], ans: 1 },
      { q: "О чём попросил посетитель в конце разговора?", qKk: "Келуші әңгіме соңында не сұрады?", opts: ["О скидке для студентов", "О бесплатном пробном занятии", "О личном тренере", "О возврате денег"], optsKk: ["Студенттерге жеңілдік", "Тегін сынақ жаттығуын", "Жеке жаттықтырушыны", "Ақшаны қайтаруды"], ans: 1 }
    ],
    roleplay: [
      { prompt: "How often do you plan to work out?", promptRu: "Как часто вы планируете тренироваться?", promptKk: "Қаншалықты жиі жаттығуды жоспарлап отырсыз?", opts: ["Probably three times a week.", "In the swimming pool.", "My sneakers are new.", "Last summer in Spain."], ans: 0, explain: "«Probably three times a week.» точно отвечает на вопрос о частоте тренировок.", explainKk: "«Probably three times a week.» жаттығу жиілігі туралы сұраққа дәл жауап береді." },
      { prompt: "Would you like to book a free trial for tomorrow?", promptRu: "Хотите записаться на бесплатную пробную тренировку на завтра?", promptKk: "Ертеңге тегін сынақ жаттығуына жазылғыңыз келе ме?", opts: ["Yes, six o'clock in the evening works for me.", "No, I already have a ticket.", "The street is very noisy.", "It costs sixty dollars."], ans: 0, explain: "«Yes, six o'clock in the evening works for me.» — естественный способ согласовать время.", explainKk: "«Yes, six o'clock in the evening works for me.» — уақытты келісудің табиғи жолы." }
    ]
  },
  {
    id: 10,
    lang: "en",
    level: "B2",
    icon: "💼",
    title: "Собеседование на работу",
    titleKk: "Жұмысқа сұхбат",
    scene: "Обсуждение опыта и мотивации с HR-менеджером",
    sceneKk: "HR-менеджермен тәжірибе мен мотивацияны талқылау",
    lines: [
      { sp: "Interviewer", text: "Thanks for coming in today. Could you tell me a little about your background?", ru: "Спасибо, что пришли сегодня. Не могли бы вы немного рассказать о своём опыте?", kk: "Бүгін келгеніңізге рақмет. Өз тәжірибеңіз туралы қысқаша айтып бересіз бе?" },
      { sp: "Candidate", text: "Certainly. I've worked in project management for four years, mainly in tech startups.", ru: "Конечно. Я четыре года работал в управлении проектами, в основном в IT-стартапах.", kk: "Әрине. Мен төрт жыл бойы жобаларды басқару саласында, негізінен IT-стартаптарда жұмыс істедім." },
      { sp: "Interviewer", text: "That's impressive. Why are you interested in joining our company?", ru: "Впечатляет. Почему вам интересно присоединиться к нашей компании?", kk: "Тамаша екен. Неліктен біздің компанияға қосылғыңыз келеді?" },
      { sp: "Candidate", text: "I really admire your product, and I'm eager to take on larger cross-functional teams.", ru: "Мне очень нравится ваш продукт, и я хочу вести более крупные кросс-функциональные команды.", kk: "Маған сіздердің өнімдеріңіз өте ұнайды және үлкенірек кросс-функционалды командаларды басқарғым келеді." },
      { sp: "Interviewer", text: "How do you usually handle tight deadlines?", ru: "Как вы обычно справляетесь со сжатыми сроками?", kk: "Тығыз мерзімдермен әдетте қалай жұмыс істейсіз?" },
      { sp: "Candidate", text: "I prioritize key milestones early and keep communication transparent with stakeholders.", ru: "Я заранее расставляю приоритеты по ключевым этапам и поддерживаю прозрачную коммуникацию со стейкхолдерами.", kk: "Негізгі кезеңдер бойынша басымдықтарды ерте белгілеп, мүдделі тараптармен ашық байланыс ұстаймын." }
    ],
    quiz: [
      { q: "Сколько лет опыта у кандидата в управлении проектами?", qKk: "Үміткердің жобаларды басқаруда неше жыл тәжірибесі бар?", opts: ["Два года", "Четыре года", "Шесть лет", "Один год"], optsKk: ["Екі жыл", "Төрт жыл", "Алты жыл", "Бір жыл"], ans: 1 },
      { q: "Как кандидат справляется со сжатыми сроками?", qKk: "Үміткер тығыз мерзімдермен қалай күреседі?", opts: ["Работает только по ночам", "Заранее расставляет приоритеты и общается открыто", "Перекладывает задачи на коллег", "Просит перенести релиз"], optsKk: ["Тек түнде жұмыс істейді", "Басымдықтарды ерте белгілеп, ашық байланыс ұстайды", "Тапсырмаларды әріптестерге береді", "Шығарылымды кейінге шегеруді сұрайды"], ans: 1 }
    ],
    roleplay: [
      { prompt: "What would you say is your greatest strength?", promptRu: "Какую свою сильную сторону вы бы назвали главной?", promptKk: "Өзіңіздің ең басты мықты жағыңыз ретінде нені атар едіңіз?", opts: ["I'm very organized and stay calm under pressure.", "I usually take the subway.", "My favorite season is autumn.", "I don't have a laptop yet."], ans: 0, explain: "«I'm very organized and stay calm under pressure.» — убедительный профессиональный ответ на собеседовании.", explainKk: "«I'm very organized and stay calm under pressure.» — сұхбаттағы сенімді кәсіби жауап." },
      { prompt: "Do you have any questions for us about the role?", promptRu: "У вас есть к нам вопросы об этой позиции?", promptKk: "Осы лауазым бойынша бізге сұрақтарыңыз бар ма?", opts: ["Yes, what does a typical week look like for the team?", "No, I bought this shirt yesterday.", "The coffee machine is upstairs.", "I prefer window seats."], ans: 0, explain: "Вопрос о типичной неделе команды показывает искренний интерес к работе.", explainKk: "Команданың әдеттегі аптасы туралы сұрақ жұмысқа деген шынайы қызығушылықты көрсетеді." }
    ]
  },
  {
    id: 11,
    lang: "en",
    level: "B2",
    icon: "🏠",
    title: "Аренда квартиры",
    titleKk: "Пәтер жалдау",
    scene: "Просмотр квартиры и обсуждение условий договора с арендодателем",
    sceneKk: "Пәтерді көру және жалдау шартының талаптарын талқылау",
    lines: [
      { sp: "Landlord", text: "So, this is the living room, and the balcony overlooks the courtyard.", ru: "Итак, это гостиная, а балкон выходит во двор.", kk: "Сонымен, бұл — қонақ бөлме, ал балкон аулаға қарайды." },
      { sp: "Tenant", text: "It's very bright! Are utilities included in the monthly rent?", ru: "Очень светло! Коммунальные услуги включены в ежемесячную арендную плату?", kk: "Өте жарық екен! Коммуналдық қызметтер ай сайынғы жалдау ақысына кіре ме?" },
      { sp: "Landlord", text: "Water and heating are covered, while electricity and internet are billed separately.", ru: "Вода и отопление включены, а электричество и интернет оплачиваются отдельно.", kk: "Су мен жылу кіреді, ал электр энергиясы мен интернет бөлек төленеді." },
      { sp: "Tenant", text: "Got it. What is the minimum lease term, and how much is the security deposit?", ru: "Понятно. Какой минимальный срок аренды и какой размер залога?", kk: "Түсінікті. Ең қысқа жалдау мерзімі қанша және кепіл сомасы қандай?" },
      { sp: "Landlord", text: "It's a twelve-month lease with a one-month deposit, refundable when you move out.", ru: "Договор на двенадцать месяцев с залогом за один месяц, который возвращается при выезде.", kk: "Келісімшарт он екі айға, бір айлық кепіл сомасы көшіп шыққанда қайтарылады." },
      { sp: "Tenant", text: "That sounds fair. Would it be possible to move in next Friday?", ru: "Звучит разумно. Можно ли будет заехать в следующую пятницу?", kk: "Орынды екен. Келесі жұмада көшіп кіруге бола ма?" }
    ],
    quiz: [
      { q: "Что нужно оплачивать отдельно от аренды?", qKk: "Жалдау ақысынан бөлек нені төлеу керек?", opts: ["Воду и отопление", "Электричество и интернет", "Охрану и парковку", "Вывоз мусора"], optsKk: ["Су мен жылуды", "Электр энергиясы мен интернетті", "Күзет пен тұрақты", "Қоқыс шығаруды"], ans: 1 },
      { q: "На какой срок заключается договор аренды?", qKk: "Жалдау келісімшарты қанша мерзімге жасалады?", opts: ["На 3 месяца", "На 6 месяцев", "На 12 месяцев", "На 24 месяца"], optsKk: ["3 айға", "6 айға", "12 айға", "24 айға"], ans: 2 }
    ],
    roleplay: [
      { prompt: "Do you have any pets, by any chance?", promptRu: "Скажите, у вас случайно нет домашних животных?", promptKk: "Айтпақшы, сізде үй жануарлары жоқ па?", opts: ["No, I don't have any pets.", "Yes, the kitchen is spacious.", "I pay by bank transfer.", "The bus stop is nearby."], ans: 0, explain: "«No, I don't have any pets.» — чёткий и уместный ответ при осмотре квартиры.", explainKk: "«No, I don't have any pets.» — пәтерді қарау кезіндегі нақты әрі орынды жауап." },
      { prompt: "When were you hoping to move in?", promptRu: "Когда вы рассчитывали заехать?", promptKk: "Қашан көшіп кіруді жоспарлап отырсыз?", opts: ["Ideally at the beginning of next month.", "The balcony faces south.", "It includes a washing machine.", "Yes, the neighborhood is quiet."], ans: 0, explain: "«Ideally at the beginning of next month.» естественно обозначает желаемую дату заезда.", explainKk: "«Ideally at the beginning of next month.» қоныстану мерзімін табиғи түрде білдіреді." }
    ]
  },
  {
    id: 12,
    lang: "en",
    level: "B2",
    icon: "📱",
    title: "Проблема со связью",
    titleKk: "Телефон байланысындағы мәселе",
    scene: "Звонок в службу поддержки мобильного оператора из-за списания и интернета",
    sceneKk: "Мобильді оператордың қолдау қызметіне қоңырау шалу",
    lines: [
      { sp: "Support", text: "Customer support, this is Hannah speaking. How can I assist you today?", ru: "Служба поддержки, меня зовут Ханна. Чем я могу вам помочь?", kk: "Қолдау қызметі, менің атым Ханна. Сізге қалай көмектесе аламын?" },
      { sp: "Caller", text: "Hi Hannah. My mobile data stopped working this morning, even though I renewed my plan.", ru: "Здравствуйте, Ханна. У меня сегодня утром перестал работать мобильный интернет, хотя я продлил тариф.", kk: "Сәлеметсіз бе, Ханна. Тарифті жаңартқаныма қарамастан, бүгін таңертең мобильді интернетім істемей қалды." },
      { sp: "Support", text: "I'm sorry about that. Let me pull up your account. Could you verify your phone number?", ru: "Сожалею об этом. Сейчас открою ваш профиль. Подтвердите, пожалуйста, номер телефона.", kk: "Оған өкініштімін. Қазір профиліңізді ашайын. Телефон нөміріңізді растайсыз ба?" },
      { sp: "Caller", text: "Sure, it's 555-0194. Also, I noticed a double charge on my bank statement.", ru: "Конечно, 555-0194. И ещё я заметил двойное списание в банковской выписке.", kk: "Әрине, 555-0194. Сонымен қатар банк үзіндісінен екі рет ақша шешілгенін байқадым." },
      { sp: "Support", text: "I see the billing glitch on our end. I'm resetting your data connection and issuing a refund right now.", ru: "Я вижу технический сбой с нашей стороны. Сейчас перезапущу ваш интернет и оформлю возврат средств.", kk: "Біздің тарапымыздан техникалық ақау болғанын көріп тұрмын. Қазір интернетіңізді қайта қосып, ақшаны қайтаруды рәсімдеймін." },
      { sp: "Caller", text: "Thank you so much. How long will the refund take?", ru: "Большое спасибо. Сколько времени займёт возврат?", kk: "Көп рақмет. Ақшаны қайтару қанша уақыт алады?" }
    ],
    quiz: [
      { q: "Какие две проблемы возникли у клиента?", qKk: "Клиентте қандай екі мәселе туындады?", opts: ["Сломался экран и пропал звук", "Не работает мобильный интернет и прошло двойное списание", "Заблокировали карту и потерялся телефон", "Не приходят SMS и слабый Wi-Fi дома"], optsKk: ["Экраны сынып, дыбысы жоғалды", "Мобильді интернет істемейді және ақша екі рет шешілді", "Карта бұғатталып, телефон жоғалды", "SMS келмейді және үйде Wi-Fi әлсіз"], ans: 1 },
      { q: "Что сделала сотрудница поддержки?", qKk: "Қолдау қызметінің қызметкері не істеді?", opts: ["Попросила прийти в офис завтра", "Перезапустила интернет и оформила возврат", "Предложила купить новый телефон", "Отключила тариф полностью"], optsKk: ["Ертең кеңсеге келуді сұрады", "Интернетті қайта қосып, қаражатты қайтаруды рәсімдеді", "Жаңа телефон сатып алуды ұсынды", "Тарифті толығымен өшірді"], ans: 1 }
    ],
    roleplay: [
      { prompt: "Have you tried restarting your phone or toggling airplane mode?", promptRu: "Вы пробовали перезагрузить телефон или включить и выключить авиарежим?", promptKk: "Телефоныңызды қайта қосып немесе ұшақ режимін қосып-өшіріп көрдіңіз бе?", opts: ["Yes, I tried both, and it still shows no signal.", "My charger is in the car.", "I bought this plan last year.", "The coffee shop closes at eight."], ans: 0, explain: "«Yes, I tried both, and it still shows no signal.» логично продолжает диалог с техподдержкой.", explainKk: "«Yes, I tried both, and it still shows no signal.» техникалық қолдаумен диалогты логикалық түрде жалғастырады." },
      { prompt: "The refund will appear within three business days. Is there anything else?", promptRu: "Возврат поступит в течение трёх рабочих дней. Могу я помочь с чем-то ещё?", promptKk: "Қайтарылған қаражат үш жұмыс күні ішінде түседі. Тағы көмегім керек пе?", opts: ["No, that covers everything. Thanks for your help!", "Yes, I would like a medium latte.", "Turn left after the traffic light.", "My flight leaves at noon."], ans: 0, explain: "«No, that covers everything. Thanks for your help!» — вежливое завершение разговора со службой поддержки.", explainKk: "«No, that covers everything. Thanks for your help!» — қолдау қызметімен әңгімені сыпайы аяқтау." }
    ]
  },
  {
    id: 13,
    lang: "jp",
    level: "N5",
    icon: "🏪",
    title: "В конбини",
    titleKk: "Конбини дүкенінде",
    scene: "Покупка онигири и напитка в круглосуточном магазине",
    sceneKk: "Тәулік бойы істейтін дүкенде онигири мен сусын сатып алу",
    lines: [
      { sp: "店員 (Tenin)", text: "いらっしゃいませ。", reading: "いらっしゃいませ (irasshaimase)", ru: "Добро пожаловать!", kk: "Қош келдіңіз!" },
      { sp: "客 (Kyaku)", text: "すみません、このおにぎりを二つください。", reading: "すみません、このおにぎりをふたつください (sumimasen, kono onigiri o futatsu kudasai)", ru: "Извините, дайте, пожалуйста, два таких онигири.", kk: "Кешіріңіз, мына онигириден екеуін беріңізші." },
      { sp: "店員 (Tenin)", text: "はい。温めますか。", reading: "はい。あたためますか (hai. atatamemasu ka)", ru: "Хорошо. Подогреть?", kk: "Жақсы. Жылытып берейін бе?" },
      { sp: "客 (Kyaku)", text: "いいえ、大丈夫です。あと、この緑茶もお願いします。", reading: "いいえ、だいじょうぶです。あと、このりょくちゃもおねがいします (iie, daijōbu desu. ato, kono ryokucha mo onegaishimasu)", ru: "Нет, не нужно. И ещё этот зелёный чай, пожалуйста.", kk: "Жоқ, қажет емес. Тағы мына көк шайды да беріңізші." },
      { sp: "店員 (Tenin)", text: "全部で四百五十円です。袋はいりますか。", reading: "ぜんぶでよんひゃくごじゅうえんです。ふくろはいりますか (zenbu de yonhyaku gojū en desu. fukuro wa irimasu ka)", ru: "Всего четыреста пятьдесят иен. Пакет нужен?", kk: "Барлығы төрт жүз елу иен. Пакет керек пе?" },
      { sp: "客 (Kyaku)", text: "いいえ、結構です。カードで払います。", reading: "いいえ、けっこうです。カードではらいます (iie, kekkō desu. kādo de haraimasu)", ru: "Нет, спасибо, не нужно. Оплачу картой.", kk: "Жоқ, рақмет, керек емес. Картамен төлеймін." }
    ],
    quiz: [
      { q: "Сколько онигири купил покупатель?", qKk: "Сатып алушы неше онигири алды?", opts: ["Один", "Два", "Три", "Четыре"], optsKk: ["Біреу", "Екеу", "Үшеу", "Төртеу"], ans: 1 },
      { q: "Нужен ли был покупателю пакет?", qKk: "Сатып алушыға пакет керек болды ма?", opts: ["Да, большой пакет", "Да, два пакета", "Нет, он отказался", "Он принёс пакет кассира"], optsKk: ["Иә, үлкен пакет", "Иә, екі пакет", "Жоқ, бас тартты", "Кассирдің пакетін алды"], ans: 2 }
    ],
    roleplay: [
      { prompt: "お弁当を温めますか。", promptRu: "Подогреть бэнто?", promptKk: "Бэнтоны жылытып берейін бе?", opts: ["はい、お願いします。", "きのう買いました。", "駅はあそこです。", "東京から来ました。"], ans: 0, explain: "«はい、お願いします。» — вежливое согласие на предложение подогреть еду.", explainKk: "«はい、お願いします。» — тамақты жылыту ұсынысына сыпайы келісу." },
      { prompt: "レシートはご入り用ですか。", promptRu: "Чек вам нужен?", promptKk: "Чек керек пе?", opts: ["いいえ、大丈夫です。", "水曜日です。", "とても寒いです。", "学校へ行きます。"], ans: 0, explain: "«いいえ、大丈夫です。» — естественный вежливый отказ от чека в Японии.", explainKk: "«いいえ、大丈夫です。» — Жапонияда чектен сыпайы бас тартудың табиғи түрі." }
    ]
  },
  {
    id: 14,
    lang: "jp",
    level: "N5",
    icon: "🍜",
    title: "В ресторане",
    titleKk: "Мейрамханада",
    scene: "Заказ рамена и воды в небольшом японском кафе",
    sceneKk: "Шағын жапон дәмханасында рамен мен суға тапсырыс беру",
    lines: [
      { sp: "店員 (Tenin)", text: "何名様ですか。", reading: "なんめいさまですか (nanmeisama desu ka)", ru: "На сколько человек?", kk: "Қанша адамсыздар?" },
      { sp: "客 (Kyaku)", text: "一人です。", reading: "ひとりです (hitori desu)", ru: "Один человек.", kk: "Бір адам." },
      { sp: "店員 (Tenin)", text: "こちらの席へどうぞ。ご注文はお決まりですか。", reading: "こちらのせきへどうぞ。ごちゅうもんはおきまりですか (kochira no seki e dōzo. gochūmon wa okimari desu ka)", ru: "Проходите за этот столик. Вы уже выбрали заказ?", kk: "Мына орынға өтіңіз. Тапсырыс беруге дайынсыз ба?" },
      { sp: "客 (Kyaku)", text: "みそラーメンを一つお願いします。", reading: "みそラーメンをひとつおねがいします (miso rāmen o hitotsu onegaishimasu)", ru: "Один мисо-рамен, пожалуйста.", kk: "Бір мисо-рамен беріңізші, өтінемін." },
      { sp: "店員 (Tenin)", text: "かしこまりました。お水をお持ちしますね。", reading: "かしこまりました。おみずをおもちしますね (kashikomarimashita. omizu o omochi shimasu ne)", ru: "Слушаюсь. Сейчас принесу вам воды.", kk: "Құп болады. Қазір су әкеліп беремін." },
      { sp: "客 (Kyaku)", text: "ありがとうございます。", reading: "ありがとうございます (arigatō gozaimasu)", ru: "Большое спасибо.", kk: "Көп рақмет." }
    ],
    quiz: [
      { q: "Сколько человек пришло в ресторан?", qKk: "Мейрамханаға неше адам келді?", opts: ["Двое", "Трое", "Один человек", "Четверо"], optsKk: ["Екеу", "Үшеу", "Бір адам", "Төртеу"], ans: 2 },
      { q: "Что заказал гость?", qKk: "Қонақ не тапсырыс берді?", opts: ["Суши", "Мисо-рамен", "Карри с рисом", "Удон"], optsKk: ["Суши", "Мисо-рамен", "Күрішпен карри", "Удон"], ans: 1 }
    ],
    roleplay: [
      { prompt: "何名様ですか。", promptRu: "На сколько человек?", promptKk: "Қанша адамсыздар?", opts: ["二人です。", "ラーメンです。", "八時です。", "安いです。"], ans: 0, explain: "«二人です。» (futari desu) — правильный ответ «нас двое».", explainKk: "«二人です。» (futari desu) — «екеуміз» деген дұрыс жауап." },
      { prompt: "お会計は別々ですか、ご一緒ですか。", promptRu: "Счёт раздельный или общий?", promptKk: "Шот бөлек пе, әлде бірге ме?", opts: ["一緒でお願いします。", "公園へ行きます。", "おいしいですね。", "白いシャツです。"], ans: 0, explain: "«一緒でお願いします。» означает «общим счётом, пожалуйста».", explainKk: "«一緒でお願いします。» — «бірге есептеңіз, өтінемін» дегенді білдіреді." }
    ]
  },
  {
    id: 15,
    lang: "jp",
    level: "N5",
    icon: "🚆",
    title: "На вокзале",
    titleKk: "Вокзалда",
    scene: "Уточнение платформы и времени отправления поезда в Синдзюку",
    sceneKk: "Синдзюкуға баратын пойыздың платформасы мен уақытын сұрау",
    lines: [
      { sp: "旅行者 (Ryokōsha)", text: "すみません、新宿行きの電車は何番線ですか。", reading: "すみません、しんじゅくゆきのでんしゃはなんばんせんですか (sumimasen, shinjuku yuki no densha wa nanbansen desu ka)", ru: "Извините, с какой платформы отправляется поезд до Синдзюку?", kk: "Кешіріңіз, Синдзюкуға баратын пойыз қай платформадан жүреді?" },
      { sp: "駅員 (Ekiin)", text: "三番線ですよ。", reading: "さんばんせんですよ (sanbansen desu yo)", ru: "С третьей платформы.", kk: "Үшінші платформадан." },
      { sp: "旅行者 (Ryokōsha)", text: "次の電車は何時ですか。", reading: "つぎのでんしゃはなんじですか (tsugi no densha wa nanji desu ka)", ru: "Во сколько следующий поезд?", kk: "Келесі пойыз сағат нешеде?" },
      { sp: "駅員 (Ekiin)", text: "十時十分です。あと五分ぐらいですね。", reading: "じゅうじじゅっぷんです。あとごふんぐらいですね (jūji juppun desu. ato gofun gurai desu ne)", ru: "В десять десять. Примерно через пять минут.", kk: "Оннан он минут кеткенде. Шамамен бес минуттан кейін." },
      { sp: "旅行者 (Ryokōsha)", text: "わかりました。急ぎます。ありがとうございます。", reading: "わかりました。いそぎます。ありがとうございます (wakarimashita. isogimasu. arigatō gozaimasu)", ru: "Понял. Потороплюсь. Большое спасибо.", kk: "Түсіндім. Асығайын. Көп рақмет." }
    ],
    quiz: [
      { q: "С какой платформы идёт поезд до Синдзюку?", qKk: "Синдзюкуға баратын пойыз қай платформадан жүреді?", opts: ["С первой", "Со второй", "С третьей", "С пятой"], optsKk: ["Біріншіден", "Екіншіден", "Үшіншіден", "Бесіншіден"], ans: 2 },
      { q: "Через сколько минут отправится поезд?", qKk: "Пойыз шамамен неше минуттан кейін жүреді?", opts: ["Через пять минут", "Через пятнадцать минут", "Через полчаса", "Через час"], optsKk: ["Бес минуттан кейін", "Он бес минуттан кейін", "Жарты сағаттан кейін", "Бір сағаттан кейін"], ans: 0 }
    ],
    roleplay: [
      { prompt: "切符売り場はどこですか。", promptRu: "Где находится билетная касса / автоматы?", promptKk: "Билет сататын орын қайда?", opts: ["あっちの右側です。", "昨日行きました。", "コーヒーが好きです。", "千五百円です。"], ans: 0, explain: "«あっちの右側です。» — простой и понятный указатель направления «там, справа».", explainKk: "«あっちの右側です。» — «ана жақта, оң жақта» деген түсінікті бағыт көрсеткіш." },
      { prompt: "この電車は渋谷に止まりますか。", promptRu: "Этот поезд останавливается на Сибуе?", promptKk: "Мына пойыз Сибуяда тоқтай ма?", opts: ["はい、止まりますよ。", "いいえ、パンを食べます。", "私の名前はケンです。", "今日は月曜日です。"], ans: 0, explain: "«はい、止まりますよ。» точно подтверждает, что поезд делает остановку.", explainKk: "«はい、止まりますよ。» пойыздың тоқтайтынын дәл растайды." }
    ]
  },
  {
    id: 16,
    lang: "jp",
    level: "N5",
    icon: "👋",
    title: "Знакомство",
    titleKk: "Танысу",
    scene: "Первый разговор одногруппников на курсах японского",
    sceneKk: "Жапон тілі курсында топтастардың алғашқы әңгімесі",
    lines: [
      { sp: "アмир (Amir)", text: "はじめまして。アミールです。カザフスタンから来ました。", reading: "はじめまして。アミールです。カザフスタンからきました (hajimemashite. amīru desu. kazafusutan kara kimashita)", ru: "Приятно познакомиться. Я Амир. Я приехал из Казахстана.", kk: "Танысқаныма қуаныштымын. Мен Әмірмін. Қазақстаннан келдім." },
      { sp: "ユキ (Yuki)", text: "はじめまして、ユキです。よろしくお願いします。", reading: "はじめまして、ユキです。よろしくおねがいします (hajimemashite, yuki desu. yoroshiku onegaishimasu)", ru: "Приятно познакомиться, я Юки. Прошу любить и жаловать.", kk: "Танысқаныма қуаныштымын, мен Юкимін. Жақсы араласайық." },
      { sp: "アмир (Amir)", text: "ユキさんは大学生ですか。", reading: "ユキさんはだいがくせいですか (yuki san wa daigakusei desu ka)", ru: "Юки, вы студентка университета?", kk: "Юки, сіз университет студентісіз бе?" },
      { sp: "ユキ (Yuki)", text: "はい、そうです。経済を勉強しています。", reading: "はい、そうです。けいざいをべんきょうしています (hai, sō desu. keizai o benkyō shite imasu)", ru: "Да, верно. Я изучаю экономику.", kk: "Иә, солай. Экономиканы оқып жүрмін." },
      { sp: "アмир (Amir)", text: "すごいですね。私は日本語を勉強しています。", reading: "すごいですね。わたしはにほんごをべんきょうしています (sugoi desu ne. watashi wa nihongo o benkyō shite imasu)", ru: "Здорово! А я изучаю японский язык.", kk: "Керемет екен! Ал мен жапон тілін үйреніп жүрмін." }
    ],
    quiz: [
      { q: "Откуда приехал Амир?", qKk: "Әмір қайдан келді?", opts: ["Из Японии", "Из Казахстана", "Из Кореи", "Из Франции"], optsKk: ["Жапониядан", "Қазақстаннан", "Кореядан", "Франциядан"], ans: 1 },
      { q: "Что изучает Юки в университете?", qKk: "Юки университетте не оқиды?", opts: ["Историю", "Медицину", "Экономику", "Музыку"], optsKk: ["Тарихты", "Медицинаны", "Экономиканы", "Музыканы"], ans: 2 }
    ],
    roleplay: [
      { prompt: "お名前は何ですか。", promptRu: "Как вас зовут?", promptKk: "Атыңыз кім?", opts: ["アリナです。よろしくお願いします。", "東京に住んでいます。", "朝ごはんを食べます。", "十月三日です。"], ans: 0, explain: "«アリナです。よろしくお願いします。» — классическое вежливое представление.", explainKk: "«アリナです。よろしくお願いします。» — сыпайы танысудың классикалық үлгісі." },
      { prompt: "どちらから来ましたか。", promptRu: "Откуда вы приехали?", promptKk: "Қайдан келдіңіз?", opts: ["アルマトイから来ました。", "学生ではありません。", "はい、好きです。", "今、三時です。"], ans: 0, explain: "«アルマトイから来ました。» правильно отвечает на вопрос о том, откуда вы родом/приехали.", explainKk: "«アルマトイから来ました。» қайдан келгеніңіз туралы сұраққа дұрыс жауап береді." }
    ]
  },
  {
    id: 17,
    lang: "jp",
    level: "N4",
    icon: "🧥",
    title: "В магазине одежды",
    titleKk: "Киім дүкенінде",
    scene: "Поиск другого размера и примерка свитера",
    sceneKk: "Басқа өлшем іздеу және жемпір киіп көру",
    lines: [
      { sp: "客 (Kyaku)", text: "すみません、このセーターを試着してもいいですか。", reading: "すみません、このセーターをしちゃくしてもいいですか (sumimasen, kono sētā o shichaku shite mo ii desu ka)", ru: "Извините, можно примерить этот свитер?", kk: "Кешіріңіз, мына жемпірді киіп көруге бола ма?" },
      { sp: "店員 (Tenin)", text: "はい、どうぞ。試着室は奥にございます。", reading: "はい、どうぞ。しちゃくしつはおくにございます (hai, dōzo. shichakushitsu wa oku ni gozaimasu)", ru: "Да, пожалуйста. Примерочная находится в глубине зала.", kk: "Иә, мархабат. Киіп көру бөлмесі ішкеріде орналасқан." },
      { sp: "客 (Kyaku)", text: "ありがとうございます。あの、Mサイズは少し小さいんですが、Lはありますか。", reading: "ありがとうございます。あの、Mサイズはすこしちいさいんですが、Lはありますか (arigatō gozaimasu. ano, M saizu wa sukoshi chiisai n desu ga, L wa arimasu ka)", ru: "Спасибо. Знаете, размер M немного маловат, а есть ли L?", kk: "Рақмет. Айтпақшы, M өлшемі сәл тар екен, L өлшемі бар ма?" },
      { sp: "店員 (Tenin)", text: "少々お待ちください。調べてまいります。", reading: "しょうしょうおまちください。しらべてまいります (shōshō omachi kudasai. shirabete mairimasu)", ru: "Подождите минутку, пожалуйста. Я сейчас проверю.", kk: "Бір сәт күте тұрыңызшы. Қазір тексеріп келейін." },
      { sp: "店員 (Tenin)", text: "お待たせしました。Lサイズはこちらです。", reading: "おまたせしました。Lサイズはこちらです (omatase shimashita. L saizu wa kochira desu)", ru: "Спасибо за ожидание. Вот размер L.", kk: "Күткеніңізге рақмет. Міне, L өлшемі." },
      { sp: "客 (Kyaku)", text: "ちょうどいいです！これをいただきます。", reading: "ちょうどいいです！これをいただきます (chōdo ii desu! kore o itadakimasu)", ru: "Сидит идеально! Я беру его.", kk: "Дәл келді! Осыны аламын." }
    ],
    quiz: [
      { q: "Почему покупатель попросил размер L?", qKk: "Сатып алушы неліктен L өлшемін сұрады?", opts: ["Размер M оказался велик", "Размер M оказался немного мал", "Ему не понравился цвет", "Нужен был подарок другу"], optsKk: ["M өлшемі үлкен болды", "M өлшемі сәл тар болды", "Түсі ұнамады", "Досына сыйлық керек болды"], ans: 1 },
      { q: "Что решил покупатель после примерки размера L?", qKk: "Сатып алушы L өлшемін киіп көрген соң не шешті?", opts: ["Уйти без покупки", "Поискать другую модель", "Купить свитер", "Попросить размер XL"], optsKk: ["Ештеңе алмай кетуді", "Басқа үлгі іздеуді", "Жемпірді сатып алуды", "XL өлшемін сұрауды"], ans: 2 }
    ],
    roleplay: [
      { prompt: "サイズはいかがでしたか。", promptRu: "Как вам размер?", promptKk: "Өлшемі қалай болды?", opts: ["少し大きかったので、Sはありますか。", "電車で行きました。", "明日は日曜日です。", "おいしいケーキですね。"], ans: 0, explain: "«少し大きかったので、Sはありますか。» вежливо и естественно объясняет, что вещь велика, и запрашивает меньший размер.", explainKk: "«少し大きかったので、Sはありますか。» киімнің үлкендеу екенін айтып, кіші өлшем сұраудың сыпайы жолы." },
      { prompt: "お支払いはいかがなさいますか。", promptRu: "Как вы будете оплачивать?", promptKk: "Қалай төлейсіз?", opts: ["クレジットカードでお願いします。", "試着室はあちらです。", "雨が降っています。", "十時に起きました。"], ans: 0, explain: "«クレジットカードでお願いします。» — естественный ответ на вопрос о способе оплаты.", explainKk: "«クレジットカードでお願いします。» — төлем тәсілі туралы сұраққа табиғи жауап." }
    ]
  },
  {
    id: 18,
    lang: "jp",
    level: "N4",
    icon: "🏨",
    title: "В отеле",
    titleKk: "Қонақүйде",
    scene: "Заезд в отель и вопрос о Wi-Fi и выезде",
    sceneKk: "Қонақүйге орналасу және Wi-Fi мен шығу уақытын сұрау",
    lines: [
      { sp: "客 (Kyaku)", text: "すみません、予約していたサトシです。チェックインをお願いします。", reading: "すみません、よやくしていたサトシです。チェックインをおねがいします (sumimasen, yoyaku shite ita satoshi desu. chekkuin o onegaishimasu)", ru: "Извините, я Сатоси, у меня была бронь. Хочу заселиться.", kk: "Кешіріңіз, мен алдын ала брондаған Сатосимін. Тіркеліп орналасайын деп едім." },
      { sp: "スタッフ (Sutaffu)", text: "お待ちしておりました。こちらにご記入をお願いします。", reading: "おまちしておりました。こちらにごきにゅうをおねがいします (omachi shite orimashita. kochira ni gokinyū o onegaishimasu)", ru: "Мы вас ждали. Заполните, пожалуйста, вот здесь.", kk: "Сізді күтіп отыр едік. Мына жерді толтырып жіберіңізші." },
      { sp: "客 (Kyaku)", text: "はい。あの、部屋でWi-Fiは使えますか。", reading: "はい。あの、へやでワイファイはつかえますか (hai. ano, heya de waifai wa tsukaemasu ka)", ru: "Хорошо. Скажите, в номере можно пользоваться Wi-Fi?", kk: "Жақсы. Айтпақшы, бөлмеде Wi-Fi қолдануға бола ма?" },
      { sp: "スタッフ (Sutaffu)", text: "はい、無料でお使いいただけます。パスワードはカードキーのケースに書いてあります。", reading: "はい、むりょうでおつかいいただけます。パスワードはカードキーのケースにかいてあります (hai, muryō de otsukai itadakemasu. pasuwādo wa kādokī no kēsu ni kaite arimasu)", ru: "Да, вы можете пользоваться им бесплатно. Пароль написан на чехле от ключ-карты.", kk: "Иә, тегін қолдана аласыз. Құпиясөз кілт-картаның қабында жазылған." },
      { sp: "客 (Kyaku)", text: "わかりました。チェックアウトは何時までですか。", reading: "わかりました。チェックアウトはなんじまでですか (wakarimashita. chekkuauto wa nanji made desu ka)", ru: "Понятно. До скольких выезд?", kk: "Түсінікті. Бөлмені босату сағат нешеге дейін?" },
      { sp: "スタッフ (Sutaffu)", text: "明日の朝十時までとなっております。", reading: "あしたのあさじゅうじまでとなっております (ashita no asa jūji made to natte orimasu)", ru: "До десяти утра завтрашнего дня.", kk: "Ертең таңғы сағат онға дейін." }
    ],
    quiz: [
      { q: "Где написан пароль от Wi-Fi?", qKk: "Wi-Fi құпиясөзі қайда жазылған?", opts: ["На стене в холле", "На чехле от ключ-карты", "На чеке оплаты", "На двери лифта"], optsKk: ["Холлдағы қабырғада", "Кілт-картаның қабында", "Төлем чегінде", "Лифт есігінде"], ans: 1 },
      { q: "До которого часа нужно выехать из отеля?", qKk: "Қонақүйден сағат нешеге дейін шығу керек?", opts: ["До 9 утра", "До 10 утра", "До 12 дня", "До 2 дня"], optsKk: ["Таңғы 9-ға дейін", "Таңғы 10-ға дейін", "Түскі 12-ге дейін", "Түскі 2-ге дейін"], ans: 1 }
    ],
    roleplay: [
      { prompt: "荷物を預かってほしいのですが、よろしいですか。", promptRu: "Я бы хотел оставить багаж на хранение, можно?", promptKk: "Жүгімді сақтауға қалдырсам бола ма?", opts: ["はい、フロントでお預かりいたします。", "いいえ、電車は遅れています。", "朝ごはんはおいしいです。", "私の趣味は読書です。"], ans: 0, explain: "«はい、フロントでお預かりいたします。» — вежливое согласие сотрудника отеля принять багаж на ресепшене.", explainKk: "«はい、フロントでお預かりいたします。» — қонақүй қызметкерінің жүкті қабылдауға сыпайы келісімі." },
      { prompt: "お部屋の場所はわかりましたか。", promptRu: "Вы поняли, как пройти к вашему номеру?", promptKk: "Бөлмеңіздің қайда екенін түсіндіңіз бе?", opts: ["はい、エレベーターのすぐ近くですね。", "きのう映画を見ました。", "もっと安くしてください。", "夏休みが好きです。"], ans: 0, explain: "«はい、エレベーターのすぐ近くですね。» естественно подтверждает, что гость понял расположение номера.", explainKk: "«はい、エレベーターのすぐ近くですね。» қонақтың бөлменің орналасуын түсінгенін білдіреді." }
    ]
  },
  {
    id: 19,
    lang: "jp",
    level: "N4",
    icon: "🌤️",
    title: "Погода и планы",
    titleKk: "Ауа райы және жоспарлар",
    scene: "Обсуждение прогноза погоды и планов на выходные",
    sceneKk: "Демалыс күндерінің ауа райы мен жоспарларын талқылау",
    lines: [
      { sp: "ケンジ (Kenji)", text: "今週末は天気がいいみたいだね。", reading: "こんしゅうまつはてんきがいいみたいだね (konshūmatsu wa tenki ga ii mitai da ne)", ru: "Похоже, в эти выходные будет хорошая погода.", kk: "Осы демалыс күндері ауа райы жақсы болатын сияқты." },
      { sp: "ミカ (Mika)", text: "本当？じゃあ、どこかへ出かけない？", reading: "ほんとう？じゃあ、どこかへでかけない？ (hontō? jā, dokoka e dekakenai?)", ru: "Правда? Тогда давай куда-нибудь сходим?", kk: "Рас па? Онда бір жерге барып қайтпаймыз ба?" },
      { sp: "ケンジ (Kenji)", text: "いいね。土曜日は晴れるそうだから、山に登りに行こうか。", reading: "いいね。どようびははれるそうだから、やまにのぼりにいこうか (ii ne. doyōbi wa hareru sō dakara, yama ni nobori ni ikō ka)", ru: "Отличная идея. Говорят, в субботу будет ясно, может, сходим в горы?", kk: "Жақсы ой. Сенбіде күн ашық болады дейді, тауға шығып келейік пе?" },
      { sp: "ミカ (Mika)", text: "さんせい！でも、日曜日は午後から雨が降るかもしれないよ。", reading: "さんせい！でも、にちようびはごごからあめがふるかもしれないよ (sansei! demo, nichiyōbi wa gogo kara ame ga furu kamo shirenai yo)", ru: "Я за! Но в воскресенье после обеда, возможно, пойдёт дождь.", kk: "Қолдаймын! Бірақ жексенбіде түстен кейін жаңбыр жаууы мүмкін екен." },
      { sp: "ケンジ (Kenji)", text: "じゃあ、土曜日に出かけて、日曜日は家でゆっくりしよう。", reading: "じゃあ、どようびにでかけて、にちようびはいえでゆっくりしよう (jā, doyōbi ni dekakete, nichiyōbi wa ie de yukkuri shiyō)", ru: "Тогда пойдём в субботу, а в воскресенье спокойно отдохнём дома.", kk: "Онда сенбіде барып, жексенбіде үйде асықпай демалайық." }
    ],
    quiz: [
      { q: "Куда друзья решили пойти в субботу?", qKk: "Достар сенбіде қайда баруды шешті?", opts: ["На море", "В горы", "В кино", "В торговый центр"], optsKk: ["Теңізге", "Тауға", "Киноға", "Сауда орталығына"], ans: 1 },
      { q: "Какая погода возможна в воскресенье после обеда?", qKk: "Жексенбіде түстен кейін ауа райы қандай болуы мүмкін?", opts: ["Снег", "Сильный ветер", "Дождь", "Жара"], optsKk: ["Қар", "Қатты жел", "Жаңбыр", "Ыстық"], ans: 2 }
    ],
    roleplay: [
      { prompt: "日曜日は天気が悪くなりそうですね。", promptRu: "Похоже, в воскресенье погода испортится.", promptKk: "Жексенбіде ауа райы бұзылатын сияқты.", opts: ["じゃあ、映画館に行きましょうか。", "とても大きいりんごです。", "新幹線で一時間です。", "九時に寝ました。"], ans: 0, explain: "«じゃあ、映画館に行きましょうか。» — логичное предложение плана в помещении из-за плохой погоды.", explainKk: "«じゃあ、映画館に行きましょうか。» — ауа райының бұзылуына байланысты ғимарат ішіндегі жоспарды ұсыну." },
      { prompt: "傘を持って行ったほうがいいでしょうか。", promptRu: "Как думаете, стоит взять с собой зонт?", promptKk: "Қолшатыр ала барған дұрыс па?", opts: ["ええ、夕方から降るそうですよ。", "はい、これは私の靴です。", "いいえ、日本語が話せます。", "明日テストがあります。"], ans: 0, explain: "«ええ、夕方から降るそうですよ。» подтверждает, что зонт пригодится из-за прогноза дождя.", explainKk: "«ええ、夕方から降るそうですよ。» кешке жаңбыр жауатындықтан қолшатыр керек екенін растайды." }
    ]
  },
  {
    id: 20,
    lang: "jp",
    level: "N4",
    icon: "☕",
    title: "Встреча с другом",
    titleKk: "Доспен кездесу",
    scene: "Встреча возле выхода из метро и выбор места для обеда",
    sceneKk: "Метродан шығаберісте кездесу және түскі ас ішетін орын таңдау",
    lines: [
      { sp: "タクヤ (Takuya)", text: "ごめん、待った？電車が少し遅れて。", reading: "ごめん、まった？でんしゃがすこしおくれて (gomen, matta? densha ga sukoshi okurete)", ru: "Прости, долго ждала? Поезд немного задержался.", kk: "Кешір, күтіп қалдың ба? Пойыз сәл кешігіп қалды." },
      { sp: "サクラ (Sakura)", text: "ううん、私もさっき着いたばかりだよ。", reading: "ううん、わたしもさっきついたばかりだよ (uun, watashi mo sakki tsuita bakari da yo)", ru: "Нет, я сама только что пришла.", kk: "Жоқ, мен де жаңа ғана келдім." },
      { sp: "タクヤ (Takuya)", text: "よかった。お腹すいたね。どこかでランチを食べようか。", reading: "よかった。おなかすいたね。どこかでランチをたべようか (yokatta. onaka suita ne. dokoka de ranchi o tabeyō ka)", ru: "Хорошо. Я проголодался. Пообедаем где-нибудь?", kk: "Жақсы болды. Қарнымыз ашты ғой. Бір жерден түскі ас ішейік пе?" },
      { sp: "サクラ (Sakura)", text: "駅の近くに美味しいイタリアンの店があるんだ。そこに行ってみない？", reading: "えきのちかくにおいしいイタリアンのみせがあるんだ。そこにいってみない？ (eki no chikaku ni oishii itarian no mise ga aru n da. soko ni itte minai?)", ru: "Рядом со станцией есть вкусный итальянский ресторанчик. Может, сходим туда?", kk: "Станцияның жанында дәмді итальян мейрамханасы бар. Сонда барып көрмейміз бе?" },
      { sp: "タクヤ (Takuya)", text: "いいね！パスタが食べたい気分だったんだ。", reading: "いいね！パスタがたべたいきぶんだったんだ (ii ne! pasuta ga tabetai kibun datta n da)", ru: "Отлично! Как раз было настроение поесть пасту.", kk: "Керемет! Дәл қазір паста жегім келіп тұрған еді." }
    ],
    quiz: [
      { q: "Почему Такуя опоздал?", qKk: "Такуя неліктен кешікті?", opts: ["Он проспал", "Поезд немного задержался", "Он потерял кошелёк", "Был сильный дождь"], optsKk: ["Ұйықтап қалды", "Пойыз сәл кешігіп қалды", "Әмиянын жоғалтты", "Қатты жаңбыр жауды"], ans: 1 },
      { q: "Куда Сакура предложила пойти на обед?", qKk: "Сакура түскі асқа қайда баруды ұсынды?", opts: ["В суши-бар", "В итальянский ресторан", "В конбини", "В кофейню"], optsKk: ["Суши-барға", "Итальян мейрамханасына", "Конбиниге", "Кофеханаға"], ans: 1 }
    ],
    roleplay: [
      { prompt: "お待たせしてすみません。", promptRu: "Извините, что заставил ждать.", promptKk: "Күттіріп қойғаныма кешіріңіз.", opts: ["いいえ、大丈夫ですよ。", "昨日も暑かったです。", "これは新しい本です。", "銀行は右にあります。"], ans: 0, explain: "«いいえ、大丈夫ですよ。» — вежливое «ничего страшного» в ответ на извинение.", explainKk: "«いいえ、大丈夫ですよ。» — кешірім сұрауға «ештеңе етпейді» деген сыпайы жауап." },
      { prompt: "このあと、時間があったらお茶でもしませんか。", promptRu: "Если потом будет время, может, попьём чаю или кофе?", promptKk: "Осыдан кейін уақытыңыз болса, шай ішіп әңгімелеспейміз бе?", opts: ["ぜひ！行きましょう。", "いいえ、電車は三番線です。", "ノートを忘れました。", "夏は海へ行きます。"], ans: 0, explain: "«ぜひ！行きましょう。» — радостное согласие «обязательно, пойдём!».", explainKk: "«ぜひ！行きましょう。» — «әрине, барайық!» деген қуана келісу." }
    ]
  },
  {
    id: 21,
    lang: "jp",
    level: "N3",
    icon: "🏥",
    title: "В больнице",
    titleKk: "Ауруханада",
    scene: "Консультация у врача из-за боли в животе и выписка рецепта",
    sceneKk: "Іш ауруына байланысты дәрігерден кеңес алу және рецепт жазу",
    lines: [
      { sp: "医者 (Isha)", text: "今日はどのような症状でいらっしゃいましたか。", reading: "きょうはどのようなしょうじょうでいらっしゃいましたか (kyō wa dono yō na shōjō de irasshaimashita ka)", ru: "С какими симптомами вы сегодня обратились?", kk: "Бүгін қандай шағымдармен келдіңіз?" },
      { sp: "患者 (Kanja)", text: "昨日の夜から胃が痛くて、少し吐き気もするんです。", reading: "きのうのよるからいがいたくて、すこしはきけもするんです (kinō no yoru kara i ga itakute, sukoshi hakike mo suru n desu)", ru: "Со вчерашнего вечера болит желудок, и немного подташнивает.", kk: "Кеше кештен бері асқазаным ауырып, аздап жүрегім айнып тұр." },
      { sp: "医者 (Isha)", text: "熱はありますか。昨日の夕食に何か心当たりはありますか。", reading: "ねつはありますか。きのうのゆうしょくになにかこころあたりはありますか (netsu wa arimasu ka. kinō no yūshoku ni nanika kokoroatari wa arimasu ka)", ru: "Температура есть? Подозреваете что-то из вчерашнего ужина?", kk: "Қызуыңыз бар ма? Кешегі кешкі астан бірдеңеден күдіктенесіз бе?" },
      { sp: "患者 (Kanja)", text: "熱はありませんが、古い刺身を食べてしまったかもしれません。", reading: "ねつはありませんが、ふるいさしみをたべてしまったかもしれません (netsu wa arimasen ga, furui sashimi o tabete shimatta kamo shiremasen)", ru: "Температуры нет, но, возможно, я съел несвежие сашими.", kk: "Қызуым жоқ, бірақ ескі сашими жеп қойған болуым мүмкін." },
      { sp: "医者 (Isha)", text: "なるほど。胃薬を出しますので、今日は消化のいいものを食べて安静にしてください。", reading: "なるほど。いぐすりをだしますので、きょうはしょうかがいいものをたべてあんせいにしてください (naruhodo. igusuri o dashimasu node, kyō wa shōka ga ii mono o tabete ansei ni shite kudasai)", ru: "Понятно. Я выпишу лекарство для желудка, сегодня ешьте легкоусвояемую пищу и соблюдайте покой.", kk: "Түсінікті. Асқазанға дәрі жазып беремін, бүгін жеңіл қорытылатын тамақ ішіп, тынығыңыз." },
      { sp: "患者 (Kanja)", text: "わかりました。薬は薬局でもらえますか。", reading: "わかりました。くすりはやっきょくでもらえますか (wakarimashita. kusuri wa yakkyoku de moraemasu ka)", ru: "Понял. Лекарство можно получить в аптеке?", kk: "Түсіндім. Дәріні дәріханадан алуға бола ма?" }
    ],
    quiz: [
      { q: "На что жалуется пациент?", qKk: "Науқас неге шағымданады?", opts: ["На боль в горле и насморк", "На боль в желудке и тошноту", "На высокую температуру и озноб", "На головную боль после спорта"], optsKk: ["Тамақ ауруы мен тұмауға", "Асқазан ауруы мен жүрек айнуына", "Жоғары қызу мен қалтырауға", "Спорттан кейінгі бас ауруына"], ans: 1 },
      { q: "Что посоветовал врач?", qKk: "Дәрігер қандай кеңес берді?", opts: ["Сделать рентген завтра утром", "Есть легкоусвояемую пищу и отдыхать", "Пить больше холодного сока", "Сразу вернуться на работу"], optsKk: ["Ертең таңертең рентгенге түсуді", "Жеңіл қорытылатын тағам ішіп, тынығуды", "Салқын шырынды көбірек ішуді", "Бірден жұмысқа оралуды"], ans: 1 }
    ],
    roleplay: [
      { prompt: "お薬にアレルギーなどはありますか。", promptRu: "Есть ли у вас аллергия на лекарства?", promptKk: "Дәрілерге аллергияңыз бар ма?", opts: ["いいえ、特にありません。", "毎朝六時に起きます。", "駅の前に郵便局があります。", "昨日は雨が降りました。"], ans: 0, explain: "«いいえ、特にありません。» — естественный ответ врачу или фармацевту, если аллергии нет.", explainKk: "«いいえ、特にありません。» — аллергия болмаған жағдайда дәрігерге немесе фармацевтке айтылатын табиғи жауап." },
      { prompt: "この薬は食後に飲んでくださいね。", promptRu: "Принимайте это лекарство после еды.", promptKk: "Мына дәріні тамақтан кейін ішіңіз.", opts: ["はい、一日三回ですね。", "それはとても高そうですね。", "京都へ旅行する予定です。", "すみません、道を間違えました。"], ans: 0, explain: "«はい、一日三回ですね。» уточняет и подтверждает режим приёма лекарства.", explainKk: "«はい、一日三回ですね。» дәріні қабылдау тәртібін нақтылап растайды." }
    ]
  },
  {
    id: 22,
    lang: "jp",
    level: "N3",
    icon: "💼",
    title: "В офисе",
    titleKk: "Кеңседе",
    scene: "Согласование отчёта и переноса встречи с коллегой",
    sceneKk: "Әріптеспен есепті келісу және кездесуді ауыстыру",
    lines: [
      { sp: "佐藤 (Satō)", text: "鈴木さん、明日の会議の資料、もう確認していただけましたか。", reading: "すずきさん、あしたのかいぎのしりょう、もうかくにんしていただけましたか (suzuki san, ashita no kaigi no shiryō, mō kakunin shite itadakemashita ka)", ru: "Судзуки-сан, вы уже успели проверить материалы к завтрашнему совещанию?", kk: "Судзуки-сан, ертеңгі жиналыстың материалдарын қарап үлгердіңіз бе?" },
      { sp: "鈴木 (Suzuki)", text: "あ、すみません。今ちょうど目を通しているところです。", reading: "あ、すみません。いまちょうどめをとおしているところです (a, sumimasen. ima chōdo me o tōshite iru tokoro desu)", ru: "Ой, извините. Как раз сейчас их просматриваю.", kk: "Ой, кешіріңіз. Дәл қазір қарап отырмын." },
      { sp: "佐藤 (Satō)", text: "お忙しいところ恐れ入ります。実は、開始時間を午後三時に変更したいのですが。", reading: "おいそがしいところおそれいります。じつは、かいしじかんをごごさんじにへんこうしたいのですが (oisogashii tokoro osoreirimasu. jitsu wa, kaishi jikan o gogo sanji ni henkō shitai no desu ga)", ru: "Прошу прощения, что отвлекаю. Дело в том, что я хотел бы перенести начало на три часа дня.", kk: "Жұмысыңыз көп кезде мазалағаныма кешіріңіз. Негізі, басталу уақытын түскі сағат үшке ауыстырғым келіп еді." },
      { sp: "鈴木 (Suzuki)", text: "午後三時ですね。スケジュールを確認します…大丈夫ですよ。", reading: "ごごさんじですね。スケジュールをかくにんします…だいじょうぶですよ (gogo sanji desu ne. sukejūru o kakunin shimasu... daijōbu desu yo)", ru: "На три часа дня? Сейчас проверю расписание... Да, всё в порядке, подходит.", kk: "Сағат үшке ме? Кестемді тексеріп көрейін... Жақсы, маған ыңғайлы." },
      { sp: "佐藤 (Satō)", text: "ありがとうございます。では、修正点があれば今日中に送ってください。", reading: "ありがとうございます。では、しゅうせいてんがあればきょうじゅうにおくってください (arigatō gozaimasu. dewa, shūseiten ga areba kyōjū ni okutte kudasai)", ru: "Спасибо. Тогда, если будут правки, пришлите их, пожалуйста, до конца сегодняшнего дня.", kk: "Рақмет. Ендеше, түзетулер болса, бүгін күн соңына дейін жіберіңізші." }
    ],
    quiz: [
      { q: "На какое время Сато хочет перенести совещание?", qKk: "Сато жиналысты сағат нешеге ауыстырғысы келеді?", opts: ["На 10 утра", "На 13:00", "На 15:00", "На 17:00"], optsKk: ["Таңғы 10-ға", "13:00-ге", "15:00-ке", "17:00-ге"], ans: 2 },
      { q: "Когда нужно прислать правки к материалам?", qKk: "Материалдарға түзетулерді қашан жіберу керек?", opts: ["До конца сегодняшнего дня", "Завтра утром", "Через неделю", "После совещания"], optsKk: ["Бүгін күн соңына дейін", "Ертең таңертең", "Бір аптадан кейін", "Жиналыстан кейін"], ans: 0 }
    ],
    roleplay: [
      { prompt: "来週の打ち合わせですが、水曜日はご都合いかがですか。", promptRu: "Что касается встречи на следующей неделе, вам удобно в среду?", promptKk: "Келесі аптадағы кездесуге келсек, сәрсенбі күні сізге ыңғайлы ма?", opts: ["午前中でしたら空いています。", "このラーメンはからいです。", "切符をなくしてしまいました。", "昨日パソコンを買いました。"], ans: 0, explain: "«午前中でしたら空いています。» — деловой и вежливый ответ о доступности в расписании.", explainKk: "«午前中でしたら空いています。» — кестедегі бос уақыт туралы іскерлік әрі сыпайы жауап." },
      { prompt: "お先に失礼いたします。", promptRu: "Разрешите уйти раньше (я заканчиваю работу на сегодня).", promptKk: "Мен қайтайын, рұқсат етіңіз (жұмысты аяқтадым).", opts: ["お疲れ様でした。", "いらっしゃいませ。", "ごちそうさまでした。", "はじめまして。"], ans: 0, explain: "«お疲れ様でした。» — стандартный вежливый ответ коллеге, уходящему с работы.", explainKk: "«お疲れ様でした。» — жұмыстан қайтып бара жатқан әріптеске айтылатын стандартты сыпайы жауап." }
    ]
  },
  {
    id: 23,
    lang: "jp",
    level: "N3",
    icon: "📦",
    title: "На почте",
    titleKk: "Пошта бөлімшесінде",
    scene: "Отправка посылки за границу и выбор способа доставки",
    sceneKk: "Шетелге сәлемдеме жіберу және жеткізу тәсілін таңдау",
    lines: [
      { sp: "客 (Kyaku)", text: "すみません、この荷物をカザフスタンまで送りたいのですが。", reading: "すみません、このにもつをカザフスタンまでおくりたいのですが (sumimasen, kono nimotsu o kazafusutan made okuritai no desu ga)", ru: "Извините, я хотел бы отправить эту посылку в Казахстан.", kk: "Кешіріңіз, мына сәлемдемені Қазақстанға жібергім келіп еді." },
      { sp: "局員 (Kyokuin)", text: "はい。航空便と船便がありますが、どちらになさいますか。", reading: "はい。こうくうびんとふなびんがありますが、どちらになさいますか (hai. kōkūbin to funabin ga arimasu ga, dochira ni nasaimasu ka)", ru: "Хорошо. Есть авиапочта и морская почта, что вы выберете?", kk: "Жақсы. Әуе поштасы мен теңіз поштасы бар, қайсысын таңдайсыз?" },
      { sp: "客 (Kyaku)", text: "急いでいるので、航空便でお願いします。どのくらいかかりますか。", reading: "いそいでいるので、こうくうびんでおねがいします。どのくらいかかりますか (isoide iru node, kōkūbin de onegaishimasu. dono kurai kakarimasu ka)", ru: "Я тороплюсь, поэтому авиапочтой, пожалуйста. Сколько это займёт времени?", kk: "Асығыс болғандықтан, әуе поштасымен жіберіңізші. Шамамен қанша уақыт алады?" },
      { sp: "局員 (Kyokuin)", text: "だいたい一週間から十日ほどですね。中身は何が入っていますか。", reading: "だいたいいっしゅうかんからとおかほどですね。なかみはなにがはいっていますか (daitai isshūkan kara tōka hodo desu ne. nakami wa nani ga haitte imasu ka)", ru: "Примерно от недели до десяти дней. Что находится внутри?", kk: "Шамамен бір аптадан он күнге дейін. Ішінде не бар?" },
      { sp: "客 (Kyaku)", text: "日本のお菓子と本が入っています。壊れ物はありません。", reading: "にほんのおかしとほんがはいっています。こわれものはありません (nihon no okashi to hon ga haitte imasu. kowaremono wa arimasen)", ru: "Там японские сладости и книги. Хрупких вещей нет.", kk: "Ішінде жапон тәттілері мен кітаптар бар. Сынатын заттар жоқ." }
    ],
    quiz: [
      { q: "Какой способ доставки выбрал клиент?", qKk: "Клиент жеткізудің қандай тәсілін таңдады?", opts: ["Морскую почту", "Авиапочту", "Курьера по городу", "Обычное письмо"], optsKk: ["Теңіз поштасын", "Әуе поштасын", "Қалалық курьерді", "Қарапайым хатты"], ans: 1 },
      { q: "Что лежит внутри посылки?", qKk: "Сәлемдеменің ішінде не бар?", opts: ["Одежда и обувь", "Электроника", "Японские сладости и книги", "Стеклянная посуда"], optsKk: ["Киім мен аяқ киім", "Электроника", "Жапон тәттілері мен кітаптар", "Шыны ыдыстар"], ans: 2 }
    ],
    roleplay: [
      { prompt: "こちらに宛先と電話番号をご記入ください。", promptRu: "Напишите здесь адрес получателя и номер телефона, пожалуйста.", promptKk: "Мына жерге алушының мекенжайы мен телефон нөмірін жазыңызшы.", opts: ["わかりました。英語で書いてもいいですか。", "はい、切符は二枚です。", "今夜は雪が降りそうです。", "図書館で借りてきました。"], ans: 0, explain: "«わかりました。英語で書いてもいいですか。» — естественный вопрос при заполнении международной накладной.", explainKk: "«わかりました。英語で書いてもいいですか。» — халықаралық жөнелтпені толтырғанда қойылатын табиғи сұрақ." },
      { prompt: "割れ物は入っていますか。", promptRu: "Внутри есть хрупкие предметы?", promptKk: "Ішінде сынатын заттар бар ма?", opts: ["はい、お皿が入っているので気をつけてください。", "いいえ、電車に乗りました。", "来週から休みです。", "とても便利なアプリです。"], ans: 0, explain: "«はい、お皿が入っているので気をつけてください。» предупреждает о хрупком содержимом.", explainKk: "«はい、お皿が入っているので気をつけてください。» ішінде сынатын зат бар екенін ескертеді." }
    ]
  },
  {
    id: 24,
    lang: "jp",
    level: "N3",
    icon: "⛩️",
    title: "Поездка в Киото",
    titleKk: "Киотоға саяхат",
    scene: "Обсуждение маршрута на синкансэне и достопримечательностей Киото",
    sceneKk: "Синкансэнмен бару бағытын және Киотоның көрікті жерлерін талқылау",
    lines: [
      { sp: "ハルカ (Haruka)", text: "来月の連休に京都へ行くことにしたんだ。", reading: "らいげつのれんきゅうにきょうとへいくことにしたんだ (raigetsu no renkyū ni kyōto e iku koto ni shita n da)", ru: "Я решила поехать в Киото на длинные выходные в следующем месяце.", kk: "Келесі айдағы ұзақ демалыста Киотоға баруға шешім қабылдадым." },
      { sp: "リョウ (Ryō)", text: "いいなあ！新幹線で行くの？それとも夜行バス？", reading: "いいなあ！しんかんせんでいくの？それともやこうバス？ (ii nā! shinkansen de iku no? soretomo yakō basu?)", ru: "Классно! Поедешь на синкансэне или на ночном автобусе?", kk: "Тамаша ғой! Синкансэнмен барасың ба, әлде түнгі автобуспен бе?" },
      { sp: "ハルカ (Haruka)", text: "時間を有効に使いたいから、新幹線にするつもり。宿ももう予約したよ。", reading: "じかんをゆうこうにつかいたいから、しんかんせんにするつもり。やどももうよやくしたよ (jikan o yūkō ni tsukaitai kara, shinkansen ni suru tsumori. yado mo mō yoyaku shita yo)", ru: "Хочу эффективно использовать время, поэтому планирую на синкансэне. И жильё уже забронировала.", kk: "Уақытты тиімді пайдаланғым келеді, сондықтан синкансэнмен бармақшымын. Қонақүйді де брондап қойдым." },
      { sp: "リョウ (Ryō)", text: "清水寺や嵐山は朝早く行ったほうが空いていておすすめだよ。", reading: "きよみずでらやあらしやまはあさはやくいったほうがすいていておすすめだよ (kiyomizudera ya arashiyama wa asa hayaku itta hō ga suite ite osusume da yo)", ru: "В Киёмидзу-дэра и Арасияму советую идти рано утром — там меньше народу.", kk: "Киёмидзу-дэра мен Арасиямаға таңертең ерте барған жөн, сонда адам аз болады." },
      { sp: "ハルカ (Haruka)", text: "アドバイスありがとう！抹茶のスイーツもたくさん食べてくるね。", reading: "アドバイスありがとう！まっちゃのスイーツもたくさんたべてくるね (adobaisu arigatō! matcha no suītsu mo takusan tabete kuru ne)", ru: "Спасибо за совет! Обязательно поем побольше десертов с матчей.", kk: "Кеңесіңе рақмет! Матча қосылған тәттілерден де көбірек жеп қайтамын." }
    ],
    quiz: [
      { q: "На чём Харука планирует ехать в Киото и почему?", qKk: "Харука Киотоға немен бармақшы және неліктен?", opts: ["На ночном автобусе, чтобы сэкономить", "На синкансэне, чтобы эффективно использовать время", "На машине с друзьями", "На самолёте ради быстрого перелёта"], optsKk: ["Үнемдеу үшін түнгі автобуспен", "Уақытты тиімді пайдалану үшін синкансэнмен", "Достарымен көлікпен", "Жылдам жету үшін ұшақпен"], ans: 1 },
      { q: "Когда Рё советует посетить Киёмидзу-дэра и Арасияму?", qKk: "Рё Киёмидзу-дэра мен Арасиямаға қашан баруға кеңес береді?", opts: ["Поздно вечером", "В обед", "Рано утром", "В дождь"], optsKk: ["Кешкісін", "Түскі уақытта", "Таңертең ерте", "Жаңбырда"], ans: 2 }
    ],
    roleplay: [
      { prompt: "京都ではどんなところを回る予定ですか。", promptRu: "Какие места вы планируете посетить в Киото?", promptKk: "Киотода қандай жерлерді аралауды жоспарлап отырсыз?", opts: ["金閣寺や伏見稲荷に行ってみたいです。", "このかばんはとても軽いですね。", "明日から仕事が始まります。", "コーヒーに砂糖を入れます。"], ans: 0, explain: "«金閣寺や伏見稲荷に行ってみたいです。» естественно называет известные достопримечательности Киото.", explainKk: "«金閣寺や伏見稲荷に行ってみたいです。» Киотоның атақты көрікті жерлерін табиғи түрде атайды." },
      { prompt: "お土産に何を買ってくるか決めましたか。", promptRu: "Уже решили, какие сувениры привезёте?", promptKk: "Кәдесый ретінде не әкелетініңізді шештіңіз бе?", opts: ["抹茶のお菓子を買ってこようと思っています。", "はい、昨日は八時に寝ました。", "駅の改札はあちらです。", "すみません、もう一度言ってください。"], ans: 0, explain: "«抹茶のお菓子を買ってこようと思っています。» логично отвечает о планах на сувениры.", explainKk: "«抹茶のお菓子を買ってこようと思っています。» кәдесый жоспары туралы сұраққа дұрыс жауап береді." }
    ]
  }
];
