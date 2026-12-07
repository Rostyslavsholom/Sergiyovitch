import { readFile, readdir, lstat, realpath, mkdir, writeFile, rename, unlink, open } from 'node:fs/promises';
import { resolve, join, relative, extname, dirname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
import { parseDocument } from 'yaml';
import sharp from 'sharp';
import { articleSchema } from '../src/lib/content-schema.ts';
import { readingTime } from '../src/lib/reading-time.ts';

const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const exists = async path => { try { await lstat(path); return true; } catch (error) { if (error.code === 'ENOENT') return false; throw error; } };
export function parseArticle(bytes) {
  const raw = bytes.toString('utf8');
  const match = raw.match(/^\uFEFF?---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!match) throw new Error('Потрібен YAML frontmatter між --- на початку статті.');
  const document = parseDocument(match[1], { uniqueKeys: true });
  if (document.errors.length) throw new Error(document.errors.map(error => error.message).join('\n'));
  return { data: articleSchema.parse(document.toJS()), body: raw.slice(match[0].length), bytes };
}
export async function articleInventory(root) {
  const directory = join(root, 'src/content/articles');
  if (!await exists(directory)) return [];
  const entries = [];
  for (const file of await readdir(directory)) {
    if (!/\.(md|mdx)$/.test(file)) continue;
    const path = join(directory, file);
    if (!(await lstat(path)).isFile()) throw new Error(`Не звичайний файл: ${path}`);
    entries.push({ ...parseArticle(await readFile(path)), path });
  }
  for (const field of ['slug', 'stableId']) {
    const values = entries.map(entry => entry.data[field]);
    if (new Set(values).size !== values.length) throw new Error(`Дубль ${field} у бібліотеці.`);
  }
  return entries;
}
function assertContained(root, path) {
  const rel = relative(root, path);
  if (!rel || rel.startsWith('..') || resolve(root, rel) !== path) throw new Error(`Шлях поза дозволеною папкою: ${path}`);
}
async function assertSafeDestination(root, path) {
  assertContained(root, path);
  for (let cursor = path; cursor !== root; cursor = dirname(cursor)) {
    if (await exists(cursor) && await realpath(cursor) !== cursor) throw new Error(`Посилання у шляху призначення заборонено: ${cursor}`);
  }
}
export async function planImport({ root = process.cwd(), bundle, replaceDemo = false, update = false }) {
  root = await realpath(root);
  if (!/^[a-z0-9][a-z0-9-]*$/.test(bundle ?? '')) throw new Error('Вкажіть одну назву пакета, наприклад 001-wd40.');
  const inbox = join(root, 'content-inbox');
  const directory = join(inbox, bundle);
  if ((await realpath(directory)) !== directory) throw new Error('Посилання на іншу папку в inbox заборонено.');
  const candidates = [];
  for (const name of ['article.md', 'article.mdx']) if (await exists(join(directory, name))) candidates.push(name);
  if (candidates.length !== 1) throw new Error('Потрібен рівно один article.md або article.mdx; шаблони не імпортуються.');
  const source = join(directory, candidates[0]);
  if (!(await lstat(source)).isFile() || (await realpath(source)) !== source) throw new Error('Стаття має бути звичайним файлом.');
  const parsed = parseArticle(await readFile(source));
  const { data, body } = parsed;
  if (data.status === 'demo') throw new Error('Inbox приймає лише draft або published.');
  if (!readingTime(body).words) throw new Error('Текст ще не передано: порожній шаблон не імпортується.');
  if (/^\s*(?:import|export)\s/m.test(body) || (source.endsWith('.mdx') && /[{}]/.test(body))) throw new Error('Пакет MDX має містити лише статичний текст/HTML, без коду, імпортів і виразів.');
  if (/<(?:script|style|form|iframe|object|embed|foreignObject)\b|\bon\w+\s*=|\bstyle\s*=|javascript:/i.test(body)) throw new Error('Виконуваний HTML та зміна стилів сайту в статті заборонені.');
  if (/!\[[^\]]*\](?!\()/m.test(body)) throw new Error('Використовуйте inline-зображення ![alt](/media/...), не reference-style.');
  const prefix = `/media/articles/${data.stableId}/`;
  const refs = [data.coverImage];
  for (const match of body.matchAll(/!\[([^\]]*)\]\(([^\s)]+)(?:\s+[^)]*)?\)/g)) {
    if (!match[1].trim()) throw new Error('Кожне зображення потребує alt-тексту.');
    refs.push(match[2]);
  }
  for (const match of body.matchAll(/<img\b([^>]*?)\/?\s*>/gi)) {
    const alt = match[1].match(/\balt\s*=\s*["']([^"']+)["']/i);
    const src = match[1].match(/\bsrc\s*=\s*["']([^"']+)["']/i);
    if (!alt || !src) throw new Error('HTML img потребує src й непорожнього alt у лапках.');
    refs.push(src[1]);
  }
  if (/\bsrcset\s*=|<Image\b|<Picture\b/.test(body)) throw new Error('У вхідному пакеті використовуйте звичайні img без srcset; адаптивні варіанти готуються окремо.');
  for (const ref of refs) if (!ref.startsWith(prefix) || !/^[a-z0-9][a-z0-9._-]*\.(?:avif|webp|jpg|jpeg|png|svg)$/.test(ref.slice(prefix.length))) throw new Error(`Некоректний локальний шлях зображення: ${ref}`);
  const nestedImages = join(directory, 'images');
  const images = await exists(nestedImages) ? nestedImages : directory;
  if (await realpath(images) !== images) throw new Error('Папка images не може бути посиланням.');
  const assets = [];
  for (const file of await readdir(images)) {
    if (file === '.gitkeep') continue;
    if (images === directory && !/\.(avif|webp|jpg|jpeg|png|svg)$/i.test(file)) continue;
    const sourcePath = join(images, file);
    const info = await lstat(sourcePath);
    if (!info.isFile() || await realpath(sourcePath) !== sourcePath || !/^[a-z0-9][a-z0-9._-]*\.(?:avif|webp|jpg|jpeg|png|svg)$/.test(file)) throw new Error(`Недозволений файл зображення: ${file}`);
    if (info.size > 20 * 1024 * 1024) throw new Error(`Зображення більше 20 МБ: ${file}`);
    const bytes = await readFile(sourcePath);
    if (file.endsWith('.svg')) {
      const svg = bytes.toString('utf8');
      if (!/<svg\b/i.test(svg) || /<(?:script|foreignObject|iframe|image)\b|\bon\w+\s*=|<!DOCTYPE|<!ENTITY|@import|(?:href\s*=\s*["'](?!#))|url\(\s*["']?(?!#)/i.test(svg)) throw new Error(`SVG містить зовнішні ресурси або активний код: ${file}`);
    }
    const meta = await sharp(bytes, { limitInputPixels: 67108864 }).metadata();
    if (!meta.width || !meta.height) throw new Error(`Не вдалося прочитати розміри: ${file}`);
    const credit = data.assetCredits.find(asset => asset.file === file);
    if (data.status === 'published' && (!credit?.rightsApproved || !credit.credit.trim())) throw new Error(`Немає погоджених прав/атрибуції: ${file}`);
    assets.push({ file, sourcePath, bytes, hash: hash(bytes), width: meta.width, height: meta.height });
  }
  for (const ref of refs) if (!assets.some(asset => prefix + asset.file === ref)) throw new Error(`Відсутній файл: ${ref}`);
  for (const credit of data.assetCredits) if (!assets.some(asset => asset.file === credit.file)) throw new Error(`Атрибуція посилається на відсутній файл: ${credit.file}`);
  if (new Set(data.assetCredits.map(asset => asset.file)).size !== data.assetCredits.length) throw new Error('Дубль атрибуції зображення.');
  const cover = assets.find(asset => prefix + asset.file === data.coverImage);
  if (data.status === 'published' && (cover.width !== data.coverWidth || cover.height !== data.coverHeight)) throw new Error('coverWidth/coverHeight не відповідають обкладинці.');
  const inventory = await articleInventory(root);
  const conflicts = inventory.filter(entry => entry.data.slug === data.slug || entry.data.stableId === data.stableId);
  if (conflicts.length > 1) throw new Error('slug та stableId конфліктують із різними статтями.');
  const previous = conflicts[0];
  if (previous) {
    const isDemoReplacement = previous.data.status === 'demo' && previous.data.slug === data.slug && replaceDemo;
    const isUpdate = previous.data.status !== 'demo' && previous.data.stableId === data.stableId && previous.data.slug === data.slug && update;
    if (!isDemoReplacement && !isUpdate) throw new Error('Стаття вже існує. Потрібен --replace-demo або --update зі сталими ID/slug.');
    if (previous.data.status === 'published' && data.status !== 'published') throw new Error('Зняття опублікованого матеріалу — окрема редакційна дія, не імпорт draft.');
    if (extname(previous.path) !== extname(source)) throw new Error('Для оновлення збережіть поточне розширення Markdown/MDX.');
  }
  const target = previous?.path ?? join(root, 'src/content/articles', data.slug + extname(source));
  const assetDirectory = join(root, 'public/media/articles', data.stableId);
  await assertSafeDestination(root, target); await assertSafeDestination(root, assetDirectory);
  for (const asset of assets) {
    const destination = join(assetDirectory, asset.file);
    if (await exists(destination)) {
      if (await realpath(destination) !== destination || hash(await readFile(destination)) !== asset.hash) throw new Error(`Зображення вже існує з іншим вмістом: ${asset.file}. Використайте нове ім’я.`);
    }
  }
  return { root, bundle, source, target, assetDirectory, ...parsed, assets, previous, words: readingTime(body).words, readingMinutes: readingTime(body).minutes };
}
export async function applyImport(options) {
  const root = await realpath(options.root ?? process.cwd());
  const work = join(root, 'work'); await assertSafeDestination(root, work); await mkdir(work, { recursive: true });
  const lockPath = join(work, 'content-import.lock');
  const lock = await open(lockPath, 'wx').catch(() => { throw new Error('Інший імпорт уже працює. Перевірте work/content-import.lock.'); });
  const createdAssets = [];
  let plan;
  let changedText = false;
  let temp;
  let tempCreated = false;
  try {
    plan = await planImport(options);
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupDirectory = join(work, 'content-import-backups', `${stamp}-${plan.bundle}`);
    await mkdir(backupDirectory, { recursive: true });
    if (plan.previous) await writeFile(join(backupDirectory, 'previous' + extname(plan.target)), plan.previous.bytes, { flag: 'wx' });
    if (plan.data.status === 'published') {
      await mkdir(plan.assetDirectory, { recursive: true });
      for (const asset of plan.assets) {
        const destination = join(plan.assetDirectory, asset.file);
        if (!await exists(destination)) { await writeFile(destination, asset.bytes, { flag: 'wx' }); createdAssets.push(destination); }
      }
    }
    await mkdir(dirname(plan.target), { recursive: true });
    temp = plan.target + '.import-tmp';
    await writeFile(temp, plan.bytes, { flag: 'wx' });
    tempCreated = true;
    await rename(temp, plan.target); tempCreated = false; changedText = true;
    await writeFile(join(backupDirectory, 'receipt.json'), JSON.stringify({ source: relative(root, plan.source), target: relative(root, plan.target), status: plan.data.status, sha256: hash(plan.bytes), bodySha256: hash(plan.body), assets: plan.assets.map(({file, hash}) => ({file, hash})), readingMinutes: plan.readingMinutes }, null, 2));
    return plan;
  } catch (error) {
    if (changedText) {
      if (plan.previous) await writeFile(plan.target, plan.previous.bytes);
      else await unlink(plan.target);
    }
    if (tempCreated && await exists(temp)) await unlink(temp);
    for (const path of createdAssets) await unlink(path);
    throw error;
  } finally { await lock.close(); await unlink(lockPath); }
}
async function main() {
  const args = process.argv.slice(2);
  if (args.includes('--status')) {
    const inbox = join(process.cwd(), 'content-inbox');
    const config = join(inbox, 'pilots.json');
    const library = join(inbox, 'library.json');
    const pilots = await exists(config) ? [...JSON.parse(await readFile(config,'utf8')), ...(await exists(library)?JSON.parse(await readFile(library,'utf8')):[])].map(pilot => pilot.bundle) : null;
    for (const entry of await readdir(inbox, { withFileTypes: true })) if (entry.isDirectory() && !entry.name.startsWith('.') && (!pilots || pilots.includes(entry.name))) {
      const ready = await exists(join(inbox, entry.name, 'article.md')) || await exists(join(inbox, entry.name, 'article.mdx'));
      const images = await exists(join(inbox,entry.name,'cover.webp'));
      console.log(`${entry.name}: ${ready ? 'текст передано; запустіть content:check' : 'очікує редакційного тексту'}${images ? '; згенеровані ілюстрації готові до рев’ю' : ''}`);
    }
    return;
  }
  const flags = new Set(['--apply', '--check', '--replace-demo', '--update']);
  if (args.includes('--apply') && args.includes('--check')) throw new Error('Перевірка --check не може записувати файли через --apply.');
  if (args.some(arg => arg.startsWith('--') && !flags.has(arg)) || args.filter(arg => !arg.startsWith('--')).length !== 1) throw new Error('Використання: npm run content:check -- wd40 [--replace-demo|--update] або content:import з тими ж аргументами.');
  const options = { bundle: args.find(arg => !arg.startsWith('--')), replaceDemo: args.includes('--replace-demo'), update: args.includes('--update') };
  const plan = args.includes('--apply') ? await applyImport(options) : await planImport(options);
  console.log(`${args.includes('--apply') ? 'Імпортовано' : 'Перевірено без запису'}: ${plan.data.title}\nСтатус: ${plan.data.status}; ${plan.words} слів, ${plan.readingMinutes} хв\nФайл: ${plan.target}\nЗображень: ${plan.assets.length}; ${plan.data.status === 'published' ? 'будуть доступні після build' : 'залишаються лише в inbox'}`);
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) main().catch(error => { console.error(error.message); process.exitCode = 1; });
