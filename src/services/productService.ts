import { MOCK_PRODUCTS } from '../data/mockProducts';
import { getTradeInBenchmark, findTargetByName } from '../utils/swapPricing';
import type { ConditionType, Product, ProductCategory, ProductStatus, SwapEstimateInput, SwapEstimateResult } from '../types/product';
import { matchProduct, getSuggestedProducts, filterAndRankProducts } from '../utils/searchUtils';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

// In-memory catalog cache for synchronous lookups and real-time reactivity
let inMemoryProducts: Product[] = [...MOCK_PRODUCTS];
let isCatalogInitialized = false;

export function mapDbProductToProduct(row: any): Product {
  return {
    id: row.id,
    brand: row.brand,
    name: row.name,
    model: row.model,
    category: row.category,
    storage: row.storage,
    storageOptions: row.storage_options || row.storageOptions || [],
    condition: row.condition,
    conditionType: row.condition_type || row.conditionType,
    price: row.price,
    status: row.status || 'available',
    image: row.image,
    images: row.images || [],
    description: row.description || '',
    badge: row.badge,
    highlights: row.highlights || [],
    isFeatured: row.is_featured ?? row.isFeatured ?? false,
    stockQuantity: row.stock_quantity ?? row.stockQuantity ?? 1,
    createdAt: row.created_at || row.createdAt,
  };
}

function mapProductToDb(p: Partial<Product>): any {
  const row: any = {};
  if (p.id !== undefined) row.id = p.id;
  if (p.brand !== undefined) row.brand = p.brand;
  if (p.name !== undefined) row.name = p.name;
  if (p.model !== undefined) row.model = p.model;
  if (p.category !== undefined) row.category = p.category;
  if (p.storage !== undefined) row.storage = p.storage;
  if (p.storageOptions !== undefined) row.storage_options = p.storageOptions;
  if (p.condition !== undefined) row.condition = p.condition;
  if (p.conditionType !== undefined) row.condition_type = p.conditionType;
  if (p.price !== undefined) row.price = p.price;
  if (p.status !== undefined) row.status = p.status;
  if (p.image !== undefined) row.image = p.image;
  if (p.images !== undefined) row.images = p.images;
  if (p.description !== undefined) row.description = p.description;
  if (p.badge !== undefined) row.badge = p.badge;
  if (p.highlights !== undefined) row.highlights = p.highlights;
  if (p.isFeatured !== undefined) row.is_featured = p.isFeatured;
  if (p.stockQuantity !== undefined) row.stock_quantity = p.stockQuantity;
  row.updated_at = new Date().toISOString();
  return row;
}

function broadcastUpdate(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('twd-products-updated'));
  }
}

/**
 * Fetch all products from Supabase backend
 */
export async function syncProductsFromSupabase(): Promise<Product[]> {
  if (!isSupabaseConfigured()) {
    return inMemoryProducts;
  }

  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.warn('Supabase products fetch failed, using fallback:', error.message);
      return inMemoryProducts;
    }

    if (data && data.length > 0) {
      inMemoryProducts = data.map(mapDbProductToProduct);
      isCatalogInitialized = true;
      return inMemoryProducts;
    } else {
      // If table exists but is empty, seed initial products to Supabase
      await seedInitialProductsToSupabase();
      return inMemoryProducts;
    }
  } catch (err) {
    console.error('Error syncing products with Supabase:', err);
    return inMemoryProducts;
  }
}

/**
 * Seed initial mock catalog into Supabase products table
 */
async function seedInitialProductsToSupabase(): Promise<void> {
  if (!isSupabaseConfigured()) return;
  try {
    const rows = MOCK_PRODUCTS.map((p) => mapProductToDb(p));
    const { error } = await supabase.from('products').upsert(rows, { onConflict: 'id' });
    if (!error) {
      inMemoryProducts = [...MOCK_PRODUCTS];
      isCatalogInitialized = true;
    }
  } catch (err) {
    console.warn('Could not auto-seed products to Supabase:', err);
  }
}

/**
 * Returns full list of active products synchronously from current state
 */
export function getMergedProducts(): Product[] {
  return inMemoryProducts;
}

/**
 * Async fetch products with filters directly from Supabase
 */
export async function getProducts(filters?: {
  category?: ProductCategory | 'all';
  search?: string;
  brand?: string;
}): Promise<Product[]> {
  if (isSupabaseConfigured() && !isCatalogInitialized) {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && data && data.length > 0) {
        inMemoryProducts = data.map(mapDbProductToProduct);
        isCatalogInitialized = true;
      }
    } catch (err) {
      console.warn('Supabase query error, fallback to memory:', err);
    }
  }

  return filterAndRankProducts(inMemoryProducts, filters?.search, filters?.category, filters?.brand);
}

export function getAllMockProducts(): Product[] {
  return inMemoryProducts;
}

export function getProductSuggestions(
  query?: string,
  category?: ProductCategory | 'all',
  limit: number = 8
): Product[] {
  return getSuggestedProducts(inMemoryProducts, query, category, limit);
}

export async function getProductById(id: string): Promise<Product | null> {
  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('id', id)
        .maybeSingle();

      if (!error && data) {
        return mapDbProductToProduct(data);
      }
    } catch (err) {
      console.warn('Error fetching product by id from Supabase:', err);
    }
  }

  return inMemoryProducts.find((p) => p.id === id) || null;
}

/**
 * Admin: Add a new device/product to Supabase backend
 */
export async function addProduct(productData: Omit<Product, 'id'> & { id?: string }): Promise<Product> {
  const newId = productData.id || `custom-${productData.brand.toLowerCase()}-${Date.now().toString(36)}`;
  const newProduct: Product = {
    ...productData,
    id: newId,
    createdAt: new Date().toISOString(),
  };

  if (isSupabaseConfigured()) {
    try {
      const dbRow = mapProductToDb(newProduct);
      const { error } = await supabase.from('products').insert([dbRow]);
      if (error) {
        console.error('Supabase insert product error:', error);
      }
    } catch (err) {
      console.error('Failed to insert product into Supabase:', err);
    }
  }

  // Update in-memory state and notify listeners
  inMemoryProducts = [newProduct, ...inMemoryProducts.filter((p) => p.id !== newId)];
  broadcastUpdate();

  return newProduct;
}

/**
 * Admin: Update an existing product in Supabase backend
 */
export async function updateProduct(id: string, updates: Partial<Product>): Promise<Product> {
  if (isSupabaseConfigured()) {
    try {
      const dbUpdates = mapProductToDb(updates);
      const { error } = await supabase
        .from('products')
        .update(dbUpdates)
        .eq('id', id);

      if (error) {
        console.error('Supabase update product error:', error);
      }
    } catch (err) {
      console.error('Failed to update product in Supabase:', err);
    }
  }

  inMemoryProducts = inMemoryProducts.map((p) => {
    if (p.id === id) {
      return { ...p, ...updates };
    }
    return p;
  });

  broadcastUpdate();

  const updatedProduct = await getProductById(id);
  if (!updatedProduct) throw new Error(`Product with ID ${id} not found.`);
  return updatedProduct;
}

/**
 * Admin: Quick toggle product status
 */
export async function toggleProductStatus(id: string, status: ProductStatus): Promise<Product> {
  return updateProduct(id, { status });
}

/**
 * Admin: Delete product from Supabase backend
 */
export async function deleteProduct(id: string): Promise<boolean> {
  if (isSupabaseConfigured()) {
    try {
      const { error } = await supabase.from('products').delete().eq('id', id);
      if (error) {
        console.error('Supabase delete product error:', error);
      }
    } catch (err) {
      console.error('Failed to delete product from Supabase:', err);
    }
  }

  inMemoryProducts = inMemoryProducts.filter((p) => p.id !== id);
  broadcastUpdate();
  return true;
}

/**
 * Admin: Reset store catalog
 */
export async function resetProductsToDefault(): Promise<void> {
  if (isSupabaseConfigured()) {
    try {
      // Clear custom and re-seed
      await supabase.from('products').delete().neq('id', '');
      await seedInitialProductsToSupabase();
    } catch (err) {
      console.error('Failed to reset products in Supabase:', err);
    }
  }

  inMemoryProducts = [...MOCK_PRODUCTS];
  broadcastUpdate();
}

/** Thrown when a device has no price on file, so no estimate can be given. */
export class SwapPriceNotFoundError extends Error {}

/**
 * Prices a swap from exact price-list matches only. If either phone has no
 * price on file this throws instead of guessing, because a made-up figure
 * would be saved as a customer's quote.
 */
export async function calculateSwapEstimate(input: SwapEstimateInput): Promise<SwapEstimateResult> {
  const ukUsedBasePrice = getTradeInBenchmark(input.currentDevice, input.currentStorage);
  if (ukUsedBasePrice === null) {
    throw new SwapPriceNotFoundError(`No UK Used price for ${input.currentDevice} ${input.currentStorage}.`);
  }

  const target = findTargetByName(input.targetDevice, input.targetConditionType);
  if (!target) {
    throw new SwapPriceNotFoundError(`No price for ${input.targetDevice}.`);
  }

  return buildSwapEstimate(input, ukUsedBasePrice, target.price, target.conditionType);
}

/**
 * Shared valuation maths. Callers supply prices they have already resolved, so
 * the swap page and the chat assistant apply the same condition rules.
 */
export function buildSwapEstimate(
  input: SwapEstimateInput,
  ukUsedBasePrice: number,
  targetPrice: number,
  actualTargetCondition: ConditionType
): SwapEstimateResult {
  const isExcellent =
    input.currentCondition === 'Excellent' &&
    (!input.screenCondition || input.screenCondition === 'Flawless' || input.screenCondition === 'Original (Flawless)') &&
    (!input.batteryHealth || input.batteryHealth === 'Above 85%' || input.batteryHealth === '85% - 100%') &&
    (!input.biometricsStatus || input.biometricsStatus === 'Working 100%');

  const isBad =
    input.currentCondition === 'Needs Repair' ||
    input.screenCondition === 'Cracked Glass' ||
    input.screenCondition === 'Cracked / Damaged' ||
    input.batteryHealth === 'Service Required' ||
    input.batteryHealth === 'Below 75%' ||
    input.biometricsStatus === 'Not Working';

  let valuationPercentage = 0.72; // Standard / Good condition: 72% of UK Used retail price
  if (isExcellent) {
    valuationPercentage = 0.82; // Excellent condition: 82% of UK Used retail price
  } else if (input.currentCondition === 'Fair') {
    valuationPercentage = 0.65;
  } else if (isBad) {
    valuationPercentage = 0.50; // Needs Repair / Damaged: 50% of UK Used retail price
  }

  const finalTradeValuation = Math.round(ukUsedBasePrice * valuationPercentage);

  // Additional adjustments for replaced / third-party parts
  let additionalBalance = 0;
  if (input.screenChanged === 'Yes') {
    additionalBalance += 30000;
  }
  if (input.batteryChanged === 'Yes') {
    additionalBalance += 20000;
  }

  // Balance calculation
  const diff = (targetPrice - finalTradeValuation) + additionalBalance;
  const isUpgrade = diff >= 0;

  return {
    currentDeviceName: input.currentDevice,
    currentDeviceStorage: input.currentStorage,
    currentDeviceCondition: input.currentCondition,
    estimatedTradeValue: finalTradeValuation,
    targetDeviceName: input.targetDevice,
    targetDeviceStorage: input.targetStorage,
    targetConditionType: actualTargetCondition,
    targetDeviceRetailPrice: targetPrice,
    isUpgrade,
    netDifference: Math.abs(diff),
    screenChanged: input.screenChanged,
    batteryChanged: input.batteryChanged,
    calculationId: `IMART-SWAP-${Math.floor(100000 + Math.random() * 900000)}`,
  };
}
