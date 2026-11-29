// 17-20 > 19.4 > 5
const data = [
  {
    rus: 'Я так запутался! Ты знаешь, как пользоваться этим устройством? Не парься по этому поводу, я помогу тебе через несколько минут. Всё будет в порядке! У меня много опыта в этой области',
    eng: 'I`m so confused! Do you know how to use this device? Take it easy, I`ll help you in a few minutes. Everything`s going to be alright! I have a lot of experience in this field',
    regEng: '/(?:I am|I[`’\']m) so confused!? Do you know how to use this device\\? (?:Take it easy, )?I(?: will|[`’\']ll) help you in a few minutes\\. Everything(?: is going to|[`’\']s going to| will|[`’\']ll(?: o)?) be (?:all right|alright|fine|okay|OK)! (?:Take it easy, )?I have (?:a lot|lots) of experience in this (?:area|field)/gm'  },
  {
    rus: 'Вы всегда так опаздываете? Нет, я обычно прихожу вовремя, но сегодня у меня было «ЧП»',
    eng: 'Are you always so late? No, I am usually on time, but today I had an accident',
    regEng: '/Are you always so late\\? No, I(?: am|[`’\']m) usually on time, but today I had an accident/gm'
  },
  {
    rus: 'Прости! Прямо сейчас у меня нет времени разговаривать с тобой. Мой автобус уезжает через три минуты',
    eng: 'Sorry! Right now I have no time to talk to you. My bus leaves in three minutes',
    regEng: '/(?:I am sorry|I[`’\']m sorry|Sorry)! (?:Right now I |I )(?:do not have (?:any )?|don[`’\']t have (?:any )?|have no )time to (?:talk|speak) (?:to|with) you(?: right now)?\\. My bus leaves in (?:three|3) minutes/gm'
  },
  {
    rus: 'Я видел тебя, когда ты шел на работу вчера, но ты не узнал меня. Правда? О чём я думал?',
    eng: 'I saw you when you were going to work yesterday, but you didn`t recognize me. Really? What was I thinking about?',
    regEng: '/(?:I saw you when you were going to work yesterday, but you (?:did not|didn[`’\']t)|Yesterday I saw you when you were going to work, but you (?:did not|didn[`’\']t)) recognize me\\. Really\\? What was I thinking about\\?/gm'
  },
  {
    rus: 'В корзинке много фруктов? Нет, там только несколько яблок, но в холодильнике осталось немного варенья',
    eng: 'Is there much fruit in the basket? No, there are only a few apples there but there`s a little jam left in the fridge',
    regEng: '/Is there much fruit in the basket\\? No, there are (?:only|just) a few apples there but there(?: is a little|[`’\']s a little| is some|[`’\']s some) jam left in the (?:refrigerator|fridge)/gm'
  }
]
export default data