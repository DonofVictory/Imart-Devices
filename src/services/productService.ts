import { MOCK_PRODUCTS } from '../data/mockProducts';
import { TARGET_DEVICES } from '../data/swapOptions';
import type { Product, ProductCategory, ProductStatus, SwapEstimateInput, SwapEstimateResult } from '../types/product';
import { matchProduct, getSuggestedProducts } from '../utils/searchUtils';

const STORAGE_CUSTOM_PRODUCTS_KEY = 'twd_custom_products';
const STORAGE_PRODUCT_OVERRIDES_KEY = 'twd_product_overrides';

/**
 * Helper to safely read from localStorage
 */
function getStoredCustomProducts(): Product[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_CUSTOM_PRODUCTS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (err) {
    console.error('Error reading custom products:', err);
    return [];
  }
}

function getStoredProductOverrides(): Record<string, Partial<Product>> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(STORAGE_PRODUCT_OVERRIDES_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (err) {
    console.error('Error reading product overrides:', err);
    return {};
  }
}

/**
 * Returns full list of active products merging static catalog + custom additions + edits
 */
export function getMergedProducts(): Product[] {
  const customList = getStoredCustomProducts();
  const overrides = getStoredProductOverrides();

  // Combine static mock products with overrides applied
  const modifiedMocks: Product[] = MOCK_PRODUCTS.map((p) => {
    const override = overrides[p.id];
    if (!override) return p;
    return { ...p, ...override };
  }).filter((p) => {
    // If marked as deleted via override
    const override = overrides[p.id];
    return !(override && (override as any)._isDeleted);
  });

  // Apply overrides to custom products if any, or include new custom products
  const modifiedCustom: Product[] = customList
    .map((p) => {
      const override = overrides[p.id];
      if (!override) return p;
      return { ...p, ...override };
    })
    .filter((p) => {
      const override = overrides[p.id];
      return !(override && (override as any)._isDeleted);
    });

  // Custom products appear at the beginning of the catalog
  return [...modifiedCustom, ...modifiedMocks];
}

function broadcastUpdate(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('twd-products-updated'));
  }
}

/**
 * Service abstraction simulating asynchronous backend API endpoints.
 */
export async function getProducts(filters?: {
  category?: ProductCategory | 'all';
  search?: string;
  brand?: string;
}): Promise<Product[]> {
  // Simulate lightweight latency
  await new Promise((res) => setTimeout(res, 80));

  let results = getMergedProducts();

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
  return getMergedProducts();
}

export function getProductSuggestions(
  query?: string,
  category?: ProductCategory | 'all',
  limit: number = 8
): Product[] {
  return getSuggestedProducts(getMergedProducts(), query, category, limit);
}

export async function getProductById(id: string): Promise<Product | null> {
  await new Promise((res) => setTimeout(res, 60));
  const all = getMergedProducts();
  return all.find((p) => p.id === id) || null;
}

/**
 * Admin: Add a new device/product to the store
 */
export async function addProduct(productData: Omit<Product, 'id'> & { id?: string }): Promise<Product> {
  const newId = productData.id || `custom-${productData.brand.toLowerCase()}-${Date.now().toString(36)}`;
  const newProduct: Product = {
    ...productData,
    id: newId,
    createdAt: new Date().toISOString(),
  };

  if (typeof window !== 'undefined') {
    const current = getStoredCustomProducts();
    const updated = [newProduct, ...current];
    localStorage.setItem(STORAGE_CUSTOM_PRODUCTS_KEY, JSON.stringify(updated));
    broadcastUpdate();
  }

  return newProduct;
}

/**
 * Admin: Update an existing product (price, status, images, descriptions, etc.)
 */
export async function updateProduct(id: string, updates: Partial<Product>): Promise<Product> {
  if (typeof window !== 'undefined') {
    const overrides = getStoredProductOverrides();
    overrides[id] = { ...(overrides[id] || {}), ...updates };
    localStorage.setItem(STORAGE_PRODUCT_OVERRIDES_KEY, JSON.stringify(overrides));
    broadcastUpdate();
  }

  const updatedProduct = await getProductById(id);
  if (!updatedProduct) throw new Error(`Product with ID ${id} not found.`);
  return updatedProduct;
}

/**
 * Admin: Quick toggle product status (e.g. Sold Out / available)
 */
export async function toggleProductStatus(id: string, status: ProductStatus): Promise<Product> {
  return updateProduct(id, { status });
}

/**
 * Admin: Delete product
 */
export async function deleteProduct(id: string): Promise<boolean> {
  if (typeof window !== 'undefined') {
    // Check if custom
    const custom = getStoredCustomProducts();
    const isCustom = custom.some((p) => p.id === id);
    if (isCustom) {
      const filtered = custom.filter((p) => p.id !== id);
      localStorage.setItem(STORAGE_CUSTOM_PRODUCTS_KEY, JSON.stringify(filtered));
    } else {
      // Mark as deleted in overrides
      const overrides = getStoredProductOverrides();
      overrides[id] = { ...(overrides[id] || {}), _isDeleted: true } as any;
      localStorage.setItem(STORAGE_PRODUCT_OVERRIDES_KEY, JSON.stringify(overrides));
    }
    broadcastUpdate();
  }
  return true;
}

/**
 * Admin: Reset all store modifications back to default catalog
 */
export async function resetProductsToDefault(): Promise<void> {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(STORAGE_CUSTOM_PRODUCTS_KEY);
    localStorage.removeItem(STORAGE_PRODUCT_OVERRIDES_KEY);
    broadcastUpdate();
  }
}

/**
 * 3-Tier Trade-in Valuation Algorithm:
 */
export async function calculateSwapEstimate(input: SwapEstimateInput): Promise<SwapEstimateResult> {
  await new Promise((res) => setTimeout(res, 250));

  const allProds = getMergedProducts();

  // 1. Lookup matching original store price for current device
  let matchedProduct = allProds.find((p) => {
    const matchesModel = p.model.toLowerCase() === input.currentDevice.toLowerCase() ||
                         p.name.toLowerCase().includes(input.currentDevice.toLowerCase());
    const matchesStorage = input.currentStorage ? p.storage === input.currentStorage : true;
    return matchesModel && matchesStorage;
  });

  if (!matchedProduct) {
    matchedProduct = allProds.find((p) =>
      p.name.toLowerCase().includes(input.currentDevice.toLowerCase()) ||
      p.model.toLowerCase().includes(input.currentDevice.toLowerCase())
    );
  }

  // Check matching storageOption price if available
  let originalPrice = 0;
  if (matchedProduct) {
    if (input.currentStorage && matchedProduct.storageOptions) {
      const storageOpt = matchedProduct.storageOptions.find((o) => o.storage === input.currentStorage);
      if (storageOpt && typeof storageOpt.price === 'number') {
        originalPrice = storageOpt.price;
      }
    }
    if (!originalPrice && typeof matchedProduct.price === 'number') {
      originalPrice = matchedProduct.price;
    }
  }

  // Fallback to TARGET_DEVICES list if not found in catalog
  if (!originalPrice) {
    const targetMatch = TARGET_DEVICES.find((t) =>
      t.name.toLowerCase().includes(input.currentDevice.toLowerCase())
    );
    originalPrice = targetMatch?.price || 350000;
  }

  // 2. Determine 3-Tier Condition Rating (55% / 45% / 35%)
  const isAllFine =
    input.currentCondition === 'Excellent' &&
    (!input.screenCondition || input.screenCondition === 'Flawless') &&
    (!input.batteryHealth || input.batteryHealth === 'Above 85%') &&
    (!input.biometricsStatus || input.biometricsStatus === 'Working 100%');

  const isBad =
    input.currentCondition === 'Needs Repair' ||
    input.screenCondition === 'Cracked Glass' ||
    input.screenCondition === 'Cracked / Damaged' ||
    input.batteryHealth === 'Service Required' ||
    input.biometricsStatus === 'Not Working';

  let valuationPercentage = 0.45; // Tier 2: Standard Good condition default (45%)
  if (isAllFine) {
    valuationPercentage = 0.55; // Tier 1: Flawless / Excellent (55%)
  } else if (isBad) {
    valuationPercentage = 0.35; // Tier 3: Needs Repair / Heavy Wear (35%)
  }

  const finalTradeValuation = Math.round(originalPrice * valuationPercentage);

  // 4. Target device price lookup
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

  // 5. Additional charges for replaced screen or battery
  let additionalBalance = 0;
  if (input.screenChanged === 'Yes') {
    additionalBalance += 30000;
  }
  if (input.batteryChanged === 'Yes') {
    additionalBalance += 30000;
  }

  // 6. Balance payment or cashback calculation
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
