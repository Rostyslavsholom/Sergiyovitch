export const coffeeFormats = { beans: 'У зернах', ground: 'Мелена', drip: 'Дріпи' } as const;
type CoffeeFormat = keyof typeof coffeeFormats;
type CoffeeSize = 250 | 500 | 1000;

export type CoffeeVariant = { sku: string; size: number; format: CoffeeFormat; price: number; status: 'available' | 'preorder' | 'coming_soon' };
export type CoffeeProduct = {
  id: string;
  slug: string;
  name: string;
  variety: string;
  images: { beans: string; ground: string };
  accent: 'terracotta' | 'violet';
  note: string;
  description: string;
  composition: string;
  origin?: string;
  processing: string;
  roast: string;
  acidity: number;
  body: number;
  packUnit: 'grams' | 'drips';
  variants: readonly [CoffeeVariant, ...CoffeeVariant[]];
};

function coffeePack(id: string, size: CoffeeSize, price: number): [CoffeeVariant, CoffeeVariant] {
  const status = size === 250 ? 'preorder' : 'coming_soon';
  return [
    { sku: id + '-beans-' + size, size, format: 'beans', price, status },
    { sku: id + '-ground-' + size, size, format: 'ground', price, status },
  ];
}

export const coffeeProducts: readonly CoffeeProduct[] = [
  {
    id: 'kenya',
    slug: 'bez-pospikhu',
    name: 'Без поспіху',
    variety: 'Кенія AA',
    images: { beans: 'kenya-beans', ground: 'kenya-ground' },
    accent: 'terracotta',
    note: 'Квіти, карамель, червоні ягоди, молочний шоколад',
    description: 'Квіткова арабіка з Кенії, обсмажена під фільтр. У чашці відчуваються червоні ягоди, карамель і молочний шоколад. Для моментів, коли можна видихнути й нікуди не поспішати.',
    composition: '100% арабіка',
    origin: 'Кенія',
    processing: 'Мита',
    roast: 'Під фільтр',
    acidity: 8,
    body: 4,
    packUnit: 'grams',
    variants: [...coffeePack('kenya', 250, 400), ...coffeePack('kenya', 500, 749), ...coffeePack('kenya', 1000, 1400)],
  },
  {
    id: 'burundi',
    slug: 'moment-dlia-sebe',
    name: 'Момент для себе',
    variety: 'Бурунді AA',
    images: { beans: 'burundi-beans', ground: 'burundi-ground' },
    accent: 'violet',
    note: 'Порічка, чайна троянда, грейпфрут, червоне яблуко',
    description: 'Легка арабіка з Бурунді, обсмажена під фільтр. У чашці є кислинка порічки й грейпфрута, ноти чайної троянди та червоного яблука.',
    composition: '100% арабіка',
    origin: 'Бурунді',
    processing: '',
    roast: 'Під фільтр',
    acidity: 9,
    body: 3,
    packUnit: 'grams',
    variants: [...coffeePack('burundi', 250, 400), ...coffeePack('burundi', 500, 749), ...coffeePack('burundi', 1000, 1400)],
  },
];

export const coffeeClub = { price: 550, packSize: 250, pilotLimit: 10 };

export const packLabel = (size: number, unit: CoffeeProduct['packUnit']) =>
  unit === 'drips' ? size + ' шт.' : size === 1000 ? '1 кг' : size + ' г';

const formatsInTitle = { beans: 'Кава в зернах', ground: 'Мелена кава', drip: 'Дріп-кава' };
export const productTitle = (product: CoffeeProduct, variant: CoffeeVariant) =>
  formatsInTitle[variant.format] + ' «' + product.name + '», ' + packLabel(variant.size, product.packUnit).replace(' ', '\u00a0');

export function coffeePhoto(product: CoffeeProduct, variant: CoffeeVariant) {
  const format = variant.format === 'ground' ? 'ground' : 'beans';
  return {
    path: '/shop-media/' + product.images[format] + '.webp',
    alt: 'Макет упаковки «' + product.name + '», ' + product.variety + ', ' + coffeeFormats[format].toLowerCase() + ', 250 г',
  };
}

export const productPath = (product: CoffeeProduct) => '/shop/' + product.slug + '/';
export function variantPath(product: CoffeeProduct, variant: CoffeeVariant) {
  if (variant.sku === product.variants[0].sku) return productPath(product);
  return productPath(product) + '?' + new URLSearchParams({ format: variant.format, size: String(variant.size) });
}

const currency = new Intl.NumberFormat('uk-UA', {
  style: 'currency', currency: 'UAH', currencyDisplay: 'narrowSymbol', maximumFractionDigits: 0,
});
export const priceLabel = (amount: number | null) => amount === null ? 'Ціна уточнюється' : currency.format(amount);
