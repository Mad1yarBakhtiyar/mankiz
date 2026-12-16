// Each turn contains a prompt and two reply/reaction pairs.
const radioEpisodes = [
['A1','Новый адрес','Первый эфир',100,`
#0|Ключи от квартиры|Познакомься с соседкой и договорись о завтраке.
Hi! I'm Mia. Are you here for room three?|Yes, I'm your new flatmate.|Great! Here's your key.|I think so. Is this number ten?|Yes, ten Park Road. Room three is yours!
Do you need a hand with your bag?|Yes, please. It's heavy.|Wow! What's in there, books?|No, thanks. It's light.|OK, I'll get the door.
I have work at nine. Breakfast at eight?|Eight is good. See you then!|Great, I'll make eggs.|That's early for me. Sorry!|No problem. There's a café downstairs.
#1|Кофе перед прогулкой|Закажи завтрак и узнай дорогу до студии.
Morning! What can I get you?|A tea, please.|One tea. Milk is on the table.|A small coffee, please.|Sure. That's two pounds.
Anything to eat?|Two eggs, please.|Sorry, no eggs today. Here's a free roll.|Just a roll, thanks.|Here you go. It's warm.
Hey, is that a radio on your bag? I work at Park Radio.|Where is it?|Next to the park. Look for a blue door.|Can I visit?|Sure! Go left at the park. It's the blue door.
#2|За синей дверью|Расскажи о себе и выбери занятие.
Hi, I'm Jo. Do you live near here?|Yes, on Park Road.|Oh, just round the corner!|I'm new here. I live with Mia.|Mia's my friend! Welcome.
We need help. Do you like music or stories?|I love music.|Then meet Sam. He plays guitar.|I like short stories.|Mia writes some lovely ones.
Are you free on Saturday?|Yes. What time?|Ten in the morning. Bring a friend!|Only in the afternoon.|Come at two. We'll be here.`],
['A2','Первые записи','Голос района',150,`
#0|Субботние планы|Пригласи Мию и выбери транспорт.
Jo told me you're helping at the radio station. How did you meet her?|Sam gave me directions yesterday.|He's always sending people there!|I went in and said hello.|That was brave of you!
What are you going to do there?|We're going to record the market. Want to come?|Sure! I need some fruit anyway.|I'm going to talk to people. Can you help?|Yes, I can take photos.
It's raining. Shall we take the bus?|Let's walk. I've got an umbrella.|Fine, but let's go slowly.|Good idea. Which bus goes there?|The number six. It stops outside.
#1|Пропал микрофон|Помоги Сэму найти технику на рынке.
Oh no, my microphone isn't here. Did you see it earlier?|Yes, you had it by the fruit stall.|You're right. Let's go back.|No. When did you last use it?|About ten minutes ago, near the apples.
There's a black bag under that table. Can you reach it?|Yes, here you are.|Thanks! That's my bag.|No, it's too far away.|I'll ask the seller. Oh, he's got it!
It's a little wet. What should we do?|Let's dry it first.|Good idea. I've got a towel.|Can we use my phone instead?|Yes, the sound is quite good on yours.
#3|Продавец яблок|Возьми первое интервью у хозяйки прилавка.
I'm Rosa. Do you want some apples?|Actually, can I ask you a few questions?|Of course. I've got five minutes.|Yes, and I'd like to record a short interview.|OK, I'll put these in a bag for you.
What would you like to know?|When did you start working here?|In 1998. My mum worked here before me.|How often do you come here?|Every Friday and Saturday, even in winter.
The market is moving next year. Most people don't know that.|Where is it going?|To the old car park. It's much smaller.|Why is it moving?|The council wants to build flats here. Ask Jo about it.`],
['B1','Рынок под угрозой','Репортёр',200,`
#2|Неожиданная новость|Отдели слова Розы от проверенных фактов.
You look worried. What happened at the market?|Rosa said the market was moving.|That's news to me. Did she say when?|I've heard they might build flats there.|Interesting. I've heard a different story.
Have you checked the council website yet?|Not yet. I'll look it up now.|Look under planning, not news.|Yes, but I couldn't find a final decision.|Then it may still be a proposal.
If we run this story, we'll need another source.|I'll call the council if you find the plans.|Deal. I'll send them over.|Why don't we invite a local resident, too?|Good idea. Mia lives opposite the site.
#0|Разговор на кухне|Выясни, как перемены затронут жильцов.
I've been living here for six years. My rent has nearly doubled.|How have you managed to stay?|I've had to share the flat. That's how we met!|Have you thought about moving away?|Yes, but I'd miss everyone here.
I'd welcome cheaper flats, but I don't want to lose the market.|What would you miss most?|The people. Rosa knows everyone by name.|Could we have both in the same place?|Maybe, if they kept the ground floor open.
Can you leave the bit about my rent out of the show?|Of course. I'll cut that part.|Thanks. It's a bit personal.|Would you rather record it again?|Yes, I'd feel better about that.
#4|Звонок в совет|Проверь сроки и получи документ.
Daniel speaking. I'm afraid you've just missed the planning officer.|Could you take a message for me?|Certainly. I'll put it on her desk.|Perhaps you can help. Has the move been approved?|No, it's still under discussion.
The plans have changed since the first meeting.|What exactly has changed?|There's now an option to keep some stalls.|Could you send me the latest version?|Yes. Look at page six for the new option.
The public meeting has been put off until Thursday.|Does that mean Wednesday's meeting is cancelled?|Exactly. Same room, one day later.|Would it be all right if we recorded it?|Only the public part. Please check in at reception.`],
['B2','Прямой эфир','Ведущий',250,`
#3|Перед дебатами|Помоги Розе сформулировать позицию.
They say some stalls can stay, but there's a catch. The fees would triple.|How would that affect a stall like yours?|I'd have to sell twice as much just to break even.|Is that figure based on a written quote?|Yes, though it's only an estimate. I'll show you.
I was going to accuse them of forcing us out deliberately.|I'd stick to the figures unless you can prove intent.|Fair point. The numbers speak for themselves.|How about describing what you'd have to give up instead?|My Saturday assistant would be the first to go.
What if I freeze on air?|I'll give you a cue if you get stuck.|Thanks. Let's agree on a signal.|We could record your opening statement in advance.|That would take the pressure off.
#4|Острый вопрос|Добейся ясного ответа без конфликта.
Let's put this in perspective. The redevelopment would create eighty homes.|How many would actually be affordable?|Twenty, subject to funding.|Would those homes still be built if the market stayed?|Yes, provided the layout was revised.
We haven't ruled out support for traders.|What would that support look like in practice?|A temporary cap on fees is one possibility.|So there's no firm commitment as yet?|That's correct. It needs a vote.
We're running short of time. Can we leave it there?|Just one last point. When will the vote take place?|Next Monday. We'll publish the result that evening.|Can we count on a written update by Monday?|I can promise one by Tuesday morning.
#1|Сбой в студии|Спаси передачу после обрыва связи.
We've lost Daniel's line and we're due back in thirty seconds.|Could you play the recorded introduction again?|That'll buy us a minute at most.|Let's bring Rosa in while you reconnect him.|She's ready. I'll signal when he's back.
A listener claims the council has already sold the site.|Hold that message until we've checked it.|Agreed. I'll contact the press office.|Let's ask the listener for evidence off air.|I'll call them back during the break.
We're back online. Do you want me to cut the music?|Fade it out as soon as I nod.|Got it. You're live in five.|Let it run until the end of the chorus.|Perfect. That gives us ten seconds.`],
['C1','Цена доверия','Редактор',300,`
#2|Письмо спонсора|Защити независимость радиостанции.
The developer's offered to fund a second series, on condition they get a preview. Where do we draw the line?|Fact-checking specific quotes is one thing. Editorial approval is quite another.|Precisely. Their wording blurs that distinction.|Even a courtesy preview could give the impression of undue influence.|True, particularly with the vote so close.
Turning them down outright might jeopardise the station's future.|Could we make the funding conditional on a public independence clause?|Possibly, though we'd need someone to enforce it.|I'd sooner scale back production than compromise our credibility.|Then we'll need a leaner budget.
How would you put that to them without burning bridges?|I'd acknowledge their support while spelling out our non-negotiables.|Diplomatic, yet unambiguous. Draft it for me.|I'd invite them to contribute to a pooled fund with no editorial strings attached.|That could work if we find other donors.
#4|Право на ответ|Уточни, где в передаче исказили смысл.
Your headline implied that rents were set to triple. That outcome was by no means a foregone conclusion.|You're right. We should have made the provisional nature of the estimate explicit.|A clarification to that effect would be welcome.|The estimate was genuine, but I concede the headline overstated its certainty.|That's the distinction I wanted to get across.
A quiet amendment to the website would suffice, as far as I'm concerned.|Given the reach of the broadcast, an on-air correction seems warranted.|I hadn't considered the difference in audience size.|I'd prefer to append a dated note explaining what changed and why.|That would leave a transparent record.
Incidentally, the fee cap passed by a single vote. You didn't hear that from me.|Understood. I'll await the official minutes before we run it.|They should be public within the hour.|May I seek independent confirmation without identifying you?|By all means. The chair can speak on the record.
#3|Год спустя|Заверши сезон и передай микрофон Розе.
A year on, the market's still here. People keep saying your programme saved it.|That gives us too much credit. It was the traders who kept the pressure on.|We did, though you gave us a platform.|I'd like to think we helped, but it's impossible to isolate our impact.|Fair enough. There were plenty of moving parts.
The cap expires in spring, so calling this a victory feels premature.|Would a reprieve be a fairer description?|Exactly. We've bought time, nothing more.|Perhaps we should end on what's still at stake.|Yes. People need to know the fight isn't over.
Jo offered me a monthly slot. What could I possibly say that hasn't been said?|What if you let the quieter voices on the market set the agenda?|I know just who to ask. The night cleaners.|Start with what the headlines missed. What does opening at dawn sound like?|Listen. That's the first delivery. Shall we start recording?`]
];

// Prompt, correct answer, distractors, explanation.
const radioTests = [
`Where do you live?|On Park Road.|At eight.|With milk.|Where спрашивает о месте.
Would you like a drink?|Tea, please.|Two eggs, please.|I'm Sam.|Drink означает напиток.
The studio is next to the park. Where is it?|Beside the park.|Inside the park.|Behind the café.|Next to и beside означают «рядом».
Can you come at ten? — Sorry, I'm only free after lunch. Choose a time.|2 pm|9 am|10 am|After lunch означает после обеда.
You need help with a bag. What do you say?|Can you help me, please?|Can I help you?|Is this your bag?|Can you help me — просьба помочь вам.`,
`I last saw the bag ten minutes ___.|ago|since|yet|Ago ставится после промежутка времени.
Ask Rosa about her first day.|When did you start here?|When did you started here?|When do you started here?|После did глагол идёт в начальной форме.
We have no umbrella and it's pouring. What does Mia suggest if she wants to stay dry?|Let's take the bus.|Let's wait outside in the rain.|Let's walk without a coat.|Pouring означает сильный дождь.
You want permission to record. What do you ask?|Can I record this?|Do I record this every day?|Did I record this?|Can I — просьба о разрешении.
Rosa works every Friday and Saturday. How often is that?|Twice a week.|Every other week.|Once a month.|Twice означает два раза.`,
`The meeting has been put off. What happened?|It was postponed.|It was cancelled for good.|It started early.|Put off означает перенести на более поздний срок.
Mia moved here six years ago and still lives here. Choose the best sentence.|She's lived here for six years.|She lived here since six years.|She has lived here six years ago.|Для продолжающегося действия подходит present perfect с for.
If you find the plans, I ___ the council.|will call|would have called|called yesterday|В реальном будущем условии после if идёт настоящее, а в главной части — will.
Could you leave out the part about rent? What should you do?|Remove that part.|Replay it twice.|Make it the headline.|Leave out означает исключить.
Officials are still discussing a proposal. Which headline is accurate?|Council considers moving market|Market move confirmed|Council rejects all plans|Consider означает рассматривать без окончательного решения.`,
`The fee cap hasn't been ruled out. What can you report?|It remains an option.|It has been adopted.|It has been rejected.|Rule out означает исключить возможность.
Which question challenges a claim without assuming bad faith?|What evidence supports that estimate?|Why are you hiding the figures?|When will you admit you lied?|Первый вопрос просит доказательства и не содержит обвинений.
The shop barely breaks even. What does that imply?|Revenue just covers costs.|Revenue has doubled.|Costs far exceed revenue.|Break even — выйти в ноль.
We can keep the stalls provided the layout changes. What is required?|A revised layout.|An unchanged layout.|Nothing, it's unconditional.|Provided вводит обязательное условие.
The producer says the clip will buy us time. What will it do?|Give us a chance to fix the fault.|Pay for a longer show.|Make the show end earlier.|Buy time значит выиграть время.`,
`The outcome is by no means a foregone conclusion. Which paraphrase preserves the emphasis?|The result is far from certain.|The result is all but certain.|The result is certain but unpopular.|By no means отрицает предрешённость результата.
Which wording most carefully distinguishes correlation from causation?|The vote followed the broadcast, though its influence is unclear.|The broadcast secured the vote.|Had we stayed silent, the motion would have failed.|Хронология сама по себе не доказывает причинную связь.
A source speaks off the record. Which response respects that boundary?|I'll seek separate, on-record confirmation before reporting it.|I'll quote you without your name.|I'll air the recording with your voice altered.|Off the record не даёт разрешения публиковать даже анонимную цитату.
Which offer comes with strings attached?|Funding subject to advance approval of scripts.|An unconditional grant.|A donation with no restrictions whatsoever.|Strings attached означает дополнительные условия.
Why call a temporary fee cap a reprieve rather than a resolution?|It postpones a threat without eliminating it.|It settles the matter permanently.|It makes the threat immediate.|Reprieve означает временную передышку.`
].map(test=>test.split('\n').map(line=>line.split('|')));
