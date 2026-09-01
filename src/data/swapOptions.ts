import type { ProductBrand, ProductCondition } from '../types/product';

export const BRANDS: ProductBrand[] = ['Apple', 'Samsung', 'Google', 'Other'];

export const STORAGE_OPTIONS = ['64GB', '128GB', '256GB', '512GB', '1TB'];

export const CONDITION_OPTIONS: { label: ProductCondition; description: string }[] = [
  { label: 'Excellent', description: 'Flawless condition, zero body scratches, original screen & 85%+ battery' },
  { label: 'Good', description: 'Minor hairline scuffs, 100% functional, all sensors active' },
  { label: 'Fair', description: 'Noticeable body scratches or scuffs, minor battery wear, working screen' },
  { label: 'Needs Repair', description: 'Cracked glass/back, weak battery, or non-working sensor' },
];

export const DEVICE_MODELS_BY_BRAND: Record<ProductBrand, string[]> = {
  Apple: [
    'iPhone 16 Pro Max',
    'iPhone 16 Pro',
    'iPhone 16 Standard',
    'iPhone 15 Pro Max',
    'iPhone 15 Pro',
    'iPhone 15 Standard',
    'iPhone 14 Pro Max',
    'iPhone 14 Pro',
    'iPhone 14 Standard',
    'iPhone 13 Pro Max',
    'iPhone 13 Pro',
    'iPhone 13 Standard',
    'iPhone 12 Pro Max',
    'iPhone 12 Pro',
    'iPhone 12 Standard',
    'iPhone 11 Pro Max',
    'iPhone 11 Pro',
    'iPhone 11 Standard',
  ],
  Samsung: [
    'Galaxy S24 Ultra',
    'Galaxy S24+',
    'Galaxy S24',
    'Galaxy S23 Ultra',
    'Galaxy S23+',
    'Galaxy S23',
    'Galaxy S22 Ultra',
    'Galaxy S22',
    'Galaxy Z Fold 6',
    'Galaxy Z Flip 6',
    'Galaxy A55 5G',
    'Galaxy A54 5G',
  ],
  Google: [
    'Pixel 9 Pro XL',
    'Pixel 9 Pro',
    'Pixel 9',
    'Pixel 8 Pro',
    'Pixel 8',
    'Pixel 7 Pro',
  ],
  Dell: ['XPS 15', 'XPS 13'],
  HP: ['Spectre x360', 'Envy 14'],
  Other: ['Generic Android Device', 'Other Smartphone'],
};

// Target choices for swap destination
export const TARGET_DEVICES: { name: string; brand: ProductBrand; storage: string; price: number }[] = [
  { name: 'iPhone 16 Pro Max', brand: 'Apple', storage: '256GB', price: 2150000 },
  { name: 'iPhone 16 Pro', brand: 'Apple', storage: '128GB', price: 1850000 },
  { name: 'iPhone 15 Pro Max', brand: 'Apple', storage: '256GB', price: 1480000 },
  { name: 'iPhone 15 Pro', brand: 'Apple', storage: '128GB', price: 1250000 },
  { name: 'iPhone 14 Pro Max', brand: 'Apple', storage: '256GB', price: 1150000 },
  { name: 'iPhone 14 Pro', brand: 'Apple', storage: '128GB', price: 950000 },
  { name: 'iPhone 13 Pro Max', brand: 'Apple', storage: '256GB', price: 880000 },
  { name: 'iPhone 13 Standard', brand: 'Apple', storage: '128GB', price: 680000 },
  { name: 'Galaxy S24 Ultra', brand: 'Samsung', storage: '512GB', price: 1950000 },
  { name: 'Galaxy S24+', brand: 'Samsung', storage: '256GB', price: 1350000 },
  { name: 'Galaxy Z Fold 6', brand: 'Samsung', storage: '512GB', price: 2400000 },
  { name: 'Galaxy Z Flip 6', brand: 'Samsung', storage: '256GB', price: 1280000 },
  { name: 'Galaxy A55 5G', brand: 'Samsung', storage: '256GB', price: 520000 },
];
