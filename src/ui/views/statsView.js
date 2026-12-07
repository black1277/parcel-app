import { elements } from '../elements.js';

/**
 * Показывает в самом низу панели настроек, сколько всего выражений в приложении.
 * @param {number} total
 */
export function renderEntriesCount(total) {
  elements.entriesCount.textContent = `Всего выражений: ${total.toLocaleString('ru-RU')}`;
}
