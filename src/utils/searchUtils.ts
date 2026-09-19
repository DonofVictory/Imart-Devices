import type { Product, ProductCategory } from '../types/product';

/**
 * Remove special characters and lowercase a string for compact comparison.
 * e.g., "iPhone 16 Pro Max (Physical + eSIM)" -> "iphone16promaxphysicalesim"
 */
export function toCompactString(str: string): string {
  return str.toLowerCase().replace(/[^a-z0-9]/g, '');
}

/**
 * Expand common abbreviations, aliases, and normalize joined keywords
 * (e.g., 'promax' -> 'pro max', 'esim' variations, connector words).
 */
export function normalizeQueryTokens(query: string): string[] {
  if (!query || !query.trim()) return [];

  let normalized = query.toLowerCase();

  // Normalize common connector terms and punctuation
  normalized = normalized
    .replace(/&/g, ' and ')
    .replace(/\+/g, ' and ')
    .replace(/\//g, ' and ')
    .replace(/,/g, ' ')
    .replace(/-/g, ' ');

  // Specific alias substitutions
  // promax -> pro max
  normalized = normalized.replace(/\bpromax\b/g, 'pro max');
  // s24ultra -> s24 ultra, s23ultra -> s23 ultra
  normalized = normalized.replace(/\b(s2[0-4])ultra\b/g, '$1 ultra');
  // s24plus -> s24 plus
  normalized = normalized.replace(/\b(s2[0-4])plus\b/g, '$1 plus');
  // zfold -> z fold, zflip -> z flip
  normalized = normalized.replace(/\bzfold(\d*)\b/g, 'z fold $1');
  normalized = normalized.replace(/\bzflip(\d*)\b/g, 'z flip $1');
  // pixel9pro -> pixel 9 pro
  normalized = normalized.replace(/\bpixel(\d+)pro\b/g, 'pixel $1 pro');
  // dualsim -> dual sim, physicalsim -> physical sim
  normalized = normalized.replace(/\bdualsim\b/g, 'dual sim');
  normalized = normalized.replace(/\bphysicalsim\b/g, 'physical sim');

  // Split by whitespace
  const rawTokens = normalized.split(/\s+/).filter(Boolean);

  // Stop words to ignore when they act as pure connectors in multi-word queries
  const stopWords = new Set(['and', 'with', 'in', 'the', 'for', 'of', 'a', 'an', 'to']);

  // If query is only stop words (e.g. someone typed just "and"), keep them. Otherwise filter out connectors.
  const filteredTokens = rawTokens.filter((t) => !stopWords.has(t) || rawTokens.length === 1);

  return filteredTokens;
}

/**
 * Check if a single query token matches any part of product metadata.
 */
function tokenMatchesProduct(token: string, productData: {
  compactFull: string;
  wordTokens: string[];
  rawFull: string;
}): boolean {
  const compactToken = toCompactString(token);
  if (!compactToken) return true;

  // 1. Check compact substring match (e.g. 'promax' in 'iphone16promax')
  if (productData.compactFull.includes(compactToken)) {
    return true;
  }

  // 2. Check token against individual words or prefixes
  for (const word of productData.wordTokens) {
    if (word.includes(token) || token.includes(word)) {
      return true;
    }
  }

  // 3. Special handling for SIM configurations
  // "phy" / "physical" matching "Physical + eSIM"
  if (token === 'phy' || token === 'physical' || token === 'phys') {
    if (productData.rawFull.includes('physical') || productData.rawFull.includes('dual sim')) {
      return true;
    }
  }

  // "esim" matching "Physical + eSIM" or "eSIM Unlocked"
  if (token === 'esim' || token === 'e-sim' || token === 'e_sim') {
    if (productData.rawFull.includes('esim')) {
      return true;
    }
  }

  // "uk" or "used" matching UK Used
  if (token === 'uk' || token === 'used' || token === 'ukused') {
    if (productData.rawFull.includes('uk used') || productData.rawFull.includes('used')) {
      return true;
    }
  }

  // "new" or "brandnew" or "sealed" matching Brand New
  if (token === 'new' || token === 'brandnew' || token === 'sealed' || token === 'bn') {
    if (productData.rawFull.includes('brand new') || productData.rawFull.includes('sealed')) {
      return true;
    }
  }

  return false;
}

/**
 * Intelligent flexible product search matching:
 * Supports:
 * - "promax" -> matches "iPhone ... Pro Max"
 * - "physical and esim" / "physical + esim" / "phy and esim" -> matches "(Physical + eSIM)"
 * - "s24ultra" -> matches "Samsung Galaxy S24 Ultra"
 * - "128gb" -> matches "128GB"
 * - Multi-token queries where all meaningful tokens match the product.
 */
export function matchProduct(product: Product, query: string): boolean {
  if (!query || !query.trim()) return true;

  const rawQuery = query.trim().toLowerCase();
  const compactQuery = toCompactString(query);

  // Build searchable text corpus for the product
  const searchableParts: string[] = [
    product.name,
    product.model,
    product.brand,
    product.category,
    product.storage || '',
    product.condition || '',
    product.conditionType || '',
    product.badge || '',
    product.description || '',
    ...(product.highlights || []),
  ];

  const rawFull = searchableParts.join(' ').toLowerCase();
  const compactFull = toCompactString(searchableParts.join(' '));
  const wordTokens = rawFull
    .replace(/[^a-z0-9]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);

  const productData = { compactFull, wordTokens, rawFull };

  // 1. Direct raw substring match
  if (rawFull.includes(rawQuery)) {
    return true;
  }

  // 2. Compact string match (e.g. 'promax' in 'iphone16promax', '1tbphy' in 'iphone18promax1tbphy')
  if (compactFull.includes(compactQuery)) {
    return true;
  }

  // 3. Token-based matching
  const tokens = normalizeQueryTokens(query);
  if (tokens.length === 0) return true;

  // For SIM queries like "physical and esim", tokens are ['physical', 'esim'].
  // If ALL tokens match the product data, it's a match!
  const allTokensMatch = tokens.every((tok) => tokenMatchesProduct(tok, productData));
  if (allTokensMatch) {
    return true;
  }

  // 4. Also check if the raw query words without stop words match compact
  const joinedTokens = tokens.map(toCompactString).join('');
  if (joinedTokens.length > 2 && compactFull.includes(joinedTokens)) {
    return true;
  }

  return false;
}

/**
 * Returns smart product suggestions when a search yields 0 results.
 * Prioritizes:
 * 1. Partial token match (products matching at least one token from the search)
 * 2. Category / Brand matching products
 * 3. Featured / Popular store devices
 */
export function getSuggestedProducts(
  allProducts: Product[],
  query?: string,
  category?: ProductCategory | 'all',
  limit: number = 8
): Product[] {
  if (!allProducts || allProducts.length === 0) return [];

  const suggestions: Product[] = [];
  const addedIds = new Set<string>();

  const addProduct = (p: Product) => {
    if (!addedIds.has(p.id) && suggestions.length < limit) {
      addedIds.add(p.id);
      suggestions.push(p);
    }
  };

  // 1. Try partial token match if query provided
  if (query && query.trim()) {
    const tokens = normalizeQueryTokens(query);
    if (tokens.length > 0) {
      for (const p of allProducts) {
        const fullText = `${p.name} ${p.model} ${p.brand} ${p.description} ${p.badge || ''}`.toLowerCase();
        const compact = toCompactString(fullText);

        const matchesAny = tokens.some(
          (t) => fullText.includes(t) || compact.includes(toCompactString(t))
        );

        if (matchesAny) {
          addProduct(p);
        }
      }
    }
  }

  // 2. If category is specified, add top items from that category
  if (category && category !== 'all') {
    const categoryProducts = allProducts.filter((p) => p.category === category);
    for (const p of categoryProducts) {
      addProduct(p);
    }
  }

  // 3. Add Featured products
  const featured = allProducts.filter((p) => p.isFeatured || p.badge?.toLowerCase().includes('sealed') || p.badge?.toLowerCase().includes('good deal'));
  for (const p of featured) {
    addProduct(p);
  }

  // 4. Fallback to any remaining diverse products
  for (const p of allProducts) {
    addProduct(p);
  }

  return suggestions.slice(0, limit);
}
