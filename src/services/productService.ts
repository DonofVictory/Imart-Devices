import { MOCK_PRODUCTS } from '../data/mockProducts';
import { TARGET_DEVICES } from '../data/swapOptions';
import type { Product, ProductCategory, ProductStatus, SwapEstimateInput, SwapEstimateResult } from '../types/product';
import { matchProduct, getSuggestedProducts } from '../utils/searchUtils';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

// In-memory catalog cache for synchronous lookups and real-time reactivity
let inMemoryProducts: Product[] = [...MOCK_PRODUCTS];
let isCatalogInitialized = false;

function mapDbProductToProduct(row: any): Product {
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
  if (isSupabaseConfigured()) {
    try {
      let query = supabase.from('products').select('*').order('created_at', { ascending: false });

      if (filters?.category && filters.category !== 'all') {
        query = query.eq('category', filters.category);
      }

      if (filters?.brand && filters.brand !== 'all') {
        query = query.ilike('brand', filters.brand);
      }

      const { data, error } = await query;

      if (!error && data) {
        let results = data.map(mapDbProductToProduct);
        if (filters?.search && filters.search.trim() !== '') {
          results = results.filter((p) => matchProduct(p, filters.search!));
        }
        // Update in-memory catalog
        inMemoryProducts = results;
        return results;
      }
    } catch (err) {
      console.warn('Supabase query error, fallback to memory:', err);
    }
  }

  // Fallback / memory filter
  let results = inMemoryProducts;
  if (filters?.category && filters.category !== 'all') {
    results = results.filter((p) => p.category === filters.category);
  }
  if (filters?.brand && filters.brand !== 'all') {
    results = results.filter((p) => p.brand.toLowerCase() === filters.brand?.toLowerCase());
  }
  if (filters?.search && filters.search.trim() !== '') {
    results = results.filter((p) => matchProduct(p, filters.search!));
  }
  return results;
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

/**
 * Helper to retrieve the UK Used benchmark price for a trade-in device.
 * Strictly ignores brand new pricing and only evaluates against UK Used market value.
 */
export function getUkUsedBenchmarkPrice(deviceName: string, storage?: string): number {
  if (!deviceName) return 300000;

  const devLower = deviceName.toLowerCase().trim();
  const storageLower = storage ? storage.toLowerCase().trim() : '';

  // 1. Search in TARGET_DEVICES for UK Used condition
  const ukUsedTargets = TARGET_DEVICES.filter((t) => t.conditionType === 'UK Used');

  // 1a. Match both model name and exact storage in UK Used TARGET_DEVICES
  if (storageLower) {
    const matchWithStorage = ukUsedTargets.find((t) => {
      const nameLower = t.name.toLowerCase();
      const matchesModel = nameLower.includes(devLower) || devLower.includes(t.series?.toLowerCase() || '');
      const matchesStorage = t.storage.toLowerCase() === storageLower || nameLower.includes(storageLower);
      return matchesModel && matchesStorage;
    });
    if (matchWithStorage && typeof matchWithStorage.price === 'number' && matchWithStorage.price > 0) {
      return matchWithStorage.price;
    }
  }

  // 1b. Match model name in UK Used TARGET_DEVICES
  const matchModelOnly = ukUsedTargets.find((t) => {
    const nameLower = t.name.toLowerCase();
    return nameLower.includes(devLower) || devLower.includes(t.series?.toLowerCase() || '');
  });
  if (matchModelOnly && typeof matchModelOnly.price === 'number' && matchModelOnly.price > 0) {
    return matchModelOnly.price;
  }

  // 2. Search in current catalog products for UK Used items
  const allProds = getMergedProducts();
  const ukUsedProducts = allProds.filter(
    (p) => p.conditionType === 'UK Used' || (p.condition && p.condition.toLowerCase().includes('used'))
  );

  let matchedUkProduct = ukUsedProducts.find((p) => {
    const pModel = (p.model || '').toLowerCase();
    const pName = (p.name || '').toLowerCase();
    const matchesModel = pModel.includes(devLower) || devLower.includes(pModel) ||
                         pName.includes(devLower) || devLower.includes(pName);
    const matchesStorage = storageLower ? p.storage?.toLowerCase() === storageLower : true;
    return matchesModel && matchesStorage;
  });

  if (!matchedUkProduct) {
    matchedUkProduct = ukUsedProducts.find((p) => {
      const pModel = (p.model || '').toLowerCase();
      const pName = (p.name || '').toLowerCase();
      return pModel.includes(devLower) || devLower.includes(pModel) ||
             pName.includes(devLower) || devLower.includes(pName);
    });
  }

  if (matchedUkProduct) {
    if (storageLower && matchedUkProduct.storageOptions) {
      const storageOpt = matchedUkProduct.storageOptions.find(
        (o) => o.storage?.toLowerCase() === storageLower && typeof o.price === 'number' && o.price > 0
      );
      if (storageOpt && typeof storageOpt.price === 'number') {
        return storageOpt.price;
      }
    }
    if (typeof matchedUkProduct.price === 'number' && matchedUkProduct.price > 0) {
      return matchedUkProduct.price;
    }
  }

  // 3. Fallback: If device is only found in Brand New lists, convert to estimated UK Used equivalent (~72%)
  const anyTarget = TARGET_DEVICES.find(
    (t) => t.name.toLowerCase().includes(devLower) || devLower.includes(t.name.toLowerCase())
  );
  if (anyTarget && typeof anyTarget.price === 'number' && anyTarget.price > 0) {
    return Math.round(anyTarget.price * 0.72);
  }

  const anyProduct = allProds.find(
    (p) => (p.model || '').toLowerCase().includes(devLower) || (p.name || '').toLowerCase().includes(devLower)
  );
  if (anyProduct && typeof anyProduct.price === 'number' && anyProduct.price > 0) {
    return Math.round(anyProduct.price * 0.72);
  }

  return 300000;
}

/**
 * Trade-in Valuation Algorithm
 */
export async function calculateSwapEstimate(input: SwapEstimateInput): Promise<SwapEstimateResult> {
  await new Promise((res) => setTimeout(res, 100));

  // 1. Determine UK Used base benchmark price for current trade-in device
  const ukUsedBasePrice = getUkUsedBenchmarkPrice(input.currentDevice, input.currentStorage);

  // 2. Condition-based valuation percentage on UK Used benchmark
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

  // 3. Target device price lookup
  const targetItem = TARGET_DEVICES.find((t) => {
    const isNameMatch = t.name === input.targetDevice || t.name.includes(input.targetDevice);
    if (!isNameMatch) return false;
    if (input.targetConditionType) {
      return t.conditionType === input.targetConditionType;
    }
    return true;
  }) || TARGET_DEVICES.find((t) => t.name === input.targetDevice || t.name.includes(input.targetDevice));

  const targetPrice = targetItem ? targetItem.price : 1250000;
  const actualTargetCondition = targetItem?.conditionType || input.targetConditionType || 'Brand New';

  // 4. Additional adjustments for replaced / third-party parts
  let additionalBalance = 0;
  if (input.screenChanged === 'Yes') {
    additionalBalance += 30000;
  }
  if (input.batteryChanged === 'Yes') {
    additionalBalance += 20000;
  }

  // 5. Balance calculation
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
