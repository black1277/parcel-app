import { BUILT_IN_FONTS, LANGS } from '../../config/constants.js';
import { elements } from '../../ui/elements.js';
import { isActivationKey } from '../a11y/keyboardActivation.js';

/** Подписи (label), которые можно переключать с клавиатуры пробелом или Enter. */
const KEYBOARD_TOGGLE_TARGETS = [LANGS.ENG, LANGS.RUS, 'mix', ...BUILT_IN_FONTS];

/**
 * Горячие клавиши:
 *  Ctrl+Alt+← / → — предыдущая / следующая страница;
 *  Ctrl+Alt+Space — случайная страница;
 *  Enter в поле поиска — поиск, Escape — выход из поиска;
 *  Enter / Space на подписях переключателей — переключение.
 * @param {ReturnType<typeof import('../trainer/trainer.js').createTrainer>} trainer
 */
export function bindHotkeys(trainer) {
  // фаза перехвата: обработчик срабатывает раньше обработчиков на самих элементах
  document.addEventListener(
    'keydown',
    (event) => {
      if (event.ctrlKey && event.altKey) {
        handlePageHotkey(event, trainer);
      } else if (event.target === elements.search) {
        handleSearchKey(event, trainer);
      } else if (isActivationKey(event)) {
        activateToggleLabel(event);
      }
    },
    true,
  );
}

function handlePageHotkey(event, trainer) {
  if (event.key === 'ArrowLeft') {
    trainer.goToPreviousPage();
  } else if (event.key === 'ArrowRight') {
    trainer.goToNextPage();
  } else if (event.code === 'Space') {
    // иначе пробел «нажимает» кнопку, на которой стоит фокус
    event.preventDefault();
    event.stopImmediatePropagation();
    document.activeElement?.blur?.();
    trainer.goToRandomPage();
  }
}

function handleSearchKey(event, trainer) {
  if (event.key === 'Enter') {
    trainer.search();
  } else if (event.key === 'Escape') {
    elements.search.value = '';
    trainer.exitSearch();
  }
}

function activateToggleLabel(event) {
  const { target } = event;
  if (KEYBOARD_TOGGLE_TARGETS.includes(target.getAttribute?.('for'))) {
    target.click();
    event.preventDefault();
  }
}
