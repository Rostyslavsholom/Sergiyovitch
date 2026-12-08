---
stableId: article-lifepo4-agm
slug: lifepo4-agm
title: "LiFePO4 та AGM: чим відрізняються акумулятори?"
description: AGM, гель і LiFePO₄ — не три назви тієї самої батареї.
category: technology
tags:
  - lifepo4-agm
  - LiFePO4
  - відрізняються
  - акумулятори
coverImage: /media/articles/article-lifepo4-agm/cover.webp
coverAlt: Два закриті акумуляторні блоки на лабораторному столі; вигляд ілюстративний.
coverWidth: 1600
coverHeight: 900
localPreview: false
reviewReady: false
status: published
factCheckStatus: verified
editorApproved: true
sourceReferences:
  - title: Victron Energy — Gel and AGM Batteries
    url: https://www.victronenergy.com/batteries/gel-and-agm-batteries
  - title: Victron Energy — Lithium Smart Battery Manual
    url: https://www.victronenergy.com/upload/documents/Lithium_Battery_Smart/15958-Manual_Lithium_Smart_Battery-pdf-en.pdf
videoLinks: []
featured: false
editorRank: 16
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

AGM, гель і LiFePO₄ — не три назви тієї самої батареї. Вони описують різні технології, а придатність для резервного живлення залежить ще й від конструкції конкретного виробу.

## Різні способи зберігати енергію

AGM є свинцево-кислотною батареєю, у якій електроліт утримує скловолоконний сепаратор. У гелевих свинцевих батареях електроліт загущений. Отже, AGM не слід називати гелем.

LiFePO₄ — різновид літій-іонної хімії. Такі батареї часто використовують для циклічної роботи, але допустимі струми, глибина розряджання та температури задає виробник.


<figure class="article-visual" data-editorial-insert="mechanism"><a href="/media/articles/article-lifepo4-agm/mechanism-01.svg" target="_blank" rel="noopener noreferrer" aria-label="Відкрити схему у повному розмірі"><img src="/media/articles/article-lifepo4-agm/mechanism-01.svg" alt="Батарея — частина системи. Дві різні технології батарей потребують сумісного заряджання та захисту. Геометрія малюнка не порівнює реальну ємність, масу чи ресурс." width="600" height="500" loading="lazy" /></a><figcaption>Дві різні технології батарей потребують сумісного заряджання та захисту. Геометрія малюнка не порівнює реальну ємність, масу чи ресурс. Натисни на схему, щоб роздивитися її у повному розмірі.</figcaption></figure>

## Чому однакові ампер-години не дають однакового запасу

Число 100 А·год описує заряд, а не енергію без урахування напруги. В умовному порівнянні батарея на 48 В із таким зарядом має вчетверо більший номінальний енергозапас, ніж на 12 В. Але це не означає, що одну можна просто під’єднати замість іншої: інвертор, кабелі та захист повинні відповідати напрузі й струмам системи.

Корисну енергію також обмежують допустима глибина розряджання, температура та режим навантаження. Паспортна ємність визначається за заданих умов випробування. Якщо змінити струм або температуру, доступний запас може відрізнятися. Тому два рекламні написи «100 А·год» без документації майже нічого не говорять про реальний час роботи техніки.

Для LiFePO₄ важливий температурний дозвіл саме на заряджання. Деякі батареї допускають роботу на віддачу енергії за температур, за яких заряджати їх уже не можна; інші мають підігрів або окремий захист. Це хороший приклад того, чому назва хімії не замінює інструкції. Надійне резервне живлення починається зі сумісної системи, а не з одного «найкращого» акумулятора.

<figure class="content-diagram article-explainer" data-editorial-insert="schema"><h3>Що потрібно для оцінки резервного живлення</h3><ol class="explainer-nodes compare"><li><span class="node-marker" aria-hidden="true">01</span><strong>Енергія</strong><span>Ампер-години потрібно поєднати з напругою</span></li><li><span class="node-marker" aria-hidden="true">02</span><strong>Режим</strong><span>Температура, струм і допустимий розряд</span></li><li><span class="node-marker" aria-hidden="true">03</span><strong>Сумісність</strong><span>Батарея, зарядний пристрій, інвертор і захист</span></li></ol></figure>


## Сумісність важливіша за гасло

Зарядний пристрій має відповідати хімії й параметрам батареї. Для літієвої системи потрібне передбачене виробником керування та захист. Свинцеві батареї також мають вимоги до вентиляції й монтажу.

Кількість циклів не можна порівнювати без умов випробувань. І жодну хімію не варто називати безумовно пожежобезпечною. Обирають систему з відомими характеристиками, а не обіцянку «десять років за будь-яких умов».
