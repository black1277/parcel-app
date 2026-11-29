// 17-20 > 19.4 > 11
const data = [
  {
    rus: 'Солнце сияет и небо ясное. Так что дождь не пойдёт. Нет никакой нужды брать зонтик',
    eng: 'The sun is shining and the sky is clear. So it`s not going to rain. There`s no need to take the umbrella',
    regEng: '/The sun(?:[`’\']s| is) shining and the sky is clear\\. So it(?: (?:is not going to rain\\. There(?: (?:is (?:not any|no)|isn[`’\']t any)|[`’\']s no)|isn[`’\']t going to rain\\. There is (?:not any|no))|[`’\']s not going to rain\\. There(?: (?:is (?:not any|no)|isn[`’\']t any)|[`’\']s no)) need to take (?:an|the) umbrella/gm'
  },
  {
    rus: 'Чей телефон звонит? Это не мой. Я думаю, что это её',
    eng: 'Whose phone is ringing? It`s not mine. I think that it`s hers',
    regEng: '/Whose (?:(?:(?:telephone|phone) is ringing\\? That is not mine\\. I think(?: that)? that|phone is ringing\\? This (?:is not|isn[`’\']t) mine\\. I think(?: that)? this|(?:telephone|phone) is ringing\\? It is not mine\\. I think(?: that)? it) is|(?:telephone|phone) is ringing\\? That(?: is not|[`’\']s not| isn[`’\']t) mine\\. I think(?: that)? that[`’\']s|(?:telephone|phone) is ringing\\? It(?: is not|[`’\']s not| isn[`’\']t) mine\\. I think(?: that)? it[`’\']s) hers/gm'
  },
  {
    rus: 'Ты позвонил маме утром? О, я забыл это сделать. Я позвоню ей сейчас',
    eng: 'Did you call Mom in the morning? Oh, I forgot to do that. I`ll call her now',
    regEng: '/Did you (?:phone (?:Mother|Mom|Mum) in the morning\\? Oh, I forgot to do (?:(?:that\\.|this\\.|it\\.) I will|(?:that\\.|this\\.|it\\.) I[`’\']ll) phone|call (?:Mother|Mom|Mum) in the morning\\? Oh, I forgot to do (?:(?:that\\.|this\\.|it\\.) I will|(?:that\\.|this\\.|it\\.) I[`’\']ll) call) her now/gm'
  },
  {
    rus: 'Как её зовут? Какой она национальности? Её зовут Мария и она русская',
    eng: 'What`s her name? What`s her nationality? Her name is Maria and she`s Russian',
    regEng: '/(?:What(?:[`’\']s her name\\? What(?: is her nationality\\? She(?:[`’\']s| is)|[`’\']s her nationality\\? She[`’\']s)| is her name\\? What(?:[`’\']s her nationality\\? She(?:[`’\']s| is)| is her nationality\\? She is)) Russian and her name(?:[`’\']s| is) Maria|(?:What(?: is her name\\? What(?:[`’\']s| is)|[`’\']s her name\\? What is) her nationality\\? Her name(?:[`’\']s| is) Maria and she is|What(?:[`’\']s her name\\? What(?:[`’\']s| is)| is her name\\? What[`’\']s) her nationality\\? Her name(?:[`’\']s| is) Maria and she[`’\']s) Russian)/gm'
  },
  {
    rus: 'Как я выгляжу в этом платье? Ты выглядишь просто фантастически! Это платье подходит тебе по размеру, и идёт тебе также',
    eng: 'How do I look in this dress? You look just fantastic! This dress fits you and suits you as well',
    regEng: '/How (?:am I looking in this dress\\? You(?:[`’\'] ae|[`’\']re) looking just fantastic! This dress fits you and suits you (?:as well|also|too)|do I look in this dress\\? You look just fantastic! This dress fits you and suits you (?:as well|also|too))/gm'
  }
]
export default data