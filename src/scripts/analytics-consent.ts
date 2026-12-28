import type { EventName } from '../lib/events';
import { rodovid, rodovidPlans } from '../lib/rodovid.mjs';

const settings = document.querySelector<HTMLElement>('#analytics-consent');
const preview = settings?.dataset.preview === 'true';
if (settings && (preview || settings.dataset.siteOrigin === location.origin)) {
  const measurementId = settings.dataset.measurementId!;
  const storageKey = preview ? 'sz-rodovid-preview-consent-v1' : 'sz-analytics-consent-v1';
  const attributionKey = 'sz-rodovid-utm-v1';
  const queue: unknown[] = [];
  let choice: string | null = null;
  let started = false;
  let returnFocus: HTMLElement | null = null;
  let offerObserver: IntersectionObserver | undefined;
  let viewedOffer = false;
  try { choice = localStorage.getItem(storageKey); } catch { /* Consent can apply for this page only. */ }
  const gaWindow = window as unknown as Record<string, unknown>;
  const rodovidOffer = document.querySelector('[data-rodovid] #offer');
  const rodovidItems = new Map(rodovidPlans.map(plan => [
    plan.id, { item_id: 'mii_rodovid_' + plan.id, item_name: rodovid.name + ' · ' + plan.name, price: plan.price, quantity: 1 },
  ]));
  const safeEvents = new Set<EventName>(['article_view','article_read_50','article_read_90','article_complete','random_article_click','category_click','related_article_click','article_saved','search','share_article','support_cta_click','outbound_base_click','social_link_click']);
  function gtag(..._args: unknown[]) { queue.push(arguments); }
  function rodovidAttribution() {
    const query = new URLSearchParams(location.search);
    const values: Record<string, string> = {};
    for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term']) {
      const value = query.get(key)?.trim();
      if (value && /^[\p{L}\p{N} _.-]{1,80}$/u.test(value)) values[key] = value;
    }
    try {
      if (Object.keys(values).length) sessionStorage.setItem(attributionKey, JSON.stringify(values));
      else return JSON.parse(sessionStorage.getItem(attributionKey) ?? '{}') as Record<string, string>;
    } catch { /* Attribution is optional if session storage is unavailable. */ }
    return values;
  }
  function observeOffer() {
    if (!rodovidOffer || viewedOffer) return;
    offerObserver = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting || choice !== 'accepted' || viewedOffer) return;
      viewedOffer = true;
      offerObserver?.disconnect();
      gtag('event', 'view_offer');
    });
    offerObserver.observe(rodovidOffer);
  }
  function start() {
    if (preview) return;
    gaWindow[`ga-disable-${measurementId}`] = false;
    if (started) { observeOffer(); return; }
    started = true;
    gaWindow.dataLayer = queue;
    gaWindow.gtag = gtag;
    gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    gtag('js',new Date());
    let referrer = '';
    try { const url = new URL(document.referrer); referrer = url.origin + url.pathname; } catch { /* A direct visit has no referrer. */ }
    gtag('config',measurementId,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,page_location:location.origin+location.pathname,page_referrer:referrer});
    // Only individual campaign fields are read from the landing URL. The URL itself excludes its query and hash.
    gtag('event','page_view',{page_location:location.origin+location.pathname,page_title:document.title,page_referrer:referrer});
    if (rodovidOffer) {
      gtag('event', 'view_landing', rodovidAttribution());
      observeOffer();
    }
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
    document.head.append(script);
  }
  function stop() {
    if (preview) return;
    offerObserver?.disconnect();
    if (rodovidOffer) {
      try { sessionStorage.removeItem(attributionKey); } catch { /* Storage can be unavailable. */ }
    }
    gaWindow[`ga-disable-${measurementId}`] = true;
    const domains = location.hostname.split('.');
    for (const entry of document.cookie.split(';')) {
      const name = entry.trim().split('=')[0];
      if (!/^_ga(?:_|$)/.test(name)) continue;
      document.cookie = `${name}=; Max-Age=0; Path=/`;
      for (let i=0;i<domains.length-1;i++) document.cookie = `${name}=; Max-Age=0; Path=/; Domain=${domains.slice(i).join('.')}`;
    }
  }
  function apply(value: string, keyboard = false) {
    choice = value;
    try { localStorage.setItem(storageKey,value); } catch { /* Keep the in-memory choice. */ }
    if (value === 'accepted') start(); else stop();
    settings!.hidden = true;
    if (keyboard) (returnFocus ?? document.querySelector<HTMLElement>('#main'))?.focus({preventScroll:true});
  }
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-analytics-open]')) button.addEventListener('click',()=>{returnFocus=button;settings.hidden=false;settings.querySelector<HTMLButtonElement>('[data-analytics-accept]')?.focus();});
  settings.querySelector<HTMLButtonElement>('[data-analytics-accept]')?.addEventListener('click',event=>apply('accepted',event.detail===0));
  settings.querySelector<HTMLButtonElement>('[data-analytics-deny]')?.addEventListener('click',event=>apply('denied',event.detail===0));
  document.addEventListener('sz:event',event=>{
    if (choice !== 'accepted' || !started) return;
    const detail = (event as CustomEvent<{ name: EventName; plan_id?: string }>).detail;
    if (!detail) return;
    const { name, plan_id: planId } = detail;
    if (safeEvents.has(name)) gtag('event',name,{page_location:location.origin+location.pathname});
    if (!rodovidOffer) return;
    const item = rodovidItems.get(planId ?? '');
    if (name === 'click_buy' && item) {
      gtag('event', name, { version: planId, currency: rodovid.currency, value: item.price, items: [item], transport_type: 'beacon' });
    }
  });
  window.addEventListener('storage',event=>{
    if (event.key!==storageKey) return;
    choice=event.newValue;
    settings.hidden=choice==='accepted'||choice==='denied';
    if (choice==='accepted') start(); else stop();
  });
  settings.hidden=choice==='accepted'||choice==='denied';
  if (choice==='accepted') start();
}

if (settings && !preview && settings.dataset.siteOrigin !== location.origin) {
  for (const button of document.querySelectorAll<HTMLElement>('[data-analytics-open]')) button.hidden=true;
}
