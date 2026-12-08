# Редакції всіх статей і UI/UX — 8 грудня 2026

Гілка випуску: codex/editorial-review-v3, PR #1. Власник погодив публікацію всіх змін командою «Заливай на прод» 2026-12-08. Активні пакети й канонічна бібліотека оновлені; реліз content-inbox/releases/2026-12-08.json. Deployment перевіряється окремо на реальному домені.

## Тексти

Підготовлено 60 змістових редакцій для допитливого читача: конкретні вступи, послідовне пояснення механізму чи історії, зрозумілі переходи. Збережено коректні фактичні абзаци, переписано підводки та пояснення, прибрано повтори. Без продажів, ключових слів для пошуковиків і рекламних закликів. Мінімум 1900 знаків застосовано до основної прози без заголовків, підписів і схем.

Після другого редакторського проходу: **1938–2459 знаків**, у середньому **2108**. Час на сайті розраховується за кількістю слів; це орієнтир, який залежить від темпу читача. Вимогу не замінювали лімітом у 2300 знаків.

Застосовано [humanizer](../.agents/skills/humanizer/SKILL.md) і [content-research-writer](../.agents/skills/content-research-writer/SKILL.md). Джерела, дати першої публікації, stableId, адреси, ілюстрації та їхнє походження збережені. Це редакційна робота з наявною перевіреною бібліотекою; повторного повного вебфактчеку всіх першоджерел не заявляємо.

Нові рукописи зберігаються окремо в content-inbox/revisions/2026-12-08/. Усі мають draft, editorApproved=false і reviewReady=true. Це незмінні знімки рукописів, показаних до погодження; після прямої згоди власника їхній стан схвалення оновлено в manifest.json. Чинні active-пакети та канонічні файли мають published і editorApproved=true. Попередні опубліковані тексти збережені як previous.md. Manifest містить довжини, час та SHA-256 старих і нових версій. Автотест перевіряє всі 60 файлів, мінімум 1900 знаків, збереження джерел/медіа/адрес і незмінність погоджених канонічних файлів.

## UI/UX

Застосовано [ui-ux-pro-max](../.agents/skills/ui-ux-pro-max/SKILL.md) і [web-design-guidelines](../.agents/skills/web-design-guidelines/SKILL.md). Переглянуто головну, каталог, теми, наукову категорію, добірки, збережене, пошук, про проєкт, підтримку, співпрацю, приватність і статтю. 12 маршрутів × 2 ширини × 2 теми = 48 комбінацій; axe-core 4.14.1, Chromium.

| Проблема | Рішення | Стан |
| --- | --- | --- |
| Велика панель оцінювання | Заголовок і 5 зірок; 326 → 89 px на телефоні, −73%, кнопки 44×44 px | Реалізовано в перегляді |
| «Без оцінок» на обкладинках | Приховування без голосів, маленька зірка й бал за наявності | Реалізовано |
| Яскраві кнопки поспіль після статті | Рейтинг → підтримка → наступна історія → другорядна випадкова | Реалізовано |
| Тісні посилання на джерела | Мінімальна висота 28 px, поля та 8 px між пунктами | Виправлено, axe повторно перевірено |
| Наступна історія плюс тематичні рекомендації | Об’єднати в один головний блок наступного читання | Пропозиція для погодження |
| Вступ і фільтри відсувають першу картку каталогу до ≈558 px на телефоні | Скоротити вступ і зробити сортування другорядним | Пропозиція для погодження |
| Список джерел не завжди прив’язаний до конкретної цифри | Додати вибіркові посилання біля ключових тверджень | Подальша редакційна пропозиція |

Наочний HTML-звіт зі знімками до/після: [ui-ux-audit-v3.html](ui-ux-audit-v3.html). Відтворювані вимірювання: [ui-ux-audit-v3-measurements.json](ui-ux-audit-v3-measurements.json) і [reading-ui-verification.json](reading-ui-verification.json). Після виправлення посилань у 48 комбінаціях не виявлено автоматичних порушень, горизонтального переповнення або JS-помилок. Частину контрастів складних скляних фонів axe повертає як incomplete: потрібне ручне вимірювання, повну відповідність усім вимогам доступності не заявляємо.

## Як переглянути

Після npm ci --include=dev запустити node scripts/build-editorial-preview.mjs. Команда збирає окрему копію в work/, показує абсолютний шлях і записує його в work/editorial-v3/preview-path.json. Готову копію обслуговує звичайний сервер проєкту з цим STATIC_ROOT та окремою тестовою БД рейтингу.

- /review/ — пошук серед усіх 60 історій і порівняння редакцій абзац до абзацу.
- /review/ui-audit/ — наочний UI/UX-звіт.
- Звичайні сторінки /articles/.../ — нові чернетки в дизайні сайту з ілюстраціями.

Перегляд має noindex/nofollow. Звичайні production-збірки використовують чинну канонічну бібліотеку. Для цього випуску згоду отримано: усі 60 редакцій перенесені в активні пакети, імпортовані й включені в реліз.

## Перевірки

29 автотестів пройшли; Astro/TypeScript — 0 помилок/попереджень/підказок; production і demo — по 83 сторінки та 60 статей у Pagefind. Імпорт у тимчасовій копії пройшов. Для нових редакцій окремо перевірено всі 60 рукописів, їхній ізольований preview-build і наявність нових вступів на всіх 60 HTTP-сторінках. Додатково пройшли пошук/розгортання порівнянь і автоматична перевірка сторінок погодження на 390 та 1440 px.

## Усі нові редакції

| № | Стаття | Знаки основної прози | Хв читання |
| --- | --- | ---: | ---: |
| 1 | [WD-40: що це насправді і чому він працює?](../content-inbox/revisions/2026-12-08/001-wd40/article.md) | 1983 | 2 |
| 2 | [Чому у восьминога три серця і синя кров?](../content-inbox/revisions/2026-12-08/002-octopus/article.md) | 2327 | 2 |
| 3 | [Чому знайома пісня миттєво повертає тебе в минуле?](../content-inbox/revisions/2026-12-08/003-music-memory/article.md) | 2024 | 2 |
| 4 | [Як роблять розчинну каву?](../content-inbox/revisions/2026-12-08/004-instant-coffee/article.md) | 2080 | 2 |
| 5 | [Чому кришки люків круглі?](../content-inbox/revisions/2026-12-08/005-round-manhole-covers/article.md) | 2047 | 2 |
| 6 | [Навіщо сходинкам ескалатора борозни?](../content-inbox/revisions/2026-12-08/006-escalator-grooves/article.md) | 2036 | 2 |
| 7 | [Чому вода розширюється, коли замерзає?](../content-inbox/revisions/2026-12-08/007-water-freezes-expands/article.md) | 2033 | 2 |
| 8 | [Як заправний пістолет розуміє, що бак повний?](../content-inbox/revisions/2026-12-08/008-fuel-nozzle-shutoff/article.md) | 1988 | 2 |
| 9 | [Навіщо банківським карткам робили випуклі цифри?](../content-inbox/revisions/2026-12-08/009-embossed-bank-cards/article.md) | 2068 | 2 |
| 10 | [Чому автомобільні шини чорні?](../content-inbox/revisions/2026-12-08/010-why-tires-black/article.md) | 2126 | 2 |
| 11 | [Чому ремінь безпеки блокується від різкого руху?](../content-inbox/revisions/2026-12-08/011-seatbelt-locking/article.md) | 1998 | 2 |
| 12 | [Чому море синє?](../content-inbox/revisions/2026-12-08/012-ocean-blue/article.md) | 1962 | 2 |
| 13 | [Чому краплі дощу не розганяються безкінечно?](../content-inbox/revisions/2026-12-08/013-raindrop-falling-speed/article.md) | 2056 | 2 |
| 14 | [Чому морква помаранчева?](../content-inbox/revisions/2026-12-08/014-orange-carrots/article.md) | 2177 | 2 |
| 15 | [Чому нахилилася Пізанська вежа?](../content-inbox/revisions/2026-12-08/015-leaning-tower-pisa/article.md) | 2042 | 2 |
| 16 | [Як мікрохвильовка нагріває їжу?](../content-inbox/revisions/2026-12-08/016-microwave-heating/article.md) | 2155 | 2 |
| 17 | [Як бульбашкова плівка стала упаковкою?](../content-inbox/revisions/2026-12-08/017-bubble-wrap-history/article.md) | 2139 | 2 |
| 18 | [Як QR-код знаходить сам себе на зображенні?](../content-inbox/revisions/2026-12-08/018-qr-code/article.md) | 2102 | 2 |
| 19 | [Що зчитує каса зі штрихкоду?](../content-inbox/revisions/2026-12-08/019-barcode/article.md) | 2237 | 2 |
| 20 | [Чому суперклей так швидко схоплюється?](../content-inbox/revisions/2026-12-08/020-superglue/article.md) | 2022 | 2 |
| 21 | [Чому бджолині стільники шестикутні?](../content-inbox/revisions/2026-12-08/021-hexagonal-honeycomb/article.md) | 2083 | 2 |
| 22 | [Чому швидкість світла є межею?](../content-inbox/revisions/2026-12-08/022-speed-of-light-limit/article.md) | 1964 | 2 |
| 23 | [Як можна побачити чорну діру?](../content-inbox/revisions/2026-12-08/023-black-hole-observation/article.md) | 2193 | 2 |
| 24 | [Що означає «ґрунт живий»?](../content-inbox/revisions/2026-12-08/024-living-soil/article.md) | 2140 | 2 |
| 25 | [Чому ми бачимо обличчя у випадкових речах?](../content-inbox/revisions/2026-12-08/025-pareidolia/article.md) | 2209 | 2 |
| 26 | [Як можна не помітити очевидного?](../content-inbox/revisions/2026-12-08/026-inattentional-blindness/article.md) | 2146 | 2 |
| 27 | [Що приховують історії успіху?](../content-inbox/revisions/2026-12-08/027-survivorship-bias/article.md) | 2136 | 2 |
| 28 | [Чому загальний опис здається написаним саме про тебе?](../content-inbox/revisions/2026-12-08/028-barnum-effect/article.md) | 2225 | 2 |
| 29 | [Чому здається, що всі помітили твою помилку?](../content-inbox/revisions/2026-12-08/029-spotlight-effect/article.md) | 2059 | 2 |
| 30 | [Чому власний голос на записі звучить незвично?](../content-inbox/revisions/2026-12-08/030-recorded-voice/article.md) | 2123 | 2 |
| 31 | [Як ми чуємо своє ім’я серед шуму?](../content-inbox/revisions/2026-12-08/031-cocktail-party-effect/article.md) | 2382 | 2 |
| 32 | [Чому ми охочіше помічаємо докази своєї правоти?](../content-inbox/revisions/2026-12-08/032-confirmation-bias/article.md) | 1973 | 2 |
| 33 | [Звідки взялася розкладка QWERTY?](../content-inbox/revisions/2026-12-08/033-qwerty-keyboard/article.md) | 2321 | 2 |
| 34 | [Чому в літаках заокруглені вікна?](../content-inbox/revisions/2026-12-08/034-airplane-windows/article.md) | 2046 | 2 |
| 35 | [Чому пасажирські літаки часто білі?](../content-inbox/revisions/2026-12-08/035-white-airplanes/article.md) | 2048 | 2 |
| 36 | [Чому їжа в літаку смакує інакше?](../content-inbox/revisions/2026-12-08/036-airplane-food/article.md) | 2047 | 2 |
| 37 | [Що насправді означає октанове число?](../content-inbox/revisions/2026-12-08/037-octane-rating/article.md) | 2003 | 2 |
| 38 | [Де шукати правильний тиск у шинах?](../content-inbox/revisions/2026-12-08/038-tire-pressure/article.md) | 2107 | 2 |
| 39 | [Чи можна обирати антифриз за кольором?](../content-inbox/revisions/2026-12-08/039-antifreeze-color/article.md) | 1999 | 2 |
| 40 | [Коли потрібна рециркуляція повітря в авто?](../content-inbox/revisions/2026-12-08/040-air-recirculation/article.md) | 1990 | 2 |
| 41 | [Чим інверторний кондиціонер відрізняється від звичайного?](../content-inbox/revisions/2026-12-08/041-inverter-air-conditioner/article.md) | 2187 | 2 |
| 42 | [Чому ємність павербанка не дорівнює заряду телефона?](../content-inbox/revisions/2026-12-08/042-powerbank-capacity/article.md) | 2197 | 2 |
| 43 | [Що відбувається, коли телефон заряджається всю ніч?](../content-inbox/revisions/2026-12-08/043-overnight-phone-charging/article.md) | 2171 | 2 |
| 44 | [LiFePO4 та AGM: чим відрізняються акумулятори?](../content-inbox/revisions/2026-12-08/044-lifepo4-agm/article.md) | 2459 | 2 |
| 45 | [Чому «чорна скринька» літака помаранчева?](../content-inbox/revisions/2026-12-08/045-flight-recorder/article.md) | 2025 | 2 |
| 46 | [Чим коричневий цукор відрізняється від білого?](../content-inbox/revisions/2026-12-08/046-brown-white-sugar/article.md) | 2138 | 2 |
| 47 | [Чому гімалайська сіль рожева?](../content-inbox/revisions/2026-12-08/047-pink-salt/article.md) | 2100 | 2 |
| 48 | [Як звичайне мило змиває жир?](../content-inbox/revisions/2026-12-08/048-soap-cleaning/article.md) | 2149 | 2 |
| 49 | [Чому хліб у холодильнику швидше черствіє?](../content-inbox/revisions/2026-12-08/049-bread-fridge/article.md) | 2008 | 2 |
| 50 | [Чи можна мити печериці перед смаженням?](../content-inbox/revisions/2026-12-08/050-mushrooms/article.md) | 2164 | 2 |
| 51 | [Як безпечно розморожувати м’ясо?](../content-inbox/revisions/2026-12-08/051-defrost-meat/article.md) | 2087 | 2 |
| 52 | [Чому сиру курку не радять мити?](../content-inbox/revisions/2026-12-08/052-washing-raw-chicken/article.md) | 2134 | 2 |
| 53 | [Що змінюється, коли воду кип’ятять повторно?](../content-inbox/revisions/2026-12-08/053-reboiling-water/article.md) | 2257 | 2 |
| 54 | [Чому запах є частиною смаку?](../content-inbox/revisions/2026-12-08/054-flavor-and-smell/article.md) | 2232 | 2 |
| 55 | [Як консервування змінило зберігання їжі?](../content-inbox/revisions/2026-12-08/055-food-canning-history/article.md) | 1938 | 2 |
| 56 | [Чи носили вікінги рогаті шоломи?](../content-inbox/revisions/2026-12-08/056-viking-helmets/article.md) | 2117 | 2 |
| 57 | [Клеопатра й піраміди: наскільки великою є історія Єгипту?](../content-inbox/revisions/2026-12-08/057-cleopatra-pyramids/article.md) | 2077 | 2 |
| 58 | [Як відкрили пеніцилін?](../content-inbox/revisions/2026-12-08/058-penicillin-discovery/article.md) | 2067 | 2 |
| 59 | [Як Великий сморід змінив Лондон?](../content-inbox/revisions/2026-12-08/059-great-stink-london/article.md) | 2114 | 2 |
| 60 | [Як досліджують перевезення каменів Стоунхенджа?](../content-inbox/revisions/2026-12-08/060-stonehenge-stones/article.md) | 2038 | 2 |
