import { coffeePhoto, coffeeProducts, priceLabel, productTitle, variantPath } from '../data/coffee';

const products = new Map(coffeeProducts.map(product => [product.id, product]));

document.querySelectorAll<HTMLFormElement>('[data-coffee-id]').forEach(selection => {
  const product = products.get(selection.dataset.coffeeId ?? '');
  if (!product) return;
  const detail = selection.hasAttribute('data-coffee-detail');
  const sizeInputs = [...selection.querySelectorAll<HTMLInputElement>('input[name="size"]')];
  const formatInputs = [...selection.querySelectorAll<HTMLInputElement>('input[name="format"]')];
  const card = selection.closest('article, .coffee-detail');
  const photoLink = card?.querySelector<HTMLAnchorElement>('[data-coffee-photo]');
  const image = card?.querySelector<HTMLImageElement>('[data-variant-image]');
  const titleLink = selection.querySelector<HTMLAnchorElement>('h3 a');
  const title = selection.querySelector<HTMLElement>('[data-variant-title]')!;
  const price = selection.querySelector<HTMLElement>('[data-variant-price]')!;
  const button = selection.querySelector<HTMLButtonElement>('button[type="submit"]');

  const preorderLink = selection.querySelector<HTMLAnchorElement>('[data-preorder-link]');
  const coming = selection.querySelector<HTMLElement>('[data-variant-coming]');
  const preorder = detail ? document.getElementById('coffee-request') : null;
  const preorderSku = preorder?.querySelector<HTMLInputElement>('input[name="sku"]');
  const preorderVariant = preorder?.querySelector<HTMLElement>('[data-request-variant]');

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
      button.disabled = selected.status !== 'available';
    }
    if (preorderLink) {
      preorderLink.hidden = selected.status !== 'preorder';
      preorderLink.href = detail ? '#coffee-request' : path + '#coffee-request';
    }
    if (coming) coming.hidden = selected.status !== 'coming_soon';
    if (preorder) preorder.hidden = selected.status !== 'preorder';
    if (preorderSku) preorderSku.value = selected.sku;
    if (preorderVariant) preorderVariant.textContent = label + ' · ' + priceLabel(selected.price);
    if (image) {
      const photo = coffeePhoto(product!, selected);
      if (image.getAttribute('src') !== photo.path) image.src = photo.path;
      image.alt = photo.alt;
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
