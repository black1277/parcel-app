// 17-20 > 18.2 > 9
const data = [
  {
    rus: 'Здесь слишком жарко. Я иду на прогулку. Ты остаёшься внутри? Да, уже поздно, и я иду спать',
    eng: 'It`s too hot here. I`m going for a walk. Are you staying inside? Yes, it`s already late and I`m going to bed',
    regEng: '/It(?:[`’\']s too hot here\\. I(?: am|[`’\']m) going for a walk\\. Are you staying inside\\? Yes, it[`’\']s already late and I(?: am|[`’\']m)|(?: is|[`’\']s) too hot here\\. I[`’\']m going for a walk\\. Are you staying inside\\? Yes, it(?: is|[`’\']s) already late and I[`’\']m| is too hot here\\. I am going for a walk\\. Are you staying inside\\? Yes, it is already late and I am) going to (?:sleep|bed)/gm'
  },
  {
    rus: 'Моя дочь проходит важный экзамен во вторник. Она очень нервничает по этому поводу. Я хочу поддержать её. Поэтому я буду ждать её, пока она будет проходить экзамен',
    eng: 'My daughter is taking an important exam on Tuesday. She`s very nervous about it. I want to support her. So I`ll be waiting for her while she`s taking the exam',
    regEng: '/My daughter(?: is|[`’\']s) taking an important exam on Tuesday\\. She(?:[`’\']s very nervous about (?:(?:it|that|this)\\. I want to support her\\. So I(?:[`’\']ll|[`’\']m going to| will)|it(?:\\. I want| (?:that|this) I want) to support her\\. So I am going to) be waiting for her while she[`’\']s| is very nervous about (?:it|that|this)\\. I want to support her\\. So I(?:(?:[`’\']ll|[`’\']m going to) be waiting for her while she[`’\']s|(?: will| am going to) be waiting for her while she is)) taking the exam/gm'
  },
  {
    rus: 'Ты делаешь слишком много разных дел сразу же. Вот почему тебе так сложно сосредоточиться и выполнить задачу',
    eng: 'You do too many different things at once. That`s why it`s so difficult for you to focus and complete the task',
    regEng: '/You(?: are doing too many different things (?:at once|simultaneously)\\. (?:That|This) is why it(?: is|[`’\']s)|(?: do|[`’\']re doing) too many different things (?:at once|simultaneously)\\. (?:That(?: is why it(?: is|[`’\']s)|[`’\']s why it[`’\']s)|This is why it(?: is|[`’\']s))) so (?:difficult|hard) for you to (?:concentrate|focus) and(?: to)? complete the (?:task|job)/gm'
  },
  {
    rus: 'Я никогда не ем ничего солёного, острого или кислого. У меня чувствительный желудок. Но мне почти невозможно не есть сладостей. Я сладкоежка',
    eng: 'I never eat anything salty, spicy or sour. I have a sensitive stomach. But it`s almost impossible for me not to eat sweets. I have a sweet tooth',
    regEng: '/I never eat anything salty, spicy or sour\\. I have a sensitive stomach\\. But it(?: is almost impossible for me not to eat any| is almost impossible for me to not eat any|[`’\']s almost impossible for me not to eat any|[`’\']s almost impossible for me to not eat any| is almost impossible for me not to eat| is almost impossible for me to not eat|[`’\']s almost impossible for me not to eat|[`’\']s almost impossible for me to not eat| is almost impossible for me to eat no|[`’\']s almost impossible for me to eat no) sweets\\. I have a sweet tooth/gm'
  },
  {
    rus: '- Над чем он работает в этом году? - Он работает над крутой книгой. Я думаю, что она будет бестселлером',
    eng: 'What is he working on this year? He`s working on an awesome book. I think that it`ll be a best-seller',
    regEng: '/(?:What is he working on this year\\? He(?: is|[`’\']s) working on an awesome book\\. I think (?:(?:that it(?: is|[`’\']s)|it is|it[`’\']s) going to|(?:that )?it will|that it[`’\']ll|it[`’\']ll) be a best-seller|What[`’\']s he working on this year\\? He(?: is|[`’\']s) working on an awesome book\\. I think (?:(?:that it(?: is|[`’\']s)|it is|it[`’\']s) going to|(?:that )?it will|that it[`’\']ll|it[`’\']ll) be a bestseller)/gm'
  },
  {
    rus: 'Вчера я купила новый чемодан и солнечные очки, потому что я еду в отпуск на следующей неделе! Правда? Ух ты! Это звучит захватывающе! Я так счастлива за тебя!',
    eng: 'Yesterday I bought a new suitcase and sunglasses because I`m going on holiday next week! Really? Wow! That sounds exciting! I`m so happy for you!',
    regEng: '/(?:Yesterday I bought a new suitcase and sunglasses|I bought a new suitcase and sunglasses yesterday) because (?:I(?: am|[`’\']m) going on holiday next week|next week I(?: am|[`’\']m) going on holiday)! Really\\? (?:Wow|Gee)! (?:(?:That|This|It) sounds|Sounds) exciting! I(?: am|[`’\']m) so happy for you!/gm'
  },
  {
    rus: 'Я очень благодарен своим бабушке с дедушкой за их советы и поддержку. Они всегда говорят мне, что нормально делать ошибки и невозможно научиться ничему без них',
    eng: 'I`m very thankful to my grandparents for their advice and support. They always tell me that it`s OK to make mistakes and it`s impossible to learn anything without them',
    regEng: '/(?:I am very (?:thankful|grateful) to my grandparents for their advice and support\\. They always tell me that it is (?:all right|alright|okay|OK) to make mistakes and it(?: is|[`’\']s) impossible to learn anything without them|I[`’\']m very (?:(?:thankful|grateful) to my grandparents for their advice and support\\. They always tell me that it is (?:all right|alright|okay|OK) to make mistakes and it is|(?:thankful|grateful) to my grandparents for their advice and support\\. They always tell me that it(?: is all right|[`’\']s all right| is alright|[`’\']s alright| is okay|[`’\']s okay| is OK|[`’\']s OK) to make mistakes and it[`’\']s) impossible to learn anything without them)/gm'
  },
  {
    rus: 'Это временные трудности. Просто двигайтесь дальше и делайте всё возможное, чтобы решить любые проблемы. Оставайтесь позитивными!',
    eng: 'These are temporary difficulties. Just move on and do your best to solve any problems. Stay positive!',
    regEng: ''
  }
]
export default data