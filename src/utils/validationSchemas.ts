import { z } from 'zod';

export const swapSchema = z.object({
  currentBrand: z.enum(['Apple', 'Samsung', 'Google', 'Other'], {
    message: 'Please select your current device brand.',
  }),
  currentDevice: z.string().min(1, {
    message: 'Please select your current device model.',
  }),
  currentStorage: z.string().min(1, {
    message: 'Please select the storage capacity of your device.',
  }),
  currentCondition: z.enum(['Excellent', 'Good', 'Fair', 'Needs Repair'], {
    message: 'Please tell us the condition of your device.',
  }),
  screenCondition: z.string().optional(),
  batteryHealth: z.string().optional(),
  biometricsStatus: z.string().optional(),

  targetBrand: z.enum(['Apple', 'Samsung', 'Google', 'Dell', 'HP', 'Other'], {
    message: 'Please select the target device brand.',
  }),
  targetDevice: z.string().min(1, {
    message: 'Please select the device you want to swap to.',
  }),
  targetStorage: z.string().min(1, {
    message: 'Please select your target storage option.',
  }),
  targetConditionType: z.enum(['Brand New', 'UK Used']).optional(),
});

export type SwapFormData = z.infer<typeof swapSchema>;

export const notifySchema = z.object({
  email: z.string().min(1, 'Email address is required.').email('Please enter a valid email address.'),
  phone: z.string().optional(),
  productName: z.string(),
});

export type NotifyFormData = z.infer<typeof notifySchema>;
