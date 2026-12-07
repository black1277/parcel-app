/**
 * Нажата ли клавиша, которой «нажимают» кнопки и подписи: Enter или пробел.
 * @param {KeyboardEvent} event
 */
export const isActivationKey = (event) => event.key === 'Enter' || event.key === ' ';

/**
 * Позволяет «нажимать» элемент (например, label) клавишами Enter и Space.
 * @param {HTMLElement} element
 */
export function bindKeyboardActivation(element) {
  element.addEventListener('keydown', (event) => {
    if (!isActivationKey(event)) return;
    element.click();
    // без этого пробел прокручивает страницу
    event.preventDefault();
  });
}
