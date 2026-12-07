import type { ProductItem } from '../types';

const normalize = (value: string) => value.normalize('NFKD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLowerCase()
  .replace(/specialty/g, 'speciality')
  .replace(/[^a-z0-9]+/g, ' ')
  .trim();

// Adjacent transpositions count as one typo, alongside missing or extra letters.
function editDistance(left: string, right: string): number {
  const rows = Array.from({ length: left.length + 1 }, () => Array<number>(right.length + 1).fill(0));
  for (let i = 0; i <= left.length; i++) rows[i][0] = i;
  for (let j = 0; j <= right.length; j++) rows[0][j] = j;
  for (let i = 1; i <= left.length; i++) {
    for (let j = 1; j <= right.length; j++) {
      rows[i][j] = Math.min(
        rows[i - 1][j] + 1,
        rows[i][j - 1] + 1,
        rows[i - 1][j - 1] + Number(left[i - 1] !== right[j - 1]),
      );
      if (i > 1 && j > 1 && left[i - 1] === right[j - 2] && left[i - 2] === right[j - 1]) {
        rows[i][j] = Math.min(rows[i][j], rows[i - 2][j - 2] + 1);
      }
    }
  }
  return rows[left.length][right.length];
}

export function searchProducts(products: ProductItem[], query: string, category = 'All'): ProductItem[] {
  const eligible = products.filter(product => category === 'All' || product.category === category);
  const normalizedQuery = normalize(query);
  if (!normalizedQuery) return eligible;
  const queryTokens = normalizedQuery.split(' ');
  const compactQuery = normalizedQuery.replace(/ /g, '');

  return eligible.map(product => {
    const fields = [product.name, product.cas, product.intermediateOf, product.category, product.codeNo, String(product.sno)].map(normalize);
    if (fields.some(field => field.includes(normalizedQuery))) return { product, score: 300 };
    if (compactQuery.length >= 4 && fields.some(field => field.replace(/ /g, '').includes(compactQuery))) {
      return { product, score: 220 };
    }
    // A CAS number or catalogue code must match one identifier, not scattered name tokens.
    if (/^[0-9 ]+$/.test(normalizedQuery) || /^spsn\b/.test(normalizedQuery)) {
      return { product, score: 0 };
    }

    const words = [...new Set(fields.flatMap(field => field.split(' ')))];
    let score = 0;
    for (const token of queryTokens) {
      if (words.some(word => word === token)) { score += 100; continue; }
      if (token.length >= 3 && words.some(word => word.startsWith(token))) { score += 80; continue; }
      // Keep short words and numeric identifiers precise to avoid unrelated chemicals.
      const tolerance = /^[a-z]+$/.test(token) && token.length >= 4 ? Math.min(3, Math.floor(token.length / 4)) : 0;
      if (!tolerance) return { product, score: 0 };
      let best = tolerance + 1;
      for (const word of words) {
        if (!/^[a-z]+$/.test(word) || Math.abs(word.length - token.length) > tolerance) continue;
        best = Math.min(best, editDistance(token, word));
      }
      if (best > tolerance) return { product, score: 0 };
      score += 60 - best * 10;
    }
    return { product, score: score / queryTokens.length };
  }).filter(result => result.score > 0)
    .sort((left, right) => right.score - left.score)
    .map(result => result.product);
}
