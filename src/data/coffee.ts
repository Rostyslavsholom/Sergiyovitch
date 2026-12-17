export const coffeeFormats = { beans: 'У зернах', ground: 'Мелена' } as const;
export type CoffeeFormat = keyof typeof coffeeFormats;

export const coffeeProducts = [
  { id: 'brazil', name: 'Бразилія Серрадо', note: 'Какао, фундук, карамель', price: 320, weight: 250 },
  { id: 'colombia', name: 'Колумбія Уїла', note: 'Апельсин, іриска, какао', price: 360, weight: 250 },
  { id: 'ethiopia', name: 'Ефіопія Сідамо', note: 'Жасмин, лимон, чорний чай', price: 390, weight: 250 },
  { id: 'kenya', name: 'Кенія Ньєрі', note: 'Чорна смородина, червоне яблуко', price: 420, weight: 250 },
  { id: 'decaf', name: 'Колумбія без кофеїну', note: 'Темний шоколад, фінік', price: 380, weight: 250 },
] as const;

export const priceLabel = (amount: number) => new Intl.NumberFormat('uk-UA', {
  style: 'currency',
  currency: 'UAH',
  currencyDisplay: 'narrowSymbol',
  maximumFractionDigits: 0,
}).format(amount);
