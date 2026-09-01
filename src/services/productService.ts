import { MOCK_PRODUCTS } from '../data/mockProducts';
import { TARGET_DEVICES } from '../data/swapOptions';
import type { Product, ProductCategory, SwapEstimateInput, SwapEstimateResult } from '../types/product';

/**
 * Service abstraction simulating asynchronous backend API endpoints.
 * Ready to be swapped with real fetch/axios backend calls in the future.
 */
export async function getProducts(filters?: {
  category?: ProductCategory | 'all';
  search?: string;
  brand?: string;
}): Promise<Product[]> {
  // Simulate network latency
  await new Promise((res) => setTimeout(res, 200));

  let results = [...MOCK_PRODUCTS];

  if (filters?.category && filters.category !== 'all') {
    results = results.filter((p) => p.category === filters.category);
  }

  if (filters?.brand && filters.brand !== 'all') {
    results = results.filter((p) => p.brand.toLowerCase() === filters.brand?.toLowerCase());
  }

  if (filters?.search && filters.search.trim() !== '') {
    const q = filters.search.toLowerCase().trim();
    results = results.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.model.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q)
    );
  }

  return results;
}

export async function getProductById(id: string): Promise<Product | null> {
  await new Promise((res) => setTimeout(res, 150));
  return MOCK_PRODUCTS.find((p) => p.id === id) || null;
}

/**
 * Encapsulated calculation abstraction for device trade-in valuations.
 * Accepts user input and produces trade-in estimate breakdown.
 */
export async function calculateSwapEstimate(input: SwapEstimateInput): Promise<SwapEstimateResult> {
  // Simulate processing time
  await new Promise((res) => setTimeout(res, 800));

  // Realistic mock pricing matrix based on device tier and condition factor
  let baseTradeValuation = 450000;

  if (input.currentDevice.includes('16 Pro Max')) baseTradeValuation = 1450000;
  else if (input.currentDevice.includes('16 Pro')) baseTradeValuation = 1200000;
  else if (input.currentDevice.includes('15 Pro Max')) baseTradeValuation = 950000;
  else if (input.currentDevice.includes('15 Pro')) baseTradeValuation = 800000;
  else if (input.currentDevice.includes('14 Pro Max')) baseTradeValuation = 720000;
  else if (input.currentDevice.includes('14 Pro')) baseTradeValuation = 600000;
  else if (input.currentDevice.includes('13 Pro Max')) baseTradeValuation = 550000;
  else if (input.currentDevice.includes('13')) baseTradeValuation = 420000;
  else if (input.currentDevice.includes('12')) baseTradeValuation = 320000;
  else if (input.currentDevice.includes('11')) baseTradeValuation = 240000;
  else if (input.currentDevice.includes('S24 Ultra')) baseTradeValuation = 1100000;
  else if (input.currentDevice.includes('S23 Ultra')) baseTradeValuation = 700000;
  else if (input.currentDevice.includes('S22')) baseTradeValuation = 380000;

  // Condition modifier
  let conditionMultiplier = 1.0;
  if (input.currentCondition === 'Excellent') conditionMultiplier = 1.1;
  else if (input.currentCondition === 'Good') conditionMultiplier = 1.0;
  else if (input.currentCondition === 'Fair') conditionMultiplier = 0.82;
  else if (input.currentCondition === 'Needs Repair') conditionMultiplier = 0.65;

  // Storage bonus
  let storageBonus = 0;
  if (input.currentStorage === '256GB') storageBonus = 30000;
  else if (input.currentStorage === '512GB') storageBonus = 75000;
  else if (input.currentStorage === '1TB') storageBonus = 120000;

  const finalTradeValuation = Math.round(baseTradeValuation * conditionMultiplier + storageBonus);

  // Target device pricing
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

  // Difference: upgrade requires positive balance payment, downgrade returns cash
  const diff = targetPrice - finalTradeValuation;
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
    calculationId: `TWD-SWAP-${Math.floor(100000 + Math.random() * 900000)}`,
  };
}
