import { track } from '../lib/events';

const landing = document.querySelector<HTMLElement>('[data-rodovid]');
if (landing) {
  landing.addEventListener('click', event => {
    const target = event.target instanceof Element ? event.target : null;
    const checkout = target?.closest<HTMLAnchorElement>('a[data-rodovid-cta]');
    if (checkout) track('begin_checkout', { cta_position: checkout.dataset.rodovidCta });
    if (target?.closest('a[data-rodovid-demo-jump]')) track('rodovid_demo_open', { demo_type: 'jump' });
  });
  const example = landing.querySelector<HTMLDetailsElement>('[data-rodovid-example]');
  example?.addEventListener('toggle', () => {
    if (example.open) track('rodovid_demo_open', { demo_type: 'example' });
  });

  const sticky = landing.querySelector<HTMLElement>('[data-rodovid-sticky]');
  const hero = landing.querySelector('[data-rodovid-cta="hero"]');
  const offer = landing.querySelector('[data-rodovid-cta="offer"]');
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
