---
stableId: article-powerbank-capacity
slug: powerbank-capacity
title: Чому ємність павербанка не дорівнює заряду телефона?
description: Павербанк на 20 000 мА·год не обіцяє п’ять повних заряджань телефона на 4 000 мА·год.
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
---

Павербанк на 20 000 мА·год не обіцяє п’ять повних заряджань телефона на 4 000 мА·год. Спершу потрібно з’ясувати, за якої напруги вказані ці ємності.

## Порівнюй енергію

Міліампер-година є одиницею електричного заряду. Для оцінки енергії потрібна ще напруга. Наприклад, 20 А·год за номінальних 3,7 В відповідають приблизно 74 Вт·год. Це розрахунковий приклад, а не характеристика кожної моделі.

Якщо ту саму енергію передавати за 5 В, числове значення в ампер-годинах буде іншим. Саме перетворення одиниць ще не є втратою енергії.


## Порахуймо один умовний приклад

Візьмімо павербанк із запасом 74 Вт·год і телефон, батарея якого має 4 А·год за номінальних 3,85 В. Енергія телефонної батареї становитиме приблизно 15,4 Вт·год. В ідеальній системі без втрат відношення запасів було б близько 4,8. У реальному заряджанні результат менший через втрати та роботу самого телефона. Числа тут умовні: вони показують спосіб порівняння, а не прогноз для будь-якої моделі.

Помилка виникає, коли вихідні ампер-години за 5 В знову ділять на ампер-години батареї телефона за іншої напруги. Перерахунок на стороні USB ще не зробив одиниці однаковими для такого ділення. Ват-години дозволяють порівнювати саме енергію на обох ділянках і не враховувати перетворення двічі.

Номінальна напруга є зручним наближенням: під час роботи напруга акумулятора змінюється. До того ж пристрій не віддає запас до фізично абсолютного нуля — електроніка має межі відключення. Тому лабораторна вихідна ємність за заданого струму й кількість заряджань у повсякденному використанні є різними характеристиками.

<figure class="content-diagram article-explainer" data-editorial-insert="schema"><h3>Порівнюємо енергію, а не різні ампер-години</h3><ol class="explainer-nodes flow"><li><span class="node-marker" aria-hidden="true">01</span><strong>Павербанк</strong><span>Умовний запас: 74 Вт·год</span></li><li><span class="node-marker" aria-hidden="true">02</span><strong>Телефон</strong><span>4 А·год × 3,85 В ≈ 15,4 Вт·год</span></li><li><span class="node-marker" aria-hidden="true">03</span><strong>Ідеальна межа</strong><span>74 ÷ 15,4 ≈ 4,8; реально менше</span></li></ol></figure>

<figure data-editorial-insert="visual"><img src="/media/articles/article-powerbank-capacity/diagram-02.svg" alt="Приклад порівняння енергозапасів у ват-годинах" width="800" height="440" loading="lazy" /><figcaption>Умовний розрахунок без втрат. Не прогноз кількості заряджань конкретного пристрою.</figcaption></figure>


## Де є справжні втрати

Перетворювачі, кабель і заряджання акумулятора не працюють із повною ефективністю. Частина енергії переходить у тепло, а телефон під час заряджання також споживає її.

Тому множник «завжди бери 60%» ненадійний. Варто дивитися на ват-години, заявлену вихідну ємність за конкретної напруги та умови вимірювання. І не ділити заряди, виміряні на різних ділянках системи, наче це однакові порції енергії.
