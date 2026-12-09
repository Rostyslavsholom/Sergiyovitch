---
stableId: article-hidden-amazon-fires
slug: hidden-amazon-fires
title: Як супутники знаходять пожежі, приховані під лісом
description: Слабкий тепловий сигнал може загубитися під кронами. Дослідники
  повертаються до супутникових даних, щоб знайти пропущені осередки.
category: technology
tags:
  - супутники
  - Амазонія
  - пожежі
  - спостереження Землі
coverImage: /media/articles/article-hidden-amazon-fires/cover.webp
coverAlt: Ліс, вирубки й сліди горіння в Амазонії на зображенні Landsat 9 в
  умовних кольорах.
coverWidth: 1600
coverHeight: 900
coverCaption: Landsat 9, 7 жовтня 2026 року; умовні кольори. NASA Earth
  Observatory / Lauren Dauphin, дані USGS. Кадровано.
localPreview: false
reviewReady: false
status: published
factCheckStatus: verified
editorApproved: true
sourceReferences:
  - title: Adam Voiland / NASA Earth Observatory — Hunting for Hidden Fires in the
      Amazon
    url: https://science.nasa.gov/earth/earth-observatory/hunting-for-hidden-fires-in-the-amazon/
  - title: "NASA Earth Observatory / Lauren Dauphin; Landsat: USGS; candidate
      locations: Shane Coffield and Shi Jun Wee; active fires: FIRMS — фото
      обкладинки, NASA editorial/informational media use; кадровано"
    url: https://science.nasa.gov/earth/earth-observatory/hunting-for-hidden-fires-in-the-amazon/
videoLinks: []
featured: false
editorRank: 124.38
assetCredits:
  - file: cover.webp
    credit: "NASA Earth Observatory / Lauren Dauphin; Landsat: USGS; candidate
      locations: Shane Coffield and Shi Jun Wee; active fires: FIRMS; NASA
      editorial/informational media use; Кадрування до 16:9, зменшення розміру,
      WebP; зміст і кольори не домальовувалися."
    rightsApproved: true
    generated: false
  - file: cover-960.webp
    credit: "NASA Earth Observatory / Lauren Dauphin; Landsat: USGS; candidate
      locations: Shane Coffield and Shi Jun Wee; active fires: FIRMS; NASA
      editorial/informational media use; Кадрування до 16:9, зменшення розміру,
      WebP; зміст і кольори не домальовувалися."
    rightsApproved: true
    generated: false
  - file: cover-640.webp
    credit: "NASA Earth Observatory / Lauren Dauphin; Landsat: USGS; candidate
      locations: Shane Coffield and Shi Jun Wee; active fires: FIRMS; NASA
      editorial/informational media use; Кадрування до 16:9, зменшення розміру,
      WebP; зміст і кольори не домальовувалися."
    rightsApproved: true
    generated: false
  - file: source-photo.webp
    credit: "NASA Earth Observatory / Lauren Dauphin; Landsat: USGS; candidate
      locations: Shane Coffield and Shi Jun Wee; active fires: FIRMS; NASA
      editorial/informational media use; Зменшення розміру й WebP; без
      кадрування та домальовування."
    rightsApproved: true
    generated: false
  - file: canopy-signal.svg
    credit: Сергійович знає — власна навчальна схема за джерелами статті.
    rightsApproved: true
    generated: false
  - file: candidate-check.svg
    credit: Сергійович знає — власна навчальна схема за джерелами статті.
    rightsApproved: true
    generated: false
  - file: sensor-tradeoff.svg
    credit: Сергійович знає — власна навчальна схема за джерелами статті.
    rightsApproved: true
    generated: false
publishedAt: 2026-12-09
---

На супутниковому зображенні Амазонії ліс схожий на зелене полотно з прямокутниками вирубок. Десь видно дим, десь лишилися темні сліди горіння. Але пожежа може повзти й під кронами, майже не показуючи себе згори. Відсутність яскравої позначки на карті ще не означає, що під деревами нічого не відбувається.

Супутникові системи шукають теплове випромінювання. Прилади реєструють інфрачервоний сигнал, а алгоритми порівнюють його з оточенням і застосовують умови розпізнавання. Так виникає позначка активної пожежі. Її потім можна побачити, наприклад, у NASA FIRMS — системі, яка поширює дані про виявлені осередки.

<figure class="article-visual"><a href="/media/articles/article-hidden-amazon-fires/source-photo.webp" target="_blank" rel="noopener noreferrer" aria-label="Відкрити ілюстрацію у повному розмірі"><img src="/media/articles/article-hidden-amazon-fires/source-photo.webp" alt="Умовнокольорове зображення Landsat із червоними колами виявлень VIIRS та жовтими кандидатами на пожежі в Амазонії." width="1280" height="853" loading="lazy" decoding="async" /></a><figcaption>Поблизу Сантарена, 23 жовтня 2026 року. Червоні кола — стандартні виявлення VIIRS, жовті — кандидати, виділені дослідниками. Умовні кольори. NASA Earth Observatory / Lauren Dauphin; дані USGS, FIRMS, Shane Coffield і Shi Jun Wee. <a href="https://science.nasa.gov/earth/earth-observatory/hunting-for-hidden-fires-in-the-amazon/" target="_blank" rel="noopener noreferrer">Джерело зображення</a>.</figcaption></figure>

## Коли справжній вогонь не проходить поріг

У тропічному лісі між вогнем і сенсором стоїть складна перешкода. Крони послаблюють або закривають сигнал, дим і хмари додають свої обмеження. Невелике горіння біля поверхні може виглядати значно менш виразно, ніж пожежа на відкритому полі. Частина теплових аномалій через це не відповідає всім умовам автоматичного виявлення.

Алгоритм має стримувати й хибні спрацювання. Якщо позначати пожежею кожне ледь тепліше місце, карта заповниться сумнівними сигналами. Обережний поріг допомагає відкидати їх, але має зворотний бік: слабкий справжній осередок теж можна пропустити. Для різних типів поверхні та горіння ця межа працює неоднаково.

<figure class="article-visual article-explainer"><a href="/media/articles/article-hidden-amazon-fires/canopy-signal.svg" target="_blank" rel="noopener noreferrer" aria-label="Відкрити ілюстрацію у повному розмірі"><img src="/media/articles/article-hidden-amazon-fires/canopy-signal.svg" alt="Умовний розріз: вогонь під кронами та послаблений сигнал, який доходить до супутника." width="800" height="600" loading="lazy" decoding="async" /></a><figcaption>Крони можуть послаблювати сигнал від низькоінтенсивного горіння. Умовна схема: відстані й форма потоку не в масштабі.</figcaption></figure>

У матеріалі NASA Earth Observatory за грудень 2026 року описано, як дослідники повторно аналізують дані VIIRS для західної частини бразильського штату Пара. Вони шукають місця з підвищеною яскравісною температурою, які не потрапили до стандартного списку. Такі місця спершу називають кандидатами: це ознаки, які ще потрібно перевірити в контексті.

Наступний крок нагадує зіставлення кількох прозорих карт. Де проходить край вирубки? Яке покриття має ділянка? Чи є поруч уже виявлене горіння? Поєднання цих відомостей дозволяє впевненіше оцінити слабкий сигнал. Одна підозріла точка сама по собі не розповідає, що саме її нагріло і яку територію зачепив вогонь.

<figure class="article-visual article-explainer"><a href="/media/articles/article-hidden-amazon-fires/candidate-check.svg" target="_blank" rel="noopener noreferrer" aria-label="Відкрити ілюстрацію у повному розмірі"><img src="/media/articles/article-hidden-amazon-fires/candidate-check.svg" alt="Схема перевірки кандидата: тепловий сигнал, покриття місцевості й відомі осередки розглядаються разом." width="800" height="600" loading="lazy" decoding="async" /></a><figcaption>Тепловий сигнал зіставляють із покриттям місцевості та відомими осередками. Навчальна схема, не карта реальних пожеж.</figcaption></figure>

У публікації порівнюють знімки тієї самої території за 7 і 23 жовтня 2026 року. Темні сліди горіння на пізнішому зображенні розширилися. Таке зіставлення додає до окремого сигналу ще й історію змін ділянки. А умовні кольори допомагають розрізняти ліс, відкриту землю та вигорілі місця: це спосіб показати супутникові дані, а не звичайна фотографія в кольорах людського зору.

## Різні прилади доповнюють одне одного

VIIRS допомагає стежити за пожежами регулярно. Дані Landsat і Sentinel-2 у наборі HLS показують дрібніші просторові деталі, хоча спостереження повторюються рідше. У зображенні з вищою роздільністю краще видно, як осередок пов’язаний із полем, лісовою межею чи сусідніми ділянками. Велика кількість вимірювань не скасовує потреби розуміти, яку частину місцевості охоплює кожне з них. Для дослідника важливі одночасно частота огляду й докладність картини.

<figure class="article-visual article-explainer"><a href="/media/articles/article-hidden-amazon-fires/sensor-tradeoff.svg" target="_blank" rel="noopener noreferrer" aria-label="Відкрити ілюстрацію у повному розмірі"><img src="/media/articles/article-hidden-amazon-fires/sensor-tradeoff.svg" alt="Умовне порівняння частішого огляду VIIRS і докладніших зображень Landsat та Sentinel-2." width="800" height="600" loading="lazy" decoding="async" /></a><figcaption>У цьому завданні частіший огляд VIIRS доповнюють детальнішими зображеннями Landsat і Sentinel-2. Комірки на схемі умовні, не справжні дані сенсорів.</figcaption></figure>

Позначка на карті також не дорівнює площі пожежі. Сенсор реєструє сигнал у певний момент, а горіння може поширюватися, слабшати чи знову ставати помітним між спостереженнями. Тому кількість точок без відомостей про місце та характер події є неповним описом. Вогонь на пасовищі й під покривом лісу може мати різні наслідки для екосистеми.

Саме заради цієї прихованої частини картини вчені повертаються до даних, які автоматика вже переглянула. Новий аналіз допомагає знаходити додаткові осередки та передавати інформацію колегам у Бразилії. Супутник у цій історії постачає вимірювання, а повніша розповідь про пожежу складається тоді, коли сигнал зіставили з місцем, часом та іншими свідченнями.
