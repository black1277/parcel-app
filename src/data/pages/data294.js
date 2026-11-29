// 17-20 > 17.2 > 4
const data = [
  {
    rus: 'Мои занятия заканчиваются в два часа, а затем я обедаю со своей сестрой',
    eng: 'My classes finish at two o`clock and then I`m having lunch with my sister',
    regEng: '/My classes finish at two o[`’\']clock and (?:then I(?: am|[`’\']m) having lunch with my sister|I(?: am|[`’\']m) having lunch with my sister then)/gm'
  },
  {
    rus: 'Ты собираешься прийти на вечеринку по случаю моего Дня Рождения? Я не уверена. Мне много работы делать в этом месяце',
    eng: 'Are you going to come to my birthday party? I`m not sure. I have a lot of work to do this month',
    regEng: '/Are you going to come to my birthday party\\? I(?:[`’\']m| am) not sure\\. (?:I(?:[`’\']ve (?:got (?:a lot|lots)|a lot|lots)| have (?:a lot|lots)) of work to do this month|This month I(?:[`’\']ve (?:got (?:a lot|lots)|a lot|lots)| have (?:a lot|lots)) of work to do)/gm'
  },
  {
    rus: 'Она работает на следующей неделе? Нет, она едет в отпуск на следующей неделе',
    eng: 'Is she working next week? No, she`s going on holiday next week',
    regEng: '/Is she working next week\\? No, (?:she(?: is|[`’\']s) going on holiday next week|next week she(?: is|[`’\']s) going on holiday)/gm'
  },
  {
    rus: 'Лекция начинается в восемь часов. У нас осталась одна минута. О, нет! Мы опоздаем!',
    eng: 'The lecture starts at eight o`clock. We have one minute left. Oh, no! We`re going to be late!',
    regEng: '/The lecture starts at eight o[`’\']clock\\. We(?:[`’\']ve got| have|[`’\']ve) one minute left\\. Oh, no! We(?: are|[`’\']re) going to be late!/gm'
  },
  {
    rus: 'Я так хочу пить. Я собираюсь купить воды. Но магазин открывается только через два часа',
    eng: 'I`m so thirsty. I`m going to buy some water. But the shop only opens in two hours',
    regEng: '/I(?:[`’\']m| am) so thirsty\\. I(?:[`’\']m| am) going to buy some water\\. But the shop (?:opens (?:in only|only in)|only opens in) two hours/gm'
  },
  {
    rus: 'Мы переезжаем в частный дом в августе! Ух ты! Какие чудесные новости! Вы продадите или сдадите вашу нынешнюю квартиру?',
    eng: 'We`re moving to a private house in August! Wow! What wonderful news! Are you going to sell or rent your present flat?',
    regEng: '/We(?:[`’\']re| are) moving to a private house in August! (?:Gee|Wow)! What wonderful news! Are you (?:going to sell or rent|selling or renting) your present (?:apartment|flat)\\?/gm'
  },
  {
    rus: 'Тебе нужно убрать квартиру на этой неделе. Это твоя обязанность. Я не собираюсь делать это за тебя',
    eng: 'You need to clean the flat this week. It`s your duty. I`m not going to do it for you',
    regEng: '/(?:It(?:[`’\']s| is) necessary (?:for you (?:to clean the (?:apartment this week\\. It(?: is your (?:responsibility\\. I(?:[`’\']m not going to do (?:it|that|this)| am not going to do (?:it|that))|duty\\. I(?: am not going to do (?:it|that|this)|[`’\']m not going to do (?:it|this)))|[`’\']s your (?:duty|responsibility)\\. I(?:[`’\']m| am) not going to do (?:it|that|this))|flat this week\\. It(?:[`’\']s| is) your (?:duty|responsibility)\\. I(?:[`’\']m| am) not going to do (?:it|that|this))|It[`’\']s necessary for you to clean the apartment this week\\. It is your duty\\. I[`’\']m not going to do that)|to clean the apartment this week\\. It is your responsibility\\. I am not going to do this)|You need to clean the (?:apartment|flat) this week\\. It(?:[`’\']s| is) your (?:duty|responsibility)\\. I(?:[`’\']m| am) not going to do (?:it|that|this)) for you/gm'
  },
  {
    rus: 'Я встречаюсь со своим старым другом днём. Мы последний раз видели друг друга три года назад. Мы будем говорить часами',
    eng: 'I`m meeting with my old friend in the afternoon. We last saw each other three years ago. We`re going to talk for hours',
    regEng: '/I(?:[`’\']m| am) meeting (?:with my|my) old friend in the afternoon\\. (?:We (?:saw each other three years ago last time|last saw each other three years ago)|Last time we saw each other three years ago)\\. We(?:[`’\']re| are) going to (?:speak|talk) for hours/gm'
  }
]
export default data