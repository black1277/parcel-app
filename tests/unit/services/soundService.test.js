import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { STORAGE_FIELDS } from '../../../src/config/constants.js';
import {
  SOUND_DEFINITIONS,
  SOUND_EFFECTS,
  SOUND_MASTER_VOLUME,
} from '../../../src/config/sounds.js';
import { createSoundService, silentSound } from '../../../src/services/soundService.js';

/** Поддельный AudioContext: запоминает всё, что создали и запустили. */
function fakeAudio({ state = 'running' } = {}) {
  const log = { oscillators: [], gains: [], resumed: 0 };
  const param = () => ({
    value: 0,
    calls: [],
    setValueAtTime(...args) {
      this.calls.push(['set', ...args]);
    },
    exponentialRampToValueAtTime(...args) {
      this.calls.push(['ramp', ...args]);
    },
  });
  const context = {
    state,
    currentTime: 10,
    destination: { name: 'destination' },
    resume() {
      log.resumed += 1;
      this.state = 'running';
      return Promise.resolve();
    },
    createGain() {
      const node = {
        gain: param(),
        connections: [],
        connect: (to) => node.connections.push(to),
        disconnect() {},
      };
      log.gains.push(node);
      return node;
    },
    createOscillator() {
      const node = {
        type: '',
        frequency: param(),
        connections: [],
        connect: (to) => node.connections.push(to),
        disconnect() {},
        start(when) {
          node.startedAt = when;
        },
        stop(when) {
          node.stoppedAt = when;
        },
      };
      log.oscillators.push(node);
      return node;
    },
  };
  return { context, log };
}

describe('описание звуков', () => {
  test('настройка звука хранится в localStorage под ключом sound', () => {
    assert.equal(STORAGE_FIELDS.SOUND, 'sound');
  });

  test('у каждого эффекта есть определение, а константы заморожены', () => {
    assert.ok(Object.isFrozen(SOUND_EFFECTS));
    assert.ok(Object.isFrozen(SOUND_DEFINITIONS));
    assert.deepEqual(Object.keys(SOUND_DEFINITIONS).sort(), Object.values(SOUND_EFFECTS).sort());
    assert.ok(SOUND_MASTER_VOLUME > 0 && SOUND_MASTER_VOLUME <= 1);
  });

  test('ноты каждого эффекта лежат в допустимых пределах', () => {
    const waves = ['sine', 'triangle', 'square', 'sawtooth'];
    for (const [name, notes] of Object.entries(SOUND_DEFINITIONS)) {
      assert.ok(notes.length > 0, `${name}: нет нот`);
      for (const { freq, start, duration, gain, type, glideTo } of notes) {
        assert.ok(freq >= 20 && freq <= 20000, `${name}: частота ${freq}`);
        assert.ok(start >= 0, `${name}: начало ${start}`);
        assert.ok(duration > 0 && duration <= 1, `${name}: длительность ${duration}`);
        assert.ok(gain > 0 && gain <= 1, `${name}: громкость ${gain}`);
        assert.ok(waves.includes(type), `${name}: форма волны ${type}`);
        if (glideTo !== undefined) assert.ok(glideTo >= 20 && glideTo <= 20000, `${name}: glideTo`);
      }
      const total = Math.max(...notes.map((n) => n.start + n.duration));
      assert.ok(total <= 1.2, `${name}: эффект слишком длинный (${total} с)`);
    }
  });
});

describe('проигрывание', () => {
  test('звук выключен: ничего не играет и аудиоконтекст даже не создаётся', () => {
    let created = 0;
    const sound = createSoundService({
      isEnabled: () => false,
      createContext: () => {
        created += 1;
        return fakeAudio().context;
      },
    });
    assert.equal(sound.play(SOUND_EFFECTS.CORRECT), false);
    sound.unlock();
    assert.equal(created, 0);
  });

  test('звук включён: каждая нота — отдельный осциллятор, запущенный и остановленный', () => {
    const { context, log } = fakeAudio();
    const sound = createSoundService({ createContext: () => context });

    assert.equal(sound.play(SOUND_EFFECTS.CORRECT), true);

    const notes = SOUND_DEFINITIONS[SOUND_EFFECTS.CORRECT];
    assert.equal(log.oscillators.length, notes.length);
    log.oscillators.forEach((osc, index) => {
      const { freq, start, duration, type } = notes[index];
      assert.equal(osc.type, type);
      assert.equal(osc.startedAt, context.currentTime + start);
      assert.ok(osc.stoppedAt > osc.startedAt + duration - 1e-9);
      assert.deepEqual(osc.frequency.calls[0], ['set', freq, context.currentTime + start]);
    });
  });

  test('все осцилляторы идут через общий регулятор громкости на выход', () => {
    const { context, log } = fakeAudio();
    const sound = createSoundService({ createContext: () => context });
    sound.play(SOUND_EFFECTS.PAGE);

    const master = log.gains[0];
    assert.equal(master.gain.value, SOUND_MASTER_VOLUME);
    assert.deepEqual(master.connections, [context.destination]);
    // у каждой ноты свой конверт, подключённый к master
    const envelopes = log.gains.slice(1);
    assert.equal(envelopes.length, log.oscillators.length);
    for (const envelope of envelopes) assert.deepEqual(envelope.connections, [master]);
  });

  test('плавное «скольжение» частоты задаётся только нотам с glideTo', () => {
    const { context, log } = fakeAudio();
    const sound = createSoundService({ createContext: () => context });
    sound.play(SOUND_EFFECTS.PANEL_OPEN);

    const notes = SOUND_DEFINITIONS[SOUND_EFFECTS.PANEL_OPEN];
    log.oscillators.forEach((osc, index) => {
      const ramps = osc.frequency.calls.filter(([kind]) => kind === 'ramp');
      assert.equal(ramps.length, notes[index].glideTo ? 1 : 0);
    });
  });

  test('настройка «Звук» читается при каждом проигрывании', () => {
    let enabled = true;
    const { context, log } = fakeAudio();
    const sound = createSoundService({ isEnabled: () => enabled, createContext: () => context });

    assert.equal(sound.play(SOUND_EFFECTS.LANGUAGE), true);
    const afterFirst = log.oscillators.length;
    enabled = false;
    assert.equal(sound.play(SOUND_EFFECTS.LANGUAGE), false);
    assert.equal(log.oscillators.length, afterFirst);
    enabled = true;
    assert.equal(sound.play(SOUND_EFFECTS.LANGUAGE), true);
  });

  test('неизвестный эффект игнорируется', () => {
    const { context, log } = fakeAudio();
    const sound = createSoundService({ createContext: () => context });
    assert.equal(sound.play('no-such-effect'), false);
    assert.equal(log.oscillators.length, 0);
  });
});

describe('аудиоконтекст и сбои браузера', () => {
  test('аудиоконтекст создаётся один раз и переиспользуется', () => {
    let created = 0;
    const { context } = fakeAudio();
    const sound = createSoundService({
      createContext: () => {
        created += 1;
        return context;
      },
    });
    sound.play(SOUND_EFFECTS.FONT);
    sound.play(SOUND_EFFECTS.LANGUAGE);
    sound.unlock();
    assert.equal(created, 1);
  });

  test('заснувший контекст (политика автовоспроизведения) «будится»', () => {
    const { context, log } = fakeAudio({ state: 'suspended' });
    const sound = createSoundService({ createContext: () => context });
    sound.play(SOUND_EFFECTS.SHUFFLE);
    assert.equal(log.resumed, 1);

    const second = fakeAudio({ state: 'suspended' });
    createSoundService({ createContext: () => second.context }).unlock();
    assert.equal(second.log.resumed, 1);
  });

  test('браузер без Web Audio или с ошибкой создания контекста не ломает приложение', () => {
    const noAudio = createSoundService({ createContext: () => null });
    assert.equal(noAudio.play(SOUND_EFFECTS.CORRECT), false);
    noAudio.unlock();

    let attempts = 0;
    const throwing = createSoundService({
      createContext: () => {
        attempts += 1;
        throw new Error('NotAllowedError');
      },
    });
    assert.equal(throwing.play(SOUND_EFFECTS.CORRECT), false);
    assert.equal(throwing.play(SOUND_EFFECTS.CORRECT), false);
    assert.equal(attempts, 1, 'после неудачи повторно контекст не создаётся');
  });

  test('сбой во время планирования нот не пробрасывается наружу', (t) => {
    t.mock.method(console, 'warn', () => {});
    const { context } = fakeAudio();
    context.createOscillator = () => {
      throw new Error('boom');
    };
    const sound = createSoundService({ createContext: () => context });
    assert.equal(sound.play(SOUND_EFFECTS.PAGE), false);
  });
});

describe('silentSound (звук по умолчанию там, где его не передали)', () => {
  test('ничего не играет и ничего не требует: play даёт false, unlock безопасен', () => {
    assert.equal(silentSound.play(SOUND_EFFECTS.PAGE), false);
    assert.doesNotThrow(() => silentSound.unlock());
    assert.ok(Object.isFrozen(silentSound));
  });
});
