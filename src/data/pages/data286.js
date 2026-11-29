// 17-20 > 17.1 > 3
const data = [
  {
    rus: 'Мне сложно понимать более длинные предложения сразу же. Так что я слушаю их и повторяю их вслух много раз',
    eng: 'It`s difficult for me to understand longer sentences at once. So I listen to them and repeat them out loud many times',
    regEng: '/It(?:[`’\']s| is) difficult for me to understand longer sentences at once\\. So I(?: (?:am listening to them and I(?:[`’\']m| am) repeating|listen to them and (?:I repeat|repeat))|[`’\']m listening to them and I(?:[`’\']m| am) repeating) them out loud (?:a lot of|many) times/gm'
  },
  {
    rus: 'Женщины выглядят очень красиво, когда они чувствуют себя любимыми и оценёнными по достоинству. Им нужно много внимания',
    eng: 'Women look very beautiful when they feel loved and appreciated. They need a lot of attention',
    regEng: '/Women look very beautiful when they feel loved and appreciated\\. They need (?:a lot|lots) of attention/gm'
  },
  {
    rus: 'Мэри очень нервный человек. Она часто чувствует себя обеспокоенной. Поэтому ей полезно не думать никаких негативных мыслей',
    eng: 'Mary is a very nervous person. She often feels worried. So it`s useful for her not to think any negative thoughts',
    regEng: '/Mary(?:[`’\']s| is) a very nervous person\\. She often feels worried\\. So it(?:[`’\']s| is) useful for her (?:not to|to not) think (?:any negative|negative) thoughts/gm'
  },
  {
    rus: 'Ты выглядишь так бледно. Как ты себя чувствуешь? Я чувствую себя плохо, потому что у меня желудок болит',
    eng: 'You`re looking so pale. How are you feeling? I`m feeling bad because my stomach hurts',
    regEng: '/You(?:[`’\']re looking so pale\\. How are you feeling| look so pale\\. How do you feel)\\? I(?:[`’\']m feeling| feel) bad because (?:my stomach (?:is (?:aching|hurting)|(?:aches|hurts))|I(?:[`’\']ve| have) (?:got a|a) stomach ache)/gm'
  },
  {
    rus: 'Тебе важно знать разницу между этими словами. Звучит интересно! Я весь внимание',
    eng: 'It`s important for you to know the difference between these words. Sounds interesting! I`m all ears',
    regEng: '/It(?: is|[`’\']s) important for you to know the difference between these words\\. (?:It sounds|Sounds) interesting! I(?: am|[`’\']m) all ears/gm'
  },
  {
    rus: 'Я вижу, что ты не наслаждаешься своим салатом. Как он на вкус? Ну, он на вкус нормальный, но пахнет очень странно',
    eng: 'I see that you`re not enjoying your salad. How does it taste? Well, it tastes OK but it smells very strange',
    regEng: '/I see (?:(?:(?:that you|you)(?: (?:aren[`’\']t|are not)|[`’\']re not) enjoying|(?:that you|you) (?:don[`’\']t|do not) enjoy) your salad\\. How does it taste\\? Well, it tastes (?:all right|alright|normal|okay|OK) but(?: it)? smells very strange|(?:you(?: (?:do not enjoy your salad\\. How does it taste\\? Well, it tastes (?:(?:alright|normal|okay) but(?: it)?|all right but(?: it)?|OK but it)|aren[`’\']t enjoying your salad\\. How does it taste\\? Well, it tastes (?:(?:OK|alright|normal|okay)|all right) but(?: it)?|are not enjoying your salad\\. How does it taste\\? Well, it tastes (?:(?:OK|alright|normal|okay)|all right) but(?: it)?|don[`’\']t enjoy your salad\\. How does it taste\\? Well, it tastes (?:(?:OK|alright|normal|okay)|all right) but(?: it)?)|[`’\']re not enjoying your salad\\. How does it taste\\? Well, it tastes (?:(?:OK|alright|normal|okay)|all right) but(?: it)?)|that you(?: (?:aren[`’\']t enjoying|are not enjoying|don[`’\']t enjoy|do not enjoy)|[`’\']re not enjoying) your salad\\. How does it taste\\? Well, it tastes (?:(?:OK|alright|normal|okay)|all right) but(?: it)?) smells very weird)/gm'
  },
  {
    rus: 'Им необходимо не есть сладости, потому что они хотят сбросить вес. Этот совет кажется разумным',
    eng: 'It`s necessary for them not to eat sweets because they want to lose weight. This advice seems reasonable',
    regEng: '/It(?:[`’\']s| is) necessary for them (?:not to|to not) eat (?:any sweets|sweets) because they want to lose (?:some weight|weight)\\. This (?:advice|tip) seems reasonable/gm'
  },
  {
    rus: 'Мой дедушка пожилой человек. У него часто болит спина. Поэтому ему лучше не носить тяжёлые вещи',
    eng: 'My Grandpa is an elderly person. His back often aches. So it`s better for him not to carry heavy things',
    regEng: '/My (?:Grandfather|Grandpa)(?:[`’\']s| is) an elderly person\\. His back often (?:aches|hurts)\\. So it(?:[`’\']s| is) better for him (?:not to|to not) carry heavy things/gm'
  }
]
export default data