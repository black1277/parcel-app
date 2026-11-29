// 17-20 > 17.2 > 2
const data = [
  {
    rus: 'Почему она выглядит такой расстроенной? Она чувствует себя плохо, потому что у неё болит голова. Кстати, у тебя есть какие-нибудь обезболивающие с собой?',
    eng: 'Why does she look so upset? She feels bad because her head hurts. By the way, do you have any painkillers with you?',
    regEng: '/Why (?:is she looking so upset\\? She(?: is feeling bad because her head is hurting\\.|[`’\']s feeling bad because her head is hurting\\.| is feeling bad because her head[`’\']s hurting\\.| is feeling bad because her head is aching\\.|[`’\']s feeling bad because her head[`’\']s hurting\\.|[`’\']s feeling bad because her head is aching\\.|[`’\']s feeling bad because her head[`’\']s aching\\.| is feeling bad because her head aches\\.|[`’\']s feeling bad because her head hurts\\.|[`’\']s feeling bad because her head aches\\.)|does she look so upset\\? She feels bad because her head(?: is hurting\\.| is aching\\.|[`’\']s aching\\.| hurts\\.| aches\\.)) By the way, do you have any painkillers with you\\?/gm'
  },
  {
    rus: 'Мне сложно концентрироваться и оставаться сфокусированным. Так что мне лучше не делать много разных вещей сразу же',
    eng: 'It`s difficult for me to concentrate and stay focused. So it`s better for me not to do many different things at once',
    regEng: '/It(?: is|[`’\']s) difficult for me to concentrate and (?:to )?stay focused\\. So it(?: is|[`’\']s) better for me (?:not to|to not) (?:do (?:a lot|lots) of|do many) different things (?:at once|at the same time|simultaneously)/gm'
  },
  {
    rus: 'Обычно я наслаждаюсь своей работой, но сегодня я чувствую себя уставшим. Поэтому я не наслаждаюсь ей вообще. Мне просто нужно отдохнуть',
    eng: 'Usually I enjoy my job. But today I`m feeling tired, so I`m not enjoying it at all. I just need to have a rest',
    regEng: '/(?:Usually I enjoy my job|I usually enjoy my job|I enjoy my job usually)\\. But (?:(?:today I am feeling tired,|I am feeling tired today,) so I am not enjoying|(?:today I[`’\']m feeling tired,|I[`’\']m feeling tired today,) so I(?:[`’\']m not enjoying| do not enjoy| don[`’\']t enjoy)|(?:today I feel tired,|I feel tired today,) so I(?:(?: am|[`’\']m) not enjoying|(?: do not| don[`’\']t) enjoy)) it at all\\. I just need to (?:have a |take a |)rest/gm'
  },
  {
    rus: 'Они в очень сложных отношениях. Для них почти невозможно понять друг друга',
    eng: 'They`re in a very complicated relationship. It`s almost impossible for them to understand each other',
    regEng: '/(?:They are in a very (?:(?:complicated relationship\\. It(?: is|[`’\']s)|difficult relationship\\. It is) almost not possible|(?:complicated|difficult) relationship\\. It(?: is|[`’\']s) almost impossible) for them to understand each other|They[`’\']re in a very (?:complicated|difficult) relationship\\. It(?: is|[`’\']s) almost (?:not possible|impossible) for them to understand each other)/gm'
  },
  {
    rus: 'Что дети делали, когда ты пришёл? Мальчик нюхал кофе, а девочка пробовала соус',
    eng: 'What were the children doing when you came? The boy was smelling the coffee and the girl was tasting the sauce',
    regEng: '/What were the children doing when you came\\? The boy was smelling (?:the coffee and the girl was tasting the|coffee and the girl was tasting) sauce/gm'
  },
  {
    rus: 'Джейн часто заболевает зимой. Так что ей полезно носить тёплую одежду и принимать витамин С',
    eng: 'Jane often gets sick in winter. So it`s useful for her to wear warm clothes and take vitamin C',
    regEng: '/Jane often (?:fall ill|gets) sick in winter\\. So it(?: is|[`’\']s) useful for her to wear warm clothes and take vitamin C/gm'
  },
  {
    rus: 'У этого студента трудности со многими предметами. Ему необходимо не пропускать никаких лекций',
    eng: 'This student has difficulties with a lot of subjects. It`s necessary for him not to skip any lectures',
    regEng: '/This student has difficulties with (?:(?:a lot of|lots of|many) subjects\\. It(?: is|[`’\']s) necessary for him not to|(?:a lot of|lots of|many) subjects\\. It(?: is|[`’\']s) necessary for him to not) skip any lectures/gm'
  },
  {
    rus: 'Нам легко учить английский, потому что мы принимаем свои ошибки, не спешим и наслаждаемся процессом',
    eng: 'It`s easy for us to learn English because we accept our mistakes, take our time and enjoy the process',
    regEng: '/(?:It is easy for us to learn English because we accept our mistakes, (?:we take our time and(?: we)?|take our time and) enjoy the process|It[`’\']s easy for us to learn English because we accept our mistakes, (?:we take our time and(?: we)?|take our time and) enjoy the process)/gm'
  }
]
export default data