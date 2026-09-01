export type ProductBrand = 'Apple' | 'Samsung' | 'Google' | 'Dell' | 'HP' | 'Other';

export type ProductCategory = 'iphone' | 'samsung' | 'pixel' | 'laptop' | 'accessories';

export type ProductStatus = 'available' | 'coming-soon' | 'out-of-stock';

export type ProductCondition = 'Brand New' | 'UK Used' | 'Excellent' | 'Good' | 'Fair' | 'Needs Repair';

export type ConditionType = 'UK Used' | 'Brand New';

export interface Product {
  id: string;
  brand: ProductBrand;
  name: string;
  model: string;
  category: ProductCategory;
  storage?: string;
  condition?: ProductCondition;
  conditionType?: ConditionType;
  price?: number; // In Naira (₦)
  status: ProductStatus;
  image: string;
  description: string;
  badge?: string;
  highlights?: string[];
  isFeatured?: boolean;
}

export interface SwapEstimateInput {
  currentBrand: ProductBrand;
  currentDevice: string;
  currentStorage: string;
  currentCondition: ProductCondition;
  screenCondition?: string;
  batteryHealth?: string;
  biometricsStatus?: string;

  targetBrand: ProductBrand;
  targetDevice: string;
  targetStorage: string;
  targetConditionType?: ConditionType;
}

export interface SwapEstimateResult {
  currentDeviceName: string;
  currentDeviceStorage: string;
  currentDeviceCondition: ProductCondition;
  estimatedTradeValue: number;

  targetDeviceName: string;
  targetDeviceStorage: string;
  targetConditionType?: ConditionType;
  targetDeviceRetailPrice: number;

  isUpgrade: boolean;
  netDifference: number; // positive = amount user pays, negative = cash back to user
  calculationId: string;
}

export interface NotifyRequest {
  email: string;
  productName: string;
  phone?: string;
}
