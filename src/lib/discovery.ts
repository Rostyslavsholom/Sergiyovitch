/** Select only from the server-filtered list; approved local previews never enter production. */
export function chooseRandom<T extends { id: string }>(articles: T[], recent: string[], current?: string, random = Math.random): T | undefined {
  if (!articles.length) return undefined;
  const others = articles.filter(a => a.id !== current);
  const pool = others.length ? others : articles;
  const fresh = pool.filter(a => !recent.includes(a.id));
  const candidates = fresh.length ? fresh : [...pool].sort((a,b) => recent.indexOf(a.id) - recent.indexOf(b.id)).slice(0, Math.max(1, Math.ceil(pool.length / 3)));
  return candidates[Math.min(candidates.length - 1, Math.floor(random() * candidates.length))];
}
export function validIds(value: unknown): string[] {
  return Array.isArray(value) ? [...new Set(value.filter((id): id is string => typeof id === 'string'))].slice(-1000) : [];
}
export function rememberRead(recent: string[], id: string): string[] {
  return validIds([...recent.filter(item => item !== id), id]);
}

// Fisher–Yates: copy the input, keep filtering/pagination stable during one visit.
export function shuffleForVisit<T>(items: readonly T[], previousFirst?: T, random = Math.random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.min(i, Math.max(0, Math.floor(random() * (i + 1))));
    [result[i], result[j]] = [result[j], result[i]];
  }
  if (result.length > 1 && result[0] === previousFirst) result.push(result.shift()!);
  return result;
}
