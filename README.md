# Сергійович знає

Перегляд редизайну від 13 грудня: гілка `codex/pixel-atlas-web-preview`, напрям «Піксельний атлас». Усі шаблони й обидві теми оновлено для перегляду; чинний production не змінено, 63 опубліковані статті та п’ять окремих чернеток збережені. Звіт і скриншоти — [docs/design-2026-12-13/README.md](docs/design-2026-12-13/README.md). Повторний запуск: npm run build:demo, потім npm start із STATIC_ROOT=dist-demo, окремою БД у work/ і фактичним APP_ORIGIN. Рішення про deployment цього вигляду ще очікується.

Стан 2026-12-09: три пілоти опубліковані через PR #2; production перевірено — 63 статті, БД/сесія рейтингу збережені. У `codex/editorial-queue-and-batch` працює ручний збір NASA/PLOS/eLife та PLOS Search API; черга `editorial/topic-queue.json` (98 тем). Пакети 064–068 — п’ять ілюстрованих чернеток без погодження публікації; ізольований перегляд `node scripts/build-next-batch-preview.mjs`, `/batch/`, `/batch/queue/`. Повний звіт — [docs/content-flow-2026-12-09.md](docs/content-flow-2026-12-09.md). Не імпортувати ці п’ять у production до перегляду власником.

Погоджений етап 2026-12-09: власник командою «давай роби це» дозволив опублікувати три пілоти 061–063 (всього 63), налаштувати ручний збір тем NASA/PLOS/eLife та редакційну чергу й підготувати наступні п’ять чернеток. Це уточнює попередню зупинку перед публікацією пілотів. Наступні п’ять не публікувати без окремого перегляду. Розклад і автоматичну публікацію не вмикати. Попередні 60 текстів не змінювати.


Українська пізнавальна бібліотека на Astro та TypeScript із затвердженим Minimal Liquid Glass дизайном. 63 опубліковані ілюстровані історії, категорії, добірки, пошук Pagefind, закладки, випадковий вибір і підтримка проєкту.

- Репозиторій: [Rostyslavsholom/Sergiyovitch](https://github.com/Rostyslavsholom/Sergiyovitch).
- Публічний сайт: https://assured-coral-deer-16.hostingersite.com/.
- Власник погодив перенесення перемішування, логотипів та рейтингу в main і на Hostinger. Поточний серверний випуск описано в PROJECT_STATUS.md. Нові непогоджені правки готувати в codex/*; main підключений до production.

## Встановлення

Потрібні Git та **Node.js 24.16.0 або новіший 24.x** (`.nvmrc`, `.node-version`). Node 22 не підходить для нового серверного сховища. Платні API, OpenAI API-ключі й окремий сервер БД не потрібні.

```sh
git clone --branch main https://github.com/Rostyslavsholom/Sergiyovitch.git
cd Sergiyovitch
npm ci --include=dev
npm run dev:full
```

Відкрити http://127.0.0.1:4323/. Ця команда запускає Astro і сервер рейтингу; тестові голоси зберігає тільки в `work/dev-ratings/`. `npm run dev` відкриває звичайний Astro на порту 4321 без рейтингового API: читання працює, оцінювання показує повідомлення про недоступність. Пошук Pagefind перевіряти на готовій збірці.

## Готова локальна збірка з рейтингом

```sh
npm run build
npm start
```

Адреса http://127.0.0.1:4322/. Node обслуговує `dist` і `/api/ratings` на одному домені. Голоси записуються в `var/ratings.sqlite`; секрет автоматично створюється поруч у `ratings-secret.key`. Обидва файли приватні, виключені з Git. При потребі скопіювати `.env.example` у `.env` і змінити локальні налаштування. Звичайному запуску копіювання не потрібне.

## Команди перевірки

| Команда | Призначення |
| --- | --- |
| `npm test` | Контент, унікальність, медіа, перемішування, HTTP API, голоси та відновлення БД |
| `npm run check` | Astro і TypeScript |
| `npm run build:demo` | Редакційний перегляд у `dist-demo`, noindex/nofollow |
| `npm run build` | Виробничий `dist`: published, без демо та чернеток |
| `node scripts/verify-build.mjs` | Посилання, медіа та ізоляція чернеток після обох збірок |
| `npm run test:content-pipeline` | Імпорт у тимчасовій копії, без зміни бібліотеки |
| `npm run content:status` | Стан пакетів контенту |
| `npm run content:check -- 001-wd40 --update` | Перевірити пакет без запису |
| `npm run content:import -- 001-wd40 --update` | Явно імпортувати погоджену редакцію |
| `npm run build:hosting` | Перевірка типів і production build із захистом від порожнього каталогу |

CI виконує перевірки в Linux для `main`, гілок `codex/**` і pull request. Це перевірка коду; вона не публікує сайт.

## Архітектура й дані

- `src/content/articles/` — канонічні Markdown/MDX, схема в `src/content.config.ts`.
- `content-inbox/` — 60 активних пакетів, шаблони й інструкція імпорту; `public/media/articles/` — медіа опублікованих статей.
- `src/components/`, `src/layouts/`, `src/styles/` — централізований Liquid Glass інтерфейс.
- `src/lib/`, `src/scripts/` — фільтри, закладки, перемішування і клієнт оцінювання.
- `server/` — Node HTTP API + SQLite; `scripts/ratings-manifest.mjs` формує дозволені ID при збірці.
- `public/brand/`, `design/brand/` — оптимізована лампочка та надані власником оригінали логотипів.
- `src/data/site.ts` — лише погоджені соцмережі й адреси підтримки.

Усі потрібні для збірки вихідні файли, шрифти, статті та активні зображення входять у Git. Особисті DOCX/XLSX, архіви первинних витягів, `work/`, `.env`, ключі, БД і резервні копії залишаються поза репозиторієм. Для роботи з чинним сайтом вони не потрібні. Спільний production-рейтинг працює на Hostinger; його БД та ключ зберігаються окремо від Git і релізів. Локальні тестові голоси на хостинг не переносили.

## Наступні кроки

- [AGENTS.md](AGENTS.md) — правила для наступного Codex.
- [PROJECT_STATUS.md](PROJECT_STATUS.md) — поточний стан і невирішені питання.
- [CLOUD_HANDOFF.md](CLOUD_HANDOFF.md) — робота в Codex Cloud без локального ПК.
- [RATINGS.md](RATINGS.md) — API, сервер, резервування й обмеження анонімного рейтингу.
- [DEPLOYMENT.md](DEPLOYMENT.md) — чинний Node runtime Hostinger та програмне розгортання.
- [content-inbox/README.md](content-inbox/README.md), [EDITORIAL.md](EDITORIAL.md) — контентний процес.

Зміни готувати в окремих гілках. Поточний серверний випуск погоджено та опубліковано. Для подальших випусків перевіряти diff, тести, новий build Hostinger і збереження БД.

## Перегляд редакцій усіх 60 статей

Редакції випуску 2026-12-08 та редакційний звіт: [docs/editorial-review-v3.md](docs/editorial-review-v3.md). Після звичайного `npm ci --include=dev` виконайте:

```sh
node scripts/build-editorial-preview.mjs
```

Команда виведе каталог окремої noindex-збірки та запише шлях у `work/editorial-v3/preview-path.json`. Для перегляду з API передайте цей абсолютний каталог у `STATIC_ROOT`, окремий тестовий `RATINGS_DATABASE_PATH` і запустіть `npm start`. Сторінки: `/review/` — старі й нові тексти, `/review/ui-audit/` — наочний аудит. Власник погодив випуск 2026-12-08; канонічна бібліотека оновлена. Порівняння використовує збережені previous.md і знімки нових рукописів. Ця команда лише відтворює редакційний перегляд і не виконує deployment.

## Три нові ілюстровані пілоти

Після встановлення залежностей: `node scripts/build-pilot-preview.mjs`. Команда створить окрему noindex-збірку з 63 статтями й запише її STATIC_ROOT у work/pilot-articles/preview-path.json. `/pilot/` показує три нові історії. Основна production-бібліотека залишається на 60 погоджених статтях. Пакети, джерела, права й перевірки описані у [docs/illustrated-pilots-2026-12-09.md](docs/illustrated-pilots-2026-12-09.md).
