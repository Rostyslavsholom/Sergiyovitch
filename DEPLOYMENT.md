# GitHub → Hostinger

## Погоджений серверний випуск

Власник підтвердив публікацію підготовлених логотипів, перемішування та спільного рейтингу. codex/cloud-ready перенесено в main. Налаштування виконується програмно офіційним Hostinger CLI/API; локальним браузером/комп'ютером власника не керувати. Подальші непогоджені зміни й нові матеріали готувати в окремих гілках.

Static-параметри нижче — історична конфігурація до рейтингу. Серверна конфігурація: Other, Node 24, root `.`, output `.`, build script build:hosting, entry server/start.cjs, npm. Потрібні і dist/, і server/ у релізі. HOST=0.0.0.0, PORT=3000, NODE_ENV=production, NPM_CONFIG_INCLUDE=dev, APP_ORIGIN — публічний HTTPS origin, STATIC_ROOT=dist. RATINGS_DATABASE_PATH — абсолютний приватний шлях у ratings-data поза public_html та hbuilds. Секрет генерується безпосередньо на сервері поруч із БД. Подробиці — [RATINGS.md](RATINGS.md).

Hostinger CLI: hosting nodejs update-build-settings з повним набором параметрів зберігає конфігурацію, але не запускає build. hosting nodejs start-build із source_type=git та чинними owner/repository/branch/installation_uuid запускає випуск. Перевіряти build state, API, HTML і медіа на реальному домені. Якщо після push немає нового build, не вважати код опублікованим: перевірити auto-deployment settings і запустити збірку через API. Конфігурація авторизації CLI приватна, не Git.

## Поточний стан

Репозиторій: https://github.com/Rostyslavsholom/Sergiyovitch, гілка main. Локальна копія залишається робочою. Власник придбав Hostinger та створив сайт https://assured-coral-deer-16.hostingersite.com/. Поточний випуск містить 60 опублікованих матеріалів і погоджені медіа. Для автоматичних оновлень у hPanel має бути ввімкнено auto-deployment гілки main.

Чинний сайт генерує статичні HTML/CSS/JS і локальний пошуковий індекс. Для читання API-ключі та backend не потрібні. У новій гілці рейтинг має окремий Node backend із SQLite: цей runtime ще не підключено до production. Не змінювати тариф і не підключати додаткові платні послуги самостійно.

## Оновлення

1. Вносимо погоджені правки в окремій codex/* гілці локально або у Cloud.
2. Виконуємо тести, перевірки типів, обидві збірки й перевірку складу файлів на приватні дані.
3. Зберігаємо завершену зміну комітом і завантажуємо в робочу гілку. Злиття в origin/main — тільки після підтвердження власника.
4. GitHub Actions перевіряє цей коміт у чистому Linux-середовищі.
5. Після підключення Hostinger його auto-deployment отримує push у main, збирає сайт і застосовує оновлення.

Завершені правки зберігати в робочій гілці; main запускає Hostinger, тому злиття є окремим дозволеним випуском. Постійний файловий синхронізатор на комп'ютері не потрібний. Після погодженого push у main автоматичне розгортання працює й із вимкненим локальним комп'ютером.

Hostinger та GitHub Actions запускаються незалежно; зелений статус Actions сам по собі не є умовою Hostinger. Тому команда збірки хостингу також виконує check. Перший запуск і результат розгортання перевіряються окремо в hPanel.

## Одноразове підключення hPanel

1. Websites → Create site → Web App (назви в локалізованому hPanel можуть відрізнятися).
2. Обрати домен або тимчасовий домен Hostinger.
3. Import your Git repository → Connect with GitHub. Надати Hostinger доступ лише до Rostyslavsholom/Sergiyovitch та вибрати саме наявний репозиторій. Не створювати іншу копію імпортом публічного URL.
4. Перевірити наведені параметри.
5. Перед першим Deploy оформити випуск матеріалів за наступним розділом. Після запуску перевірити Auto-deployment: On, гілку main, журнал успішної збірки та реальний сайт.

| Поле | Значення |
| --- | --- |
| Framework preset | Astro, frontend/static |
| Branch | main |
| Root directory | корінь репозиторію, / або . залежно від поля |
| Build Node version | 24.x |
| Package manager | npm, з devDependencies для збірки |
| Install command, якщо доступна | npm ci --include=dev |
| Build command | npm run build:hosting |
| Output directory | dist |
| Entry file / runtime server | не потрібні для статичного Astro |
| Секретні environment variables | не потрібні |

Не використовувати dist-demo, npm run dev або preview:demo для публічного сайту. Звичайний PHP/HTML Git-імпорт вихідного коду в public_html не збирає Astro. Якщо обраний тариф не має frontend-збірки, доставку готового dist налаштувати окремо після перевірки можливостей.

GitHub/Hostinger власник підтверджує у своєму обліковому записі. Паролі, токени, платіжні дані та резервні коди не надсилати в чат і не додавати в Git. Окремий webhook URL або FTP-пароль для штатного GitHub App підключення не потрібні.

## Випуск матеріалів

Усі 60 матеріалів опубліковані 7 грудня 2026 року за прямим дорученням власника. Реліз і склад пакетів — content-inbox/releases/2026-12-07.json. build:hosting продовжує блокувати випадково порожній каталог. Наступний порядок зберігається для майбутніх випусків.

Під час підготовки першого реального запуску для погоджених статей:

1. В активному content-inbox/NNN-slug/article.md встановити status: published, localPreview: false, editorApproved: true; залишити verified та перевірені джерела.
2. Записати реальну погоджену дату випуску в publishedAt. Не підставляти вигадану дату або дату кожної повторної збірки.
3. Погодити графіку: rightsApproved: true у відповідних assetCredits; зберегти правдиве походження та generated. Згенеровані сцени не вважати документальними знімками.
4. Для кожного пакета виконати npm run content:check -- NNN-slug --update, потім npm run content:import -- NNN-slug --update. Імпортер перенесе канонічний текст і тільки опубліковані медіа в public/media/articles/.
5. Оновити перевірки, що фіксують поточний чернетковий стан: tests/library.test.mjs, tests/pilot-content.test.mjs, scripts/verify-build.mjs. Зберегти перевірки обсягу, 60 різних тем, джерел та ізоляції майбутніх draft. verify-build перевіряє побайтове збереження медіа published та відсутність медіа draft у production.
6. Виконати всі перевірки, переглянути production, додати домен до фінальних SEO-налаштувань та завантажити коміт.

Не обходити перевірку випуску деморежимом на хостингу. Подальші нові draft мають залишатися прихованими.

## Пошта кавових замовлень

У налаштуваннях сайту на Hostinger додайте `ORDER_EMAIL_TO` з адресою Gmail власника, `ORDER_EMAIL_APP_PASSWORD` з [паролем додатка Google](https://myaccount.google.com/apppasswords) та `COFFEE_REQUESTS_ENABLED=true`. Пароль вводьте в захищених змінних хостингу. Після перезапуску перевірте `GET /api/coffee-interest`. Значення `available: true` означає, що форми передзамовлення й вступу до клубу можуть працювати з Gmail. Доставку в скриньку підтвердьте тестовою заявкою з публічного сайту.

Заявки зберігаються у приватній базі `coffee-interest.sqlite` поруч із базою оцінок і надходять власникові листом. Приватний перегляд зберігає тестові заявки в окремій базі `coffee-interest-demo.sqlite` й працює без Gmail.

## Відкат

Не застосовувати force push для звичайних оновлень. При проблемі створити коміт, що скасовує конкретну зміну, та завантажити його в main. Hostinger розгорне виправлення тим самим шляхом. Перед скасуванням перевірити новіші залежні зміни.

## Офіційні інструкції

- [Hostinger: Node.js Web App, Astro frontend, збірка й auto-deployment](https://www.hostinger.com/support/how-to-deploy-a-nodejs-website-in-hostinger/).
- [Astro: Hostinger та статичний dist](https://docs.astro.build/en/guides/deploy/hostinger/).

Можливості тарифів та інтерфейс можуть змінюватися; параметри звірено з офіційними інструкціями під час підготовки репозиторію.
