import { LANGS } from './app.js';

/**
 * Озвучивание правильного ответа (Ctrl + клик по зелёному полю) через Web Speech API.
 * Настройки заданы по языку ОТВЕТА: при показе русских предложений отвечают по-английски (eng).
 *
 *  lang      — язык речи (BCP 47), используется и для автоподбора голоса;
 *  voiceName — точное имя голоса или null, чтобы выбрать подходящий по языку автоматически.
 *              Список доступных голосов: в консоли браузера выполните
 *              speechSynthesis.getVoices().map((voice) => voice.name)
 *  rate / pitch / volume — скорость (0.1–10), тон (0–2), громкость (0–1).
 */
export const SPEECH = Object.freeze({
  [LANGS.ENG]: Object.freeze({ lang: 'en-US', voiceName: null, rate: 1, pitch: 1, volume: 1 }),
  [LANGS.RUS]: Object.freeze({ lang: 'ru-RU', voiceName: null, rate: 1, pitch: 1, volume: 1 }),
});
