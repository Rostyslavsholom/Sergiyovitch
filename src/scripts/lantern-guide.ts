type Step = { selector: string; title: string; copy: string };

const isPreview = document.documentElement.dataset.demo === 'true';
const storageKey = (isPreview ? 'sz-demo-' : 'sz-') + 'lantern-hints-v1';
const panel = document.querySelector<HTMLElement>('#lantern-tour');
const launchers = [...document.querySelectorAll<HTMLButtonElement>('[data-lantern-launch]')];
const switches = [...document.querySelectorAll<HTMLButtonElement>('[data-lantern-toggle]')];
const article = Boolean(document.querySelector('.reader'));
const definitions: Step[] = article ? [
  { selector: '.reader-tools [data-save-id]', title: 'Збережи на потім', copy: 'Ця закладка збереже історію в цьому браузері. Повернешся до неї, коли буде час.' },
  { selector: '.next-story', title: 'Стежка до наступної історії', copy: 'Тут починається наступне відкриття. Натисни на цю картку, щоб продовжити читати.' },
  { selector: '.reader-support a', title: 'Підтримка проєкту', copy: 'Якщо захочеш допомогти проєкту, ця кнопка веде до способів підтримки.' },
] : [
  { selector: '.site-header [data-random]', title: 'Довірся випадку', copy: 'Ця кнопка відкриє одну з історій. Уже прочитані матеріали поступаються місцем новим.' },
  { selector: '.topic-bar a[data-topic="science"]', title: 'Обери свій напрям', copy: 'Кожен колір позначає тему. Обери ту, яка тебе зараз цікавить.' },
  { selector: '.article-card [data-save-id]', title: 'Збережи цікаве', copy: 'Закладка додає історію до збережених у цьому браузері. Реєстрація не потрібна.' },
  { selector: '.support-panel a', title: 'Підтримка проєкту', copy: 'Добровільна підтримка допомагає створювати нові історії. Тут можна обрати зручний спосіб.' },
];
const steps = definitions.filter(step => document.querySelector(step.selector));
let position = 0;
let highlighted: HTMLElement | null = null;
let opened = false;
let allowHints = document.documentElement.dataset.lanternHints !== 'off';

function paintPreference() {
  document.documentElement.dataset.lanternHints = allowHints ? 'on' : 'off';
  for (const button of switches) {
    button.setAttribute('aria-pressed', String(allowHints));
    const state = button.querySelector('[data-lantern-toggle-state]');
    if (state) state.textContent = allowHints ? 'увімкнено' : 'вимкнено';
  }
}

function closeTour(focusTarget = false) {
  if (!panel) return;
  if (opened && typeof panel.hidePopover === 'function') panel.hidePopover();
  panel.classList.remove('is-open');
  opened = false;
  for (const button of launchers) button.setAttribute('aria-expanded', 'false');
  highlighted?.classList.remove('lantern-target');
  if (focusTarget) highlighted?.focus({ preventScroll: true });
  highlighted = null;
}

function savePreference(value: boolean) {
  allowHints = value;
  if (!value) closeTour();
  paintPreference();
  try {
    localStorage.setItem(storageKey, value ? 'on' : 'off');
  } catch {
    // The choice still applies to this page when storage is unavailable.
  }
}

function showStep() {
  if (!panel || !steps.length) return;
  highlighted?.classList.remove('lantern-target');
  const step = steps[position];
  highlighted = document.querySelector<HTMLElement>(step.selector);
  if (!highlighted) return;
  highlighted.classList.add('lantern-target');
  highlighted.scrollIntoView({ block: 'center', behavior: 'instant' });
  const counter = panel.querySelector<HTMLElement>('[data-lantern-counter]')!;
  counter.textContent = `${position + 1} із ${steps.length}`;
  counter.setAttribute('aria-label', `Ліхтарик підказує: крок ${position + 1} із ${steps.length}`);
  panel.querySelector<HTMLElement>('#lantern-tour-title')!.textContent = step.title;
  panel.querySelector<HTMLElement>('#lantern-tour-copy')!.textContent = step.copy;
  const back = panel.querySelector<HTMLButtonElement>('[data-lantern-back]')!;
  const next = panel.querySelector<HTMLButtonElement>('[data-lantern-next]')!;
  back.disabled = position === 0;
  next.textContent = position === steps.length - 1 ? 'Завершити' : 'Далі';
  if (!opened) {
    if (typeof panel.showPopover === 'function') panel.showPopover();
    panel.classList.add('is-open');
    opened = true;
    for (const button of launchers) button.setAttribute('aria-expanded', 'true');
  }
  next.focus({ preventScroll: true });
  // Keep the highlighted action above the card when larger text makes it taller.
  const targetBox = highlighted.getBoundingClientRect();
  panel.style.setProperty('--lantern-available-height', `${Math.max(144, innerHeight - targetBox.height - 64)}px`);
  panel.classList.toggle('has-overflow', panel.scrollHeight > panel.clientHeight);
  const panelBox = panel.getBoundingClientRect();
  const overlaps = targetBox.left < panelBox.right && targetBox.right > panelBox.left
    && targetBox.top < panelBox.bottom && targetBox.bottom > panelBox.top;
  if (overlaps) {
    const desiredTop = Math.max(16, (panelBox.top - 24 - targetBox.height) / 2);
    window.scrollBy({ top: targetBox.top - desiredTop, behavior: 'instant' });
  }
}

for (const button of launchers) button.addEventListener('click', () => {
  position = 0;
  showStep();
});
for (const button of document.querySelectorAll<HTMLButtonElement>('[data-lantern-dismiss]')) {
  button.addEventListener('click', event => {
    savePreference(false);
    if (event.detail === 0) {
      const target = document.querySelector<HTMLElement>(article ? '.reader-tools [data-save-id]' : '.site-header [data-random]');
      target?.focus({ preventScroll: true });
    }
  });
}
for (const button of switches) button.addEventListener('click', () => savePreference(!allowHints));
panel?.querySelector('[data-lantern-next]')?.addEventListener('click', () => {
  if (position === steps.length - 1) closeTour(true);
  else { position++; showStep(); }
});
panel?.querySelector('[data-lantern-back]')?.addEventListener('click', () => {
  if (position > 0) { position--; showStep(); }
});
panel?.querySelector('[data-lantern-tour-close]')?.addEventListener('click', () => closeTour(true));
document.addEventListener('keydown', event => {
  if (!opened) return;
  if (event.key === 'Escape') {
    event.preventDefault();
    closeTour(true);
  }
  if (event.key === 'Tab' && panel) {
    const buttons = [...panel.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')];
    const first = buttons[0], last = buttons.at(-1);
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  }
});
panel?.addEventListener('toggle', event => {
  if ((event as ToggleEvent).newState === 'closed' && opened) closeTour(true);
});
window.addEventListener('storage', event => {
  if (event.key === storageKey) {
    allowHints = event.newValue !== 'off';
    if (!allowHints) closeTour();
    paintPreference();
  }
});
paintPreference();
