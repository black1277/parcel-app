import { elements } from '../../ui/elements.js';
import { bindRowInteractions } from '../row/rowInteractions.js';
import { silentSound } from '../../services/soundService.js';

/**
 * Связывает элементы тренажёра с контроллером.
 * @param {ReturnType<typeof import('./trainer.js').createTrainer>} trainer
 * @param {{ sound?: { play(effect: string): boolean } }} [deps]
 */
export function bindTrainerControls(trainer, { sound = silentSound } = {}) {
  elements.langToggles.addEventListener('change', (event) => trainer.setLang(event.target.value));
  elements.mix.addEventListener('change', (event) => trainer.setMix(event.target.checked));
  elements.sound.addEventListener('change', (event) => trainer.setSound(event.target.checked));
  elements.fontToggles.addEventListener('change', (event) => {
    if (event.target.name === 'fonts') trainer.setFont(event.target.value);
  });

  elements.searchButton.addEventListener('click', () => trainer.search());
  elements.show.addEventListener('click', () => trainer.revealAll());

  elements.navigation.addEventListener('click', (event) => {
    const link = event.target.closest('a.link-page');
    if (!link) return;
    event.preventDefault();
    trainer.goToPage(Number(link.dataset.page));
  });

  bindRowInteractions(elements.panel, { onSound: (effect) => sound.play(effect) });
}
