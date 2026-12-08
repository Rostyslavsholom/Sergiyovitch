# Звіт про встановлення Agent Skills

Дата: 2026-12-07. Проєкт: «Сергійович знає». Гілка: `codex/install-agent-skills`, створена від `codex/cloud-ready` (`57c8445`).

Встановлено рівно 16 запитаних скілів у `.agents/skills`. Реальний механізм Codex `app-server → skills/list` з `forceReload: true` розпізнав усі 16 зі `scope: repo`, `enabled: true`, без помилок. Перевірка не створювала чатів і не запускала модель.

## Результати

| Скіл | Офіційне джерело | Результат |
| --- | --- | --- |
| ui-ux-pro-max | [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | Встановлено, Codex розпізнає; Python-пошук працює |
| impeccable | [pbakaus/impeccable](https://github.com/pbakaus/impeccable) | Встановлено, Codex розпізнає; рушій перевірено; hooks не встановлено |
| frontend-design | [anthropics/skills](https://github.com/anthropics/skills/tree/main/skills/frontend-design) | Встановлено, Codex розпізнає |
| web-design-guidelines | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills/tree/main/skills/web-design-guidelines) | Встановлено, Codex розпізнає |
| copywriting | [coreyhaines31/marketingskills](https://github.com/coreyhaines31/marketingskills/tree/main/skills/copywriting) | Встановлено, Codex розпізнає |
| copy-editing | [coreyhaines31/marketingskills](https://github.com/coreyhaines31/marketingskills/tree/main/skills/copy-editing) | Встановлено, Codex розпізнає |
| content-strategy | [coreyhaines31/marketingskills](https://github.com/coreyhaines31/marketingskills/tree/main/skills/content-strategy) | Встановлено, Codex розпізнає |
| product-marketing | [coreyhaines31/marketingskills](https://github.com/coreyhaines31/marketingskills/tree/main/skills/product-marketing) | Встановлено, Codex розпізнає |
| seo-audit | [coreyhaines31/marketingskills](https://github.com/coreyhaines31/marketingskills/tree/main/skills/seo-audit) | Встановлено, Codex розпізнає |
| ai-seo | [coreyhaines31/marketingskills](https://github.com/coreyhaines31/marketingskills/tree/main/skills/ai-seo) | Встановлено, Codex розпізнає |
| cro | [coreyhaines31/marketingskills](https://github.com/coreyhaines31/marketingskills/tree/main/skills/cro) | Встановлено, Codex розпізнає |
| site-architecture | [coreyhaines31/marketingskills](https://github.com/coreyhaines31/marketingskills/tree/main/skills/site-architecture) | Встановлено, Codex розпізнає |
| schema | [coreyhaines31/marketingskills](https://github.com/coreyhaines31/marketingskills/tree/main/skills/schema) | Встановлено, Codex розпізнає |
| marketing-psychology | [coreyhaines31/marketingskills](https://github.com/coreyhaines31/marketingskills/tree/main/skills/marketing-psychology) | Встановлено, Codex розпізнає |
| humanizer | [blader/humanizer](https://github.com/blader/humanizer) | Встановлено, Codex розпізнає |
| content-research-writer | [CommandCodeAI/agent-skills](https://github.com/CommandCodeAI/agent-skills/tree/main/skills/content-research-writer) | Встановлено, Codex розпізнає |

Для відтворення встановлення повні SHA комітів, джерела та SHA-256 кожного встановленого файла збережено в [skills-lock.json](skills-lock.json). Результат перевірки Codex — [skills-discovery.json](skills-discovery.json).

## Перевірка офіційних інструкцій і спосіб встановлення

Перед встановленням переглянуто актуальні README, SKILL.md, склад вибраних пакетів, локальні посилання, залежності й операції встановлення на зафіксованих нижче ревізіях. Вміст сторонніх скілів перевірявся як матеріал для аудиту; їхні дизайн- або маркетингові завдання не виконувалися.

| Репозиторій | Перевірений коміт | Застосований спосіб |
| --- | --- | --- |
| nextlevelbuilder/ui-ux-pro-max-skill | `ad81b313fe9708039bde40a286605540bab736e9` | Офіційний CLI 2.5.0, `init --ai codex --offline`, у тимчасовій папці; перенесено тільки ui-ux-pro-max |
| pbakaus/impeccable | `aee6b15fb55249a129ddbc5f822ed9ed3d4d796a` | Офіційний README, варіант Manual copy: `.agents/skills/impeccable`; без конфігурації hooks |
| anthropics/skills | `c82f95bc9d46711013adb11f692bcd915f559ce0` | Самодостатня папка `skills/frontend-design` за стандартом Agent Skills |
| vercel-labs/agent-skills | `5a37a6329fbad3666c3207392a6a7c0110e92efb` | Тільки `skills/web-design-guidelines` із вбудованими правилами |
| coreyhaines31/marketingskills | `b985a4d730746020a35e0cc5b40b41ce09b296d4` | Офіційний Clone and Copy; рівно десять перелічених користувачем папок |
| blader/humanizer | `a32f24407364c74c812b43c15926d638bee1e072` | Підтримуване README встановлення на рівні проєкту; SKILL.md і ліцензія з кореня репозиторію |
| CommandCodeAI/agent-skills | `f490dd9016f2729311e90f317dcb6c98be1a1500` | Стандартний самодостатній пакет `content-research-writer`, адаптером є шлях `.agents/skills`; сам README описує `.commandcode/skills` |

Викликаний користувачем `skill-installer` не був локально доступний. Його офіційні інструкції та Python-код отримано з [openai/skills](https://github.com/openai/skills/tree/49f948faa9258a0c61caceaf225e179651397431/skills/.system/skill-installer), прочитано та використано перевірені функції валідації й копіювання вже завантажених ревізій. Зовнішні інсталятори для решти пакетів не запускалися. Репозиторій openai/skills наразі позначено deprecated, але потрібні helper-функції доступні й перевірені. Глобальні скіли не встановлювалися.

## Залежності та зауваження щодо безпеки

- **UI/UX Pro Max:** для локального пошуку потрібен тільки Python 3, у середовищі є 3.12.14. Runtime-скрипти використовують стандартну бібліотеку, читають локальні CSV; пошук не потребує мережі. Режими persist/preview можуть писати файли за явно заданим шляхом. Інсталятор збирали в ізольованій папці після `npm ci --ignore-scripts`, без lifecycle-скриптів залежностей. `npm audit --omit=dev` не знайшов відомих вразливостей у його runtime npm-залежностях на момент перевірки. CLI штатно додає ще шість скілів; вони залишилися лише у тимчасовій папці. Legacy ZIP-шлях із shell-командами розпакування не використовувався. Глобальні npm-пакети не встановлювалися.
- **Impeccable 4.13.1:** офіційний інтерактивний інсталятор пропонує hooks; ручне копіювання їх пропускає. Жодні `.agents/hooks.json`, `.codex/hooks.json`, конфігурації агентів поза пакетом або плагіни не встановлювалися. Launcher може завантажити виконуваний файл з GitHub Releases, перевіряє його SHA-256 і запускає. Для перевірки завантажено рушій **0.1.35** у приватну тимчасову папку `work/impeccable-runtime`, без глобального встановлення. SHA-256 Linux x64: `a11f6e63263cb2f8e7500aea6c1f9a46194a7ed305c2c22054f166c019fb8334`, збігається з manifest у зафіксованому репозиторії. `engine-probe` успішний. Режими live/shot можуть взаємодіяти з браузером; вони не запускалися. У продукту є телеметрія та перевірка оновлень; під час нашої перевірки застосовано `DO_NOT_TRACK=1`. Постійні налаштування телеметрії користувача не змінювалися. Подальший звичайний запуск launcher за замовчуванням може використовувати `~/.impeccable`; для проєктного кешу застосовуйте команду з інструкції нижче.
- **Інші 14 скілів:** інструкції Markdown і довідкові матеріали, без виконуваних runtime-скриптів у встановлених пакетах. Додаткові npm/pip-залежності для їхнього завантаження не потрібні. Зовнішні SEO-сервіси, аналітика та маркетингові акаунти є необов'язковими інтеграціями; жодні акаунти, платні API, ключі чи MCP не налаштовувалися. Посилання на інші скіли у тексті не означають обов'язкові залежності й не спричинили їх встановлення.
- **Web Design Guidelines:** правила включено локально; SHA-256 `references/command.md` збігається із заявленим у SKILL.md: `d246b026f4f29b5823a9cc857f9edf3d2507002e055e32040cadeaf3b38e0234`. Правила не завантажуються при кожному використанні.
- Для всіх 16 SKILL.md перевірено доступність локальних Markdown-посилань; відсутніх цільових файлів немає. У копійованих джерелах не виявлено symlink. Ліцензії та наявні notices збережено. Статична перевірка й контрольні суми не є повним аудитом усього upstream-коду або доказом відсутності будь-яких вразливостей.

Запуск перевіреного рушія Impeccable з кешем проєкту й вимкненою телеметрією, з кореня репозиторію:

```sh
IMPECCABLE_HOME="$PWD/work/impeccable-runtime" DO_NOT_TRACK=1 .agents/skills/impeccable/scripts/impeccable engine-probe
```

Ці ж змінні застосовуються до майбутніх команд Impeccable. Бінарний кеш і тимчасові перевірки залишаються в ігнорованому `work/`; до Git не включаються. Після нового checkout launcher може завантажити перевірений за manifest рушій повторно.

## Перевірка та використання

1. Codex реально перелічив рівно 16 проєктних скілів, усі `enabled: true`, `scope: repo`; список помилок порожній.
2. Python-пошук UI/UX Pro Max за `keyboard focus` повернув релевантні локальні правила.
3. Impeccable `engine-probe` повернув `impeccable-engine 0.1.35`, контрольну суму незалежно перевірено.
4. Файли сайту, package.json, package-lock.json, main та production не змінено. Повторна збірка сайту для додавання інструкцій агентів не потрібна.

Нові скіли мають бути доступні з наступного ходу Codex; якщо поточний інтерфейс тримає старий каталог, перезавантажте чат/проєкт. Приклад явного виклику: `$seo-audit`, `$humanizer` або `$impeccable`.

Встановлення не запускає переробку дизайну, редагування статей чи маркетингові дії. Під час подальшого використання чинні вказівки користувача й AGENTS.md про українську мову, затверджений Liquid Glass, редакційне погодження, відсутність авторства в статтях і окремий дозвіл на production мають пріоритет над загальними рекомендаціями сторонніх скілів.
