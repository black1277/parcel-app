# Тесты

Запуск: `npm test` (встроенный `node --test`, зависимости не нужны).
Покрытие: `node --test --experimental-test-coverage --test-coverage-include='src/**' --test-coverage-include='scripts/**' --test-coverage-exclude='src/data/**' "tests/unit/**/*.test.js"`

## Структура

`tests/unit/` повторяет структуру проекта: тест лежит там же, где код, который он проверяет.

| Папка | Что проверяет |
| --- | --- |
| `app/` | сборка приложения целиком (`bootstrap`) и точка входа (`main`) |
| `config/` | константы: формат localStorage, значения по умолчанию, тексты |
| `core/` | чистая логика без DOM |
| `data/` | корректность данных (страницы с предложениями и шаблонами) |
| `services/` | звук, озвучивание, хранилище |
| `state/` | состояние приложения |
| `ui/` | отрисовка (views) |
| `features/` | поведение: тренажёр, строка ответа, навигация, настройки, звук |
| `pwa/` | регистрация и работа service worker |
| `scripts/` | сборка service worker (функции и команда) |
| `static/` | CSS, разметка index.html, манифест — проверки «по тексту» |

## Общие помощники (`tests/helpers/`)

| Файл | Что даёт |
| --- | --- |
| `globals.js` | `useGlobals()` — подмена `document`, `window`, `location`… с автоматическим возвратом после теста |
| `domFakes.js` | `stub`, `createEventTarget`, `createPanel`, `createRowFake`, `fakeCreateElement`, `outsideTarget` |
| `classList.js` | `createClassList()` — имитация `element.classList` |
| `storage.js` | `createMemoryStorage()` (с журналом записей `writes`), `storageWith()` |
| `trainerHarness.js` | `useTrainerDom()` и `startTrainer()` — стенд для тестов контроллера тренажёра |
| `files.js` | `readProjectFile`, `listFiles`, разбор CSS (`parseCssRules`, `findRuleBody`, `pixels`) |
| `spies.js` | `createTrainerSpy()` (журнал вызовов тренажёра), `createSoundSpy()`, `createEvent()` с записью `preventDefault` |
| `appDom.js` | `useAppDom()` — окружение «приложение целиком» для тестов `bootstrap` и `main` |
| `tempDir.js` | `useTempDirs()` — временные папки, которые удаляются сами; `makeDist()` — папка «как после сборки» |

Правило: заглушка, нужная двум и более тестам, живёт в `helpers/`; заглушка под один тест — в самом тесте.
