import { publicSiteUrl, siteConfig } from './site-config.mjs';

export const rodovid = {
  path: '/rodovid/',
  name: 'Мій родовід',
  promptCharacters: 16000,
  currency: 'UAH',
  description: 'Промпти для ChatGPT і Claude, щоб побудувати генеалогічне дерево, знайти архівні записи та перевірити родинні зв’язки.',
};

export const rodovidPlans = [
  { id: 'chatgpt', name: 'ChatGPT', price: 250, files: 1 },
  { id: 'bundle', name: 'ChatGPT + Claude', price: 350, files: 2 },
  { id: 'claude', name: 'Claude', price: 250, files: 1 },
];

export const rodovidMinimumPrice = Math.min(...rodovidPlans.map(plan => plan.price));

/** @type {{ archive: { path: string, alt: string, width: number, height: number, credit: string } | null,
 * share: { path: string, alt: string, width: number, height: number } | null }} */
export const rodovidMedia = { archive: null, share: null };

function httpsUrl(value) {
  try {
    const url = new URL(String(value ?? '').trim());
    return url.protocol === 'https:' && !url.username && !url.password && !url.port ? url : null;
  } catch {
    return null;
  }
}

export function rodovidOffer(env = {}, preview = false) {
  if (preview || env.PUBLIC_RODOVID_SALES_ENABLED !== 'true' || siteConfig(env).origin !== publicSiteUrl) return null;
  const terms = httpsUrl(env.PUBLIC_RODOVID_TERMS_URL);
  const support = String(env.PUBLIC_RODOVID_SUPPORT_EMAIL ?? '').trim();
  const seller = String(env.PUBLIC_RODOVID_SELLER ?? '').trim();
  if (!terms || !/^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i.test(support) || !seller) return null;

  /** @type {Record<string, string>} */
  const checkoutUrls = {};
  for (const { id } of rodovidPlans) {
    const url = httpsUrl(env[`PUBLIC_RODOVID_CHECKOUT_${id.toUpperCase()}_URL`]);
    // WayForPay social invoices use this exact host and a single product slug.
    if (url?.hostname !== 'i.wayforpay.com' || !/^\/[a-z0-9_-]+\/?$/i.test(url.pathname) || url.search || url.hash) return null;
    checkoutUrls[id] = url.href;
  }
  if (new Set(Object.values(checkoutUrls).map(url => url.replace(/\/$/, ''))).size !== rodovidPlans.length) return null;
  return { checkoutUrls, termsUrl: terms.href, support, seller };
}
