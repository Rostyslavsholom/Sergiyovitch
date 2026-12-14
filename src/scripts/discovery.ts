import { chooseRandom, validIds, rememberRead, shuffleForVisit } from '../lib/discovery';
import { track, type EventName } from '../lib/events';
type Entry = { id: string; title: string; url: string; category: string; rank: number; date: number; text?: string };
const index: Entry[] = JSON.parse(document.querySelector('#article-index')?.textContent ?? '[]');
const available = new Map(index.map(a => [a.id, a]));
const prefix = document.documentElement.dataset.demo === 'true' ? 'sz-demo-' : 'sz-';
function visitOrder(ids: string[], key: string) {
  let previous: string | undefined;
  try { previous = sessionStorage.getItem(prefix + 'order-' + key) ?? undefined; } catch {}
  const order = shuffleForVisit(ids, previous);
  try { if(order[0]) sessionStorage.setItem(prefix + 'order-' + key,order[0]); } catch {}
  return order;
}
const homeCardTemplate = document.querySelector<HTMLTemplateElement>('#home-story-card');
const homePool = document.querySelector('#home-story-pool');
if (homePool && homeCardTemplate) {
  type HomeCard = {id: string; image: string; srcset?: string; alt: string; width: number; height: number; topic: string; minutes: number; status: string};
  const cards = new Map((JSON.parse(homePool.textContent ?? '[]') as HomeCard[]).map(card => [card.id, card]));
  const order = visitOrder([...cards.keys()],'home');
  const clone = (id: string) => {
    const data = cards.get(id)!;
    const entry = available.get(id)!;
    const card = homeCardTemplate.content.firstElementChild!.cloneNode(true) as HTMLElement;
    const hitbox = card.querySelector<HTMLAnchorElement>('.card-hitbox')!;
    hitbox.href = entry.url;
    hitbox.setAttribute('aria-label', `Читати: ${entry.title}`);
    const link = card.querySelector<HTMLAnchorElement>('.card-link')!;
    link.href = entry.url;
    link.textContent = entry.title;
    const image = card.querySelector('img')!;
    image.alt = data.alt;
    image.width = data.width;
    image.height = data.height;
    image.srcset = data.srcset ?? '';
    image.src = data.image;
    card.querySelector<HTMLElement>('[data-rating-badge]')!.dataset.ratingBadge = id;
    card.querySelector<HTMLButtonElement>('[data-save-id]')!.dataset.saveId = id;
    card.querySelector('.category-label')!.textContent = data.topic;
    card.querySelector('[data-card-minutes]')!.textContent = data.minutes + ' хв';
    const marker = card.querySelector<HTMLElement>('.demo-label')!;
    marker.hidden = data.status === 'published';
    marker.textContent = data.status === 'demo' ? 'ДЕМО' : 'ЧЕРНЕТКА';
    return card;
  };
  document.querySelectorAll<HTMLElement>('[data-home-grid]').forEach(grid=>{
    const offset=Number(grid.dataset.homeGrid)*3;
    grid.replaceChildren(...order.slice(offset,offset+3).map(clone));
  });
}

const fallback = new Map<string, string[]>();
const notice = document.querySelector<HTMLElement>('#site-notice');
let noticeTimer: ReturnType<typeof setTimeout>;
function announce(message: string) {
  if (!notice) return;
  notice.textContent = message;
  notice.hidden = false;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => { notice.hidden = true; }, 5500);
}
function read(key: string) {
  if (fallback.has(key)) return fallback.get(key)!;
  try { return validIds(JSON.parse(localStorage.getItem(prefix + key) ?? '[]')); }
  catch { return fallback.get(key) ?? []; }
}
function write(key: string, value: string[]) {
  fallback.set(key, value);
  try { localStorage.setItem(prefix + key, JSON.stringify(value)); }
  catch { announce('Браузер не дозволяє зберігати дані. Вибір діє лише на цій сторінці.'); }
}
function syncSaved() {
  const saved = new Set(read('saved'));
  document.querySelectorAll<HTMLButtonElement>('[data-save-id]').forEach(button => {
    const active = saved.has(button.dataset.saveId!);
    button.setAttribute('aria-pressed', String(active));
    button.classList.toggle('is-saved', active);
    button.title = active ? 'Видалити зі збережених' : 'Зберегти історію';
    button.setAttribute('aria-label', `${active ? 'Видалити зі збережених' : 'Зберегти'}: ${available.get(button.dataset.saveId!)?.title ?? 'історію'}`);
    const label = button.querySelector('[data-save-label]');
    if (label) label.textContent = active ? 'Збережено' : 'Зберегти';
  });
  document.querySelectorAll('[data-saved-list]').forEach(node => node.dispatchEvent(new Event('refresh-list')));
}
document.querySelectorAll<HTMLButtonElement>('[data-save-id]').forEach(button => button.addEventListener('click', () => {
  const id = button.dataset.saveId!;
  const saved = read('saved');
  const exists = saved.includes(id);
  write('saved', exists ? saved.filter(item => item !== id) : [...saved, id]);
  syncSaved();
  track('article_saved', { id, saved: !exists });
}));
window.addEventListener('storage', () => { fallback.clear(); syncSaved(); });
const current = document.querySelector<HTMLElement>('[data-reading-id]')?.dataset.readingId;
if (current && available.has(current)) {
  write('recent', rememberRead(read('recent'), current));
  track('article_view', { id: current });
}
document.querySelectorAll<HTMLButtonElement>('[data-random]').forEach(button => {
  button.disabled = !index.length;
  button.addEventListener('click', () => {
    const article = chooseRandom(index, read('recent'), current);
    track('random_article_click');
    if (article) location.assign(article.url);
    else announce('Нові історії ще готуються.');
  });
});
document.querySelectorAll<HTMLElement>('[data-track]').forEach(element => element.addEventListener('click', event => {
  if (element.dataset.track === 'related_article_click' && !(event.target instanceof Element && event.target.closest('a'))) return;
  track(element.dataset.track as EventName);
}));
type SearchHit = { url: string; meta: { title?: string }; excerpt: string };
type Pagefind = { search: (query: string) => Promise<{ results: { data: () => Promise<SearchHit> }[] }> };
let pagefindPromise: Promise<Pagefind> | undefined;
async function search(query: string): Promise<SearchHit[]> {
  if (!index.length) return [];
  if (document.documentElement.dataset.search === 'local') {
    const words = query.toLocaleLowerCase('uk').split(/\s+/).filter(Boolean);
    return index.filter(a => words.every(word => `${a.title} ${a.text ?? ''}`.toLocaleLowerCase('uk').includes(word))).map(a => ({ url: a.url, meta: { title: a.title }, excerpt: (a.text ?? '').slice(0, 180) }));
  }
  const url = '/pagefind/pagefind.js';
  pagefindPromise ??= import(/* @vite-ignore */ url);
  const engine = await pagefindPromise;
  const results = await engine.search(query);
  return Promise.all(results.results.map(result => result.data()));
}
document.querySelectorAll<HTMLElement>('[data-article-list]').forEach(list => {
  const form = list.querySelector<HTMLFormElement>('[data-filter-form]');
  const query = form?.querySelector<HTMLInputElement>('[name=q]');
  const category = form?.querySelector<HTMLSelectElement>('[name=category]');
  const topics = list.querySelectorAll<HTMLAnchorElement>('[data-topic-filter] a');
  if (category && topics.length) {
    category.hidden = true;
    for (const tab of topics) tab.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      category.value = tab.dataset.topic ?? '';
      category.dispatchEvent(new Event('change',{bubbles:true}));
    });
  }
  const sort = form?.querySelector<HTMLSelectElement>('[name=sort]');
  const grid = list.querySelector<HTMLElement>('.article-grid')!;
  const cards = [...grid.querySelectorAll<HTMLElement>('[data-article-id]')];
  const order = visitOrder(cards.map(card=>card.dataset.articleId!),location.pathname);
  const position = new Map(order.map((id,i)=>[id,i]));
  const more = list.querySelector<HTMLButtonElement>('[data-load-more]')!;
  let limit = 6;
  let version = 0;
  let timer: ReturnType<typeof setTimeout>;
  async function update() {
    const request = ++version;
    const q = query?.value.trim() ?? '';
    for (const tab of topics) {
      if (tab.dataset.topic === category?.value) tab.setAttribute('aria-current','true');
      else tab.removeAttribute('aria-current');
    }
    let matchedUrls: Set<string> | undefined;
    if (q) {
      try { matchedUrls = new Set((await search(q)).map(a => new URL(a.url, location.origin).pathname)); }
      catch { announce('Не вдалося завантажити пошук. Спробуй ще раз.'); const count = list.querySelector('.list-count'); if (count) count.textContent = 'Пошук тимчасово недоступний. Спробуй ще раз.'; return; }
      if (request !== version) return;
      track('search', { length: q.length });
    }
    const saved = new Set(read('saved'));
    const filtered = cards.filter(card => {
      const entry = available.get(card.dataset.articleId!);
      return entry && (!list.hasAttribute('data-saved-list') || saved.has(entry.id)) && (!category?.value || entry.category === category.value) && (!matchedUrls || matchedUrls.has(entry.url));
    }).sort((a, b) => {
      const first = available.get(a.dataset.articleId!)!, second = available.get(b.dataset.articleId!)!;
      return sort?.value === 'new' ? second.date - first.date || second.rank - first.rank : sort?.value === 'rank' ? second.rank - first.rank : position.get(first.id)!-position.get(second.id)!;
    });
    grid.hidden = false;
    cards.forEach(card => { card.hidden = true; });
    filtered.forEach((card, i) => { card.hidden = i >= limit; grid.append(card); });
    list.querySelector<HTMLElement>('[data-empty-list]')!.hidden = filtered.length > 0;
    const count = list.querySelector('.list-count');
    if (count) count.textContent = filtered.length === 1 ? 'Показано 1 історію' : `Показано ${Math.min(limit, filtered.length)} із ${filtered.length} історій`;
    more.hidden = limit >= filtered.length;
    if (form) {
      const params = new URLSearchParams();
      if (q) params.set('q', q);
      if (category?.value) params.set('category', category.value);
      if (sort && ['random','rank'].includes(sort.value)) params.set('sort',sort.value);
      history.replaceState(null, '', `${location.pathname}${params.size ? '?' + params : ''}`);
    }
  }
  const params = new URLSearchParams(location.search);
  if (query) query.value = params.get('q') ?? '';
  if (category) category.value = params.get('category') ?? '';
  if (sort) sort.value = ['random','rank'].includes(params.get('sort') ?? '') ? params.get('sort')! : 'new';
  form?.addEventListener('submit', event => { event.preventDefault(); clearTimeout(timer); limit = 6; void update(); });
  form?.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(() => { limit = 6; void update(); }, 240); });
  form?.addEventListener('change', () => { clearTimeout(timer); limit = 6; void update(); });
  more.addEventListener('click', () => { limit += 6; void update(); });
  list.addEventListener('refresh-list', () => void update());
  void update();
});
syncSaved();
const searchForm = document.querySelector<HTMLFormElement>('#search-form');
if (searchForm) {
  const input = searchForm.querySelector<HTMLInputElement>('input')!;
  const output = document.querySelector<HTMLElement>('#search-results')!;
  let version = 0;
  let timer: ReturnType<typeof setTimeout>;
  async function runSearch() {
    const request = ++version;
    const q = input.value.trim();
    history.replaceState(null, '', `${location.pathname}${q ? '?q=' + encodeURIComponent(q) : ''}`);
    if (!q) { output.replaceChildren(); output.textContent = 'Введи слово або запитання, щоб почати.'; return; }
    output.textContent = 'Шукаємо історії…';
    try {
      const results = await search(q);
      if (request !== version) return;
      output.replaceChildren();
      const count = document.createElement('p'); count.textContent = results.length ? `Знайдено: ${results.length}` : 'Нічого не знайдено. Спробуй інше слово.'; output.append(count);
      for (const result of results) {
        const link = document.createElement('a'); link.className = 'glass-panel search-result'; link.href = result.url;
        const heading = document.createElement('h2'); heading.textContent = result.meta.title ?? 'Історія';
        const excerpt = document.createElement('p'); excerpt.textContent = result.excerpt.replace(/<[^>]*>/g, '');
        link.append(heading, excerpt); output.append(link);
      }
      track('search', { length: q.length, results: results.length });
    } catch { if (request === version) output.textContent = 'Не вдалося завантажити індекс пошуку. Онови сторінку або спробуй пізніше.'; }
  }
  input.value = new URLSearchParams(location.search).get('q') ?? '';
  searchForm.addEventListener('submit', event => { event.preventDefault(); clearTimeout(timer); void runSearch(); });
  input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(() => void runSearch(), 240); });
  void runSearch();
}
document.querySelector<HTMLButtonElement>('[data-share]')?.addEventListener('click', async () => {
  try {
    if (navigator.share) await navigator.share({ title: document.title, url: location.href });
    else { await navigator.clipboard.writeText(location.href); announce('Посилання скопійовано'); }
    track('share_article', { id: current });
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') return;
    try { await navigator.clipboard.writeText(location.href); announce('Посилання скопійовано'); }
    catch { announce('Скопіюй адресу сторінки з рядка браузера.'); }
  }
});
document.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach(button => button.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(button.dataset.copy!); announce('Адресу USDT TRC20 скопійовано'); }
  catch { announce('Копіювання недоступне. Виділи й скопіюй адресу вручну.'); }
}));
const reading = document.querySelector<HTMLElement>('[data-reading-id]');
if (reading) {
  const progress = document.querySelector<HTMLProgressElement>('#reading-progress');
  const sent = new Set<number>();
  let scheduled = false;
  const update = () => {
    scheduled = false;
    const top = reading.getBoundingClientRect().top + scrollY;
    const value = Math.min(100, Math.max(0, (scrollY + innerHeight - top) / reading.offsetHeight * 100));
    if (progress) progress.value = value;
    for (const threshold of [50, 90, 100]) if (value >= threshold && !sent.has(threshold)) {
      sent.add(threshold);
      track(threshold === 100 ? 'article_complete' : threshold === 90 ? 'article_read_90' : 'article_read_50', { id: current });
    }
  };
  window.addEventListener('scroll', () => { if (!scheduled) { scheduled = true; requestAnimationFrame(update); } }, { passive: true });
  window.addEventListener('resize', () => { if (!scheduled) { scheduled = true; requestAnimationFrame(update); } });
  update();
}

// Update the existing controls in place so focus and bookmark listeners survive a slide change.
const cover = document.querySelector<HTMLElement>('[data-cover]');
if (cover) {
  type Slide = {id:string; url:string; title:string; image:string; srcset?:string;
    alt:string; category:string; topic:string; minutes:number};
  const slides:Slide[] = JSON.parse(cover.dataset.cover!);
  const pips = cover.querySelectorAll<HTMLButtonElement>('[data-cover-index]');
  const sessionKey = prefix+'last-cover';
  let position = 0;
  function showSlide(n:number) {
    if(!cover) return;
    position=(n+slides.length)%slides.length;
    const slide=slides[position];
    const img=cover.querySelector('img')!;
    img.alt=slide.alt;
    img.srcset=slide.srcset??'';
    img.src=slide.image;
    cover.querySelectorAll<HTMLAnchorElement>('.cover-story-title a,.cover-actions a').forEach(a=>a.href=slide.url);
    cover.querySelector('.cover-story-title a')!.textContent=slide.title;
    cover.querySelector<HTMLAnchorElement>('.cover-meta a')!.href=`/topics/${slide.category}/`;
    cover.querySelectorAll<HTMLElement>('[data-cover-icon]').forEach(node=>node.hidden=node.dataset.coverIcon!==slide.category);
    cover.querySelector('[data-cover-topic]')!.textContent=slide.topic;
    cover.querySelector('[data-cover-time]')!.textContent=slide.minutes+' хв';
    cover.querySelector<HTMLElement>('[data-save-id]')!.dataset.saveId=slide.id;
    pips.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===position)));
    syncSaved();
    try { sessionStorage.setItem(sessionKey,slide.id); } catch {}
  }
  pips.forEach((button,i)=>button.addEventListener('click',()=>showSlide(i)));
  cover.querySelectorAll<HTMLButtonElement>('[data-cover-step]').forEach(button=>
    button.addEventListener('click',()=>showSlide(position+Number(button.dataset.coverStep))));
  const controls=cover.querySelector<HTMLElement>('.cover-controls');
  if(controls) controls.hidden=false;
  let previous:string|null=null;
  try { previous=sessionStorage.getItem(sessionKey); } catch {}
  if(previous) {
    const first=shuffleForVisit(slides.map(s=>s.id),previous)[0];
    showSlide(slides.findIndex(s=>s.id===first));
  } else {
    try { sessionStorage.setItem(sessionKey,slides[0].id); } catch {}
  }
}

const sizeButton = document.querySelector<HTMLButtonElement>('[data-font-size]');
if (sizeButton && reading) {
  const labels = ['Звичайний текст','Збільшений текст','Великий текст'];
  const sign = sizeButton.querySelector('[data-font-size-sign]');
  const key = prefix+'reader-size';
  let size = 0;
  try { size = Number(localStorage.getItem(key)); } catch {}
  if (!labels[size]) size=0;
  function applySize() {
    const atLargestSize = size === labels.length - 1;
    const action = atLargestSize ? 'Повернути звичайний розмір тексту' : 'Збільшити текст';
    reading!.style.setProperty('--reader-zoom',size * 0.125 + 'rem');
    sizeButton!.setAttribute('aria-label',action + '. ' + labels[size]);
    sizeButton!.title = action;
    if (sign) sign.textContent = atLargestSize ? '−' : '+';
  }
  applySize();
  sizeButton.addEventListener('click',()=>{
    size=(size+1)%labels.length;
    applySize();
    try { localStorage.setItem(key,String(size)); } catch {}
    announce(labels[size]);
  });
}
