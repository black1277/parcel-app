// 17-20 > 17.4 > 13
const data = [
  {
    rus: 'Нет ничего неправильного с тем человеком. Он просто другой',
    eng: 'There`s nothing wrong with that person. He`s just different',
    regEng: '/(?:There (?:(?:(?:is not|isn[`’\']t) anything|is nothing) wrong with that person\\. He is|(?:isn[`’\']t anything|is nothing) wrong with that person\\. He[`’\']s) just different|There[`’\']s (?:not anything|nothing) wrong with that person\\. He(?: is|[`’\']s) just different)/gm'
  },
  {
    rus: 'О чём ты думаешь? О, я мечтаю о своём следующем отпуске',
    eng: 'What are you thinking about? Oh, I`m dreaming about my next holiday',
    regEng: '/What are you thinking about\\? Oh, I(?: am|[`’\']m) dreaming about my next (?:vacation|holiday)/gm'
  },
  {
    rus: 'Чьи то игрушки? То игрушки моих детей. Я купила их вчера',
    eng: 'Whose toys are those? Those are my children`s toys. I bought them yesterday',
    regEng: '/Whose toys are those\\? Those are my children[`’\']s toys\\. (?:I bought them yesterday|Yesterday I bought them)/gm'
  },
  {
    rus: 'Слушай! Твой телефон звонит. Нет, то не мой, то твой',
    eng: 'Listen! Your phone is ringing. No, that`s not mine, that`s yours',
    regEng: '/Listen! Your phone(?: i|[`’\'])s ringing\\. No, (?!this(?:[^.]*this[`’\']s|[`’\']s not))(it|th(?:at|is))(?: is not mine, \\1 is| isn[`’\']t mine, \\1(?: i|[`’\'])s|[`’\']s not mine, \\1[`’\']s) yours/gm'
  },
  {
    rus: 'Нет никого, с кем я хочу говорить об этих вещах. Они слишком личные',
    eng: 'There`s nobody who I want to talk to about these things. They`re too personal',
    regEng: '/(?!(?:There[`’\']s nobody to whom I want to talk about these things\\. They[`’\']re))(?:(?:There(?: is(?: not|n[`’\']t)|[`’\']s not) anybody(?!(?: that | to whom I want to talk | whom I want to talk to ))|There(?: is|[`’\']s) nobody)(?: (?:(?:who|whom|that) I want to (?:speak|talk) (?:to|with)|(?:with|to) whom I want to speak|with whom I want to talk)| to whom I want to talk) about these things\\. They(?: are|[`’\']re) too personal)/gm'
  }
]
export default data