import { coffeeFormats, coffeeProducts, packLabel, priceLabel } from '../data/coffee';

type CartItem = { sku: string; quantity: number };
const storageKey = 'dyvoslid-shop-preview-cart';
const maxQuantity = 20;
const variants = new Map(coffeeProducts.flatMap(product => product.variants.map(variant =>
  [variant.sku, { product, variant }] as const,
)));
const shop = document.querySelector<HTMLElement>('[data-shop]')!;
const demo = shop.dataset.testShop === 'true';
let ordersAvailable = demo;

function loadCart() {
  try {
    const value: unknown = JSON.parse(sessionStorage.getItem(storageKey) ?? '[]');
    if (!Array.isArray(value)) return [];
    const items = new Map<string, CartItem>();
    for (const item of value) {
      const variant = item && variants.get(item.sku)?.variant;
      if (!variant || (!demo && variant.price === null) ||
          !Number.isInteger(item.quantity) || item.quantity < 1) continue;
      items.set(item.sku, { sku: item.sku, quantity: Math.min(item.quantity, maxQuantity) });
    }
    return [...items.values()];
  } catch {
    return [];
  }
}

const dialog = shop.querySelector<HTMLDialogElement>('dialog')!;
const cartStage = dialog.querySelector<HTMLElement>('[data-cart-stage]')!;
const checkoutStage = dialog.querySelector<HTMLElement>('[data-checkout-stage]')!;
const successStage = dialog.querySelector<HTMLElement>('[data-success-stage]')!;
const heading = dialog.querySelector<HTMLElement>('#shop-drawer-title')!;
const form = dialog.querySelector<HTMLFormElement>('[data-checkout-form]')!;
const orderError = form.querySelector<HTMLElement>('[data-order-error]')!;
const lines = dialog.querySelector<HTMLUListElement>('[data-cart-lines]')!;
const rowTemplate = shop.querySelector<HTMLTemplateElement>('[data-cart-row]')!;
const cartOpener = shop.querySelector<HTMLButtonElement>('[data-cart-open]')!;
const status = shop.querySelector<HTMLElement>('[data-shop-status]')!;
const addFeedback = new WeakMap<HTMLButtonElement, number>();
let cart = loadCart();
let opener: HTMLButtonElement | null = null;
let pending = false;
let attempt: { key: string; id: string } | undefined;

function total() {
  let sum = 0;
  for (const item of cart) {
    const { price } = variants.get(item.sku)!.variant;
    if (price === null) return null;
    sum += price * item.quantity;
  }
  return sum;
}

function renderCart() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  shop.querySelectorAll<HTMLElement>('[data-cart-count]').forEach(el => { el.textContent = String(count); });
  shop.querySelectorAll<HTMLElement>('[data-cart-total]').forEach(el => { el.textContent = priceLabel(total()); });
  shop.querySelector<HTMLElement>('[data-mobile-cart]')!.hidden = !ordersAvailable || count === 0;
  dialog.querySelector<HTMLElement>('[data-cart-empty]')!.hidden = count > 0;
  dialog.querySelector<HTMLElement>('[data-cart-totals]')!.hidden = count === 0;
  lines.replaceChildren(...cart.map(item => {
    const { product, variant } = variants.get(item.sku)!;
    const pack = packLabel(variant.size, product.packUnit);
    const row = rowTemplate.content.firstElementChild!.cloneNode(true) as HTMLElement;
    row.dataset.itemKey = item.sku;
    row.querySelector('img')!.src = '/shop-media/' + product.image + '.webp';
    row.querySelector('[data-line-name]')!.textContent = product.name;
    row.querySelector('[data-line-format]')!.textContent = coffeeFormats[variant.format] + ', ' + pack;
    row.querySelector('[data-line-total]')!.textContent = priceLabel(variant.price === null ? null : variant.price * item.quantity);
    row.querySelector('[data-line-quantity]')!.textContent = String(item.quantity);
    const itemLabel = product.name + ', ' + coffeeFormats[variant.format] + ', ' + pack;
    const minus = row.querySelector<HTMLButtonElement>('[data-delta="-1"]')!;
    minus.setAttribute('aria-label', 'Зменшити кількість — ' + itemLabel);
    minus.disabled = item.quantity === 1;
    const plus = row.querySelector<HTMLButtonElement>('[data-delta="1"]')!;
    plus.setAttribute('aria-label', 'Збільшити кількість — ' + itemLabel);
    plus.disabled = item.quantity >= maxQuantity;
    row.querySelector('[data-delta="remove"]')!.setAttribute('aria-label', 'Прибрати — ' + itemLabel);
    return row;
  }));
}

function saveCart() {
  try { sessionStorage.setItem(storageKey, JSON.stringify(cart)); } catch {}
  renderCart();
}

function showStage(stage: 'cart' | 'checkout' | 'success') {
  cartStage.hidden = stage !== 'cart';
  checkoutStage.hidden = stage !== 'checkout';
  successStage.hidden = stage !== 'success';
  heading.textContent = { cart: 'Кошик', checkout: 'Оформлення замовлення', success: demo ? 'Тестове замовлення готове' : 'Замовлення надіслано' }[stage];
  dialog.scrollTop = 0;
  heading.focus();
}

shop.querySelectorAll<HTMLFormElement>('[data-coffee-id]').forEach(selection => {
  const button = selection.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  const caption = button.querySelector('span')!;
  selection.addEventListener('submit', event => {
    event.preventDefault();
    const item = variants.get(selection.dataset.selectedSku ?? '');
    if (!ordersAvailable || !item || item.product.id !== selection.dataset.coffeeId || (!demo && item.variant.price === null)) return;
    const { product, variant } = item;
    const existing = cart.find(item => item.sku === variant.sku);
    if (existing && existing.quantity >= maxQuantity) {
      status.textContent = 'У кошику вже ' + maxQuantity + ' упаковок цієї кави.';
      return;
    }
    if (existing) existing.quantity += 1;
    else cart.push({ sku: variant.sku, quantity: 1 });
    saveCart();
    status.textContent = 'У кошику: ' + product.name + ', ' + coffeeFormats[variant.format] + ', ' + packLabel(variant.size, product.packUnit) + ', ' + (existing?.quantity ?? 1) + ' шт.';
    clearTimeout(addFeedback.get(button));
    button.dataset.added = '';
    caption.textContent = 'У кошику';
    addFeedback.set(button, window.setTimeout(() => {
      delete button.dataset.added;
      caption.textContent = 'До кошика';
    }, 950));
  });
});

shop.querySelectorAll<HTMLButtonElement>('[data-cart-open]').forEach(button => button.addEventListener('click', () => {
  opener = button;
  dialog.showModal();
  showStage('cart');
}));
dialog.querySelectorAll('[data-cart-close]').forEach(button => button.addEventListener('click', () => dialog.close()));
dialog.addEventListener('close', () => {
  if (!pending) form.reset();
  (opener?.offsetWidth ? opener : cartOpener).focus();
});
dialog.addEventListener('cancel', event => { if (pending) event.preventDefault(); });
dialog.addEventListener('click', event => {
  if (!pending && event.target === dialog && event.clientX < dialog.getBoundingClientRect().left) dialog.close();
});
dialog.querySelector('[data-checkout-open]')!.addEventListener('click', () => showStage('checkout'));
dialog.querySelector('[data-checkout-back]')!.addEventListener('click', () => showStage('cart'));

lines.addEventListener('click', event => {
  if (!(event.target instanceof Element)) return;
  const control = event.target.closest<HTMLButtonElement>('button[data-delta]');
  if (!control) return;
  const key = control.closest<HTMLElement>('[data-item-key]')?.dataset.itemKey;
  const item = cart.find(line => line.sku === key);
  if (!item) return;
  const action = control.dataset.delta;
  if (action === 'remove') cart = cart.filter(line => line !== item);
  else item.quantity = Math.max(1, Math.min(maxQuantity, item.quantity + Number(action)));
  saveCart();
  const row = [...lines.querySelectorAll<HTMLElement>('[data-item-key]')].find(line => line.dataset.itemKey === key);
  (row?.querySelector<HTMLElement>('[data-delta="' + action + '"]:not(:disabled)') ??
    lines.querySelector<HTMLElement>('button:not(:disabled)') ?? heading).focus();
});

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (!ordersAvailable || !cart.length || pending) return;
  if (demo) {
    dialog.querySelector('[data-order-total]')!.textContent = priceLabel(total());
  } else {
    const order = { ...Object.fromEntries(new FormData(form)), items: cart };
    const key = JSON.stringify(order);
    if (attempt?.key !== key) attempt = { key, id: crypto.randomUUID() };
    pending = true;
    orderError.hidden = true;
    const controls = [...dialog.querySelectorAll<HTMLButtonElement>('[data-cart-close], [data-checkout-back], button[type="submit"]')];
    controls.forEach(control => { control.disabled = true; });
    try {
      const response = await fetch('/api/coffee-orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...order, id: attempt.id }),
      });
      const result = await response.json();
      if (!response.ok || typeof result.id !== 'string') {
        orderError.textContent = result.error ?? 'Заявку не вдалося надіслати. Спробуй ще раз.';
        orderError.hidden = false;
        return;
      }
      dialog.querySelector('[data-order-number]')!.textContent = result.id.slice(0, 8);
      attempt = undefined;
    } catch {
      orderError.textContent = 'Не вдалося зв’язатися із сайтом. Спробуй ще раз.';
      orderError.hidden = false;
      return;
    } finally {
      pending = false;
      controls.forEach(control => { control.disabled = false; });
    }
  }
  form.reset();
  cart = [];
  saveCart();
  showStage('success');
});
renderCart();
if (!demo) {
  fetch('/api/coffee-orders').then(response => response.ok ? response.json() : null).then(result => {
    if (result?.available !== true) return;
    ordersAvailable = true;
    shop.querySelectorAll<HTMLElement>('[data-order-enabled]').forEach(element => { element.hidden = false; });
    shop.querySelectorAll<HTMLElement>('[data-order-unavailable]').forEach(element => { element.hidden = true; });
    renderCart();
  }).catch(() => {});
}
