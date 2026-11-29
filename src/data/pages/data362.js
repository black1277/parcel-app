// 17-20 > 19.4 > 15
const data = [
  {
    rus: 'На дороге пробка. Мы опоздаем. Нет, я думаю, что мы будем вовремя',
    eng: 'There`s a traffic jam on the road. We`re going to be late. No, I think that we`ll be on time',
    regEng: '/There(?: is|[`’\']s) a traffic jam on the road\\. We(?: are going to|[`’\']re going to| will|[`’\']ll) be late\\. No, I think (?:that we(?: will|[`’\']ll)|we will|we[`’\']ll) be on time/gm'
  },
  {
    rus: 'Ты идёшь? Да, я почти готов. Мне нужно лишь несколько минут',
    eng: 'Are you coming? Yes, I`m almost ready. I need just a few minutes',
    regEng: '/Are you coming\\? Yes, I(?: am almost ready\\. I need just| am almost ready\\. I just need|[`’\']m almost ready\\. I need just|[`’\']m almost ready\\. I just need) a few minutes/gm'
  },
  {
    rus: 'У этого студента трудности со многими предметами. Ему необходимо не пропускать никаких лекций',
    eng: 'This student has difficulties with a lot of subjects. It`s necessary for him not to skip any lectures',
    regEng: '/This student has difficulties with (?:(?:a lot of|lots of|many) subjects\\. It(?: is|[`’\']s) necessary for him not to|(?:a lot of|lots of|many) subjects\\. It(?: is|[`’\']s) necessary for him to not) skip any lectures/gm'
  },
  {
    rus: 'Какой твой е-мейл? Ой, я не помню его. Я дам тебе свой номер телефона взамен',
    eng: 'What`s your e-mail address? Oh, I don`t remember it. I`ll give you my phone number instead',
    regEng: '/(?:What is your e-mail address\\? Oh, I (?:do not remember it\\. I will|(?:do not|don[`’\']t) remember it\\. I[`’\']ll) give you my phone number instead|What[`’\']s your e-mail address\\? Oh, I (?:don[`’\']t remember it\\. I(?: will|[`’\']ll)|do not remember it\\. I[`’\']ll) give you my phone number instead)/gm'
  },
  {
    rus: 'Я думаю, что что-то неладно. Ты видишь что-нибудь странное вон там? Нет, я не вижу ничего странного. Всё в порядке!',
    eng: 'I think that something`s wrong. Do you see anything strange over there? No, I see nothing strange. Everything`s alright!',
    regEng: '/I think (?:that )?something(?: i|[`’\'])s wrong\\. Do you see anything strange over there\\? No, I (?:(?:do not|don[`’\']t) see anything|see nothing) (?:strange|weird)\\. Everything(?: i|[`’\'])s (?:al(?:l )?right|okay|fine|OK)!/gm'
  }
]
export default data