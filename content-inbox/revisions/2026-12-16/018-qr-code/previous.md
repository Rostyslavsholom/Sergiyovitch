---
stableId: article-qr-code
slug: qr-code
title: Як QR-код знаходить сам себе на зображенні?
description: Наведи камеру на QR-код під кутом — і вона часто все одно його розпізнає.
category: technology
tags:
  - qr-code
  - QR-код
  - знаходить
  - зображенні
coverImage: /media/articles/article-qr-code/cover.webp
coverAlt: Смартфон біля паперового QR-коду на столі; код є ілюстративним.
coverWidth: 1600
coverHeight: 900
localPreview: false
reviewReady: false
status: published
factCheckStatus: verified
editorApproved: true
sourceReferences:
  - title: DENSO WAVE — QR Code structure
    url: https://www.qrcode.com/en/howto/code.html
  - title: GS1 — 2D Barcodes at Retail Point-of-Sale
    url: https://ref.gs1.org/guidelines/2d-in-retail/1.1.0/
  - title: DENSO WAVE — History of QR Code
    url: https://www.qrcode.com/en/history/
videoLinks: []
featured: false
editorRank: 42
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
  - file: diagram-02.svg
    credit: Пояснювальна схема, створена для цієї статті програмно.
    rightsApproved: true
    generated: false
publishedAt: 2026-12-07
updatedAt: 2026-12-08
---

Наліпка з QR-кодом може лежати боком, бути нахиленою або займати лише частину кадру. Камера часто знаходить її за мить. Перш ніж читати дрібні чорні й білі комірки, програмі треба зрозуміти, де код починається і як повернутий.

Для цього у звичайного QR-коду є три великі квадратні мітки. Їхній характерний візерунок відрізняється від інформаційних клітинок і допомагає виділити символ серед навколишніх деталей.

<figure class="content-diagram article-explainer" data-editorial-insert="schema"><h3>Службові елементи й дані мають різні задачі</h3><ol class="explainer-nodes flow"><li><span class="node-marker" aria-hidden="true">01</span><strong>Кутові мітки</strong><span>Знайти символ і його орієнтацію</span></li><li><span class="node-marker" aria-hidden="true">02</span><strong>Сітка</strong><span>Визначити розташування дрібних комірок</span></li><li><span class="node-marker" aria-hidden="true">03</span><strong>Дані й корекція</strong><span>Прочитати повідомлення та виправити частину помилок</span></li></ol></figure>

## Три квадрати задають орієнтацію

Мітки мають характерний візерунок темних і світлих ділянок. Програма шукає його на зображенні, визначає положення символу та його орієнтацію. Далі вона встановлює сітку дрібних комірок і читає закодовані дані.

Інформація розміщується у двох вимірах. Тому квадратний символ може містити більше даних, ніж короткий лінійний код схожого розміру. Порожня рамка довкола допомагає відділити його від фону.

QR означає Quick Response — швидке реагування. DENSO представила цю технологію у 1994 році для задач виробничого обліку. Деталь або упаковку потрібно було швидко впізнавати, навіть коли символ повернутий або навколо багато інших зображень. Звідси увага не лише до місткості, а й до пошуку коду в кадрі.

Після пошуку кутів сканер визначає сітку, за якою треба читати дрібні комірки. Додаткові службові елементи підказують її крок і допомагають працювати зі спотвореннями. Порожня рамка довкола залишає місце, де код можна відділити від фону. Тому декоративні написи впритул до символу можуть ускладнити зчитування.

У коді може бути вебадреса, але надруковані комірки не містять усю сторінку за нею. Камера спершу відновлює адресу, а вже потім браузер звертається до сайту. Через це кафе може змінити меню на сторінці, залишивши ту саму наліпку на столі. Надрукований символ незмінний, а документ, до якого він веде, — ні.

<figure data-editorial-insert="visual"><img src="/media/articles/article-qr-code/diagram-02.svg" alt="Три кутові орієнтири QR-коду" width="800" height="440" loading="lazy" /><figcaption>Навчальна схема службових міток. Малюнок не містить закодованого повідомлення й не призначений для сканування.</figcaption></figure>

Дані корекції допомагають відновлювати частину пошкодженої інформації, проте довільно закрити будь-який шматок коду не вийде. Важливі розташування дефекту, якість друку та знімка. Особливо прикро втратити чіткість орієнтирів: тоді сканеру складніше навіть почати читання. Три великі квадрати працюють як домовленість із камерою про те, де й у якому порядку шукати дані.
