import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { createCoffeeOrders } from '../server/coffee-orders.mjs';
import { createApp } from '../server/app.mjs';

const address = 'sender@example.test';
const origin = 'https://shop.example';
const secret = 'test-secret-that-does-not-exist-in-production';
const catalog = [{
  name: 'Момент для себе', packUnit: 'grams',
  variants: [{ sku: 'milky-way-250-ground', size: 250, format: 'ground', price: 500, status: 'available' }],
}];
const request = () => ({
  id: randomUUID(), customer: 'Тест Покупець', phone: '+380000000000', city: 'Київ', branch: '17',
  items: [{ sku: 'milky-way-250-ground', quantity: 2 }], total: 1, to: 'ignored@example.test',
});

test('checkout sends the configured recipient verified cart totals and replays a sent order safely', async t => {
  const messages = [];
  const orders = createCoffeeOrders({ dbPath: ':memory:', secret, address, catalog, transport: {
    verify: async () => true,
    sendMail: async message => { messages.push(message); return { accepted: [address] }; },
  } });
  const app = createApp({ articleIds: [], dbPath: ':memory:', secret, origin, coffeeOrders: orders });
  await new Promise(resolve => app.server.listen(0, '127.0.0.1', resolve));
  t.after(async () => {
    await new Promise(resolve => app.server.close(resolve));
    orders.close();
    app.store.close();
  });
  const url = 'http://127.0.0.1:' + app.server.address().port + '/api/coffee-orders';
  const post = (body, senderOrigin = origin) => fetch(url, { method: 'POST', headers: {
    'Content-Type': 'application/json', Origin: senderOrigin,
  }, body: JSON.stringify(body) });

  assert.deepEqual(await (await fetch(url)).json(), { available: true });
  const order = request();
  assert.equal((await post(order, 'https://other.example')).status, 403);
  assert.equal((await post({ ...order, items: [{ sku: 'milky-way-500-ground', quantity: 1 }] })).status, 400);
  const response = await post(order);
  assert.equal(response.status, 201);
  assert.deepEqual(await response.json(), { id: order.id });
  assert.equal((await post(order)).status, 200);
  assert.equal((await post({ ...order, branch: '18' })).status, 409);
  assert.equal(messages.length, 1);
  assert.equal(messages[0].to, address);
  assert.match(messages[0].text, /1\s000\s₴/);
  assert.match(messages[0].text, /Момент для себе · Мелена · 250 г · 2 шт\./);
  assert(!messages[0].text.includes('ignored@example.test'));
});

test('a rejected email can be retried under the same order number', async t => {
  let attempts = 0;
  const orders = createCoffeeOrders({ dbPath: ':memory:', secret, address, catalog, transport: {
    verify: async () => true,
    sendMail: async () => ({ accepted: ++attempts === 1 ? [] : [address] }),
  } });
  t.after(() => orders.close());
  const order = request();
  assert.equal((await orders.submit(order)).status, 503);
  assert.deepEqual(await orders.submit(order), { status: 201, id: order.id });
  assert.deepEqual(await orders.submit(order), { status: 200, id: order.id });
  assert.equal(attempts, 2);
});
