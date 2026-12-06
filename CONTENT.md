# Контент

Статті: src/content/articles/*.md. Схема: src/content.config.ts.
Поля: stableId, slug, title, description, category, tags, coverImage, coverAlt, author, publishedAt, updatedAt, status, factCheckStatus, sourceReferences, videoLinks, featured, editorRank.
publishedAt / updatedAt необов’язкові для демо й чернеток. Публікація вимагає verified, дату та непорожні джерела. Не вигадувати їх.
status: draft / demo / published; factCheckStatus: pending / verified.
Ідентифікатори категорій: science, technology, human, transport, everyday, history, culture. Назви та Lucide-іконки: src/data/topics.ts.
Час читання: автоматично за кількістю слів Markdown, 180 слів/хв, округлення вгору, мінімум 1 хв. Для демо явно позначено «читання макета».
10 демонстраційних статей мають status: demo та pending; це тексти про структуру публікації, без фактологічних відповідей і без вигаданих джерел.
Стандартний npm run build виключає всі demo/draft із маршрутів і вмісту HTML. npm run dev та build:demo вмикають демо, але не чернетки.
Демо має noindex/nofollow і банер. Окрема папка dist-demo; її не слід завантажувати на хостинг.
Зображення-заглушки локальні SVG. У Markdown дозволені figure/figcaption, SVG-схеми, цитатні факт-блоки. Остаточні фото мають бути дозволеними й оптимізованими у WebP/AVIF.
Новий матеріал додається окремим Markdown-файлом без змін у шаблонах.
Добірки: src/data/collections.ts; учасники визначаються slug, відсутні/чернеткові матеріали не показуються. Теми автоматично збирають доступні статті.
Новизна визначається за publishedAt; для недатованих демо використовується editorRank без вигадування дат. Редакційна популярність — editorRank, не перегляди.
Pagefind індексує лише articles/*/index.html, мова uk. Демоіндекс містить 10 макетів, production-індекс наразі порожній до затверджених публікацій.
