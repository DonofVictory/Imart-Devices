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

  // 1. Direct word match or prefix match on word tokens (e.g. 'iph' -> 'iphone', '15' -> '15', 'pro' -> 'pro')
  const matchesWord = productData.wordTokens.some(
    (word) => word === token || word.startsWith(token) || (token.length >= 4 && word.includes(token))
  );
  if (matchesWord) {
    return true;
  }

  // 2. Check compact substring match only if token has meaningful length (>= 3 characters)
  // (e.g. 'promax' in 'iphone16promax', 's24ultra' in 'samsunggalaxys24ultra')
  if (compactToken.length >= 3 && productData.compactFull.includes(compactToken)) {
    return true;
  }

  // 3. Special handling for SIM configurations & conditions
  if (token === 'phy' || token === 'physical' || token === 'phys') {
    if (productData.rawFull.includes('physical') || productData.rawFull.includes('dual sim')) {
      return true;
    }
  }

  if (token === 'esim' || token === 'e-sim' || token === 'e_sim') {
    if (productData.rawFull.includes('esim')) {
      return true;
    }
  }

  if (token === 'uk' || token === 'used' || token === 'ukused') {
    if (productData.rawFull.includes('uk used') || productData.rawFull.includes('used')) {
      return true;
    }
  }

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
/**
 * Ensure that queries specifying a particular device generation (e.g. "iphone 16", "pixel 9", "s24")
 * do not match unrelated device generations that happen to mention that number in descriptions or badges.
 */
function matchesGenerationConstraint(product: Product, query: string): boolean {
  const qLower = query.toLowerCase();

  // iPhone generation check
  const qIphoneMatch = qLower.match(/\biphone\s*(\d+|xr|xs|x|se\s*\d*|air)\b/i);
  if (qIphoneMatch) {
    const qGen = qIphoneMatch[1].replace(/\s+/g, '').toLowerCase();
    const pModelLower = (product.model || '').toLowerCase();
    const pIphoneMatch = pModelLower.match(/\biphone\s*(\d+|xr|xs|x|se\s*\d*|air)\b/i);
    if (pIphoneMatch) {
      const pGen = pIphoneMatch[1].replace(/\s+/g, '').toLowerCase();
      if (pGen !== qGen) {
        return false;
      }
    }
  }

  // Samsung Galaxy S series check (e.g. s25, s24, s23, s22, s21, s20, s10)
  const qSamsungMatch = qLower.match(/\b(s\d{1,2}|note\s*\d{1,2})\b/i);
  if (qSamsungMatch && product.category === 'samsung') {
    const qSeries = qSamsungMatch[1].replace(/\s+/g, '').toLowerCase();
    const pModelLower = (product.model || '').toLowerCase();
    const pSamsungMatch = pModelLower.match(/\b(s\d{1,2}|note\s*\d{1,2})\b/i);
    if (pSamsungMatch) {
      const pSeries = pSamsungMatch[1].replace(/\s+/g, '').toLowerCase();
      if (pSeries !== qSeries) {
        return false;
      }
    }
  }

  // Pixel series check (e.g. pixel 10, pixel 9, pixel 8, pixel 7, pixel 6)
  const qPixelMatch = qLower.match(/\bpixel\s*(\d+)\b/i);
  if (qPixelMatch && product.category === 'pixel') {
    const qGen = qPixelMatch[1].toLowerCase();
    const pModelLower = (product.model || '').toLowerCase();
    const pPixelMatch = pModelLower.match(/\bpixel\s*(\d+)\b/i);
    if (pPixelMatch) {
      const pGen = pPixelMatch[1].toLowerCase();
      if (pGen !== qGen) {
        return false;
      }
    }
  }

  return true;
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

  if (!matchesGenerationConstraint(product, query)) {
    return false;
  }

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

  // 1. Direct raw substring match for meaningful queries (length >= 2)
  if (rawQuery.length >= 2 && rawFull.includes(rawQuery)) {
    return true;
  }

  // 2. Compact string match if compactQuery has length >= 3
  if (compactQuery.length >= 3 && compactFull.includes(compactQuery)) {
    return true;
  }

  // 3. Token-based matching
  const tokens = normalizeQueryTokens(query);
  if (tokens.length === 0) return true;

  // ALL tokens must match the product data for a positive hit
  const allTokensMatch = tokens.every((tok) => tokenMatchesProduct(tok, productData));
  if (allTokensMatch) {
    return true;
  }

  return false;
}

/**
 * Calculate relevance score to rank exact product model matches above higher-tier variants
 * (e.g. searching "iphone 16" ranks base iPhone 16 at the top, then iPhone 16 Plus, Pro, Pro Max).
 */
export function calculateRelevanceScore(product: Product, query: string): number {
  if (!query || !query.trim()) return 0;

  const qClean = query.trim().toLowerCase();
  const qTokens = normalizeQueryTokens(query);
  const qCompact = toCompactString(query);

  const nameClean = product.name.toLowerCase();
  const modelClean = product.model.toLowerCase();
  const nameCompact = toCompactString(product.name);
  const modelCompact = toCompactString(product.model);

  let score = 0;

  // 1. Exact model match: e.g. "iphone 16" === "iphone 16"
  if (modelClean === qClean || modelCompact === qCompact) {
    score += 10000;
  }

  // 2. Starts with query in model or name
  if (modelClean.startsWith(qClean) || modelCompact.startsWith(qCompact)) {
    score += 5000;
  } else if (nameClean.startsWith(qClean) || nameCompact.startsWith(qCompact)) {
    score += 4000;
  }

  // 3. Word boundary match in model or name
  const escapedQuery = qClean.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const qRegex = new RegExp(`\\b${escapedQuery}\\b`, 'i');
  if (qRegex.test(modelClean)) {
    score += 3000;
  } else if (qRegex.test(nameClean)) {
    score += 2000;
  }

  // 4. Modifiers / Tier penalty:
  // If the query does NOT specify 'pro', 'max', 'plus', 'ultra', but the product has them,
  // penalize so the base model appears at the top!
  const tierKeywords = [
    { kw: 'max', penalty: 2500 },
    { kw: 'ultra', penalty: 2500 },
    { kw: 'pro', penalty: 2000 },
    { kw: 'plus', penalty: 1000 },
    { kw: 'fe', penalty: 1000 },
  ];

  for (const { kw, penalty } of tierKeywords) {
    const queryHasKw = qTokens.includes(kw) || qClean.includes(kw);
    const productHasKw = modelClean.includes(kw) || nameClean.includes(kw);
    if (!queryHasKw && productHasKw) {
      score -= penalty;
    }
  }

  // 5. Token occurrence bonuses
  for (const token of qTokens) {
    if (modelClean.includes(token)) score += 100;
    if (nameClean.includes(token)) score += 50;
  }

  // 6. Tie-breaker bonus for Brand New
  if (product.conditionType === 'Brand New') {
    score += 10;
  }

  return score;
}

/**
 * Filter and intelligently rank products based on search query, category, and brand.
 */
export function filterAndRankProducts(
  allProducts: Product[],
  query?: string,
  category?: ProductCategory | 'all',
  brand?: string
): Product[] {
  if (!allProducts || allProducts.length === 0) return [];

  let results = allProducts;

  if (category && category !== 'all') {
    results = results.filter((p) => p.category === category);
  }

  if (brand && brand !== 'all') {
    results = results.filter((p) => p.brand.toLowerCase() === brand.toLowerCase());
  }

  if (query && query.trim() !== '') {
    const trimmed = query.trim();
    results = results
      .filter((p) => matchProduct(p, trimmed))
      .map((p) => ({ product: p, score: calculateRelevanceScore(p, trimmed) }))
      .sort((a, b) => b.score - a.score)
      .map((item) => item.product);
  }

  return results;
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
