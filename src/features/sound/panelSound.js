import { SOUND_EFFECTS } from '../../config/sounds.js';
import { elements } from '../../ui/elements.js';

/**
 * Звук открытия и закрытия панели настроек. Панель управляется скрытым флажком
 * #side-checkbox, поэтому достаточно слушать его — не важно, чем именно панель переключили
 * (шестерёнкой внизу или плюсиком на самой панели).
 * @param {{ sound: { play(effect: string): boolean } }} deps
 */
export function initPanelSound({ sound }) {
  elements.sidePanelCheckbox.addEventListener('change', (event) => {
    sound.play(event.target.checked ? SOUND_EFFECTS.PANEL_OPEN : SOUND_EFFECTS.PANEL_CLOSE);
  });
}
