// 17-20 > 17.2 > 5
const data = [
  {
    rus: 'Мы идём на интересную выставку в субботу. Ты пойдёшь с нами? Конечно! Я присоединюсь к вам с большим удовольствием!',
    eng: 'We`re going to an interesting exhibition on Saturday. Will you go with us? Of course! I`ll join you with great pleasure!',
    regEng: '/We(?: are|[`’\']re) going to an interesting exhibition on Saturday\\. Will you (?:come|go) with us\\? Of course! I(?: will|[`’\']ll) join you with great pleasure!/gm'
  },
  {
    rus: 'Нашей дочке исполнится шесть через месяц. Мы подарим ей новый компьютер в качестве подарка на день рождения',
    eng: 'Our daughter will turn six in a month. We`re going to give her a new computer as a birthday present',
    regEng: '/Our daughter will turn six in a month\\. We(?: are|[`’\']re) going to give her a new computer as a birthday (?:present|gift)/gm'
  },
  {
    rus: 'В небе чёрные облака. Я думаю, что пойдёт дождь скоро',
    eng: 'There are black clouds in the sky. I think that it`s going to rain soon',
    regEng: '/There are black clouds in the sky\\. I think (?:(?:(?:(?:that it|it)(?:[`’\']s| is) soon|(?:that )?soon it is|(?:that )?soon it[`’\']s) going to|(?:that it|it)(?:[`’\']ll| will) soon|(?:that )?soon it will|(?:that )?soon it[`’\']ll) rain|(?:that it|it)(?:[`’\'](?:s going to|ll)| (?:is going to|will)) rain soon)/gm'
  },
  {
    rus: 'Кто хочет ответить на этот вопрос? Я отвечу на него!',
    eng: 'Who wants to answer this question? I`ll answer it!',
    regEng: '/Who wants to (?:reply to|answer) this question\\? I(?: will|[`’\']ll) answer it!/gm'
  },
  {
    rus: 'Где твой брат? Я не знаю. Я собираюсь позвонить ему сейчас. Я надеюсь, что он вернётся скоро',
    eng: 'Where is your brother? I don`t know. I`m going to call him now. I hope that he`ll be back soon',
    regEng: '/Where is your brother\\? I (?:(?:don[`’\']t know\\. I(?:[`’\']m going to call him now\\. I hope (?:that (?:he[`’\']ll soon|soon he[`’\']ll)|he[`’\']ll soon|soon he[`’\']ll)| am going to call him now\\. I hope (?:that (?:he will soon|soon he will)|he will soon|soon he will))|do not know\\. I(?:[`’\']m| am) going to call him now\\. I hope (?:that (?:he(?:[`’\']ll| will) soon|soon he(?:[`’\']ll| will))|he(?:[`’\']ll| will) soon|soon he(?:[`’\']ll| will))) (?:be|come) back|(?:don[`’\']t know\\. I(?:[`’\']m going to call him now\\. I hope (?:that he|he)[`’\']ll| am going to call him now\\. I hope (?:that he|he) will)|do not know\\. I(?:[`’\']m| am) going to call him now\\. I hope (?:that he|he)(?:[`’\']ll| will)) (?:be|come) back soon)/gm'
  },
  {
    rus: 'Ты думаешь, что экзамен будет сложным? Нет, я думаю, что он будет лёгким, но всё же необходимо подготовиться к нему',
    eng: 'Do you think that the exam will be difficult? No, I think that it`ll be easy, but it`s still necessary to get ready for it',
    regEng: '/Do you think (?:that the|the) exam will be difficult\\? No, I think that it(?:[`’\']ll| will) be easy, but (?:it(?:[`’\']s| is) still|still it(?:[`’\']s| is)) necessary to (?:get ready|prepare) for it/gm'
  },
  {
    rus: 'Ты поможешь мне решить эту проблему? Не беспокойся. Тебе не нужно ничего делать вообще. Я позабочусь обо всём',
    eng: 'Will you help me solve this problem? Don`t worry. You don`t need to do anything at all. I`ll take care of everything!',
    regEng: '/Will you help me (?:to solve|solve) this problem\\? (?:Don[`’\']t (?:be worried|worry)\\. You (?:don[`’\']t need to do anything|need to do nothing) at all\\. I[`’\']ll|Do not (?:be worried|worry)\\. You (?:do not need to do anything|need to do nothing) at all\\. I will) take care of everything!/gm'
  },
  {
    rus: 'Я обещаю, что сделаю всё от меня зависящее, чтобы помочь вам добиться успеха! Вам просто нужно сохранять спокойствие и всегда быть готовыми учиться',
    eng: 'I promise that I`ll do my best to help you succeed! You just need to keep calm and always be ready to learn',
    regEng: '/I promise that I(?: will|[`’\']ll) do my best to help you (?:achieve success|succeed)! You just need to keep calm and(?: to)? always be ready to learn/gm'
  }
]
export default data