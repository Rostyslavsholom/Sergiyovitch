import { coffeeProducts, priceLabel, productTitle, variantPath } from '../data/coffee';

const products = new Map(coffeeProducts.map(product => [product.id, product]));
const demo = document.querySelector('[data-shop]')?.getAttribute('data-test-shop') === 'true';

document.querySelectorAll<HTMLFormElement>('[data-coffee-id]').forEach(selection => {
  const product = products.get(selection.dataset.coffeeId ?? '');
  if (!product) return;
  const detail = selection.hasAttribute('data-coffee-detail');
  const sizeInputs = [...selection.querySelectorAll<HTMLInputElement>('input[name="size"]')];
  const formatInputs = [...selection.querySelectorAll<HTMLInputElement>('input[name="format"]')];
  const photoLink = selection.closest('article')?.querySelector<HTMLAnchorElement>('[data-coffee-photo]');
  const titleLink = selection.querySelector<HTMLAnchorElement>('h3 a');
  const title = selection.querySelector<HTMLElement>('[data-variant-title]')!;
  const price = selection.querySelector<HTMLElement>('[data-variant-price]')!;
  const button = selection.querySelector<HTMLButtonElement>('button[type="submit"]');

  function update() {
    const values = new FormData(selection);
    const pack = product!.variants.filter(variant => variant.size === Number(values.get('size')));
    const selected = pack.find(variant => variant.format === values.get('format')) ?? pack[0];
    if (!selected) return;
    for (const input of formatInputs) {
      input.disabled = !pack.some(variant => variant.format === input.value);
      input.checked = input.value === selected.format;
    }
    const label = productTitle(product!, selected);
    const path = variantPath(product!, selected);
    title.textContent = label;
    price.textContent = priceLabel(selected.price);
    selection.dataset.selectedSku = selected.sku;
    if (button) {
      button.setAttribute('aria-label', 'До кошика: ' + label);
      button.disabled = !demo && selected.price === null;
      button.querySelector('span')!.textContent = button.disabled ? 'Фасування ще готується' : 'До кошика';
    }
    if (photoLink) {
      photoLink.href = path;
      photoLink.setAttribute('aria-label', 'Відкрити товар: ' + label);
    }
    if (titleLink) titleLink.href = path;
    return path;
  }

  const query = new URLSearchParams(location.search);
  if (detail) {
    const requested = product.variants.find(variant => variant.format === query.get('format') && String(variant.size) === query.get('size'));
    if (requested) {
      for (const input of sizeInputs) input.checked = input.value === String(requested.size);
      for (const input of formatInputs) {
        input.disabled = false;
        input.checked = input.value === requested.format;
      }
    }
  }
  selection.addEventListener('change', () => {
    const path = update();
    if (detail && path) history.replaceState(history.state, '', path + location.hash);
  });
  update();
});
