import { z } from 'zod';

export const swapSchema = z.object({
  currentBrand: z.string().min(1, {
    message: 'Please select your current device brand.',
  }),
  currentDevice: z.string().min(1, {
    message: 'Please select your current device model.',
  }),
  currentStorage: z.string().min(1, {
    message: 'Please select the storage capacity of your device.',
  }),
  currentCondition: z.string().min(1, {
    message: 'Please tell us the overall condition of your device.',
  }),
  screenCondition: z.string().min(1, {
    message: 'Please select your screen condition.',
  }),
  batteryHealth: z.string().min(1, {
    message: 'Please select your battery health.',
  }),
  biometricsStatus: z.string().min(1, {
    message: 'Please select your Face ID / Biometrics status.',
  }),
  screenChanged: z.enum(['Yes', 'No'], {
    message: 'Please specify if your screen has been changed (Yes or No).',
  }),
  batteryChanged: z.enum(['Yes', 'No'], {
    message: 'Please specify if your battery has been changed (Yes or No).',
  }),

  targetBrand: z.string().optional(),
  targetDevice: z.string().min(1, {
    message: 'Please select the device you want to swap to.',
  }),
  targetStorage: z.string().optional(),
  targetConditionType: z.string().optional(),
});

export type SwapFormData = z.infer<typeof swapSchema>;

export const notifySchema = z.object({
  email: z.string().min(1, 'Email address is required.').email('Please enter a valid email address.'),
  phone: z.string().optional(),
  productName: z.string(),
});

export type NotifyFormData = z.infer<typeof notifySchema>;
