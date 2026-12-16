---
stableId: article-electronic-paper-memory
slug: electronic-paper-memory
title: Чому електронна книжка пам’ятає сторінку без живлення
description: В електронному папері рухаються частинки пігменту. Поле змінює зображення, а утримувати його допомагає бістабільність.
category: technology
tags:
  - екрани
  - фізика
  - електроніка
coverImage: /media/articles/article-electronic-paper-memory/cover.webp
coverAlt: Дисплей електронного паперу з розкладом автобусів на зупинці Church у Петуорті, Англія; ілюстративне фото.
coverWidth: 1600
coverHeight: 900
coverCaption: "Фото: Andy Li / Wikimedia Commons, CC0. Кадрування до 16:9, масштабування й WebP; без домальовування."
localPreview: false
reviewReady: false
status: published
factCheckStatus: verified
editorApproved: true
sourceReferences:
  - title: "E Ink: How It Works, будова електрофоретичного дисплея"
    url: https://www.eink.com/tech/detail/How_it_works
  - title: "E Ink: Benefits, бістабільність і відбиття світла"
    url: https://www.eink.com/tech/detail/Benefits
  - title: "Andy Li: фото обкладинки, CC0"
    url: https://commons.wikimedia.org/wiki/File:E-paper_display_at_bus_stop_(Church,_Petworth)_2026-03-03.jpg
  - title: "Ліцензія фото обкладинки: CC0"
    url: http://creativecommons.org/publicdomain/zero/1.0/deed.en
videoLinks: []
featured: false
editorRank: 124.34
assetCredits:
  - file: cover.webp
    credit: Andy Li; CC0; Кадрування до 16:9, масштабування й WebP; без домальовування.
    rightsApproved: true
    generated: false
  - file: cover-960.webp
    credit: Andy Li; CC0; Кадрування до 16:9, масштабування й WebP; без домальовування.
    rightsApproved: true
    generated: false
  - file: cover-640.webp
    credit: Andy Li; CC0; Кадрування до 16:9, масштабування й WebP; без домальовування.
    rightsApproved: true
    generated: false
  - file: source-photo.webp
    credit: Siarhei V; CC BY-SA 4.0; Масштабування й WebP; без домальовування.
    rightsApproved: true
    generated: false
  - file: pigment-motion.svg
    credit: Сергійович знає; Project-owned original explanatory diagram; Власна програмна навчальна схема; умовні розміри, не вимірювання.
    rightsApproved: true
    generated: false
  - file: hold-or-refresh.svg
    credit: Сергійович знає; Project-owned original explanatory diagram; Власна програмна навчальна схема; умовні розміри, не вимірювання.
    rightsApproved: true
    generated: false
  - file: reflected-light.svg
    credit: Сергійович знає; Project-owned original explanatory diagram; Власна програмна навчальна схема; умовні розміри, не вимірювання.
    rightsApproved: true
    generated: false
publishedAt: 2026-12-16
---

Електронна книжка розрядилася, а обкладинка на екрані залишилася. Ти натискаєш кнопку живлення й чекаєш, але напис не змінюється. За виглядом сторінки й справді не завжди можна визначити, чи працює пристрій. В електронному папері зображення створюють частинки пігменту. Після вимкнення вони можуть залишатися там, куди їх востаннє пересунула електроніка.

<figure class="article-visual"><a href="/media/articles/article-electronic-paper-memory/source-photo.webp" target="_blank" rel="noopener noreferrer" aria-label="Відкрити ілюстрацію у повному розмірі"><img src="/media/articles/article-electronic-paper-memory/source-photo.webp" alt="Окремий модуль електронного паперу зі світлою поверхнею без тексту. Приклад фізичної панелі, яку можна вбудувати в пристрій." width="1440" height="599" loading="lazy" decoding="async" /></a><figcaption>Окремий модуль електронного паперу зі світлою поверхнею без тексту. Приклад фізичної панелі, яку можна вбудувати в пристрій. Фото: Siarhei V / Wikimedia Commons, CC BY-SA 4.0. <a href="https://commons.wikimedia.org/wiki/File:Electronic_paper_display_of_a_Hanshow_Nebular_Pro_437Q-N.jpg" target="_blank" rel="noopener noreferrer">Джерело зображення</a>. <a href="https://creativecommons.org/licenses/by-sa/4.0" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>.</figcaption></figure>

## Як частинка фарби стає пікселем

Одна з найпоширеніших чорно-білих конструкцій має крихітні капсули з прозорою рідиною. У ній містяться частинки різних кольорів, які несуть протилежні електричні заряди. Під кожною керованою ділянкою є електрод. Коли між ним і прозорою верхньою частиною екрана виникає електричне поле, воно пересуває пігменти. Якщо білий опиниться ближче до читача, ділянка виглядатиме світлою. Якщо зверху збереться чорний, темною.

<figure class="article-visual article-explainer"><a href="/media/articles/article-electronic-paper-memory/pigment-motion.svg" target="_blank" rel="noopener noreferrer" aria-label="Відкрити ілюстрацію у повному розмірі"><img src="/media/articles/article-electronic-paper-memory/pigment-motion.svg" alt="Умовна двочастинкова система: електричне поле переміщує світлий і темний пігменти. Знаки зарядів не наведено: реалізації відрізняються." width="800" height="600" loading="lazy" decoding="async" /></a><figcaption>Умовна двочастинкова система: електричне поле переміщує світлий і темний пігменти. Знаки зарядів не наведено: реалізації відрізняються.</figcaption></figure>

Літера на сторінці складається з багатьох таких ділянок. Частинки не мандрують через увесь екран, щоб намалювати слово. Контролер змінює їхній розподіл локально. На зображенні, де більше чорних складників пігменту видно в одному місці, воно відбиває менше світла. Різні співвідношення пігменту дають проміжні відтінки.

Піксель має кілька придатних для читання станів. Найпростіший приклад — світлий і темний. Коли поле прибирають, пігмент не мусить негайно повернутися в початкове положення. Тому на екрані залишається картинка навіть після від’єднання живлення. Виробник називає цю властивість бістабільністю.

## За що читанка все-таки витрачає заряд

Для перегортання сторінки контролер подає серію імпульсів, які переміщують частинки. Після зміни вмісту у швидкому режимі іноді ледь видно відбиток попереднього тексту. Під час повного оновлення екран на мить може мигнути чорним або білим. Так контролер перезадає стан пігменту на всій площі, щоб прибрати залишкове зображення. Для швидких дій і чистої нової сторінки різні моделі обирають різні режими.

<figure class="article-visual article-explainer"><a href="/media/articles/article-electronic-paper-memory/hold-or-refresh.svg" target="_blank" rel="noopener noreferrer" aria-label="Відкрити ілюстрацію у повному розмірі"><img src="/media/articles/article-electronic-paper-memory/hold-or-refresh.svg" alt="Бістабільний екран зберігає зображення без підтримувального живлення. Енергія потрібна для зміни зображення; інші частини пристрою мають власне споживання." width="800" height="600" loading="lazy" decoding="async" /></a><figcaption>Бістабільний екран зберігає зображення без підтримувального живлення. Енергія потрібна для зміни зображення; інші частини пристрою мають власне споживання.</figcaption></figure>

Решта пристрою живе за звичайними правилами. Процесор відкриває файл, пам’ять тримає потрібні дані, а модуль бездротового зв’язку може завантажувати книжку. Коли ти гортаєш швидко чи часто шукаєш слова, екран оновлюється більше разів. Коли пристрій ще й синхронізує бібліотеку, є окремі витрати енергії. Тому дві читанки з тією самою технологією дисплея можуть мати різну тривалість роботи.

Нерухомий цінник у крамниці показує інший режим використання. Ціну можна оновити один раз, а читати її впродовж дня будуть сотні людей. Схожа перевага є у розкладу на зупинці. Проте якщо розклад потребує вечірнього освітлення або обладнання постійно обмінюється даними з мережею, сам екран становить лише частину витрат.

## Чому сторінку видно на сонці

Білий папір повертає до читача світло, яке впало на нього. Чорно-білий електронний папір працює подібно. У сонячний день у нього є потужне зовнішнє джерело світла. У темряві на відбивному екрані нічого не видно, навіть якщо пігмент зберіг зображення.

<figure class="article-visual article-explainer"><a href="/media/articles/article-electronic-paper-memory/reflected-light.svg" target="_blank" rel="noopener noreferrer" aria-label="Відкрити ілюстрацію у повному розмірі"><img src="/media/articles/article-electronic-paper-memory/reflected-light.svg" alt="Електронний папір відбиває зовнішнє світло. За наявності підсвічування окремі світлодіоди теж споживають енергію." width="800" height="600" loading="lazy" decoding="async" /></a><figcaption>Електронний папір відбиває зовнішнє світло. За наявності підсвічування окремі світлодіоди теж споживають енергію.</figcaption></figure>

Чимало читанок мають власне переднє освітлення. Світлодіоди біля краю й тонкий світловод спрямовують світло на шар із пігментом. Видима сторінка складається з того, що цей шар відбив. Вимкни підсвічування у світлій кімнаті — текст залишиться тим самим. Вимкни його в темряві — зникне світло, а не заданий пігментом візерунок.

На кольорових екранах спосіб отримати відтінки залежить від конструкції. Деякі додають кольоровий фільтр поверх чорно-білого шару, інші керують кількома пігментами в кожній ділянці. Наприклад, E Ink описує цінники з додатковими червоними й жовтими частинками в мікрокомірках. Тож назва «електронний папір» охоплює екрани, які різняться способом передавати колір і швидкістю зміни картинки. Перше, що видно після вимкнення, — лише останній стан того екрана, який стоїть перед тобою.
