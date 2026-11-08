export type ProductBrand = 'Apple' | 'Samsung' | 'Google' | 'Dell' | 'HP' | 'Other';

export type ProductCategory = 'iphone' | 'samsung' | 'pixel' | 'laptop' | 'accessories';

export type ProductStatus = 'available' | 'coming-soon' | 'out-of-stock';

export type ProductCondition = 'Brand New' | 'UK Used' | 'Good Deal' | 'Excellent' | 'Good' | 'Fair' | 'Needs Repair';

export type ConditionType = 'UK Used' | 'Brand New' | 'Good Deal';

export interface StorageOption {
  storage: string;
  price: number | string; // In Naira (₦) or 'TBD'
  simType?: string;
  badge?: string;
  status?: ProductStatus;
}

export interface Product {
  id: string;
  brand: ProductBrand;
  name: string;
  model: string;
  category: ProductCategory;
  storage?: string;
  storageOptions?: StorageOption[];
  condition?: ProductCondition;
  conditionType?: ConditionType;
  price?: number | string; // In Naira (₦) or 'TBD'
  status: ProductStatus;
  image: string;
  images?: string[];
  description: string;
  badge?: string;
  highlights?: string[];
  isFeatured?: boolean;
  stockQuantity?: number;
  createdAt?: string;
}

export interface SwapEstimateInput {
  currentBrand: ProductBrand | '';
  currentDevice: string;
  currentStorage: string;
  currentCondition: ProductCondition | '';
  screenCondition?: string;
  batteryHealth?: string;
  biometricsStatus?: string;
  screenChanged?: 'Yes' | 'No' | '';
  batteryChanged?: 'Yes' | 'No' | '';

  targetBrand: ProductBrand | '';
  targetDevice: string;
  targetStorage: string;
  targetConditionType?: ConditionType;
}

export interface SwapEstimateResult {
  currentDeviceName: string;
  currentDeviceStorage: string;
  currentDeviceCondition: ProductCondition | string;
  estimatedTradeValue: number;

  targetDeviceName: string;
  targetDeviceStorage: string;
  targetConditionType?: ConditionType;
  targetDeviceRetailPrice: number;

  isUpgrade: boolean;
  netDifference: number; // positive = amount user pays, negative = cash back to user
  screenChanged?: string;
  batteryChanged?: string;
  calculationId: string;
  targetImage?: string;
}

export interface NotifyRequest {
  email: string;
  productName: string;
  phone?: string;
}
