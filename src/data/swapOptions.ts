import type { ProductBrand, ProductCondition, ConditionType } from '../types/product';
import { MOCK_PRODUCTS } from './mockProducts';

export const BRANDS: ProductBrand[] = ['Apple', 'Samsung', 'Google'];

export const STORAGE_OPTIONS = ['32GB', '64GB', '128GB', '256GB', '512GB', '1TB'];

export function getAvailableStorageOptionsForDevice(deviceName: string): string[] {
  if (!deviceName) return ['128GB', '256GB', '512GB'];

  const name = deviceName.toLowerCase();
  const matchingSet = new Set<string>();

  // Check mock products catalog
  MOCK_PRODUCTS.forEach((p) => {
    if (
      p.model.toLowerCase() === name ||
      p.name.toLowerCase().includes(name) ||
      name.includes(p.model.toLowerCase())
    ) {
      if (p.storage) matchingSet.add(p.storage);
    }
  });

  // Check target devices catalog
  TARGET_DEVICES.forEach((t) => {
    if (t.name.toLowerCase().includes(name) || name.includes(t.name.toLowerCase())) {
      if (t.storage) matchingSet.add(t.storage);
    }
  });

  if (matchingSet.size > 0) {
    const list = Array.from(matchingSet);
    const order = ['32GB', '64GB', '128GB', '256GB', '512GB', '1TB'];
    return list.sort((a, b) => order.indexOf(a) - order.indexOf(b));
  }

  // Model tier rules
  // 1. Pro Max & Pro Models 14/15/16/17 and Air
  if (
    name.includes('17') ||
    name.includes('16') ||
    name.includes('15') ||
    name.includes('14 pro') ||
    name.includes('14 max') ||
    name.includes('air')
  ) {
    return ['128GB', '256GB', '512GB', '1TB'];
  }

  // 2. Standard 14/13/12/11 & Samsung S23/S22/S21/Pixels
  if (
    name.includes('14') ||
    name.includes('13') ||
    name.includes('12') ||
    name.includes('11 pro') ||
    name.includes('s23') ||
    name.includes('s22') ||
    name.includes('pixel')
  ) {
    return ['64GB', '128GB', '256GB', '512GB'];
  }

  // 3. iPhone 11 standard, XR, 8, 7, SE
  if (
    name.includes('11') ||
    name.includes('xr') ||
    name.includes('8') ||
    name.includes('7') ||
    name.includes('se') ||
    name.includes('s20') ||
    name.includes('s10')
  ) {
    return ['32GB', '64GB', '128GB', '256GB'];
  }

  return ['64GB', '128GB', '256GB', '512GB'];
}

export const CONDITION_OPTIONS: { label: ProductCondition; description: string }[] = [
  { label: 'Excellent', description: 'Flawless condition, zero body scratches, original screen & good battery health' },
  { label: 'Good', description: 'Minor hairline scuffs, 100% functional, all sensors & face ID active' },
  { label: 'Fair', description: 'Noticeable body scratches or scuffs, minor battery wear, working screen' },
  { label: 'Needs Repair', description: 'Cracked glass/back, weak battery, or non-working sensor' },
];

export const DEVICE_MODELS_BY_BRAND: Record<ProductBrand, string[]> = {
  Apple: [
    'iPhone 18 Pro Max',
    'iPhone 18 Pro',
    'iPhone 18 Plus',
    'iPhone 18',
    'iPhone 17 Pro Max',
    'iPhone 17 Pro',
    'iPhone 17',
    'iPhone Air',
    'iPhone 16 Pro Max',
    'iPhone 16 Pro',
    'iPhone 16 Plus',
    'iPhone 16',
    'iPhone 15 Pro Max',
    'iPhone 15 Pro',
    'iPhone 15 Plus',
    'iPhone 15',
    'iPhone 14 Pro Max',
    'iPhone 14 Pro',
    'iPhone 14 Plus',
    'iPhone 14',
    'iPhone 13 Pro Max',
    'iPhone 13 Pro',
    'iPhone 13',
    'iPhone 12 Pro Max',
    'iPhone 12 Pro',
    'iPhone 12',
    'iPhone 11 Pro Max',
    'iPhone 11 Pro',
    'iPhone 11',
    'iPhone XR',
    'iPhone 8',
    'iPhone 7',
    'iPhone SE 3',
    'iPhone SE 2',
  ],
  Samsung: [
    'Galaxy S23',
    'Galaxy S22',
    'Galaxy S21',
    'Galaxy S20',
    'Galaxy S10',
  ],
  Google: [
    'Pixel 9 Pro XL',
    'Pixel 9 Pro',
    'Pixel 9',
    'Pixel 8 Pro',
    'Pixel 8',
    'Pixel 7 Pro',
    'Pixel 7',
  ],
  Dell: ['XPS 15', 'XPS 13'],
  HP: ['Spectre x360', 'Envy 14'],
  Other: ['Generic Android Device', 'Other Smartphone'],
};

export interface TargetDeviceOption {
  name: string;
  brand: ProductBrand;
  storage: string;
  price: number;
  conditionType: ConditionType;
}

// Target choices for swap destination (Brand New & UK Used Real Price Matrix)
export const TARGET_DEVICES: TargetDeviceOption[] = [
  // Brand New iPhones & iPads
  { name: 'iPhone 17 Pro Max 256GB (Physical + eSIM)', brand: 'Apple', storage: '256GB', price: 1880000, conditionType: 'Brand New' },
  { name: 'iPhone 17 Pro Max 256GB (eSIM Unlocked)', brand: 'Apple', storage: '256GB', price: 1765000, conditionType: 'Brand New' },
  { name: 'iPhone 17 Pro 256GB (Physical + eSIM)', brand: 'Apple', storage: '256GB', price: 1720000, conditionType: 'Brand New' },
  { name: 'iPhone 17 Pro 256GB (eSIM Unlocked)', brand: 'Apple', storage: '256GB', price: 1670000, conditionType: 'Brand New' },
  { name: 'iPhone Air 256GB (eSIM Unlocked)', brand: 'Apple', storage: '256GB', price: 1285000, conditionType: 'Brand New' },
  { name: 'iPhone Air 256GB (Active Unlocked)', brand: 'Apple', storage: '256GB', price: 1190000, conditionType: 'Brand New' },
  { name: 'iPad 11th Gen 128GB (WiFi)', brand: 'Apple', storage: '128GB', price: 630000, conditionType: 'Brand New' },

  // UK Used iPhones
  { name: 'iPhone 17 Pro Max 256GB (Open Box)', brand: 'Apple', storage: '256GB', price: 1630000, conditionType: 'UK Used' },
  { name: 'iPhone 17 Pro 256GB (Physical + eSIM)', brand: 'Apple', storage: '256GB', price: 1640000, conditionType: 'UK Used' },
  { name: 'iPhone 17 Pro 256GB (eSIM Unlocked)', brand: 'Apple', storage: '256GB', price: 1500000, conditionType: 'UK Used' },
  { name: 'iPhone 17 256GB (Physical + eSIM)', brand: 'Apple', storage: '256GB', price: 1120000, conditionType: 'UK Used' },
  { name: 'iPhone 16 Pro Max 256GB (Physical + eSIM)', brand: 'Apple', storage: '256GB', price: 1280000, conditionType: 'UK Used' },
  { name: 'iPhone 16 Pro 256GB (Physical + eSIM)', brand: 'Apple', storage: '256GB', price: 1150000, conditionType: 'UK Used' },
  { name: 'iPhone 16 Pro 128GB (Physical + eSIM)', brand: 'Apple', storage: '128GB', price: 1055000, conditionType: 'UK Used' },
  { name: 'iPhone 16 Plus 256GB (Physical + eSIM)', brand: 'Apple', storage: '256GB', price: 1055000, conditionType: 'UK Used' },
  { name: 'iPhone 16 Plus 128GB (Physical + eSIM)', brand: 'Apple', storage: '128GB', price: 965000, conditionType: 'UK Used' },
  { name: 'iPhone 16 256GB (Physical + eSIM)', brand: 'Apple', storage: '256GB', price: 955000, conditionType: 'UK Used' },
  { name: 'iPhone 16 128GB (Physical + eSIM)', brand: 'Apple', storage: '128GB', price: 885000, conditionType: 'UK Used' },
  { name: 'iPhone 16 128GB (eSIM Unlocked)', brand: 'Apple', storage: '128GB', price: 805000, conditionType: 'UK Used' },
  { name: 'iPhone Air 256GB (eSIM Unlocked)', brand: 'Apple', storage: '256GB', price: 1160000, conditionType: 'UK Used' },
  { name: 'iPhone Air 256GB (eSIM Locked)', brand: 'Apple', storage: '256GB', price: 830000, conditionType: 'UK Used' },
  { name: 'iPhone 15 Pro Max 256GB (Physical + eSIM)', brand: 'Apple', storage: '256GB', price: 995000, conditionType: 'UK Used' },
  { name: 'iPhone 15 Pro 256GB (Physical + eSIM)', brand: 'Apple', storage: '256GB', price: 900000, conditionType: 'UK Used' },
  { name: 'iPhone 15 Pro 128GB (Physical + eSIM)', brand: 'Apple', storage: '128GB', price: 810000, conditionType: 'UK Used' },
  { name: 'iPhone 15 Plus 128GB (Physical + eSIM)', brand: 'Apple', storage: '128GB', price: 695000, conditionType: 'UK Used' },
  { name: 'iPhone 15 128GB (Physical + eSIM)', brand: 'Apple', storage: '128GB', price: 650000, conditionType: 'UK Used' },
  { name: 'iPhone 14 Pro Max 256GB (Physical + eSIM)', brand: 'Apple', storage: '256GB', price: 850000, conditionType: 'UK Used' },
  { name: 'iPhone 14 Pro Max 128GB (eSIM Unlocked)', brand: 'Apple', storage: '128GB', price: 690000, conditionType: 'UK Used' },
  { name: 'iPhone 14 Pro 256GB (Physical + eSIM)', brand: 'Apple', storage: '256GB', price: 730000, conditionType: 'UK Used' },
  { name: 'iPhone 14 Plus 256GB (Physical + eSIM)', brand: 'Apple', storage: '256GB', price: 585000, conditionType: 'UK Used' },
  { name: 'iPhone 14 Plus 128GB (Physical + eSIM)', brand: 'Apple', storage: '128GB', price: 525000, conditionType: 'UK Used' },
  { name: 'iPhone 14 128GB (Physical + eSIM)', brand: 'Apple', storage: '128GB', price: 470000, conditionType: 'UK Used' },
  { name: 'iPhone 13 Pro 128GB', brand: 'Apple', storage: '128GB', price: 505000, conditionType: 'UK Used' },
  { name: 'iPhone 13 256GB', brand: 'Apple', storage: '256GB', price: 435000, conditionType: 'UK Used' },
  { name: 'iPhone 13 128GB', brand: 'Apple', storage: '128GB', price: 400000, conditionType: 'UK Used' },
  { name: 'iPhone 12 Pro Max 256GB', brand: 'Apple', storage: '256GB', price: 520000, conditionType: 'UK Used' },
  { name: 'iPhone 12 Pro Max 128GB', brand: 'Apple', storage: '128GB', price: 485000, conditionType: 'UK Used' },
  { name: 'iPhone 12 Pro 256GB', brand: 'Apple', storage: '256GB', price: 410000, conditionType: 'UK Used' },
  { name: 'iPhone 12 Pro 128GB', brand: 'Apple', storage: '128GB', price: 390000, conditionType: 'UK Used' },
  { name: 'iPhone 12 128GB', brand: 'Apple', storage: '128GB', price: 325000, conditionType: 'UK Used' },
  { name: 'iPhone 12 64GB', brand: 'Apple', storage: '64GB', price: 275000, conditionType: 'UK Used' },
  { name: 'iPhone 11 Pro Max 256GB', brand: 'Apple', storage: '256GB', price: 365000, conditionType: 'UK Used' },
  { name: 'iPhone 11 Pro 256GB', brand: 'Apple', storage: '256GB', price: 345000, conditionType: 'UK Used' },
  { name: 'iPhone 11 128GB', brand: 'Apple', storage: '128GB', price: 290000, conditionType: 'UK Used' },
  { name: 'iPhone 11 64GB', brand: 'Apple', storage: '265GB', price: 265000, conditionType: 'UK Used' },
  { name: 'iPhone XR 128GB', brand: 'Apple', storage: '128GB', price: 240000, conditionType: 'UK Used' },
  { name: 'iPhone XR 64GB', brand: 'Apple', storage: '64GB', price: 215000, conditionType: 'UK Used' },
  { name: 'iPhone 8 64GB', brand: 'Apple', storage: '64GB', price: 135000, conditionType: 'UK Used' },
  { name: 'iPhone 7 128GB', brand: 'Apple', storage: '128GB', price: 110000, conditionType: 'UK Used' },

  // Samsung (All Physical + eSIM)
  { name: 'Samsung Galaxy S23 128GB (Physical + eSIM)', brand: 'Samsung', storage: '128GB', price: 400000, conditionType: 'UK Used' },
  { name: 'Samsung Galaxy S22 128GB (Physical + eSIM)', brand: 'Samsung', storage: '128GB', price: 290000, conditionType: 'UK Used' },
  { name: 'Samsung Galaxy S21 128GB (Physical + eSIM)', brand: 'Samsung', storage: '128GB', price: 260000, conditionType: 'UK Used' },
  { name: 'Samsung Galaxy S20 128GB (Physical + eSIM)', brand: 'Samsung', storage: '128GB', price: 240000, conditionType: 'UK Used' },
  { name: 'Samsung Galaxy S10 128GB (Physical + eSIM)', brand: 'Samsung', storage: '128GB', price: 225000, conditionType: 'UK Used' },

  // Google Pixel
  { name: 'Google Pixel 9 Pro XL 256GB', brand: 'Google', storage: '256GB', price: 780000, conditionType: 'UK Used' },
  { name: 'Google Pixel 9 Pro XL 128GB', brand: 'Google', storage: '128GB', price: 690000, conditionType: 'UK Used' },
  { name: 'Google Pixel 9 Pro 256GB', brand: 'Google', storage: '256GB', price: 740000, conditionType: 'UK Used' },
  { name: 'Google Pixel 9 Pro 128GB', brand: 'Google', storage: '128GB', price: 670000, conditionType: 'UK Used' },
  { name: 'Google Pixel 9 256GB', brand: 'Google', storage: '256GB', price: 640000, conditionType: 'UK Used' },
  { name: 'Google Pixel 9 128GB', brand: 'Google', storage: '128GB', price: 580000, conditionType: 'UK Used' },
  { name: 'Google Pixel 8 Pro 128GB', brand: 'Google', storage: '128GB', price: 480000, conditionType: 'UK Used' },
  { name: 'Google Pixel 8 128GB', brand: 'Google', storage: '128GB', price: 360000, conditionType: 'UK Used' },
  { name: 'Google Pixel 7 Pro 128GB', brand: 'Google', storage: '128GB', price: 390000, conditionType: 'UK Used' },
  { name: 'Google Pixel 7 128GB', brand: 'Google', storage: '128GB', price: 300000, conditionType: 'UK Used' },
];
