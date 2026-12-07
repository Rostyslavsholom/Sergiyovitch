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
---

На упаковці немає надрукованої ціни всередині кожного штрихкоду. У звичайному товарному EAN або UPC насамперед закодований номер, за яким система впізнає товар.

## Код — ключ до запису

Сканер розпізнає послідовність світлих і темних ділянок. Програма отримує ідентифікатор і звертається до бази магазину. Саме там можуть зберігатися назва, актуальна ціна та інші відомості.

Тому той самий запакований товар може мати однаковий код у двох магазинах і різну вартість. Зміна ціни не обов’язково потребує нового друку на кожній заводській упаковці.


<figure class="article-visual" data-editorial-insert="mechanism"><a href="/media/articles/article-barcode/mechanism-01.svg" target="_blank" rel="noopener noreferrer" aria-label="Відкрити схему у повному розмірі"><img src="/media/articles/article-barcode/mechanism-01.svg" alt="Штрихи ведуть до запису в базі. Намальовані штрихи не кодують товар і не призначені для сканування. Ідентифікатор зі штрихкоду дає змогу знайти актуальні дані в системі магазину." width="600" height="500" loading="lazy" /></a><figcaption>Намальовані штрихи не кодують товар і не призначені для сканування. Ідентифікатор зі штрихкоду дає змогу знайти актуальні дані в системі магазину. Натисни на схему, щоб роздивитися її у повному розмірі.</figcaption></figure>

## Чому стандарт важливіший за смужки

Малюнок має бути зрозумілий не лише одному магазину. Системи ідентифікації дозволяють виробнику, складу й касі посилатися на той самий товар. Саме узгоджені правила нумерації та читання зробили штрихкод інструментом великого ланцюга постачання, а не просто зручним способом намалювати цифри.

У червні 1974 року в супермаркеті в Трої, штат Огайо, відбулася відома перша комерційна касова операція з UPC: просканували упаковку жувальної гумки. Цей момент часто представляють як «народження штрихкоду», хоча йому передували роки винаходів, домовленостей і випробувань. Запуск стандарту та поява самої ідеї — не одна дата.

Сканер працює з контрастом і шириною елементів, а не з людським прочитанням цифр під ними. Цифри допомагають людині, зокрема коли символ не зчитується. Пошкоджений друк, блиск упаковки або замалий контраст можуть завадити оптичному етапу, навіть якщо база магазину бездоганна. Надійна каса потребує і придатного символу, і правильного запису про товар.

<figure class="content-diagram article-explainer" data-editorial-insert="schema"><h3>Від символу до суми на касі</h3><ol class="explainer-nodes flow"><li><span class="node-marker" aria-hidden="true">01</span><strong>Сканування</strong><span>Розпізнавання світлих і темних елементів</span></li><li><span class="node-marker" aria-hidden="true">02</span><strong>Ідентифікатор</strong><span>Номер визначає товар у системі</span></li><li><span class="node-marker" aria-hidden="true">03</span><strong>База магазину</strong><span>Повертає назву й актуальну ціну</span></li></ol></figure>


## Є спеціальні випадки

GS1 окремо описує системи для товарів змінної ваги та купонів. У таких кодах можуть бути закладені ціна, вага або вартість знижки. Отже, правило про ідентифікатор не можна механічно переносити на будь-яку етикетку.

Коротке касове «пік» приховує два різні етапи: прочитати символ і знайти пов’язаний із ним запис. Зручність виникає завдяки їхній спільній роботі.
