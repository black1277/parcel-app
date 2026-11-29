// 17-20 > 18.2 > 2
const data = [
  {
    rus: 'Опасно летать, когда ветер такой сильный. Вот почему все полёты отменены',
    eng: 'It`s dangerous to fly when the wind is so strong. That`s why all the flights are cancelled',
    regEng: '/(?:It is dangerous to fly when the wind is so strong\\. (?:That is|This is|That[`’\']s) why all(?: the)? flights are cancel?led|It[`’\']s dangerous to fly when the wind is so strong\\. (?:(?:(?:That is|This is|That[`’\']s) why all the|That[`’\']s why all) flights are cancelled|That[`’\']s why all (?:the )?flights are canceled))/gm'
  },
  {
    rus: 'Я думаю, что что-то неладно. Ты видишь что-нибудь странное вон там? Нет, я не вижу ничего странного. Всё в порядке!',
    eng: 'I think that something`s wrong. Do you see anything strange over there? No, I see nothing strange. Everything`s alright!',
    regEng: '/I think (?:that )?something(?: is|[`’\']s) wrong\\. Do you see anything strange over there\\? No, (?:I see nothing|I (?:do not|don[`’\']t) see anything) (?:strange|weird)\\. Everything(?: is|[`’\']s) (?:alright|all right|okay|fine|OK)!/gm'
  },
  {
    rus: 'Мне тяжело идти пешком, потому что у меня нога болит. Так что давай поедем на автобусе',
    eng: 'It`s difficult for me to go on foot, because my leg hurts. So let`s go by bus',
    regEng: '/It(?: is|[`’\']s) difficult for me to go on foot, because my leg(?: is hurting\\.|[`’\']s hurting\\.| is aching\\.|[`’\']s aching\\.| hurts\\.| aches\\.) So let(?: us|[`’\']s) go by bus/gm'
  },
  {
    rus: 'Его цель – быть здоровым. Вот почему ему необходимо вообще не пить алкоголя',
    eng: 'His goal is to be healthy. That`s why it`s necessary for him not to drink any alcohol at all',
    regEng: '/His goal is to be healthy\\. (?:(?:(?:That is|This is|That[`’\']s) why it(?: is|[`’\']s) necessary for him not to|(?:That is|This is|That[`’\']s) why it(?: is|[`’\']s) necessary for him to not) drink any|(?:(?:That is|This is|That[`’\']s) why it(?: is|[`’\']s) necessary for him not to|(?:That is|This is|That[`’\']s) why it(?: is|[`’\']s) necessary for him to not) drink|That[`’\']s why it(?: is|[`’\']s) necessary for him to drink no) alcohol at all/gm'
  },
  {
    rus: 'Ты слышишь этот звук? Да, кажется, что кто-то пытается открыть дверь',
    eng: 'Do you hear that sound? Yes, it seems that somebody`s trying to open the door',
    regEng: '/Do you hear (?:(?:(?:(?:that|this) sound\\? Yes,(?: it)? seems that|(?:that|this) sound\\? Yes, it seems) somebody|(?:(?:that|this) sound\\? Yes,(?: it)? seems that|(?:that|this) sound\\? Yes, it seems) someone) is|(?:(?:that|this) sound\\? Yes,(?: it)? seems that|(?:that|this) sound\\? Yes, it seems) somebody[`’\']s|(?:(?:that|this) sound\\? Yes,(?: it)? seems that|(?:that|this) sound\\? Yes, it seems) someone[`’\']s) trying to open the door/gm'
  },
  {
    rus: 'Тебе лучше не идти никуда сегодня вечером, потому что ты выглядишь очень уставшим',
    eng: 'It`s better for you not to go anywhere tonight because you look very tired',
    regEng: '/(?:It is better for you (?:to (?:not go anywhere tonight because you(?: are looking|[`’\']re looking| look)|go nowhere tonight because you(?: are looking|[`’\']re looking| look))|not to go anywhere tonight because you(?: are looking|[`’\']re looking| look)) very tired|It[`’\']s better for you (?:to (?:not go anywhere tonight because you(?: are looking|[`’\']re looking| look)|go nowhere tonight because you(?: are looking|[`’\']re looking| look))|not to go anywhere tonight because you(?: are looking|[`’\']re looking| look)) very tired)/gm'
  },
  {
    rus: 'Нам важно быть более терпеливыми и заботливыми друг с другом, потому что мы семья',
    eng: 'It`s important for us to be more patient and caring with each other because we`re a family',
    regEng: '/(?:It[`’\'] is important for us to be more patient and caring with each other because we[`’\']re a family|It is important for us to be more patient and caring with each other because we are a family|It[`’\']s important for us to be more patient and caring with each other because we(?: are|[`’\']re) a family)/gm'
  },
  {
    rus: 'В этой книге много ценной информации. Так что им полезно её прочитать',
    eng: 'There`s a lot of valuable information in this book. So it`s useful for them to read it',
    regEng: '/There(?: is a lot|[`’\']s a lot| is lots|[`’\']s lots) of valuable information in this book\\. So it(?: is|[`’\']s) useful for them to read it/gm'
  }
]
export default data