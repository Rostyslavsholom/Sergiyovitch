# Контент

Актуальний стан: [LIBRARY.md](LIBRARY.md). Редакція 2: усі 60 текстів мають 1800–2300 знаків основної прози, reviewReady: true та editorApproved: false. reviewReady потребує verified і джерел та не означає схвалення власником. Основну прозу рахує article-prose.ts без заголовків, схем, підписів і метаданих. Звіт — outputs/CONTENT-EXPANSION-REVIEW.html. Виробнича збірка не містить draft.

Приймання: content-inbox/README.md — повна інструкція, метадані, формати і команди.
Статті: src/content/articles/*.{md,mdx}. Спільна схема для Astro й імпортера: src/lib/content-schema.ts; колекція: src/content.config.ts.
Поля: stableId, slug, title, description, seoTitle, category, tags, coverImage, coverAlt, publishedAt, updatedAt, status, localPreview, factCheckStatus, sourceReferences, videoLinks, featured, editorRank. author необов’язкове й ніколи не відображається в інтерфейсі матеріалів або вигаданому SEO-авторстві. Бренд, «Про проєкт», соцмережі та підтримка не змінюються.
publishedAt / updatedAt необов’язкові для демо й чернеток. Публікація вимагає editorApproved: true, verified, реальну дату, непорожні джерела, розміри обкладинки та підтверджені assetCredits. Не вигадувати ці дані.
status: draft / demo / published; factCheckStatus: pending / verified.
Ідентифікатори категорій: science, technology, human, transport, everyday, history, culture. Назви та Lucide-іконки: src/data/topics.ts.
Час читання: src/lib/reading-time.ts, 180 слів/хв, округлення вгору, мінімум 1 хв. Метадані, HTML-теги, URL, зображення, коментарі та fenced code не рахуються. Для демо явно позначено «читання макета».
Три колишні демо замінено затвердженими текстами: wd-40-how-it-works (technology), octopus-three-hearts-blue-blood (science), music-autobiographical-memory (human). Решта сім матеріалів — demo/pending. Дублі не створені.
Стандартний npm run build виключає всі demo/draft із маршрутів, пошуку, HTML та медіа. Локально draft потребує localPreview: true та або editorApproved: true, або reviewReady: true разом із verified і джерелами. Звичайні draft приховані. Спільне правило — src/lib/content-visibility.ts.
Демо має noindex/nofollow і банер. Окрема папка dist-demo; її не слід завантажувати на хостинг.
Зображення-заглушки локальні SVG. У Markdown дозволені figure/figcaption, SVG-схеми, цитатні факт-блоки. Остаточні фото мають бути дозволеними й оптимізованими у WebP/AVIF.
Новий матеріал додається окремим Markdown-файлом без змін у шаблонах.
Нові поля: editorApproved, assetCredits (file, credit, rightsApproved), coverWidth, coverHeight, coverCaption. Числові дати та невідомі поля відхиляються. Дублі stableId/slug блокують імпорт і збірку.
Draft: текст може імпортуватися, зображення залишаються в inbox. Published: імпортер копіює перевірені локальні медіа в public/media/articles/STABLE-ID/. Авторський файл зберігається байт у байт; квитанція й попередня версія — work/content-import-backups/.
Три пілоти мають article.md і approved-text.md; тести зберігають затверджену прозу й точні байти inbox/site. Після повторної перевірки factCheckStatus: verified; права на графіку й публікація ще очікують власника. Нові 57 редакцій підготовлено окремою партією через scripts/prepare-library.mjs; одиничні правки надалі — content:check/content:import з --update. Партію не перезапускати поверх ручних змін без оновлення її реєстру. Дат публікації та відео не вигадано.
Добірки: src/data/collections.ts; учасники визначаються slug, відсутні/чернеткові матеріали не показуються. Теми автоматично збирають доступні статті.
Новизна визначається за publishedAt; для недатованих демо використовується editorRank без вигадування дат. Редакційна популярність — editorRank, не перегляди.
Pagefind індексує лише articles/*/index.html, мова uk. Локальний індекс містить три погоджені preview-draft та сім демо. Production наразі не містить статей. Каталог, категорії, пошук, випадковий вибір і збережене використовують той самий відфільтрований набір.
Медіа трьох пілотів залишаються в content-inbox. scripts/demo-media.mjs віддає їх через /media/articles/STABLE-ID/ у dev і копіює лише у dist-demo. Файли не потрапляють у public чи dist. Шість фото 1600×900 WebP оптимізовано до <250000 байт для обкладинок та <200000 для внутрішніх фото; обкладинки мають додаткові 640/960px варіанти. Походження AI збережено в images.json й assetCredits.generated/generationTool; схеми програмні. Інфографіка не додає нових тверджень до затвердженого тексту.
Для майбутньої публікації редактор має зняти localPreview, підтвердити factCheckStatus/assetCredits, вказати справжню дату, змінити status на published і виконати одиничний content:import. Звіт джерел — outputs/SPRINT-2A-EDITORIAL-REVIEW.md.
