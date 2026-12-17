export const coffeeFormats = { beans: 'У зернах', ground: 'Мелена', drip: 'Дріпи' } as const;
type CoffeeFormat = keyof typeof coffeeFormats;
type CoffeeSize = 250 | 500 | 1000;

export type CoffeeVariant = { sku: string; size: number; format: CoffeeFormat; price: number | null };
export type CoffeeProduct = {
  id: string;
  slug: string;
  name: string;
  variety: string;
  image: string;
  note: string;
  description: string;
  composition: string;
  origin?: string;
  processing: string;
  roast: string;
  packUnit: 'grams' | 'drips';
  variants: readonly [CoffeeVariant, ...CoffeeVariant[]];
};

function coffeePack(id: string, size: CoffeeSize, price: number | null): [CoffeeVariant, CoffeeVariant] {
  return [
    { sku: id + '-' + size + '-beans', size, format: 'beans', price },
    { sku: id + '-' + size + '-ground', size, format: 'ground', price },
  ];
}

export const coffeeProducts: readonly CoffeeProduct[] = [
  {
    id: 'caramel-orbit',
    slug: 'bez-pospikhu',
    name: 'Без поспіху',
    variety: 'Гондурас Caturra',
    image: 'brazil',
    note: 'Шоколад, горіх, карамель',
    description: 'Збалансована кава з теплими шоколадно-горіховими нотами для моментів, коли хочеться сповільнитися й насолодитися життям.',
    composition: '100% арабіка',
    origin: 'Гондурас',
    processing: 'Мита',
    roast: 'Середнє',
    packUnit: 'grams',
    variants: [...coffeePack('caramel-orbit', 250, 550), ...coffeePack('caramel-orbit', 500, null), ...coffeePack('caramel-orbit', 1000, null)],
  },
  {
    id: 'milky-way',
    slug: 'moment-dlia-sebe',
    name: 'Момент для себе',
    variety: 'Бленд Barista',
    image: 'colombia',
    note: 'Молочний шоколад, фрукти, цитрус',
    description: 'Кава з кремовою текстурою, нотами молочного шоколаду та фруктів. Для тих маленьких моментів, які хочеться присвятити лише собі.',
    composition: '100% арабіка, бленд трьох сортів',
    processing: 'Натуральна та мита',
    roast: 'Середнє',
    packUnit: 'grams',
    variants: [...coffeePack('milky-way', 250, 500), ...coffeePack('milky-way', 500, null), ...coffeePack('milky-way', 1000, null)],
  },
];

export const packLabel = (size: number, unit: CoffeeProduct['packUnit']) =>
  unit === 'drips' ? size + ' шт.' : size === 1000 ? '1 кг' : size + ' г';

const formatsInTitle = { beans: 'Кава в зернах', ground: 'Мелена кава', drip: 'Дріп-кава' };
export const productTitle = (product: CoffeeProduct, variant: CoffeeVariant) =>
  formatsInTitle[variant.format] + ' «' + product.name + '», ' + packLabel(variant.size, product.packUnit);

export const productPath = (product: CoffeeProduct) => '/shop/' + product.slug + '/';
export function variantPath(product: CoffeeProduct, variant: CoffeeVariant) {
  if (variant.sku === product.variants[0].sku) return productPath(product);
  return productPath(product) + '?' + new URLSearchParams({ format: variant.format, size: String(variant.size) });
}

const currency = new Intl.NumberFormat('uk-UA', {
  style: 'currency', currency: 'UAH', currencyDisplay: 'narrowSymbol', maximumFractionDigits: 0,
});
export const priceLabel = (amount: number | null) => amount === null ? 'Ціна уточнюється' : currency.format(amount);
