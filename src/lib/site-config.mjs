export const temporarySiteUrl = 'https://assured-coral-deer-16.hostingersite.com';

export function siteConfig(env = {}) {
  const configured = String(env.PUBLIC_SITE_URL ?? '').trim();
  const url = new URL(configured || temporarySiteUrl);
  if (url.protocol !== 'https:' || url.username || url.password || url.pathname !== '/' || url.search || url.hash) {
    throw new Error('PUBLIC_SITE_URL має бути HTTPS-адресою головного домену без шляху, пароля чи параметрів.');
  }
  const indexing = env.PUBLIC_INDEXING_ENABLED === 'true';
  if (indexing && (!configured || /(?:\.hostingersite\.com|\.preview\.chatgpt\.site|localhost)$/.test(url.hostname))) {
    throw new Error('Індексацію можна ввімкнути після встановлення власного PUBLIC_SITE_URL.');
  }
  const measurementId = String(env.PUBLIC_GA_MEASUREMENT_ID ?? '').trim();
  if (measurementId && !/^G-[A-Z0-9]{4,20}$/.test(measurementId)) throw new Error('Некоректний PUBLIC_GA_MEASUREMENT_ID.');
  const googleVerification = String(env.PUBLIC_GOOGLE_SITE_VERIFICATION ?? '').trim();
  if (googleVerification && !/^[A-Za-z0-9_-]{10,200}$/.test(googleVerification)) throw new Error('Некоректний PUBLIC_GOOGLE_SITE_VERIFICATION.');
  return { origin: url.origin, indexing, measurementId, googleVerification, analytics: env.PUBLIC_ANALYTICS_ENABLED === 'true' && Boolean(measurementId) };
}
