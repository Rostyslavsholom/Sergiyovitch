---
stableId: article-powerbank-capacity
slug: powerbank-capacity
title: Чому ємність павербанка не дорівнює заряду телефона?
description: Павербанк на 20 000 мА·год не обіцяє п’ять повних заряджань
  телефона на 4 000 мА·год.
category: technology
tags:
  - powerbank-capacity
  - ємність
  - павербанка
  - дорівнює
  - заряду
coverImage: /media/articles/article-powerbank-capacity/cover.webp
coverAlt: Павербанк під’єднаний кабелем до смартфона.
coverWidth: 1600
coverHeight: 900
localPreview: false
reviewReady: false
status: published
factCheckStatus: verified
editorApproved: true
sourceReferences:
  - title: Anker Support — Rated Capacity of Power Banks
    url: https://service.anker.com/uk/article-description/Why-is-the-Rated-Capacity-of-Power-Banks-Lower-Than-Expected
videoLinks: []
featured: false
editorRank: 18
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

На павербанку написано 20 000 мА·год, на батареї телефона — 4 000. Просте ділення обіцяє п’ять заряджань, але на практиці такого результату може не бути. Перед порівнянням потрібно з’ясувати напруги, до яких належать обидва числа.

<figure class="content-diagram article-explainer" data-editorial-insert="schema"><h3>Порівнюємо енергію, а не різні ампер-години</h3><ol class="explainer-nodes flow"><li><span class="node-marker" aria-hidden="true">01</span><strong>Павербанк</strong><span>Умовний запас: 74 Вт·год</span></li><li><span class="node-marker" aria-hidden="true">02</span><strong>Телефон</strong><span>4 А·год × 3,85 В ≈ 15,4 Вт·год</span></li><li><span class="node-marker" aria-hidden="true">03</span><strong>Ідеальна межа</strong><span>74 ÷ 15,4 ≈ 4,8; реально менше</span></li></ol></figure>

## Спершу порівняти енергію

Міліампер-година є одиницею електричного заряду. Для оцінки енергії потрібна ще напруга. Наприклад, 20 А·год за номінальних 3,7 В відповідають приблизно 74 Вт·год. Це розрахунковий приклад, а не характеристика кожної моделі.

Візьмімо павербанк із запасом 74 Вт·год і телефон, батарея якого має 4 А·год за номінальних 3,85 В. Енергія телефонної батареї становитиме приблизно 15,4 Вт·год. В ідеальній системі без втрат відношення запасів було б близько 4,8. У реальному заряджанні результат менший через втрати та роботу самого телефона. Числа тут умовні: вони показують спосіб порівняння, а не прогноз для будь-якої моделі.

Номінальна напруга є зручним наближенням: під час роботи напруга акумулятора змінюється. До того ж пристрій не віддає запас до фізично абсолютного нуля — електроніка має межі відключення. Тому лабораторна вихідна ємність за заданого струму й кількість заряджань у повсякденному використанні є різними характеристиками.

Коли електроніка павербанка змінює напругу, числове значення заряду на виході теж змінюється. Сам перерахунок між напругами не означає втрати енергії. Щоб не заплутатися, можна перевести обидва запаси у ват-години й порівнювати величини одного виду.

Після цього потрібно врахувати вже реальні витрати. Перетворювачі й заряджання працюють не з повною ефективністю, частина енергії переходить у тепло. Якщо телефон під час заряджання показує відео або виконує іншу роботу, енергія витрачається ще й на неї. Через це кількість повних заряджань не є незмінною властивістю лише напису на корпусі павербанка.

<figure data-editorial-insert="visual"><img src="/media/articles/article-powerbank-capacity/diagram-02.svg" alt="Приклад порівняння енергозапасів у ват-годинах" width="800" height="440" loading="lazy" /><figcaption>Умовний розрахунок без втрат. Не прогноз кількості заряджань конкретного пристрою.</figcaption></figure>

У паспорті може бути вказана вихідна ємність за конкретної напруги й умов вимірювання. Це корисніше за універсальне правило «завжди віднімай певний відсоток». Навіть наведені розрахунки залишаються прикладами: номінальна напруга наближена, а електроніка має межі відключення. Уважне читання одиниць дозволяє відділити різницю способів вимірювання від втрат, які справді виникають дорогою від одного акумулятора до іншого.
