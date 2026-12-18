const forms = [...document.querySelectorAll<HTMLFormElement>('[data-coffee-request]')];

if (forms.length) {
  const availability = fetch('/api/coffee-interest').then(response => response.json()).catch(() => null);
  for (const form of forms) {
    const fields = form.querySelector<HTMLFieldSetElement>('[data-request-fields]')!;
    const status = form.querySelector<HTMLElement>('[data-request-status]')!;
    const kind = form.dataset.coffeeRequest;
    const demo = form.dataset.requestDemo === 'true';
    let pending: { key: string; id: string } | undefined;

    void availability.then(result => {
      if (result?.available === true && result.demo === demo) {
        fields.disabled = false;
        status.textContent = demo ? 'Для перевірки введи тестові контакти.' : '';
      } else {
        status.textContent = 'Приймання заявок поки недоступне.';
      }
    });

    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (fields.disabled) return;
      const values = new FormData(form);
      const details = kind === 'club'
        ? { telegram: values.get('telegram') }
        : { sku: values.get('sku'), contact: values.get('contact'), quantity: Number(values.get('quantity')), note: values.get('note') };
      const request = { kind, customer: values.get('customer'), consent: values.has('consent'), ...details };
      const key = JSON.stringify(request);
      if (pending?.key !== key) pending = { key, id: crypto.randomUUID() };
      fields.disabled = true;
      status.textContent = 'Зберігаємо заявку…';

      try {
        const response = await fetch('/api/coffee-interest', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...request, id: pending.id }),
        });
        const result = await response.json();
        if (!response.ok) throw Error(result.error);
        pending = undefined;
        const sku = form.querySelector<HTMLInputElement>('input[name="sku"]');
        const selectedSku = sku?.value;
        form.reset();
        if (sku && selectedSku) sku.value = selectedSku;
        status.textContent = demo ? 'Тестову заявку збережено.' : kind === 'club'
          ? 'Заявку отримано. Сергійович напише тобі в Telegram.'
          : 'Заявку отримано. Сергійович зв’яжеться з тобою.';
      } catch (error) {
        status.textContent = error instanceof Error && error.message.startsWith('Перевір')
          ? error.message
          : 'Не вдалося зберегти заявку. Спробуй ще раз.';
      } finally {
        fields.disabled = false;
      }
    });
  }
}
