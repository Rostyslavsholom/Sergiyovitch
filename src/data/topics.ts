import { Atom, Cpu, Brain, Car, Coffee, Landmark, EighthNotes } from '@lucide/astro';
export const topics = [
  { slug: 'science', title: 'Наука та природа', short: 'Наука', icon: Atom },
  { slug: 'technology', title: 'Технології та інженерія', short: 'Технології', icon: Cpu },
  { slug: 'human', title: 'Людина та психологія', short: 'Людина', icon: Brain },
  { slug: 'transport', title: 'Авто й транспорт', short: 'Транспорт', icon: Car },
  { slug: 'everyday', title: 'Їжа та побут', short: 'Побут', icon: Coffee },
  { slug: 'history', title: 'Історія та суспільство', short: 'Історія', icon: Landmark },
  { slug: 'culture', title: 'Культура та цифровий світ', short: 'Культура', icon: EighthNotes },
];
export function topicFor(slug: string) { return topics.find(t => t.slug === slug)!; }
