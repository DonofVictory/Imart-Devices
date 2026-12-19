import type { ProductBrand, ProductCondition, ConditionType } from '../types/product';
import { MOCK_PRODUCTS } from './mockProducts';

export const BRANDS: ProductBrand[] = ['Apple', 'Samsung', 'Google'];

export const STORAGE_OPTIONS = ['32GB', '64GB', '128GB', '256GB', '512GB', '1TB'];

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
    // Galaxy S-Series (available in mock products catalog)
    'Galaxy S26 Ultra',
    'Galaxy S25 Ultra',
    'Galaxy S25+',
    'Galaxy S25',
    'Galaxy S24 Ultra',
    'Galaxy S24+',
    'Galaxy S24',
    'Galaxy S23 Ultra',
    'Galaxy S23+',
    'Galaxy S23',
    'Galaxy S22 Ultra',
    'Galaxy S22+',
    'Galaxy S22',
    'Galaxy S21 Ultra',
    'Galaxy S21+',
    'Galaxy S21',
    'Galaxy S21 FE',
    'Galaxy S20 Ultra',
    'Galaxy S20+',
    'Galaxy S20',
    'Galaxy S20 FE',
    'Galaxy S10+',
    'Galaxy S10',
    'Galaxy S10e',
    'Galaxy S9+',
    'Galaxy S9',
    'Galaxy S8',
    // Galaxy Z Fold series
    'Galaxy Z Fold 7',
    'Galaxy Z Fold 6',
    'Galaxy Z Fold 5',
    'Galaxy Z Fold 4',
    'Galaxy Z Fold 3',
    // Galaxy Note Series (available in mock products catalog)
    'Galaxy Note 20 Ultra',
    'Galaxy Note 20',
    'Galaxy Note 10+',
    'Galaxy Note 10',
  ],
  Google: [
    'Pixel 10 Pro XL',
    'Pixel 10 Pro',
    'Pixel 10',
    'Pixel 9 Pro XL',
    'Pixel 9 Pro',
    'Pixel 9',
    'Pixel 8 Pro',
    'Pixel 8',
    'Pixel 7 Pro',
    'Pixel 7',
    'Pixel 6 Pro',
    'Pixel 6',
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
  series?: string;
}

// Target choices for swap destination (Brand New & UK Used Real Price Matrix)
export const TARGET_DEVICES: TargetDeviceOption[] = [
  { name: "iPhone 18 Pro 256GB (eSIM Unlocked)", brand: "Apple", storage: "256GB", price: 2030000, conditionType: "Brand New", series: "iPhone 18" },
  { name: "iPhone 18 Pro Max 256GB (eSIM Unlocked)", brand: "Apple", storage: "256GB", price: 2170000, conditionType: "Brand New", series: "iPhone 18" },
  { name: "iPhone 18 Pro Max 512GB (eSIM Unlocked)", brand: "Apple", storage: "512GB", price: 2470000, conditionType: "Brand New", series: "iPhone 18" },
  { name: "iPhone 18 Pro 256GB (Physical + eSIM)", brand: "Apple", storage: "256GB", price: 2250000, conditionType: "Brand New", series: "iPhone 18" },
  { name: "iPhone 17 Pro Max 512GB (eSIM Unlocked - Orange)", brand: "Apple", storage: "512GB", price: 2080000, conditionType: "Brand New", series: "iPhone 17" },
  { name: "iPhone 17 Pro Max 512GB (eSIM Unlocked - Silver)", brand: "Apple", storage: "512GB", price: 2180000, conditionType: "Brand New", series: "iPhone 17" },
  { name: "iPhone 17 Pro Max 256GB (Physical + eSIM)", brand: "Apple", storage: "256GB", price: 1880000, conditionType: "Brand New", series: "iPhone 17" },
  { name: "iPhone 17 Pro Max 256GB (eSIM Unlocked)", brand: "Apple", storage: "256GB", price: 1735000, conditionType: "Brand New", series: "iPhone 17" },
  { name: "iPhone 17 Pro 256GB (Physical + eSIM)", brand: "Apple", storage: "256GB", price: 1755000, conditionType: "Brand New", series: "iPhone 17" },
  { name: "iPhone 17 Pro 256GB (eSIM Unlocked)", brand: "Apple", storage: "256GB", price: 1750000, conditionType: "Brand New", series: "iPhone 17" },
  { name: "iPhone Air 256GB (eSIM Unlocked)", brand: "Apple", storage: "256GB", price: 1290000, conditionType: "Brand New", series: "iPhone Air" },
  { name: "iPhone Air 256GB (Active Unlocked)", brand: "Apple", storage: "256GB", price: 1190000, conditionType: "Brand New", series: "iPhone Air" },
  { name: "iPad 11th Gen 128GB (WiFi)", brand: "Apple", storage: "128GB", price: 645000, conditionType: "Brand New", series: "iPad" },
  { name: "iPhone 17 Pro Max 512GB (eSIM Unlocked)", brand: "Apple", storage: "512GB", price: 1700000, conditionType: "UK Used", series: "iPhone 17" },
  { name: "iPhone 17 Pro Max 256GB (eSIM Unlocked - Silver)", brand: "Apple", storage: "256GB", price: 1600000, conditionType: "UK Used", series: "iPhone 17" },
  { name: "iPhone 17 Pro 512GB (Physical + eSIM)", brand: "Apple", storage: "512GB", price: 1730000, conditionType: "UK Used", series: "iPhone 17" },
  { name: "iPhone 17 Pro Max 256GB (Physical + eSIM)", brand: "Apple", storage: "256GB", price: 1680000, conditionType: "UK Used", series: "iPhone 17" },
  { name: "iPhone 17 Pro Max 256GB (Open Box)", brand: "Apple", storage: "256GB", price: 1590000, conditionType: "UK Used", series: "iPhone 17" },
  { name: "iPhone 17 Pro Max 256GB (eSIM Unlocked)", brand: "Apple", storage: "256GB", price: 1560000, conditionType: "UK Used", series: "iPhone 17" },
  { name: "iPhone 17 Pro 256GB (Physical + eSIM)", brand: "Apple", storage: "256GB", price: 1600000, conditionType: "UK Used", series: "iPhone 17" },
  { name: "iPhone 17 Pro 256GB (Silver)", brand: "Apple", storage: "256GB", price: 1480000, conditionType: "UK Used", series: "iPhone 17" },
  { name: "iPhone 17 Pro 256GB (eSIM Unlocked)", brand: "Apple", storage: "256GB", price: 1460000, conditionType: "UK Used", series: "iPhone 17" },
  { name: "iPhone 17 256GB (Physical + eSIM)", brand: "Apple", storage: "256GB", price: 1120000, conditionType: "UK Used", series: "iPhone 17" },
  { name: "iPhone 16 Pro Max 256GB (eSIM Unlocked)", brand: "Apple", storage: "256GB", price: 1120000, conditionType: "UK Used", series: "iPhone 16" },
  { name: "iPhone 16 Pro Max 512GB (Physical + eSIM)", brand: "Apple", storage: "512GB", price: 1340000, conditionType: "UK Used", series: "iPhone 16" },
  { name: "iPhone 16 Pro Max 256GB (Physical + eSIM)", brand: "Apple", storage: "256GB", price: 1240000, conditionType: "UK Used", series: "iPhone 16" },
  { name: "iPhone 16 Pro 256GB (Physical + eSIM)", brand: "Apple", storage: "256GB", price: 1150000, conditionType: "UK Used", series: "iPhone 16" },
  { name: "iPhone 16 Pro 128GB (Physical + eSIM)", brand: "Apple", storage: "128GB", price: 1060000, conditionType: "UK Used", series: "iPhone 16" },
  { name: "iPhone 16 Plus 256GB (Physical + eSIM)", brand: "Apple", storage: "256GB", price: 1120000, conditionType: "UK Used", series: "iPhone 16" },
  { name: "iPhone 16 Plus 128GB (Physical + eSIM)", brand: "Apple", storage: "128GB", price: 1000000, conditionType: "UK Used", series: "iPhone 16" },
  { name: "iPhone 16 Plus 128GB (eSIM - Colors)", brand: "Apple", storage: "128GB", price: 865000, conditionType: "UK Used", series: "iPhone 16" },
  { name: "iPhone 16 Plus 128GB (eSIM - Black)", brand: "Apple", storage: "128GB", price: 865000, conditionType: "UK Used", series: "iPhone 16" },
  { name: "iPhone 16 256GB (Physical + eSIM)", brand: "Apple", storage: "256GB", price: 1000000, conditionType: "UK Used", series: "iPhone 16" },
  { name: "iPhone 16 128GB (Physical + eSIM - Colors)", brand: "Apple", storage: "128GB", price: 930000, conditionType: "UK Used", series: "iPhone 16" },
  { name: "iPhone 16 128GB (Physical + eSIM - Black)", brand: "Apple", storage: "128GB", price: 920000, conditionType: "UK Used", series: "iPhone 16" },
  { name: "iPhone 16 128GB (eSIM Unlocked - Colors)", brand: "Apple", storage: "128GB", price: 815000, conditionType: "UK Used", series: "iPhone 16" },
  { name: "iPhone 16 128GB (eSIM Unlocked - Black)", brand: "Apple", storage: "128GB", price: 800000, conditionType: "UK Used", series: "iPhone 16" },
  { name: "iPhone Air 512GB (eSIM Unlocked)", brand: "Apple", storage: "512GB", price: 1260000, conditionType: "UK Used", series: "iPhone Air" },
  { name: "iPhone Air 256GB (eSIM Unlocked - Colors)", brand: "Apple", storage: "256GB", price: 1170000, conditionType: "UK Used", series: "iPhone Air" },
  { name: "iPhone Air 256GB (eSIM Unlocked - Black)", brand: "Apple", storage: "256GB", price: 1130000, conditionType: "UK Used", series: "iPhone Air" },
  { name: "iPhone Air 256GB (eSIM Locked)", brand: "Apple", storage: "256GB", price: 830000, conditionType: "UK Used", series: "iPhone Air" },
  { name: "iPhone 15 Pro Max 256GB (eSIM Unlocked)", brand: "Apple", storage: "256GB", price: 890000, conditionType: "UK Used", series: "iPhone 15" },
  { name: "iPhone 15 Pro 256GB (eSIM Unlocked)", brand: "Apple", storage: "256GB", price: 820000, conditionType: "UK Used", series: "iPhone 15" },
  { name: "iPhone 15 Pro 128GB (eSIM Unlocked)", brand: "Apple", storage: "128GB", price: 760000, conditionType: "UK Used", series: "iPhone 15" },
  { name: "iPhone 15 256GB (Physical + eSIM)", brand: "Apple", storage: "256GB", price: 745000, conditionType: "UK Used", series: "iPhone 15" },
  { name: "iPhone 15 Pro Max 512GB (Physical + eSIM)", brand: "Apple", storage: "512GB", price: 1100000, conditionType: "UK Used", series: "iPhone 15" },
  { name: "iPhone 15 Pro Max 256GB (Physical + eSIM)", brand: "Apple", storage: "256GB", price: 1040000, conditionType: "UK Used", series: "iPhone 15" },
  { name: "iPhone 15 Pro 256GB (Physical + eSIM)", brand: "Apple", storage: "256GB", price: 960000, conditionType: "UK Used", series: "iPhone 15" },
  { name: "iPhone 15 Pro 128GB (Physical + eSIM)", brand: "Apple", storage: "128GB", price: 870000, conditionType: "UK Used", series: "iPhone 15" },
  { name: "iPhone 15 Plus 256GB (Physical + eSIM)", brand: "Apple", storage: "256GB", price: 770000, conditionType: "UK Used", series: "iPhone 15" },
  { name: "iPhone 15 Plus 128GB (Physical + eSIM)", brand: "Apple", storage: "128GB", price: 720000, conditionType: "UK Used", series: "iPhone 15" },
  { name: "iPhone 15 128GB (Physical + eSIM)", brand: "Apple", storage: "128GB", price: 680000, conditionType: "UK Used", series: "iPhone 15" },
  { name: "iPhone 14 Pro 256GB (eSIM Unlocked)", brand: "Apple", storage: "256GB", price: 690000, conditionType: "UK Used", series: "iPhone 14" },
  { name: "iPhone 14 Pro 128GB (eSIM Unlocked)", brand: "Apple", storage: "128GB", price: 640000, conditionType: "UK Used", series: "iPhone 14" },
  { name: "iPhone 14 Pro Max 256GB (Physical + eSIM)", brand: "Apple", storage: "256GB", price: 900000, conditionType: "UK Used", series: "iPhone 14" },
  { name: "iPhone 14 Pro Max 128GB (Physical + eSIM)", brand: "Apple", storage: "128GB", price: 790000, conditionType: "UK Used", series: "iPhone 14" },
  { name: "iPhone 14 Pro 256GB (Physical + eSIM)", brand: "Apple", storage: "256GB", price: 780000, conditionType: "UK Used", series: "iPhone 14" },
  { name: "iPhone 14 Pro 128GB (Physical + eSIM)", brand: "Apple", storage: "128GB", price: 730000, conditionType: "UK Used", series: "iPhone 14" },
  { name: "iPhone 14 Plus 256GB (Physical + eSIM)", brand: "Apple", storage: "256GB", price: 590000, conditionType: "UK Used", series: "iPhone 14" },
  { name: "iPhone 14 Plus 128GB (Physical + eSIM)", brand: "Apple", storage: "128GB", price: 520000, conditionType: "UK Used", series: "iPhone 14" },
  { name: "iPhone 14 256GB (Physical + eSIM)", brand: "Apple", storage: "256GB", price: 530000, conditionType: "UK Used", series: "iPhone 14" },
  { name: "iPhone 14 128GB (Physical + eSIM)", brand: "Apple", storage: "128GB", price: 470000, conditionType: "UK Used", series: "iPhone 14" },
  { name: "iPhone 14 128GB (Grade B)", brand: "Apple", storage: "128GB", price: 435000, conditionType: "UK Used", series: "iPhone 14" },
  { name: "iPhone 13 Pro 128GB", brand: "Apple", storage: "128GB", price: 505000, conditionType: "UK Used", series: "iPhone 13" },
  { name: "iPhone 13 256GB", brand: "Apple", storage: "256GB", price: 455000, conditionType: "UK Used", series: "iPhone 13" },
  { name: "iPhone 13 128GB", brand: "Apple", storage: "128GB", price: 405000, conditionType: "UK Used", series: "iPhone 13" },
  { name: "iPhone 12 Pro Max 256GB", brand: "Apple", storage: "256GB", price: 520000, conditionType: "UK Used", series: "iPhone 12" },
  { name: "iPhone 12 Pro Max 128GB", brand: "Apple", storage: "128GB", price: 485000, conditionType: "UK Used", series: "iPhone 12" },
  { name: "iPhone 12 Pro 256GB", brand: "Apple", storage: "256GB", price: 435000, conditionType: "UK Used", series: "iPhone 12" },
  { name: "iPhone 12 Pro 128GB", brand: "Apple", storage: "128GB", price: 405000, conditionType: "UK Used", series: "iPhone 12" },
  { name: "iPhone 12 256GB", brand: "Apple", storage: "256GB", price: 340000, conditionType: "UK Used", series: "iPhone 12" },
  { name: "iPhone 12 128GB", brand: "Apple", storage: "128GB", price: 325000, conditionType: "UK Used", series: "iPhone 12" },
  { name: "iPhone 12 64GB", brand: "Apple", storage: "64GB", price: 280000, conditionType: "UK Used", series: "iPhone 12" },
  { name: "iPhone 11 Pro Max 256GB", brand: "Apple", storage: "256GB", price: 365000, conditionType: "UK Used", series: "iPhone 11" },
  { name: "iPhone 11 Pro 64GB", brand: "Apple", storage: "64GB", price: 310000, conditionType: "UK Used", series: "iPhone 11" },
  { name: "iPhone 11 128GB", brand: "Apple", storage: "128GB", price: 290000, conditionType: "UK Used", series: "iPhone 11" },
  { name: "iPhone 11 64GB", brand: "Apple", storage: "64GB", price: 255000, conditionType: "UK Used", series: "iPhone 11" },
  { name: "iPhone XR 256GB", brand: "Apple", storage: "256GB", price: 265000, conditionType: "UK Used", series: "iPhone XR" },
  { name: "iPhone XR 128GB", brand: "Apple", storage: "128GB", price: 255000, conditionType: "UK Used", series: "iPhone XR" },
  { name: "iPhone XR 64GB", brand: "Apple", storage: "64GB", price: 220000, conditionType: "UK Used", series: "iPhone XR" },
  { name: "iPhone SE 3 64GB", brand: "Apple", storage: "64GB", price: 175000, conditionType: "UK Used", series: "iPhone SE" },
  { name: "iPhone SE 2 128GB", brand: "Apple", storage: "128GB", price: 165000, conditionType: "UK Used", series: "iPhone SE" },
  { name: "iPhone SE 2 64GB", brand: "Apple", storage: "64GB", price: 155000, conditionType: "UK Used", series: "iPhone SE" },
  { name: "iPhone 8 256GB", brand: "Apple", storage: "256GB", price: 140000, conditionType: "UK Used", series: "iPhone 8" },
  { name: "iPhone 8 64GB", brand: "Apple", storage: "64GB", price: 115000, conditionType: "UK Used", series: "iPhone 8" },
  { name: "iPhone 7 128GB (Grade B)", brand: "Apple", storage: "128GB", price: 95000, conditionType: "UK Used", series: "iPhone 7" },
  { name: "iPhone 7 256GB", brand: "Apple", storage: "256GB", price: 115000, conditionType: "UK Used", series: "iPhone 7" },
  { name: "iPhone 7 128GB", brand: "Apple", storage: "128GB", price: 105000, conditionType: "UK Used", series: "iPhone 7" },
  { name: "iPhone 7 32GB", brand: "Apple", storage: "32GB", price: 90000, conditionType: "UK Used", series: "iPhone 7" },
  { name: "iPhone 7 32GB (Grade B)", brand: "Apple", storage: "32GB", price: 80000, conditionType: "UK Used", series: "iPhone 7" },
  { name: "Samsung Galaxy S26 Ultra 256GB", brand: "Samsung", storage: "256GB", price: 1460000, conditionType: "Brand New", series: "Galaxy S26" },
  { name: "Samsung Galaxy S26 Ultra 512GB", brand: "Samsung", storage: "512GB", price: 1670000, conditionType: "Brand New", series: "Galaxy S26" },
  { name: "Samsung Galaxy S25 Ultra 256GB", brand: "Samsung", storage: "256GB", price: 1170000, conditionType: "Brand New", series: "Galaxy S25" },
  { name: "Samsung Galaxy S25 Ultra 512GB", brand: "Samsung", storage: "512GB", price: 1250000, conditionType: "Brand New", series: "Galaxy S25" },
  { name: "Samsung Galaxy S25 Plus 256GB", brand: "Samsung", storage: "256GB", price: 940000, conditionType: "Brand New", series: "Galaxy S25" },
  { name: "Samsung Galaxy S25 256GB", brand: "Samsung", storage: "256GB", price: 830000, conditionType: "Brand New", series: "Galaxy S25" },
  { name: "Samsung Galaxy S24 Ultra 256GB", brand: "Samsung", storage: "256GB", price: 1000000, conditionType: "Brand New", series: "Galaxy S24" },
  { name: "Samsung Galaxy S24 Ultra 512GB", brand: "Samsung", storage: "512GB", price: 1040000, conditionType: "Brand New", series: "Galaxy S24" },
  { name: "Samsung Galaxy S24 Plus 256GB", brand: "Samsung", storage: "256GB", price: 700000, conditionType: "Brand New", series: "Galaxy S24" },
  { name: "Samsung Galaxy S24 128GB", brand: "Samsung", storage: "128GB", price: 630000, conditionType: "Brand New", series: "Galaxy S24" },
  { name: "Samsung Galaxy S24 256GB", brand: "Samsung", storage: "256GB", price: 690000, conditionType: "Brand New", series: "Galaxy S24" },
  { name: "Samsung Galaxy S23 Ultra 256GB", brand: "Samsung", storage: "256GB", price: 700000, conditionType: "Brand New", series: "Galaxy S23" },
  { name: "Samsung Galaxy S23 Ultra 512GB", brand: "Samsung", storage: "512GB", price: 750000, conditionType: "Brand New", series: "Galaxy S23" },
  { name: "Samsung Galaxy S23 Plus 256GB", brand: "Samsung", storage: "256GB", price: 565000, conditionType: "Brand New", series: "Galaxy S23" },
  { name: "Samsung Galaxy S23 128GB", brand: "Samsung", storage: "128GB", price: 505000, conditionType: "Brand New", series: "Galaxy S23" },
  { name: "Samsung Galaxy S23 256GB", brand: "Samsung", storage: "256GB", price: 560000, conditionType: "Brand New", series: "Galaxy S23" },
  { name: "Samsung Galaxy S22 Ultra 128GB", brand: "Samsung", storage: "128GB", price: 530000, conditionType: "Brand New", series: "Galaxy S22" },
  { name: "Samsung Galaxy S22 Ultra 256GB", brand: "Samsung", storage: "256GB", price: 590000, conditionType: "Brand New", series: "Galaxy S22" },
  { name: "Samsung Galaxy S22 Plus 128GB", brand: "Samsung", storage: "128GB", price: 400000, conditionType: "Brand New", series: "Galaxy S22" },
  { name: "Samsung Galaxy S22 Plus 256GB", brand: "Samsung", storage: "256GB", price: 415000, conditionType: "Brand New", series: "Galaxy S22" },
  { name: "Samsung Galaxy S22 128GB", brand: "Samsung", storage: "128GB", price: 380000, conditionType: "Brand New", series: "Galaxy S22" },
  { name: "Samsung Galaxy S22 256GB", brand: "Samsung", storage: "256GB", price: 400000, conditionType: "Brand New", series: "Galaxy S22" },
  { name: "Samsung Galaxy S21 Ultra 128GB", brand: "Samsung", storage: "128GB", price: 405000, conditionType: "Brand New", series: "Galaxy S21" },
  { name: "Samsung Galaxy S21 Ultra 256GB", brand: "Samsung", storage: "256GB", price: 490000, conditionType: "Brand New", series: "Galaxy S21" },
  { name: "Samsung Galaxy S21 Plus 128GB", brand: "Samsung", storage: "128GB", price: 325000, conditionType: "Brand New", series: "Galaxy S21" },
  { name: "Samsung Galaxy S21 Plus 256GB", brand: "Samsung", storage: "256GB", price: 350000, conditionType: "Brand New", series: "Galaxy S21" },
  { name: "Samsung Galaxy S21 128GB", brand: "Samsung", storage: "128GB", price: 325000, conditionType: "Brand New", series: "Galaxy S21" },
  { name: "Samsung Galaxy S21 256GB", brand: "Samsung", storage: "256GB", price: 350000, conditionType: "Brand New", series: "Galaxy S21" },
  { name: "Samsung Galaxy S20 Ultra 128GB", brand: "Samsung", storage: "128GB", price: 340000, conditionType: "Brand New", series: "Galaxy S20" },
  { name: "Samsung Galaxy S20 Ultra 256GB", brand: "Samsung", storage: "256GB", price: 360000, conditionType: "Brand New", series: "Galaxy S20" },
  { name: "Samsung Galaxy S20 Plus 128GB", brand: "Samsung", storage: "128GB", price: 295000, conditionType: "Brand New", series: "Galaxy S20" },
  { name: "Samsung Galaxy S20 128GB", brand: "Samsung", storage: "128GB", price: 290000, conditionType: "Brand New", series: "Galaxy S20" },
  { name: "Samsung Galaxy S10 Plus 128GB", brand: "Samsung", storage: "128GB", price: 345000, conditionType: "Brand New", series: "Galaxy S10" },
  { name: "Samsung Galaxy S10 128GB", brand: "Samsung", storage: "128GB", price: 295000, conditionType: "Brand New", series: "Galaxy S10" },
  { name: "Samsung Galaxy S10e 128GB", brand: "Samsung", storage: "128GB", price: 270000, conditionType: "Brand New", series: "Galaxy S10" },
  { name: "Samsung Galaxy Z Fold 7 256GB", brand: "Samsung", storage: "256GB", price: 1380000, conditionType: "Brand New", series: "Galaxy Z Fold" },
  { name: "Samsung Galaxy Z Fold 7 512GB", brand: "Samsung", storage: "512GB", price: 1430000, conditionType: "Brand New", series: "Galaxy Z Fold" },
  { name: "Samsung Galaxy Z Fold 6 256GB", brand: "Samsung", storage: "256GB", price: 1020000, conditionType: "Brand New", series: "Galaxy Z Fold" },
  { name: "Samsung Galaxy Z Fold 6 512GB", brand: "Samsung", storage: "512GB", price: 1060000, conditionType: "Brand New", series: "Galaxy Z Fold" },
  { name: "Samsung Galaxy Z Fold 5 256GB", brand: "Samsung", storage: "256GB", price: 830000, conditionType: "Brand New", series: "Galaxy Z Fold" },
  { name: "Samsung Galaxy Z Fold 5 512GB", brand: "Samsung", storage: "512GB", price: 850000, conditionType: "Brand New", series: "Galaxy Z Fold" },
  { name: "Samsung Galaxy Z Fold 4 256GB", brand: "Samsung", storage: "256GB", price: 670000, conditionType: "Brand New", series: "Galaxy Z Fold" },
  { name: "Samsung Galaxy Z Fold 4 512GB", brand: "Samsung", storage: "512GB", price: 690000, conditionType: "Brand New", series: "Galaxy Z Fold" },
  { name: "Samsung Galaxy Z Fold 3 256GB", brand: "Samsung", storage: "256GB", price: 590000, conditionType: "Brand New", series: "Galaxy Z Fold" },
  { name: "Samsung Galaxy Z Fold 3 512GB", brand: "Samsung", storage: "512GB", price: 600000, conditionType: "Brand New", series: "Galaxy Z Fold" },
  { name: "Samsung Galaxy Note 20 Ultra 128GB", brand: "Samsung", storage: "128GB", price: 430000, conditionType: "Brand New", series: "Galaxy Note" },
  { name: "Samsung Galaxy Note 20 Ultra 256GB", brand: "Samsung", storage: "256GB", price: 460000, conditionType: "Brand New", series: "Galaxy Note" },
  { name: "Samsung Galaxy Note 20 128GB", brand: "Samsung", storage: "128GB", price: 300000, conditionType: "Brand New", series: "Galaxy Note" },
  { name: "Samsung Galaxy Note 10 Plus 256GB", brand: "Samsung", storage: "256GB", price: 380000, conditionType: "Brand New", series: "Galaxy Note" },
  { name: "Samsung Galaxy Note 10 256GB", brand: "Samsung", storage: "256GB", price: 300000, conditionType: "Brand New", series: "Galaxy Note" },
  { name: "Samsung Galaxy S26 Ultra 256GB", brand: "Samsung", storage: "256GB", price: 1420000, conditionType: "UK Used", series: "Galaxy S26" },
  { name: "Samsung Galaxy S26 Ultra 512GB", brand: "Samsung", storage: "512GB", price: 1600000, conditionType: "UK Used", series: "Galaxy S26" },
  { name: "Samsung Galaxy S25 Ultra 256GB", brand: "Samsung", storage: "256GB", price: 1130000, conditionType: "UK Used", series: "Galaxy S25" },
  { name: "Samsung Galaxy S25 Ultra 512GB", brand: "Samsung", storage: "512GB", price: 1210000, conditionType: "UK Used", series: "Galaxy S25" },
  { name: "Samsung Galaxy S25 Plus 256GB", brand: "Samsung", storage: "256GB", price: 900000, conditionType: "UK Used", series: "Galaxy S25" },
  { name: "Samsung Galaxy S25 256GB", brand: "Samsung", storage: "256GB", price: 790000, conditionType: "UK Used", series: "Galaxy S25" },
  { name: "Samsung Galaxy S24 Ultra 256GB", brand: "Samsung", storage: "256GB", price: 950000, conditionType: "UK Used", series: "Galaxy S24" },
  { name: "Samsung Galaxy S24 Ultra 512GB", brand: "Samsung", storage: "512GB", price: 1000000, conditionType: "UK Used", series: "Galaxy S24" },
  { name: "Samsung Galaxy S24 Plus 256GB", brand: "Samsung", storage: "256GB", price: 650000, conditionType: "UK Used", series: "Galaxy S24" },
  { name: "Samsung Galaxy S24 128GB", brand: "Samsung", storage: "128GB", price: 590000, conditionType: "UK Used", series: "Galaxy S24" },
  { name: "Samsung Galaxy S24 256GB", brand: "Samsung", storage: "256GB", price: 640000, conditionType: "UK Used", series: "Galaxy S24" },
  { name: "Samsung Galaxy S23 Ultra 256GB", brand: "Samsung", storage: "256GB", price: 650000, conditionType: "UK Used", series: "Galaxy S23" },
  { name: "Samsung Galaxy S23 Ultra 512GB", brand: "Samsung", storage: "512GB", price: 710000, conditionType: "UK Used", series: "Galaxy S23" },
  { name: "Samsung Galaxy S23 Plus 256GB", brand: "Samsung", storage: "256GB", price: 500000, conditionType: "UK Used", series: "Galaxy S23" },
  { name: "Samsung Galaxy S23 128GB", brand: "Samsung", storage: "128GB", price: 450000, conditionType: "UK Used", series: "Galaxy S23" },
  { name: "Samsung Galaxy S23 256GB", brand: "Samsung", storage: "256GB", price: 495000, conditionType: "UK Used", series: "Galaxy S23" },
  { name: "Samsung Galaxy S22 Ultra 128GB", brand: "Samsung", storage: "128GB", price: 485000, conditionType: "UK Used", series: "Galaxy S22" },
  { name: "Samsung Galaxy S22 Ultra 256GB", brand: "Samsung", storage: "256GB", price: 535000, conditionType: "UK Used", series: "Galaxy S22" },
  { name: "Samsung Galaxy S22 Plus 128GB", brand: "Samsung", storage: "128GB", price: 355000, conditionType: "UK Used", series: "Galaxy S22" },
  { name: "Samsung Galaxy S22 Plus 256GB", brand: "Samsung", storage: "256GB", price: 370000, conditionType: "UK Used", series: "Galaxy S22" },
  { name: "Samsung Galaxy S22 128GB", brand: "Samsung", storage: "128GB", price: 315000, conditionType: "UK Used", series: "Galaxy S22" },
  { name: "Samsung Galaxy S22 256GB", brand: "Samsung", storage: "256GB", price: 345000, conditionType: "UK Used", series: "Galaxy S22" },
  { name: "Samsung Galaxy S21 Ultra 128GB", brand: "Samsung", storage: "128GB", price: 360000, conditionType: "UK Used", series: "Galaxy S21" },
  { name: "Samsung Galaxy S21 Ultra 256GB", brand: "Samsung", storage: "256GB", price: 425000, conditionType: "UK Used", series: "Galaxy S21" },
  { name: "Samsung Galaxy S21 Plus 128GB", brand: "Samsung", storage: "128GB", price: 280000, conditionType: "UK Used", series: "Galaxy S21" },
  { name: "Samsung Galaxy S21 Plus 256GB", brand: "Samsung", storage: "256GB", price: 285000, conditionType: "UK Used", series: "Galaxy S21" },
  { name: "Samsung Galaxy S21 128GB", brand: "Samsung", storage: "128GB", price: 280000, conditionType: "UK Used", series: "Galaxy S21" },
  { name: "Samsung Galaxy S21 256GB", brand: "Samsung", storage: "256GB", price: 285000, conditionType: "UK Used", series: "Galaxy S21" },
  { name: "Samsung Galaxy S20 Ultra 128GB", brand: "Samsung", storage: "128GB", price: 285000, conditionType: "UK Used", series: "Galaxy S20" },
  { name: "Samsung Galaxy S20 Ultra 256GB", brand: "Samsung", storage: "256GB", price: 305000, conditionType: "UK Used", series: "Galaxy S20" },
  { name: "Samsung Galaxy S20 Plus 128GB", brand: "Samsung", storage: "128GB", price: 250000, conditionType: "UK Used", series: "Galaxy S20" },
  { name: "Samsung Galaxy S20 128GB", brand: "Samsung", storage: "128GB", price: 245000, conditionType: "UK Used", series: "Galaxy S20" },
  { name: "Samsung Galaxy S10 Plus 128GB", brand: "Samsung", storage: "128GB", price: 290000, conditionType: "UK Used", series: "Galaxy S10" },
  { name: "Samsung Galaxy S10 128GB", brand: "Samsung", storage: "128GB", price: 250000, conditionType: "UK Used", series: "Galaxy S10" },
  { name: "Samsung Galaxy S10e 128GB", brand: "Samsung", storage: "128GB", price: 225000, conditionType: "UK Used", series: "Galaxy S10" },
  { name: "Samsung Galaxy Z Fold 7 256GB", brand: "Samsung", storage: "256GB", price: 1335000, conditionType: "UK Used", series: "Galaxy Z Fold" },
  { name: "Samsung Galaxy Z Fold 7 512GB", brand: "Samsung", storage: "512GB", price: 1385000, conditionType: "UK Used", series: "Galaxy Z Fold" },
  { name: "Samsung Galaxy Z Fold 6 256GB", brand: "Samsung", storage: "256GB", price: 965000, conditionType: "UK Used", series: "Galaxy Z Fold" },
  { name: "Samsung Galaxy Z Fold 6 512GB", brand: "Samsung", storage: "512GB", price: 1015000, conditionType: "UK Used", series: "Galaxy Z Fold" },
  { name: "Samsung Galaxy Z Fold 5 256GB", brand: "Samsung", storage: "256GB", price: 785000, conditionType: "UK Used", series: "Galaxy Z Fold" },
  { name: "Samsung Galaxy Z Fold 5 512GB", brand: "Samsung", storage: "512GB", price: 805000, conditionType: "UK Used", series: "Galaxy Z Fold" },
  { name: "Samsung Galaxy Z Fold 4 256GB", brand: "Samsung", storage: "256GB", price: 615000, conditionType: "UK Used", series: "Galaxy Z Fold" },
  { name: "Samsung Galaxy Z Fold 4 512GB", brand: "Samsung", storage: "512GB", price: 635000, conditionType: "UK Used", series: "Galaxy Z Fold" },
  { name: "Samsung Galaxy Z Fold 3 256GB", brand: "Samsung", storage: "256GB", price: 535000, conditionType: "UK Used", series: "Galaxy Z Fold" },
  { name: "Samsung Galaxy Z Fold 3 512GB", brand: "Samsung", storage: "512GB", price: 545000, conditionType: "UK Used", series: "Galaxy Z Fold" },
  { name: "Samsung Galaxy Note 20 Ultra 128GB", brand: "Samsung", storage: "128GB", price: 385000, conditionType: "UK Used", series: "Galaxy Note" },
  { name: "Samsung Galaxy Note 20 Ultra 256GB", brand: "Samsung", storage: "256GB", price: 405000, conditionType: "UK Used", series: "Galaxy Note" },
  { name: "Samsung Galaxy Note 20 128GB", brand: "Samsung", storage: "128GB", price: 255000, conditionType: "UK Used", series: "Galaxy Note" },
  { name: "Samsung Galaxy Note 10 Plus 256GB", brand: "Samsung", storage: "256GB", price: 315000, conditionType: "UK Used", series: "Galaxy Note" },
  { name: "Samsung Galaxy Note 10 256GB", brand: "Samsung", storage: "256GB", price: 255000, conditionType: "UK Used", series: "Galaxy Note" },
  // Not on the current list: kept so trade-in quotes still work for these phones.
  { name: "Samsung Galaxy S22 Ultra 512GB (Physical + eSIM)", brand: "Samsung", storage: "512GB", price: 570000, conditionType: "UK Used", series: "Galaxy S22" },
  { name: "Samsung Galaxy S21 FE 128GB (Physical + eSIM)", brand: "Samsung", storage: "128GB", price: 240000, conditionType: "UK Used", series: "Galaxy S21" },
  { name: "Samsung Galaxy S20 FE 128GB (Physical + eSIM)", brand: "Samsung", storage: "128GB", price: 210000, conditionType: "UK Used", series: "Galaxy S20" },
  { name: "Samsung Galaxy S9 Plus 64GB", brand: "Samsung", storage: "64GB", price: 205000, conditionType: "UK Used", series: "Galaxy S9" },
  { name: "Samsung Galaxy S9 64GB", brand: "Samsung", storage: "64GB", price: 165000, conditionType: "UK Used", series: "Galaxy S9" },
  { name: "Samsung Galaxy S8 64GB", brand: "Samsung", storage: "64GB", price: 155000, conditionType: "UK Used", series: "Galaxy S8" },
  { name: "Samsung Galaxy Note 20 256GB (Physical + eSIM)", brand: "Samsung", storage: "256GB", price: 270000, conditionType: "UK Used", series: "Galaxy Note" },
  { name: "Samsung Galaxy Note 10 Plus 512GB", brand: "Samsung", storage: "512GB", price: 350000, conditionType: "UK Used", series: "Galaxy Note" },
  { name: "Google Pixel 10 Pro XL 256GB (eSIM)", brand: "Google", storage: "256GB", price: 1020000, conditionType: "UK Used", series: "Pixel 10" },
  { name: "Google Pixel 10 Pro 256GB (eSIM)", brand: "Google", storage: "256GB", price: 910000, conditionType: "UK Used", series: "Pixel 10" },
  { name: "Google Pixel 10 128GB (eSIM)", brand: "Google", storage: "128GB", price: 685000, conditionType: "UK Used", series: "Pixel 10" },
  { name: "Google Pixel 9 Pro XL 256GB", brand: "Google", storage: "256GB", price: 845000, conditionType: "UK Used", series: "Pixel 9" },
  { name: "Google Pixel 9 Pro XL 128GB", brand: "Google", storage: "128GB", price: 765000, conditionType: "UK Used", series: "Pixel 9" },
  { name: "Google Pixel 9 Pro 256GB", brand: "Google", storage: "256GB", price: 800000, conditionType: "UK Used", series: "Pixel 9" },
  { name: "Google Pixel 9 Pro 128GB", brand: "Google", storage: "128GB", price: 715000, conditionType: "UK Used", series: "Pixel 9" },
  { name: "Google Pixel 9 256GB", brand: "Google", storage: "256GB", price: 640000, conditionType: "UK Used", series: "Pixel 9" },
  { name: "Google Pixel 9 128GB", brand: "Google", storage: "128GB", price: 600000, conditionType: "UK Used", series: "Pixel 9" },
  { name: "Google Pixel 8 Pro 128GB", brand: "Google", storage: "128GB", price: 490000, conditionType: "UK Used", series: "Pixel 8" },
  { name: "Google Pixel 8 128GB", brand: "Google", storage: "128GB", price: 350000, conditionType: "UK Used", series: "Pixel 8" },
  { name: "Google Pixel 7 256GB", brand: "Google", storage: "256GB", price: 340000, conditionType: "UK Used", series: "Pixel 7" },
  { name: "Google Pixel 7 Pro 128GB", brand: "Google", storage: "128GB", price: 380000, conditionType: "UK Used", series: "Pixel 7" },
  { name: "Google Pixel 7 128GB", brand: "Google", storage: "128GB", price: 305000, conditionType: "UK Used", series: "Pixel 7" },
  { name: "Google Pixel 6 Pro 128GB", brand: "Google", storage: "128GB", price: 260000, conditionType: "UK Used", series: "Pixel 6" },
  { name: "Google Pixel 6 128GB", brand: "Google", storage: "128GB", price: 210000, conditionType: "UK Used", series: "Pixel 6" },
];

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
      if (p.storageOptions) {
        p.storageOptions.forEach((opt) => matchingSet.add(opt.storage));
      }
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

  // Fallback storage rules based on model name
  if (
    name.includes('18') ||
    name.includes('17') ||
    name.includes('16') ||
    name.includes('15') ||
    name.includes('14 pro') ||
    name.includes('14 max') ||
    name.includes('air') ||
    name.includes('s25') ||
    name.includes('s24') ||
    name.includes('s23') ||
    name.includes('s22') ||
    name.includes('note')
  ) {
    return ['128GB', '256GB', '512GB', '1TB'];
  }

  if (
    name.includes('14') ||
    name.includes('13') ||
    name.includes('12') ||
    name.includes('11 pro') ||
    name.includes('s21') ||
    name.includes('s20') ||
    name.includes('pixel')
  ) {
    return ['64GB', '128GB', '256GB', '512GB'];
  }

  return ['64GB', '128GB', '256GB'];
}

/** "Open Box iPhone 17 Pro Max 256GB (eSIM Unlocked)" → "iphone 17 pro max" */
function baseOf(name: string): string {
  return name
    .replace(/\(.*?\)/g, '')
    .replace(/^open box\s+/i, '')
    .replace(/\b\d+\s?(gb|tb)\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

const detailOf = (name: string) => name.match(/\(([^)]+)\)/)?.[1]?.toLowerCase() ?? '';

export function findMatchingTargetDevice(
  brand?: string,
  device?: string,
  storage?: string,
  conditionType?: string
): TargetDeviceOption | undefined {
  if (!device && !brand) return undefined;

  const candidates = TARGET_DEVICES.filter((t) => {
    if (brand && t.brand.toLowerCase() !== brand.toLowerCase()) return false;
    if (conditionType && t.conditionType.toLowerCase() !== conditionType.toLowerCase()) return false;
    if (storage && t.storage.toLowerCase() !== storage.toLowerCase()) return false;
    return true;
  });
  if (!device) return candidates[0];

  // Exact model first, so "iPhone 17 Pro" never lands on "iPhone 17 Pro Max".
  const wanted = baseOf(device);
  const exact = candidates.filter((t) => baseOf(t.name) === wanted);
  if (exact.length) {
    const detail = detailOf(device) || (/^open box/i.test(device) ? 'open box' : '');
    return (detail && exact.find((t) => detailOf(t.name) === detail)) || exact[0];
  }

  const devLower = device.toLowerCase();
  return candidates.find((t) => {
    const nameLower = t.name.toLowerCase();
    return nameLower.includes(devLower) || devLower.includes(nameLower);
  });
}
