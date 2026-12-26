import { track } from '../lib/events';

const landing = document.querySelector<HTMLElement>('[data-rodovid]');
if (landing) {
  landing.addEventListener('click', event => {
    const target = event.target instanceof Element ? event.target : null;
    const checkout = target?.closest<HTMLAnchorElement>('a[data-rodovid-checkout]');
    if (checkout) track('begin_checkout', { plan_id: checkout.dataset.rodovidCheckout });
  });

  const sticky = landing.querySelector<HTMLElement>('[data-rodovid-sticky]');
  const hero = landing.querySelector('[data-rodovid-choose]');
  const offer = landing.querySelector('#versions');
  const footer = document.querySelector('.site-footer');
  if (sticky && hero && offer && footer) {
    const viewport = window.visualViewport;
    const visible = (element: Element) => {
      const { top, bottom } = element.getBoundingClientRect();
      return bottom > 0 && top < (viewport?.height ?? innerHeight);
    };
    const update = () => {
      const keyboard = viewport && viewport.height < innerHeight - 110;
      const editing = document.activeElement?.matches('input, textarea, select, [contenteditable="true"]');
      sticky.hidden = Boolean(keyboard || editing) || hero.getBoundingClientRect().bottom > 0 || visible(offer) || visible(footer);
    };
    const observer = new IntersectionObserver(update);
    for (const element of [hero, offer, footer]) observer.observe(element);
    viewport?.addEventListener('resize', update);
    document.addEventListener('focusin', update);
    document.addEventListener('focusout', () => requestAnimationFrame(update));
    update();
  }
}
