// 17-20 > 19.2 > 2
const data = [
  {
    rus: 'Какие у тебя планы на сегодня? Я иду на свидание со своей новой девушкой',
    eng: 'What plans do you have for today? I`m going on a date with my new girlfriend',
    regEng: '/What plans do you have for today\\? I(?: am|[`’\']m) going on a date with my new girlfriend/gm'
  },
  {
    rus: 'Каково это быть влюблённым? О, это как чистая магия! Другими словами, это просто удивительно!',
    eng: 'What does it feel like to be in love? Oh, it feels like pure magic! In other words, it`s just amazing!',
    regEng: '/(?:What (?:does it feel like to be in love\\? Oh, it feels like pure magic! In other words, (?:(?:this|that|it) is|(?:that|it)[`’\']s)|is it like to be in love\\? Oh, it(?:[`’\']s like pure magic! In other words, that is| is like pure magic! In other words, it is|[`’\']s like pure magic! In other words, it[`’\']s)) just amazing!|What[`’\']s it like to be in love\\? Oh, it(?: feels like pure magic! In other words, this is| feels like pure magic! In other words, it[`’\']s|[`’\']s like pure magic! In other words, that[`’\']s|[`’\']s like pure magic! In other words, it[`’\']s) just amazing!)/gm'
  },
  {
    rus: 'Что требуется, чтобы стать профессионалом в любой области? Требуется много усердной работы и преданности',
    eng: 'What does it take to become a professional in any field? It takes a lot of hard work and dedication',
    regEng: '/What does it take to become a professional in any field\\? It takes (?:a lot|lots) of hard work and dedication/gm'
  },
  {
    rus: 'Как выглядит твоя машина? Если честно, она выглядит как беспорядок. Она очень старая',
    eng: 'What does your car look like? To be honest, it looks like a mess. It`s very old',
    regEng: '/What does your car look like\\? To be honest, it looks like a mess\\. It(?: is|[`’\']s) very old/gm'
  },
  {
    rus: 'Какого рода ответ вы хотите от меня получить? Что вы имеете в виду? Мне просто нужен точный ответ',
    eng: 'What kind of answer do you want to get from me? - What do you mean? I just need an accurate answer',
    regEng: '/What (?:kind of answer do you want to get from me\\?(?: -)?|sort of answer do you want to get from me\\?) What do you mean\\? I just need an accurate answer/gm'
  },
  {
    rus: 'Что нужно для того, чтобы оставаться в хорошей форме? Нужно здоровое питание и позитивный образ мыслей',
    eng: 'What does it take to stay in good shape? It takes healthy nutrition and a positive mindset',
    regEng: ''
  },
  {
    rus: 'Ты выглядишь грустно. Какова причина этого? Нет никакой особой причины. Я просто чувствую себя плохо из-за погоды',
    eng: 'You look sad. What`s the reason for that? There`s no special reason. I just feel bad because of the weather',
    regEng: '/You(?:[`’\']re| are)? (?:look|looking) sad\\. What(?:[`’\']s| is) the reason for (?:that|this|it)\\? There(?:[`’\']s| is| isn[`’\']t| is not) (?:no|any) special reason\\. I(?:[`’\']m| am)? just (?:feel|feeling) bad because of the weather/gm'
  },
  {
    rus: 'Каково это путешествовать по миру? Сложно описать это чувство детально, но это фантастика!',
    eng: 'What does it feel like to travel around the world? It`s difficult to describe this feeling in detail, but it feels fantastic!',
    regEng: '/(?:What (?:(?:does it feel like to travel around the world\\? It(?: is difficult|[`’\']s difficult| is hard|[`’\']s hard)|is it like to travel around the world\\? It(?: is difficult|[`’\']s difficult| is hard|[`’\']s hard)) to describe this feeling in detail, but it feels|(?:does it feel like to travel around the world\\? It(?: is difficult|[`’\']s difficult| is hard|[`’\']s hard)|is it like to travel around the world\\? It(?: is difficult|[`’\']s difficult| is hard|[`’\']s hard)) to describe this feeling in detail, but it is|(?:does it feel like to travel around the world\\? It(?: is difficult|[`’\']s difficult| is hard|[`’\']s hard)|is it like to travel around the world\\? It(?: is difficult|[`’\']s difficult| is hard|[`’\']s hard)) to describe this feeling in detail, but it[`’\']s) fantastic!|What[`’\']s it like to travel around the world\\? It(?: is difficult to describe this feeling in detail, but it feels|[`’\']s difficult to describe this feeling in detail, but it feels| is difficult to describe this feeling in detail, but it is| is difficult to describe this feeling in detail, but it[`’\']s|[`’\']s difficult to describe this feeling in detail, but it is|[`’\']s difficult to describe this feeling in detail, but it[`’\']s| is hard to describe this feeling in detail, but it feels|[`’\']s hard to describe this feeling in detail, but it feels| is hard to describe this feeling in detail, but it is| is hard to describe this feeling in detail, but it[`’\']s|[`’\']s hard to describe this feeling in detail, but it is|[`’\']s hard to describe this feeling in detail, but it[`’\']s) fantastic!)/gm'
  }
]
export default data