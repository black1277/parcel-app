// 17-20 > 17.1 > 10
const data = [
  {
    rus: 'Его бабушка с дедушкой болеют, но я надеюсь, что они поправятся скоро',
    eng: 'His grandparents are sick but I hope that they`ll get well soon',
    regEng: '/His grandparents are (?:(?:sick|ill) but I hope (?:that they(?: will|[`’\']ll)|they will|they[`’\']ll) get well soon|(?:sick|ill) but I hope (?:that they(?: will|[`’\']ll)|they will|they[`’\']ll) soon get well)/gm'
  },
  {
    rus: 'Машина сломана. Как же мы доберёмся домой? Ну, просто поедем на такси',
    eng: 'The car is broken. How are we going to get home? Well, we`ll just go by taxi',
    regEng: '/The car(?: is broken\\. How are we going to get home\\? Well, we are just going to| is broken\\. How are we going to get home\\? Well, we[`’\']re just going to|[`’\']s broken\\. How are we going to get home\\? Well, we are just going to|[`’\']s broken\\. How are we going to get home\\? Well, we[`’\']re just going to| is broken\\. How are we going to get home\\? Well, we will just|[`’\']s broken\\. How are we going to get home\\? Well, we will just| is broken\\. How are we going to get home\\? Well, we[`’\']ll just|[`’\']s broken\\. How are we going to get home\\? Well, we[`’\']ll just) go by taxi/gm'
  },
  {
    rus: 'Ты поможешь мне перевести этот текст? Конечно, я помогу тебе',
    eng: 'Will you help me translate this text? Of course I`ll help you',
    regEng: '/Will you help me(?: to)? translate this text\\? Of course I(?: will|[`’\']ll) help you/gm'
  },
  {
    rus: 'Зачем тебе нужно одолжить мой чемодан? Я собираюсь переезжать в новую квартиру',
    eng: 'Why do you need to borrow my suitcase? I`m going to move to a new flat',
    regEng: '/(?:Why do you need to borrow my suitcase\\? I(?: am going to move|[`’\']m going to move| am moving|[`’\']m moving) to a new apartment|Why do you need to borrow my suitcase\\? I(?: am going to move|[`’\']m going to move| am moving|[`’\']m moving) to a new flat)/gm'
  },
  {
    rus: 'Она обещает, что не сделает ничего глупого. Так что не беспокойся! Она будет в порядке',
    eng: 'She promises that she won`t do anything stupid. So don`t worry! She`ll be fine',
    regEng: '/She promises (?:that )?she(?:(?: wi|[`’\'])ll (?:not do anything|do nothing)| won[`’\']t do anything) (?:stupid|silly)\\. So don[`’\']t (?:worry|be worried)! She(?:(?: wi|[`’\'])ll|(?: i|[`’\'])s going to) be (?:al(?:l )?right|fine|okay|OK)/gm'
  },
  {
    rus: 'На дороге пробка. Мы опоздаем. Нет, я думаю, что мы будем вовремя',
    eng: 'There`s a traffic jam on the road. We`re going to be late. No, I think that we`ll be on time',
    regEng: '/There(?: is|[`’\']s) a traffic jam on the road\\. We(?: are going to|[`’\']re going to| will|[`’\']ll) be late\\. No, I think (?:that we(?: will|[`’\']ll)|we will|we[`’\']ll) be on time/gm'
  },
  {
    rus: 'Здесь так холодно! Правда? Тогда я закрою окно. Минутку',
    eng: 'It`s so cold here! Really? Then I`ll close the window. Just a minute',
    regEng: '/(?:It is so cold here! Really\\? (?:I will (?:close the window then\\. Just a (?:minute|moment)|then close the window\\. Just a (?:minute|moment))|Then I will close the window\\. Just a (?:minute|moment))|It[`’\']s so cold here! Really\\? (?:(?:(?:Then I(?: will|[`’\']ll)|I will then|I[`’\']ll then) close the window\\.|I(?: will|[`’\']ll) close the window then\\.) Just a minute|(?:(?:Then I(?: will|[`’\']ll)|I will then|I[`’\']ll then) close the window\\.|I(?: will|[`’\']ll) close the window then\\.) Just a moment))/gm'
  },
  {
    rus: 'Она чудесная девушка. Я уверена, что она тебе понравится. Посмотрим',
    eng: 'She`s a wonderful girl. I`m sure that you`ll like her. We`ll see',
    regEng: '/(?!She[`’\']s a wonderful girl\\. I am sure (?:that )?you[`’\']ll)She(?: i|[`’\'])s a wonderful girl\\. I(?: a|[`’\'])m sure (?:that )?you(?: wi|[`’\'])ll like her\\. We(?: wi|[`’\'])ll see/gm'
  }
]
export default data