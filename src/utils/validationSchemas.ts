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

export const notifySchema = z
  .object({
    email: z
      .string()
      .trim()
      .max(254, 'That email address is too long.')
      .refine((value) => value === '' || z.string().email().safeParse(value).success, {
        message: 'Please enter a valid email address.',
      }),
    phone: z
      .string()
      .trim()
      .max(20, 'That phone number is too long.')
      .refine((value) => value === '' || /^\+?[0-9][0-9\s-]{6,19}$/.test(value), {
        message: 'Please enter a valid WhatsApp number.',
      }),
  })
  .refine((value) => value.email || value.phone, {
    message: 'Please enter a WhatsApp number or email.',
    path: ['phone'],
  });

export type NotifyFormData = z.infer<typeof notifySchema>;

/** Contact details a visitor gives before seeing their swap estimate. */
export const swapLeadSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Please enter your email address to see your estimate.')
    .max(254, 'That email address is too long.')
    .email('Please enter a valid email address.'),
  phone: z
    .string()
    .trim()
    .max(20, 'That phone number is too long.')
    .refine((value) => value === '' || /^\+?[0-9][0-9\s-]{6,19}$/.test(value), {
      message: 'Please enter a valid WhatsApp number, or leave it empty.',
    }),
});

export type SwapLeadData = z.infer<typeof swapLeadSchema>;
