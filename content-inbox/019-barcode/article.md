---
stableId: article-barcode
slug: barcode
title: Що зчитує каса зі штрихкоду?
description: На упаковці немає надрукованої ціни всередині кожного штрихкоду.
category: technology
tags:
  - barcode
  - зчитує
  - штрихкоду
coverImage: /media/articles/article-barcode/cover.webp
coverAlt: Штрихкод на картонній упаковці поряд зі сканером.
coverWidth: 1600
coverHeight: 900
localPreview: false
reviewReady: false
status: published
factCheckStatus: verified
editorApproved: true
sourceReferences:
  - title: GS1 — Are the description and price included in the barcode?
    url: https://support.gs1.org/support/solutions/articles/43000734158-are-the-description-and-price-of-the-item-included-in-the-barcode-
  - title: GS1 US — Brief History, first UPC checkout scan
    url: https://www.multivu.com/players/English/9256251-gs1-us-celebrates-50-year-barcode-scanniversary/docs/50YearsHistoryOverview_1718127304046-1475846059.pdf
videoLinks: []
featured: false
editorRank: 41
assetCredits:
  - file: cover.webp
    credit: Ілюстративне зображення; походження й параметри збережені в images.json.
    rightsApproved: true
    generated: true
    generationTool: built-in image_gen
  - file: cover-640.webp
    credit: Ілюстративне зображення; походження й параметри збережені в images.json.
    rightsApproved: true
    generated: true
    generationTool: built-in image_gen
  - file: cover-960.webp
    credit: Ілюстративне зображення; походження й параметри збережені в images.json.
    rightsApproved: true
    generated: true
    generationTool: built-in image_gen
  - file: mechanism-01.svg
    credit: Власна навчальна схема до пояснення статті; не фотографія, не вимірювання.
    rightsApproved: true
    generated: false
publishedAt: 2026-12-07
updatedAt: 2026-12-08
---

Касир проводить упаковкою повз сканер, лунає коротке «пік», і на екрані з’являються назва та ціна. Здається, ніби всі ці відомості були сховані між чорними смужками. У звичайному товарному EAN або UPC код насамперед передає номер, за яким касова система впізнає продукт.

Саме тому однакова упаковка може коштувати по-різному в сусідніх магазинах. Надрукований код лишається тим самим, а записи про ціну в їхніх системах відрізняються.

<figure class="article-visual" data-editorial-insert="mechanism"><a href="/media/articles/article-barcode/mechanism-01.svg" target="_blank" rel="noopener noreferrer" aria-label="Відкрити схему у повному розмірі"><img src="/media/articles/article-barcode/mechanism-01.svg" alt="Штрихи ведуть до запису в базі. Намальовані штрихи не кодують товар і не призначені для сканування. Ідентифікатор зі штрихкоду дає змогу знайти актуальні дані в системі магазину." width="600" height="500" loading="lazy" /></a><figcaption>Намальовані штрихи не кодують товар і не призначені для сканування. Ідентифікатор зі штрихкоду дає змогу знайти актуальні дані в системі магазину. Натисни на схему, щоб роздивитися її у повному розмірі.</figcaption></figure>

## Від смужок до запису в магазині

Сканер розпізнає послідовність світлих і темних ділянок. Програма отримує ідентифікатор і звертається до бази магазину. Саме там можуть зберігатися назва, актуальна ціна та інші відомості.

Малюнок має бути зрозумілий не лише одному магазину. Системи ідентифікації дозволяють виробнику, складу й касі посилатися на той самий товар. Саме узгоджені правила нумерації та читання зробили штрихкод інструментом великого ланцюга постачання, а не просто зручним способом намалювати цифри.

У червні 1974 року в супермаркеті в Трої, штат Огайо, відбулася відома перша комерційна касова операція з UPC: просканували упаковку жувальної гумки. Цей момент часто представляють як «народження штрихкоду», хоча йому передували роки винаходів, домовленостей і випробувань. Запуск стандарту та поява самої ідеї — не одна дата.

Оптичний і торговельний етапи відбуваються так швидко, що сприймаються одним рухом. Спершу пристрій має розрізнити світлі й темні ділянки та відновити закодований номер. Потім програма використовує його, щоб знайти потрібний запис. Невдалий друк може зламати перший етап, а помилка в базі — другий.

Цифри під смужками потрібні людині. Якщо сканер не прочитав символ через залом або пошкодження, номер можна побачити очима. Машина ж працює з чергуванням елементів і їхньою шириною. Для неї важливо, щоб цей малюнок залишався достатньо контрастним та не спотворювався на упаковці.

<figure class="content-diagram article-explainer" data-editorial-insert="schema"><h3>Від символу до суми на касі</h3><ol class="explainer-nodes flow"><li><span class="node-marker" aria-hidden="true">01</span><strong>Сканування</strong><span>Розпізнавання світлих і темних елементів</span></li><li><span class="node-marker" aria-hidden="true">02</span><strong>Ідентифікатор</strong><span>Номер визначає товар у системі</span></li><li><span class="node-marker" aria-hidden="true">03</span><strong>База магазину</strong><span>Повертає назву й актуальну ціну</span></li></ol></figure>

Ваговий товар і купони можуть використовувати інші правила: у відповідних системах код здатен містити вагу, ціну або величину знижки. Тому пояснення про номер товару стосується конкретного поширеного застосування, а не будь-якої смугастої етикетки. Звичайний штрихкод став повсякденним завдяки великій домовленості: виробник, склад і магазин можуть посилатися на товар однаково, хоч і виконують із ним різну роботу.
