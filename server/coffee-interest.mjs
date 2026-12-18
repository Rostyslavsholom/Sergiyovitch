import { DatabaseSync } from 'node:sqlite';
import { coffeeProducts, priceLabel, productTitle } from '../src/data/coffee.ts';
import { coffeeMailReadiness } from './coffee-orders.mjs';

const preorderVariants = new Map(coffeeProducts.flatMap(product => product.variants
  .filter(variant => variant.status === 'preorder')
  .map(variant => [variant.sku, { product, variant }])));
const field = (value, limit) => typeof value === 'string' && value.trim().length <= limit &&
  !/[\x00-\x1f\x7f]/.test(value) ? value.trim() : '';
const uuid = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;

function validate(input) {
  if (!input || typeof input.id !== 'string' || !uuid.test(input.id) || input.consent !== true) return null;
  const customer = field(input.customer, 100);
  if (!customer) return null;
  const common = { kind: input.kind, customer, consent: true };
  if (input.kind === 'club') {
    const telegram = field(input.telegram, 33).replace(/^@/, '').toLowerCase();
    return /^[a-z0-9_]{5,32}$/.test(telegram) ? { ...common, telegram } : null;
  }
  if (input.kind !== 'preorder') return null;
  const contact = field(input.contact, 120);
  const phone = /^\+?[\d ()-]+$/.test(contact) && /^\d{7,15}$/.test(contact.replace(/\D/g, ''));
  const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);
  if ((!phone && !email) || !preorderVariants.has(input.sku) || !Number.isInteger(input.quantity)
      || input.quantity < 1 || input.quantity > 20) return null;
  const note = field(typeof input.note === 'string' ? input.note.replace(/\r?\n/g, ' ') : input.note, 300);
  return { ...common, contact, sku: input.sku, quantity: input.quantity, note };
}

function notification(id, data) {
  if (data.kind === 'club') return [
    'Заявка до Кавового клубу Сергійовича',
    'Номер: ' + id,
    'Ім’я: ' + data.customer,
    'Telegram: https://t.me/' + data.telegram,
  ];
  const { product, variant } = preorderVariants.get(data.sku);
  return [
    'Попереднє замовлення кави',
    'Номер: ' + id,
    'Ім’я: ' + data.customer,
    'Контакт: ' + data.contact,
    productTitle(product, variant) + ' · ' + data.quantity + ' шт.',
    'Разом за каву: ' + priceLabel(variant.price * data.quantity),
    ...(data.note ? ['Коментар: ' + data.note] : []),
  ];
}

export function createCoffeeInterest({ dbPath, mailer, clock = Date.now }) {
  const db = new DatabaseSync(dbPath);
  db.exec(`PRAGMA busy_timeout=3000;
    CREATE TABLE IF NOT EXISTS coffee_interest (
      id TEXT PRIMARY KEY, created_at INTEGER NOT NULL, payload TEXT NOT NULL,
      notified INTEGER NOT NULL DEFAULT 0, lease INTEGER NOT NULL DEFAULT 0
    )`);
  const get = db.prepare('SELECT payload, notified FROM coffee_interest WHERE id = ?');
  const insert = db.prepare('INSERT OR IGNORE INTO coffee_interest (id, created_at, payload) VALUES (?, ?, ?)');
  const claim = db.prepare('UPDATE coffee_interest SET lease = ? WHERE id = ? AND notified = 0 AND lease <= ?');
  const finish = db.prepare('UPDATE coffee_interest SET notified = ?, lease = 0 WHERE id = ?');
  const demo = !mailer;
  const mailReadiness = mailer ? coffeeMailReadiness(mailer.transport, clock) : null;
  const available = mailReadiness?.available ?? (() => true);
  let minute = -1;
  let count = 0;

  async function submit(input) {
    const data = validate(input);
    if (!data) return { status: 400, error: 'Перевір контакти, згоду на зв’язок і доступність кави.' };
    const id = input.id.toLowerCase();
    const payload = JSON.stringify(data);
    const now = clock();
    const old = get.get(id);
    if (old && old.payload !== payload) return { status: 409, error: 'Дані заявки змінилися.' };
    if (old && (demo || old.notified)) return { status: 200, id };

    const currentMinute = Math.floor(now / 60_000);
    if (minute !== currentMinute) { minute = currentMinute; count = 0; }
    if (count >= 20) return { status: 429, error: 'Забагато спроб. Спробуй за хвилину.' };
    count += 1;
    if (!await available()) return { status: 503, error: 'Надсилання заявок тимчасово недоступне.' };

    const created = insert.run(id, now, payload).changes > 0;
    const saved = get.get(id);
    if (saved.payload !== payload) return { status: 409, error: 'Дані заявки змінилися.' };
    if (!demo && !saved.notified) {
      if (!claim.run(now + 120_000, id, now).changes) return { status: 409, error: 'Заявка ще надсилається.' };
      const [label, ...details] = notification(id, data);
      try {
        const result = await mailer.transport.sendMail({
          from: mailer.address, to: mailer.address, subject: 'Дивослід · ' + label,
          messageId: '<coffee-interest-' + id + '@dyvoslid.com>', text: [label, ...details].join('\n'),
        });
        if (!result.accepted?.length) throw Error('Recipient unconfirmed');
        finish.run(1, id);
      } catch {
        finish.run(0, id);
        mailReadiness.invalidate();
        return { status: 503, error: 'Не вдалося підтвердити надсилання. Спробуй ще раз.' };
      }
    }
    return { status: created ? 201 : 200, id };
  }

  return { demo, available, submit, close: () => db.close() };
}
