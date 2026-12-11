import assert from 'node:assert/strict';
import { beforeEach, describe, test } from 'node:test';
import { SWIPE } from '../../../../src/config/constants.js';
import { dragOffset } from '../../../../src/core/swipe.js';
import { bindSwipeNavigation } from '../../../../src/features/navigation/swipeNavigation.js';
import { createEventTarget } from '../../../helpers/domFakes.js';
import { useGlobals } from '../../../helpers/globals.js';
import { createTrainerSpy } from '../../../helpers/spies.js';

/**
 * Свайп по панели: перелистывание страниц на сенсорных экранах.
 * Панель — имитация с записью анимаций (WAAPI), палец — события touchstart / move / end.
 */

const SCREEN_WIDTH = 400;
const TOTAL_PAGES = 10;
const globals = useGlobals();

let main;
let animations;
let state;
let fadeEnabled;
let reducedMotion;
let trainer;
let calls;
let timestamp;

/** Одно касание: identifier нужен, чтобы отличать пальцы. */
const finger = (x, y, identifier = 1) => ({ clientX: x, clientY: y, identifier });
const emptyTarget = { closest: () => null };

/** Жесты — по шагам: палец опустили, подвигали, отпустили. */
const gesture = {
  start: (x, y, extra = {}) =>
    main.dispatch('touchstart', {
      touches: [finger(x, y)],
      target: emptyTarget,
      timeStamp: (timestamp = 1000),
      ...extra,
    }),
  move: (x, y, extra = {}) => main.dispatch('touchmove', { touches: [finger(x, y)], ...extra }),
  end: (x, y, ms = 200, extra = {}) =>
    main.dispatch('touchend', {
      changedTouches: [finger(x, y)],
      timeStamp: timestamp + ms,
      ...extra,
    }),
};

/** Быстрый горизонтальный жест от (x, 300) на dx пикселей. */
function swipe(dx, { x = 200, dy = 0, ms = 200 } = {}) {
  gesture.start(x, 300);
  gesture.move(x + dx / 2, 300 + dy / 2);
  gesture.end(x + dx, 300 + dy, ms);
}

beforeEach(() => {
  animations = [];
  state = { currentPage: 5 };
  fadeEnabled = false;
  reducedMotion = { matches: false };
  ({ trainer, calls } = createTrainerSpy());

  main = createEventTarget({
    style: {},
    options: {},
    animate(keyframes, options) {
      const animation = {
        keyframes,
        options,
        cancelled: false,
        cancel() {
          animation.cancelled = true;
        },
      };
      animations.push(animation);
      return animation;
    },
  });
  // нужны параметры слушателей: пассивные ли они
  main.addEventListener = (type, handler, options) => {
    main.handlers[type] = handler;
    main.options[type] = options;
  };

  globals.set({
    document: { getElementById: (id) => (id === 'main' ? main : null) },
    window: { innerWidth: SCREEN_WIDTH, matchMedia: () => reducedMotion },
  });
  bindSwipeNavigation(trainer, {
    state,
    totalPages: TOTAL_PAGES,
    isFadeEnabled: () => fadeEnabled,
  });
});

describe('подключение', () => {
  test('слушатели пассивные: прокрутка, двойной тап и ввод ответа работают как раньше', () => {
    assert.deepEqual(Object.keys(main.handlers).sort(), [
      'touchcancel',
      'touchend',
      'touchmove',
      'touchstart',
    ]);
    for (const options of Object.values(main.options)) {
      assert.deepEqual(options, { passive: true });
    }
  });
});

describe('перелистывание без анимации (включён «эффект исчезновения»)', () => {
  beforeEach(() => {
    fadeEnabled = true;
  });

  test('быстрый свайп влево — следующая страница, вправо — предыдущая', () => {
    swipe(-100);
    swipe(100);
    assert.deepEqual(calls, [['goToNextPage'], ['goToPreviousPage']]);
    assert.deepEqual(animations, []);
  });

  test('панель за пальцем не следует и не смещается', () => {
    gesture.start(200, 300);
    gesture.move(120, 300);
    assert.ok(!main.style.transform);
  });

  test('на первой странице вправо и на последней влево — не листает', () => {
    state.currentPage = 1;
    swipe(100);
    state.currentPage = TOTAL_PAGES;
    swipe(-100);
    assert.deepEqual(calls, []);
  });

  test('короткий, медленный и вертикальный жесты — не свайп', () => {
    swipe(-(SWIPE.MIN_DISTANCE_PX - 10));
    swipe(-100, { ms: SWIPE.MAX_DURATION_MS + 100 });
    swipe(-100, { dy: 100 });
    assert.deepEqual(calls, []);
  });
});

describe('какие касания не считаются жестом', () => {
  beforeEach(() => {
    fadeEnabled = true;
  });

  test('начало на поле, кнопке, ссылке и других интерактивных элементах', () => {
    gesture.start(200, 300, { target: { closest: () => ({}) } });
    gesture.end(100, 300);
    assert.deepEqual(calls, []);
  });

  test('начало у самых краёв экрана (там жест «назад/вперёд» принадлежит браузеру)', () => {
    swipe(100, { x: SWIPE.EDGE_GUARD_PX - 1 });
    swipe(-100, { x: SCREEN_WIDTH - SWIPE.EDGE_GUARD_PX + 1 });
    assert.deepEqual(calls, []);
  });

  test('жест начинается не от края: ровно на границе защитной зоны', () => {
    swipe(100, { x: SWIPE.EDGE_GUARD_PX });
    assert.deepEqual(calls, [['goToPreviousPage']]);
  });

  test('два пальца с самого начала', () => {
    main.dispatch('touchstart', {
      touches: [finger(200, 300, 1), finger(250, 300, 2)],
      target: emptyTarget,
      timeStamp: 1000,
    });
    gesture.end(100, 300);
    assert.deepEqual(calls, []);
  });

  test('второй палец во время жеста отменяет его', () => {
    gesture.start(200, 300);
    main.dispatch('touchmove', { touches: [finger(150, 300, 1), finger(250, 300, 2)] });
    gesture.end(100, 300);
    assert.deepEqual(calls, []);
  });

  test('отпустили другой палец — жест не засчитывается', () => {
    gesture.start(200, 300);
    main.dispatch('touchend', { changedTouches: [finger(100, 300, 9)], timeStamp: 1200 });
    assert.deepEqual(calls, []);
  });

  test('отпускание без начала жеста и touchcancel без жеста ничего не делают', () => {
    assert.doesNotThrow(() => {
      gesture.end(100, 300, 200, { changedTouches: [finger(100, 300)], timeStamp: 1200 });
      main.dispatch('touchcancel');
    });
    assert.deepEqual(calls, []);
    assert.deepEqual(animations, []);
  });
});

describe('панель следует за пальцем (анимации включены)', () => {
  test('горизонтальное движение смещает панель с «сопротивлением»', () => {
    gesture.start(200, 300);
    gesture.move(100, 300);

    assert.equal(main.style.transform, `translateX(${dragOffset({ dx: -100, canGo: true })}px)`);
    assert.equal(main.style.willChange, 'transform');
  });

  test('вертикальное движение и мелкое дрожание панель не двигают', () => {
    gesture.start(200, 300);
    gesture.move(200, 400);
    gesture.move(200 + SWIPE.DRAG_SLOP_PX - 1, 300);
    assert.ok(!main.style.transform);
  });

  test('у границы (первая страница, тянем вправо) панель смещается слабее', () => {
    state.currentPage = 1;
    gesture.start(200, 300);
    gesture.move(300, 300);

    const expected = dragOffset({ dx: 100, canGo: false });
    assert.equal(main.style.transform, `translateX(${expected}px)`);
    assert.ok(Math.abs(expected) < Math.abs(dragOffset({ dx: 100, canGo: true })));
  });
});

describe('перелистывание с анимацией', () => {
  test('свайп влево: панель улетает влево, страница меняется только когда улёт закончился', () => {
    gesture.start(200, 300);
    gesture.move(120, 300);
    const dragged = dragOffset({ dx: -80, canGo: true });
    gesture.end(100, 300);

    assert.equal(animations.length, 1);
    const [out] = animations;
    assert.equal(out.keyframes[0].transform, `translateX(${dragged}px)`);
    assert.equal(out.keyframes[1].transform, `translateX(${-SWIPE.FLY_OUT_PX}px)`);
    assert.equal(out.options.duration, SWIPE.OUT_MS);
    assert.equal(main.style.transform, '', 'ручное смещение снято, дальше работает анимация');
    assert.deepEqual(calls, [], 'пока панель улетает, страница прежняя');

    out.onfinish();
    assert.equal(out.cancelled, true, 'fill: forwards снят');
    assert.deepEqual(calls, [['goToNextPage']]);
  });

  test('после улёта новая страница въезжает с противоположной стороны', () => {
    swipe(-100);
    animations[0].onfinish();

    assert.equal(animations.length, 2);
    const [, enter] = animations;
    assert.equal(enter.keyframes[0].transform, `translateX(${SWIPE.ENTER_PX}px)`);
    assert.equal(enter.keyframes[1].transform, 'translateX(0)');
    assert.equal(enter.options.duration, SWIPE.IN_MS);
    assert.equal(enter.options.easing, SWIPE.EASING_SPRING);
  });

  test('свайп вправо: улёт вправо, предыдущая страница въезжает слева', () => {
    swipe(100);
    const [out] = animations;
    assert.equal(out.keyframes[1].transform, `translateX(${SWIPE.FLY_OUT_PX}px)`);

    out.onfinish();
    assert.deepEqual(calls, [['goToPreviousPage']]);
    assert.equal(animations[1].keyframes[0].transform, `translateX(${-SWIPE.ENTER_PX}px)`);
  });

  test('когда новая страница уже въехала, следующее касание анимацию не отменяет', () => {
    swipe(-100);
    animations[0].onfinish();
    const [, enter] = animations;

    enter.onfinish();
    gesture.start(200, 300);
    assert.equal(enter.cancelled, false);
    assert.deepEqual(calls, [['goToNextPage']], 'переход не повторяется');
  });

  test('новое касание во время улёта прерывает его и сразу завершает переход', () => {
    swipe(-100);
    const [out] = animations;
    assert.deepEqual(calls, []);

    gesture.start(200, 300);
    assert.equal(out.cancelled, true);
    assert.deepEqual(calls, [['goToNextPage']]);
  });
});

describe('панель возвращается на место с пружиной', () => {
  const springKeyframes = (offset) => [
    { transform: `translateX(${offset}px)` },
    { transform: 'translateX(0)' },
  ];

  test('жест не дотянул до свайпа', () => {
    gesture.start(200, 300);
    gesture.move(170, 300);
    const dragged = dragOffset({ dx: -30, canGo: true });
    gesture.end(170, 300);

    assert.equal(animations.length, 1);
    assert.deepEqual(animations[0].keyframes, springKeyframes(dragged));
    assert.equal(animations[0].options.easing, SWIPE.EASING_SPRING);
    assert.deepEqual(calls, []);
    assert.equal(main.style.transform, '');
  });

  test('дальше страниц нет: свайп распознан, но панель пружинит назад', () => {
    state.currentPage = 1;
    gesture.start(200, 300);
    gesture.move(260, 300);
    gesture.end(300, 300);

    assert.deepEqual(calls, []);
    assert.equal(animations.length, 1);
    assert.deepEqual(animations[0].keyframes[1], { transform: 'translateX(0)' });
  });

  test('touchcancel во время перетаскивания возвращает панель', () => {
    gesture.start(200, 300);
    gesture.move(120, 300);
    main.dispatch('touchcancel');

    assert.equal(animations.length, 1);
    assert.equal(main.style.transform, '');
    assert.deepEqual(calls, []);
  });

  test('второй палец во время перетаскивания тоже возвращает панель', () => {
    gesture.start(200, 300);
    gesture.move(120, 300);
    main.dispatch('touchmove', { touches: [finger(120, 300, 1), finger(300, 300, 2)] });

    assert.equal(animations.length, 1);
    gesture.end(120, 300);
    assert.deepEqual(calls, []);
  });

  test('когда пружина закончилась, следующее касание её уже не отменяет', () => {
    gesture.start(200, 300);
    gesture.move(170, 300);
    gesture.end(170, 300);
    const [back] = animations;

    back.onfinish();
    gesture.start(200, 300);
    assert.equal(back.cancelled, false);
  });

  test('жест без перетаскивания (панель не двигалась) пружину не запускает', () => {
    gesture.start(200, 300);
    gesture.end(190, 300);
    assert.deepEqual(animations, []);
  });
});

describe('когда анимации отключены', () => {
  test('prefers-reduced-motion: страница меняется сразу, без анимации и смещения', () => {
    reducedMotion.matches = true;
    swipe(-100);
    assert.deepEqual(calls, [['goToNextPage']]);
    assert.deepEqual(animations, []);
  });

  test('браузер без Web Animations API (нет panel.animate)', () => {
    main.animate = undefined;
    swipe(100);
    assert.deepEqual(calls, [['goToPreviousPage']]);
  });

  test('настройки читаются в момент жеста: эффект исчезновения можно включить на лету', () => {
    swipe(-100);
    animations[0].onfinish(); // первый переход выполнен с анимацией
    const animated = animations.length;
    assert.deepEqual(calls, [['goToNextPage']]);

    fadeEnabled = true;
    swipe(-100);
    assert.equal(animations.length, animated, 'новых анимаций нет');
    assert.deepEqual(calls, [['goToNextPage'], ['goToNextPage']]);
  });
});
