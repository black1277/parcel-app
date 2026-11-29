// 17-20 > 19.4 > 4
const data = [
  {
    rus: 'Ты выглядишь так бледно. Как ты себя чувствуешь? Я чувствую себя плохо, потому что у меня желудок болит',
    eng: 'You`re looking so pale. How are you feeling? I`m feeling bad because my stomach hurts',
    regEng: '/You(?:[`’\']re looking so pale\\. How are you feeling| look so pale\\. How do you feel)\\? I(?:[`’\']m feeling| feel) bad because (?:my stomach (?:is (?:aching|hurting)|(?:aches|hurts))|I(?:[`’\']ve| have) (?:got a|a) stomach ache)/gm'
  },
  {
    rus: 'Здесь так холодно! Правда? Тогда я закрою окно. Минутку',
    eng: 'It`s so cold here! Really? Then I`ll close the window. Just a minute',
    regEng: '/It(?:[`’\']s so cold here! Really\\? (?:I(?:[`’\']ll| will) (?:close the window then|then close the window)|Then I(?:[`’\']ll| will) close the window)| is so cold here! Really\\? (?:I will (?:close the window then|then close the window)|Then I will close the window))\\. Just a (?:minute|moment)/gm'
  },
  {
    rus: 'Какое программное обеспечение необходимо установить прежде всего? Хмм, я не уверена. Спроси Джона, он знает о компьютерах всё',
    eng: 'What software is it necessary to install first? Hmm, I`m not sure. Ask John, he knows everything about computers',
    regEng: '/What software is it necessary to install first\\? Hmm, I(?: am|[`’\']m) not sure\\. Ask John, he knows (?:everything|all) about computers/gm'
  },
  {
    rus: 'Кто-то звонит в звонок. Я открою. Не переживай. Я думаю, что это моя сестра',
    eng: 'Somebody`s ringing the doorbell. I`ll get it. Don`t worry. I think that it`s my sister',
    regEng: '/(?:Somebody|Someone)(?:[`’\']s ringing the doorbell\\. I(?:[`’\']ll get it\\. (?:Don[`’\']t worry\\. I think (?:that(?: (?:(?:it|that)(?:[`’\']s| is)|this is|is)|[`’\']s)|it(?:[`’\']s| is)|this is)|Do not worry\\. I think (?:that(?: (?:(?:it|that)[`’\']s|this is)|[`’\']s)|it[`’\']s|this is))| will get it\\. Don[`’\']t worry\\. I think (?:that(?: (?:it|that)[`’\']|[`’\'])|it[`’\'])s)| is ringing the doorbell\\. I(?: will get it\\. (?:Don[`’\']t|Do not) worry\\. I think (?:that(?: (?:(?:it|that)(?:[`’\']s| is)|this is|is)|[`’\']s)|it(?:[`’\']s| is)|this is)|[`’\']ll get it\\. Don[`’\']t worry\\. I think (?:that(?: (?:it|that)[`’\']|[`’\'])|it[`’\'])s)) my sister/gm'
  },
  {
    rus: 'Что вы думаете о нём? Ну, я думаю, что у него слишком мало опыта для этой задачи, но он всегда готов учиться',
    eng: 'What do you think about him? Well, I think that he has too little experience for this task but he`s always ready to learn',
    regEng: '/What do you think about him\\? Well, I think(?: that)? he has too little experience for this task but he(?: is|[`’\']s) always ready to learn/gm'
  }
]
export default data