import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { createCoffeeInterest } from '../server/coffee-interest.mjs';

const club = () => ({ id: randomUUID(), kind: 'club', customer: 'Тест', telegram: '@Dyvoslid_test', consent: true });

test('club requests validate consent and Telegram, and retries keep the same application', async t => {
  const service = createCoffeeInterest({ dbPath: ':memory:' });
  t.after(() => service.close());
  const request = club();
  assert.equal(service.demo, true);
  assert.equal((await service.submit({ ...request, consent: false })).status, 400);
  assert.equal((await service.submit({ ...request, telegram: 'https://other.example/user' })).status, 400);
  assert.equal((await service.submit(request)).status, 201);
  assert.equal((await service.submit({ ...request, telegram: 'dyvoslid_test' })).status, 200);
  assert.equal((await service.submit({ ...request, customer: 'Інший' })).status, 409);
});

test('only current preorder variants accept requests', async t => {
  const service = createCoffeeInterest({ dbPath: ':memory:' });
  t.after(() => service.close());
  const request = {
    id: randomUUID(), kind: 'preorder', customer: 'Тест', contact: 'preview@example.test',
    sku: 'burundi-ground-250', quantity: 2, consent: true,
  };
  assert.equal((await service.submit({ ...request, sku: 'burundi-ground-500' })).status, 400);
  assert.equal((await service.submit({ ...request, quantity: 0 })).status, 400);
  assert.equal((await service.submit(request)).status, 201);
});

test('club notification links to Telegram and a failed email can be retried', async t => {
  const address = 'preview@example.test';
  const messages = [];
  const service = createCoffeeInterest({ dbPath: ':memory:', mailer: { address, transport: {
    verify: async () => true,
    sendMail: async message => {
      messages.push(message);
      return { accepted: messages.length === 1 ? [] : [address] };
    },
  } } });
  t.after(() => service.close());
  const request = club();
  assert.equal((await service.submit(request)).status, 503);
  assert.equal((await service.submit(request)).status, 200);
  assert.equal((await service.submit(request)).status, 200);
  assert.equal(messages.length, 2);
  assert.equal(messages[1].to, address);
  assert.match(messages[1].text, /https:\/\/t\.me\/dyvoslid_test/);
});

test('production applications wait for SMTP authentication', async t => {
  let now = 0;
  let checks = 0;
  const address = 'preview@example.test';
  const service = createCoffeeInterest({ dbPath: ':memory:', clock: () => now, mailer: { address, transport: {
    verify: async () => {
      checks += 1;
      if (now < 60_000) throw new Error('Authentication unavailable');
    },
    sendMail: async () => ({ accepted: [address] }),
  } } });
  t.after(() => service.close());
  const request = club();
  assert.equal(await service.available(), false);
  assert.equal((await service.submit(request)).status, 503);
  assert.equal(checks, 1);
  now = 60_000;
  assert.equal(await service.available(), true);
  assert.equal((await service.submit(request)).status, 201);
  assert.equal(checks, 2);
});
