import assert from 'node:assert/strict';
import test from 'node:test';
import { rodovidOffer } from '../src/lib/rodovid.mjs';

const release = {
  PUBLIC_RODOVID_SALES_ENABLED: 'true',
  PUBLIC_RODOVID_CHECKOUT_CHATGPT_URL: 'https://i.wayforpay.com/rodovid-fixture-chatgpt',
  PUBLIC_RODOVID_CHECKOUT_BUNDLE_URL: 'https://i.wayforpay.com/rodovid-fixture-bundle',
  PUBLIC_RODOVID_CHECKOUT_CLAUDE_URL: 'https://i.wayforpay.com/rodovid-fixture-claude',
  PUBLIC_RODOVID_TERMS_URL: 'https://example.test/terms/',
  PUBLIC_RODOVID_SUPPORT_EMAIL: 'support@example.test',
  PUBLIC_RODOVID_SELLER: 'Продавець QA',
};

test('Rodovid checkout requires an approved public offer and stays closed in previews', () => {
  assert.deepEqual(rodovidOffer(release)?.checkoutUrls, {
    chatgpt: release.PUBLIC_RODOVID_CHECKOUT_CHATGPT_URL,
    bundle: release.PUBLIC_RODOVID_CHECKOUT_BUNDLE_URL,
    claude: release.PUBLIC_RODOVID_CHECKOUT_CLAUDE_URL,
  });
  assert.equal(rodovidOffer({ ...release, PUBLIC_RODOVID_CHECKOUT_BUNDLE_URL: release.PUBLIC_RODOVID_CHECKOUT_CHATGPT_URL + '/' }), null);
  assert.equal(rodovidOffer(release, true), null);
  assert.equal(rodovidOffer({ ...release, PUBLIC_SITE_URL: 'https://staging.example.test' }), null);
  for (const key of Object.keys(release)) assert.equal(rodovidOffer({ ...release, [key]: '' }), null);
});

test('Rodovid checkout accepts only direct HTTPS social invoice links', () => {
  const invalidLinks = [
    'http://i.wayforpay.com/rodovid-fixture',
    'https://i.wayforpay.com.example.test/rodovid-fixture',
    'https://user@i.wayforpay.com/rodovid-fixture',
    'https://i.wayforpay.com/',
    'https://i.wayforpay.com/rodovid-fixture?email=example',
    'https://i.wayforpay.com/rodovid-fixture#example',
  ];
  for (const url of invalidLinks) assert.equal(rodovidOffer({ ...release, PUBLIC_RODOVID_CHECKOUT_CLAUDE_URL: url }), null);
});
