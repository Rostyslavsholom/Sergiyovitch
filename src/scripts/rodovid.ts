import { track } from '../lib/events';

const landing = document.querySelector<HTMLElement>('[data-rodovid]');
if (landing) {
  const modal = landing.querySelector<HTMLDialogElement>('.rodovid-lightbox');
  const modalImage = modal?.querySelector<HTMLImageElement>('img');

  landing.addEventListener('click', event => {
    if (!(event.target instanceof Element)) return;
    const checkout = event.target.closest<HTMLAnchorElement>('a[data-rodovid-checkout]');
    if (checkout) track('click_buy', { plan_id: checkout.dataset.rodovidCheckout });

    const scan = event.target.closest<HTMLAnchorElement>('a[data-rodovid-scan]');
    const image = scan?.querySelector('img');
    if (!scan || !image || !modalImage || !modal?.showModal || modal.open ||
        event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    modalImage.src = scan.href;
    modalImage.alt = image.alt;
    modal.showModal();
  });

  modal?.addEventListener('click', event => {
    if (event.target !== modal) return;
    const bounds = modal.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) modal.close();
  });

  const sticky = landing.querySelector<HTMLElement>('[data-rodovid-sticky]');
  const heroAction = landing.querySelector('[data-rodovid-choose]');
  const comparisonAction = landing.querySelector('#rodovid-price-comparison .rodovid-button');
  const offer = landing.querySelector('#offer');
  const final = landing.querySelector('.rodovid-final');
  const footer = document.querySelector('.rodovid-footer');

  if (sticky && heroAction && comparisonAction && offer && final && footer) {
    const viewport = window.visualViewport;
    const visible = (element: Element) => {
      const { top, bottom } = element.getBoundingClientRect();
      return bottom > 0 && top < (viewport?.height ?? innerHeight);
    };
    const inlineActions = [comparisonAction, offer, final, footer];
    const update = () => {
      sticky.hidden = heroAction.getBoundingClientRect().bottom > 0 || inlineActions.some(visible);
    };
    const observer = new IntersectionObserver(update);
    for (const element of [heroAction, ...inlineActions]) observer.observe(element);
    viewport?.addEventListener('resize', update);
    update();
  }
}
