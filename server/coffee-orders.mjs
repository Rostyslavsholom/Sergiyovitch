import { DatabaseSync } from 'node:sqlite';
import { createHmac } from 'node:crypto';
import { join } from 'node:path';
import nodemailer from 'nodemailer';
import { coffeeFormats, coffeeProducts, packLabel, priceLabel } from '../src/data/coffee.ts';

const field = (value, maximum) => typeof value === 'string' && value.trim().length > 0 &&
  value.trim().length <= maximum && !/[\r\n\x00-\x1f\x7f]/.test(value) ? value.trim() : null;

function validateOrder(input, variants) {
  if (!input || typeof input.id !== 'string' || !/^[0-9a-f-]{36}$/.test(input.id) ||
      !Array.isArray(input.items) || input.items.length < 1 || input.items.length > variants.size) return null;
  const customer = field(input.customer, 100);
  const phone = field(input.phone, 30);
  const city = field(input.city, 100);
  const branch = field(input.branch, 120);
  const digits = phone?.replace(/\D/g, '');
  if (!customer || !phone || !city || !branch || !/^[+\d][\d ()-]+$/.test(phone) || digits.length < 7 || digits.length > 15) return null;
  const items = new Map();
  for (const line of input.items) {
    const offer = variants.get(line?.sku);
    if (!offer || items.has(line.sku) || !Number.isInteger(line.quantity) || line.quantity < 1 || line.quantity > 20) return null;
    items.set(line.sku, {
      sku: line.sku, quantity: line.quantity, name: offer.product.name, format: coffeeFormats[offer.variant.format],
      pack: packLabel(offer.variant.size, offer.product.packUnit), total: offer.variant.price * line.quantity,
    });
  }
  return { id: input.id, customer, phone, city, branch, items: [...items.values()].sort((a, b) => a.sku.localeCompare(b.sku)) };
}

export function coffeeMailReadiness(transport, clock) {
  let check;
  let nextCheck = 0;

  function available() {
    if (!check || clock() >= nextCheck) {
      nextCheck = clock() + 60_000;
      check = Promise.resolve().then(() => transport.verify()).then(() => true, () => false);
    }
    return check;
  }

  return { available, invalidate: () => { nextCheck = 0; } };
}

export function createCoffeeOrders({ dbPath, secret, transport, address, clock = Date.now, catalog = coffeeProducts }) {
  const variants = new Map(catalog.flatMap(product => product.variants
    .filter(variant => variant.status === 'available')
    .map(variant => [variant.sku, { product, variant }])));
  const db = new DatabaseSync(dbPath);
  db.exec(`PRAGMA busy_timeout=3000;
    CREATE TABLE IF NOT EXISTS coffee_notification (
      id TEXT PRIMARY KEY, fingerprint TEXT NOT NULL, lease INTEGER NOT NULL, sent INTEGER NOT NULL DEFAULT 0
    )`);
  const insert = db.prepare('INSERT OR IGNORE INTO coffee_notification (id, fingerprint, lease) VALUES (?, ?, ?)');
  const existing = db.prepare('SELECT fingerprint, sent FROM coffee_notification WHERE id = ?');
  const claim = db.prepare('UPDATE coffee_notification SET lease = ? WHERE id = ? AND sent = 0 AND lease <= ?');
  const markSent = db.prepare('UPDATE coffee_notification SET sent = 1 WHERE id = ?');
  const release = db.prepare('UPDATE coffee_notification SET lease = 0 WHERE id = ?');
  const { available, invalidate } = coffeeMailReadiness(transport, clock);
  let windowStart = 0;
  let count = 0;

  async function submit(input) {
    const order = validateOrder(input, variants);
    if (!order) return { status: 400, error: 'Перевір контактні дані й доступність вибраної кави.' };
    const now = clock();
    const fingerprint = createHmac('sha256', secret).update(JSON.stringify(order)).digest('hex');
    const previous = existing.get(order.id);
    if (previous && previous.fingerprint !== fingerprint) return { status: 409, error: 'Склад заявки змінився. Перевір кошик і надішли її ще раз.' };
    if (previous?.sent) return { status: 200, id: order.id };
    if (now - windowStart >= 60_000) { windowStart = now; count = 0; }
    if (count >= 20) return { status: 429, error: 'Забагато спроб. Спробуй за хвилину.' };
    count += 1;
    if (!await available()) return { status: 503, error: 'Надсилання заявок тимчасово недоступне. Твій кошик збережено.' };

    const lease = now + 120_000;
    if (!insert.run(order.id, fingerprint, lease).changes) {
      const current = existing.get(order.id);
      if (current.fingerprint !== fingerprint) return { status: 409, error: 'Склад заявки змінився. Перевір кошик і надішли її ще раз.' };
      if (current.sent) return { status: 200, id: order.id };
      if (!claim.run(lease, order.id, now).changes) return { status: 409, error: 'Заявка ще надсилається. Зачекай і спробуй знову.' };
    }

    const total = order.items.reduce((sum, line) => sum + line.total, 0);
    const body = [
      'Заявка на каву з dyvoslid.com',
      '',
      'Номер: ' + order.id,
      'Ім’я: ' + order.customer,
      'Телефон: ' + order.phone,
      'Нова пошта: ' + order.city + ', ' + order.branch,
      '',
      ...order.items.map(line => [line.name, line.format, line.pack, line.quantity + ' шт.', priceLabel(line.total)].join(' · ')),
      '',
      'Разом за каву: ' + priceLabel(total),
      'Оплата і доставка після підтвердження.',
    ].join('\n');

    try {
      const info = await transport.sendMail({
        from: address, to: address, subject: 'Дивослід · замовлення кави ' + order.id.slice(0, 8),
        messageId: '<coffee-' + order.id + '@dyvoslid.com>', text: body,
      });
      if (!info.accepted?.length) throw new Error('No recipient accepted');
    } catch {
      release.run(order.id);
      invalidate();
      return { status: 503, error: 'Заявку не вдалося надіслати. Спробуй ще раз.' };
    }
    markSent.run(order.id);
    return { status: 201, id: order.id };
  }

  return { available, submit, close: () => db.close() };
}

export function gmailOrderMailer(env = process.env) {
  const address = env.ORDER_EMAIL_TO?.trim().toLowerCase();
  const password = env.ORDER_EMAIL_APP_PASSWORD?.replace(/\s/g, '');
  if (!address || !/^[a-z0-9._+%-]+@gmail\.com$/.test(address) || !password) return null;
  const transport = nodemailer.createTransport({
    host: 'smtp.gmail.com', port: 465, secure: true, auth: { user: address, pass: password },
    connectionTimeout: 6000, greetingTimeout: 6000, socketTimeout: 12_000,
  });
  return { transport, address };
}

export function gmailCoffeeOrders({ directory, secret, env = process.env }) {
  const mailer = gmailOrderMailer(env);
  return mailer ? createCoffeeOrders({ dbPath: join(directory, 'coffee-notifications.sqlite'), secret, ...mailer }) : null;
}
