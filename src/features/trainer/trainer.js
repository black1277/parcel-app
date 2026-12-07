import {
  FADE_DELAY_MS,
  MESSAGES,
  MIN_SEARCH_LENGTH,
  MODES,
  STORAGE_FIELDS,
} from '../../config/constants.js';
import { SOUND_EFFECTS } from '../../config/sounds.js';
import { buildPageItems } from '../../core/pagination.js';
import { buildRows } from '../../core/rows.js';
import { searchPages } from '../../core/search.js';
import { shuffle } from '../../core/shuffle.js';
import { readSetting } from '../../services/storage.js';
import { silentSound } from '../../services/soundService.js';
import { elements } from '../../ui/elements.js';
import { setControlsDisabled, setShowButtonDisabled } from '../../ui/views/controlsView.js';
import { renderNavigation } from '../../ui/views/navigationView.js';
import { showAllPagesShown, showRandomProgress } from '../../ui/views/progressView.js';
import { renderMessage, renderRows } from '../../ui/views/rowsView.js';
import { setFading, showLang, showSoundEnabled } from '../../ui/views/togglesView.js';
import { revealAllAnswers } from '../row/answerRow.js';
import { applyPanelFont } from './panelFont.js';
import { pushPage, readLocation, replacePage, replaceSearch } from './locationRouter.js';

/**
 * Контроллер тренажёра: единственное место, которое меняет состояние
 * (язык, перемешивание, страница, шрифт, звук) и обновляет в ответ интерфейс.
 * Адрес и история браузера — в locationRouter.js, шрифт панели — в panelFont.js.
 *
 * @param {object} deps
 * @param {Array<Array<Record<string, string>>>} deps.pages
 * @param {ReturnType<import('../../state/appState.js').createAppState>} deps.state
 * @param {{ get(key: string): unknown, set(key: string, value: unknown): void }} deps.storage
 * @param {{ next(): number | null, progress: { done: number, total: number }, isCycleComplete: boolean }} deps.picker
 * @param {() => boolean} deps.isFadeEnabled
 * @param {{ play(effect: string): boolean, unlock(): void }} [deps.sound] звуковые эффекты
 *   (по умолчанию — без звука)
 */
export function createTrainer({
  pages,
  state,
  storage,
  picker,
  isFadeEnabled,
  sound = silentSound,
}) {
  const clampPage = (page) => Math.min(Math.max(Math.trunc(page) || 1, 1), pages.length);

  // ——— отрисовка ———

  function renderCurrentPage() {
    const entries = pages[Math.max(state.currentPage - 1, 0)];
    if (!entries) {
      renderMessage(MESSAGES.NO_PAGE, 'div');
      return;
    }
    const ordered = state.mix ? shuffle(entries) : entries;
    renderRows(buildRows(ordered, state.lang));
    setShowButtonDisabled(false);
  }

  function renderPageNavigation() {
    renderNavigation(
      buildPageItems({
        totalPages: pages.length,
        currentPage: state.currentPage,
        collapsed: state.collapsedNavigation,
      }),
    );
  }

  /** Перерисовывает строки (с эффектом исчезновения, если он включён) и запоминает страницу. */
  let fadeTimer = null;
  function refreshPanel() {
    if (fadeTimer) clearTimeout(fadeTimer); // перелистывание подряд не наслаивает отрисовки
    if (isFadeEnabled()) {
      setFading(true);
      fadeTimer = setTimeout(() => {
        fadeTimer = null;
        renderCurrentPage();
        setFading(false);
      }, FADE_DELAY_MS);
    } else {
      renderCurrentPage();
    }
    storage.set(STORAGE_FIELDS.PAGE, state.currentPage);
    setControlsDisabled(false);
  }

  // ——— запуск и адрес ———

  /** Первая отрисовка: разбираем адрес — ссылка на поиск или на страницу, иначе сохранённая страница. */
  function init() {
    state.mode = MODES.TRAIN;
    showSoundEnabled(state.sound);

    const target = readLocation();
    const savedPage = Number(readSetting(storage, STORAGE_FIELDS.PAGE));

    if (target?.type === 'search') {
      // 1. СНАЧАЛА направление перевода: searchPages ищет ровно по одному полю (rus или eng).
      state.lang = target.lang;
      showLang(state.lang);

      // 2. ТЕПЕРЬ поиск.
      elements.search.value = target.query;
      search(target.query);

      // 3. Страница — сохранённая: из поиска можно уйти навигацией на «своё» место.
      state.currentPage = clampPage(savedPage);
      renderPageNavigation();
      return;
    }

    // #<страница> — прямая ссылка, иначе сохранённая страница
    state.currentPage = clampPage(target?.page || savedPage);
    replacePage(state.currentPage);
    renderCurrentPage();
    renderPageNavigation();
  }

  /**
   * Адрес изменился при уже загруженном приложении: ссылка вставлена в открытую вкладку или окно
   * установленного приложения, адрес поправлен вручную. Страница при этом не перезагружается,
   * поэтому адрес нужно разобрать заново. Собственные pushState/replaceState этого события
   * не вызывают, а совпадающее с тем, что уже показано, игнорируется.
   */
  function syncWithLocation() {
    const target = readLocation();
    if (!target) return;

    if (target.type === 'search') {
      const alreadyShown =
        state.mode === MODES.SEARCH &&
        state.lang === target.lang &&
        elements.search.value.trim() === target.query;
      if (alreadyShown) return;

      state.lang = target.lang;
      showLang(state.lang);
      elements.search.value = target.query;
      search(target.query);
      return;
    }

    goToPage(clampPage(target.page), { recordHistory: false });
  }

  // ——— страницы ———

  /**
   * @param {number} page номер страницы с единицы
   * @param {{ recordHistory?: boolean }} [options] false — при переходе по кнопкам браузера
   */
  function goToPage(page, { recordHistory = true } = {}) {
    const wasSearch = state.mode === MODES.SEARCH;
    if (!wasSearch && state.currentPage === page) return;

    state.mode = MODES.TRAIN;
    state.currentPage = page;
    sound.play(SOUND_EFFECTS.PAGE);
    refreshPanel();
    renderPageNavigation();
    if (recordHistory) pushPage(page);
  }

  function goToPreviousPage() {
    if (state.currentPage > 1) goToPage(state.currentPage - 1);
  }

  function goToNextPage() {
    if (state.currentPage < pages.length) goToPage(state.currentPage + 1);
  }

  /** Случайная страница; страницы не повторяются, пока не пройден полный круг. */
  function goToRandomPage() {
    const page = picker.next();
    if (page !== null) {
      goToPage(page);
    }

    if (picker.isCycleComplete) {
      showAllPagesShown();
    } else {
      showRandomProgress(picker.progress);
    }
  }

  // ——— поиск ———

  /**
   * Поиск по всем страницам на текущем языке.
   * @param {string} [query] запрос можно передать сразу (из ссылки); иначе берётся из поля поиска
   */
  function search(query) {
    const { search: input } = elements;
    const value = (query ?? input.value).trim();
    if (!value.length) return;

    if (!query) input.focus(); // фокус — только при поиске с клавиатуры, не при открытии ссылки

    if (value.length < MIN_SEARCH_LENGTH) {
      renderMessage(MESSAGES.SEARCH_TOO_SHORT);
      return;
    }

    const results = searchPages(pages, value, state.lang);
    state.mode = MODES.SEARCH;
    if (!results.length) {
      renderMessage(MESSAGES.NOT_FOUND);
      sound.play(SOUND_EFFECTS.SEARCH_NO);
    } else {
      renderRows(buildRows(results, state.lang), value);
      setControlsDisabled(true);
      sound.play(SOUND_EFFECTS.SEARCH_OK);
    }

    // Ссылка обновляется при каждом поиске — в т.ч. после «ничего не найдено».
    replaceSearch(value, state.lang);
  }

  /** Выходит из режима поиска и возвращает текущую страницу. */
  function exitSearch() {
    if (state.mode !== MODES.SEARCH) return;
    state.mode = MODES.TRAIN;
    renderCurrentPage();
    setControlsDisabled(false);
    pushPage(state.currentPage);
  }

  // ——— настройки тренажёра ———

  function setLang(lang) {
    if (state.lang === lang) return;
    state.lang = lang;
    sound.play(SOUND_EFFECTS.LANGUAGE);
    showLang(lang);

    // Показаны результаты поиска: тот же запрос в новом направлении, ссылка обновится в search().
    const current = readLocation();
    if (current?.type === 'search') {
      search(current.query);
      return;
    }

    refreshPanel();
    replacePage(state.currentPage);
  }

  function setMix(mix) {
    if (state.mix === mix) return;
    state.mix = mix;
    sound.play(SOUND_EFFECTS.SHUFFLE);
    refreshPanel();
  }

  function setFont(font) {
    if (state.font === font) return;
    applyPanelFont(font, { state, storage });
    sound.play(SOUND_EFFECTS.FONT);
  }

  /** Опция «Звук»: включает и выключает все звуковые эффекты. */
  function setSound(enabled) {
    if (state.sound === enabled) return;
    state.sound = enabled;
    showSoundEnabled(enabled);
    storage.set(STORAGE_FIELDS.SOUND, enabled);
    // включили звук — это действие пользователя, самое время «разбудить» аудио
    if (enabled) sound.unlock();
  }

  function setCollapsedNavigation(collapsed) {
    if (state.collapsedNavigation === collapsed) return;
    state.collapsedNavigation = collapsed;
    renderPageNavigation();
  }

  function revealAll() {
    sound.play(SOUND_EFFECTS.SHOW_ALL);
    revealAllAnswers();
  }

  return {
    init,
    syncWithLocation,
    exitSearch,
    goToPage,
    goToPreviousPage,
    goToNextPage,
    goToRandomPage,
    setLang,
    setMix,
    setFont,
    setSound,
    setCollapsedNavigation,
    search,
    revealAll,
  };
}
