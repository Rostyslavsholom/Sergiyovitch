import { publicSiteUrl, siteConfig } from './site-config.mjs';

export const rodovid = {
  path: '/rodovid/',
  id: 'mii_rodovid',
  name: 'Мій родовід',
  price: 250,
  currency: 'UAH',
  description: 'Готова українська інструкція для ChatGPT: від сімейних спогадів до пошуку архівних записів і перевірки родинних зв’язків.',
};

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
  const checkout = httpsUrl(env.PUBLIC_RODOVID_CHECKOUT_URL);
  const terms = httpsUrl(env.PUBLIC_RODOVID_TERMS_URL);
  const support = String(env.PUBLIC_RODOVID_SUPPORT_EMAIL ?? '').trim();
  const seller = String(env.PUBLIC_RODOVID_SELLER ?? '').trim();
  // Social invoices issued by WayForPay use this exact host and a product slug.
  if (checkout?.hostname !== 'i.wayforpay.com' || !/^\/[a-z0-9_-]+\/?$/i.test(checkout.pathname) ||
      checkout.search || checkout.hash || !terms || !/^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i.test(support) || !seller) return null;
  return { checkoutUrl: checkout.href, termsUrl: terms.href, support, seller };
}
