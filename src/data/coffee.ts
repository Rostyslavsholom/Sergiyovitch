export const coffeeFormats = { beans: 'У зернах', ground: 'Мелена', drip: 'Дріпи' } as const;
type CoffeeFormat = keyof typeof coffeeFormats;
type CoffeeSize = 250 | 500 | 1000;

type CoffeeVariant = { sku: string; size: number; format: CoffeeFormat; price: number };
type CoffeeProduct = {
  id: string;
  name: string;
  image: string;
  note: string;
  description: string;
  origin: string;
  processing: string;
  roast: string;
  packUnit: 'grams' | 'drips';
  variants: readonly [CoffeeVariant, ...CoffeeVariant[]];
};

function coffeePack(id: string, size: CoffeeSize, price: number): [CoffeeVariant, CoffeeVariant] {
  return [
    { sku: id + '-' + size + '-beans', size, format: 'beans', price },
    { sku: id + '-' + size + '-ground', size, format: 'ground', price },
  ];
}

export const coffeeProducts: readonly CoffeeProduct[] = [
  {
    id: 'milky-way',
    name: 'Молочний шлях',
    image: 'colombia',
    note: 'Молочний шоколад, фрукти, цитрус',
    description: 'Щільний і кремовий еспресо-бленд із нотами молочного шоколаду та фруктів. Цитрус додає свіжості в післясмаку. Якщо любиш капучино чи лате, ця кава добре поєднується з молоком і зберігає виразний смак.',
    origin: 'Бразилія Santos, Ефіопія Sidamo, Колумбія Supremo',
    processing: 'Натурально-мита',
    roast: 'Середня, під еспресо',
    packUnit: 'grams',
    variants: coffeePack('milky-way', 250, 500),
  },
  {
    id: 'caramel-orbit',
    name: 'Карамельна орбіта',
    image: 'brazil',
    note: 'Шоколад, горіх, карамель',
    description: 'Гондураська Caturra з округлим смаком шоколаду, горіха й карамелі. Збалансована в еспресо, а з молоком добре пасує до капучино чи флет-вайта.',
    origin: 'Гондурас, Caturra',
    processing: 'Мита',
    roast: 'Середня, під еспресо',
    packUnit: 'grams',
    variants: coffeePack('caramel-orbit', 250, 550),
  },
];

export const packLabel = (size: number, unit: CoffeeProduct['packUnit']) =>
  unit === 'drips' ? size + ' шт.' : size === 1000 ? '1 кг' : size + ' г';

const currency = new Intl.NumberFormat('uk-UA', {
  style: 'currency', currency: 'UAH', currencyDisplay: 'narrowSymbol', maximumFractionDigits: 0,
});
export const priceLabel = (amount: number) => currency.format(amount);
