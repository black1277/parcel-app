import { parseLocationHash } from '../../core/locationHash.js';

/**
 * Реакция на навигацию браузера:
 *  hashchange — ссылка вставлена в уже открытое приложение (вкладка, окно установленного
 *    приложения): документ не перезагружается, меняется только хеш, адрес разбирается заново;
 *  popstate — кнопки «назад/вперёд» возвращают на ранее посещённые страницы.
 * @param {ReturnType<typeof import('../trainer/trainer.js').createTrainer>} trainer
 */
export function bindHistoryNavigation(trainer) {
  window.addEventListener('hashchange', () => trainer.syncWithLocation());

  window.addEventListener('popstate', (event) => {
    // стартовое состояние истории создаётся replaceState без state.page — берём страницу из хеша
    const target = parseLocationHash(location.hash);
    const page = event.state?.page ?? (target?.type === 'page' ? target.page : NaN);
    if (Number.isFinite(page) && page >= 1) {
      trainer.goToPage(page, { recordHistory: false });
    }
  });
}
