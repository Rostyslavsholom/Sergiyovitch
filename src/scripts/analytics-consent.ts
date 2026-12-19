import type { EventName } from '../lib/events';
import { rodovid } from '../lib/rodovid.mjs';

const settings = document.querySelector<HTMLElement>('#analytics-consent');
if (settings && settings.dataset.siteOrigin === location.origin) {
  const measurementId = settings.dataset.measurementId!;
  const storageKey = 'sz-analytics-consent-v1';
  const queue: unknown[] = [];
  let choice: string | null = null;
  let started = false;
  let returnFocus: HTMLElement | null = null;
  try { choice = localStorage.getItem(storageKey); } catch { /* Consent can apply for this page only. */ }
  const gaWindow = window as unknown as Record<string, unknown>;
  const rodovidPage = Boolean(document.querySelector('[data-rodovid]'));
  const rodovidDemos = new Set<string>();
  const rodovidItem = { item_id: rodovid.id, item_name: rodovid.name, price: rodovid.price, quantity: 1 };
  const rodovidProductParams = { item_id: rodovid.id, value: rodovid.price, currency: rodovid.currency, items: [rodovidItem] };
  const safeEvents = new Set<EventName>(['article_view','article_read_50','article_read_90','article_complete','random_article_click','category_click','related_article_click','article_saved','search','share_article','support_cta_click','outbound_base_click','social_link_click']);
  function gtag(..._args: unknown[]) { queue.push(arguments); }
  function start() {
    gaWindow[`ga-disable-${measurementId}`] = false;
    if (started) return;
    started = true;
    gaWindow.dataLayer = queue;
    gaWindow.gtag = gtag;
    gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    gtag('js',new Date());
    let referrer = '';
    try { const url = new URL(document.referrer); referrer = url.origin + url.pathname; } catch { /* A direct visit has no referrer. */ }
    gtag('config',measurementId,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,page_location:location.origin+location.pathname,page_referrer:referrer});
    // Query strings, fragments, search phrases and external-link destinations are never forwarded.
    gtag('event','page_view',{page_location:location.origin+location.pathname,page_title:document.title,page_referrer:referrer});
    if (rodovidPage) gtag('event', 'view_item', rodovidProductParams);
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
    document.head.append(script);
  }
  function stop() {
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
    const detail = (event as CustomEvent<{ name: EventName; demo_type?: string; cta_position?: string }>).detail;
    if (!detail) return;
    const { name, demo_type: demoType, cta_position: position } = detail;
    if (safeEvents.has(name)) gtag('event',name,{page_location:location.origin+location.pathname});
    if (!rodovidPage) return;
    if (name === 'rodovid_demo_open' && (demoType === 'jump' || demoType === 'example') && !rodovidDemos.has(demoType)) {
      rodovidDemos.add(demoType);
      gtag('event', name, { item_id: rodovid.id, demo_type: demoType });
    }
    if (name === 'begin_checkout' && (position === 'hero' || position === 'demo' || position === 'offer' || position === 'sticky')) {
      gtag('event', name, { ...rodovidProductParams, cta_position: position, transport_type: 'beacon' });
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

if (settings && settings.dataset.siteOrigin !== location.origin) {
  for (const button of document.querySelectorAll<HTMLElement>('[data-analytics-open]')) button.hidden=true;
}
