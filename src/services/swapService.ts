import { supabase, isSupabaseConfigured } from '../lib/supabase';
import type { SwapEstimateInput, SwapEstimateResult } from '../types/product';

export interface SwapSubmissionPayload {
  estimate: SwapEstimateResult;
  input: SwapEstimateInput;
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
}

/**
 * Save a swap trade-in request directly to Supabase backend
 */
export async function saveSwapRequestToSupabase(
  payload: SwapSubmissionPayload
): Promise<{ success: boolean; id?: string; error?: string }> {
  if (!isSupabaseConfigured()) {
    return { success: true };
  }

  // The ID is generated here so the insert doesn't need to read the row back.
  // That lets the database allow the public key to insert swap requests
  // without being able to read anyone's contact details.
  const id = crypto.randomUUID();

  try {
    const { error } = await supabase
      .from('swap_requests')
      .insert([
        {
          id,
          calculation_id: payload.estimate.calculationId,
          current_brand: payload.input.currentBrand,
          current_device: payload.estimate.currentDeviceName,
          current_storage: payload.estimate.currentDeviceStorage,
          current_condition: payload.estimate.currentDeviceCondition,
          screen_condition: payload.input.screenCondition || null,
          battery_health: payload.input.batteryHealth || null,
          biometrics_status: payload.input.biometricsStatus || null,
          screen_changed: payload.estimate.screenChanged || null,
          battery_changed: payload.estimate.batteryChanged || null,
          target_brand: payload.input.targetBrand,
          target_device: payload.estimate.targetDeviceName,
          target_storage: payload.estimate.targetDeviceStorage,
          target_condition_type: payload.estimate.targetConditionType || null,
          target_retail_price: payload.estimate.targetDeviceRetailPrice,
          estimated_trade_value: payload.estimate.estimatedTradeValue,
          net_difference: payload.estimate.netDifference,
          is_upgrade: payload.estimate.isUpgrade,
          customer_name: payload.customerName || null,
          customer_phone: payload.customerPhone || null,
          customer_email: payload.customerEmail || null,
          status: 'pending',
        },
      ]);

    if (error) {
      console.warn('Failed to insert swap request into Supabase:', error.message);
      return { success: false, error: error.message };
    }

    return { success: true, id };
  } catch (err: any) {
    console.error('Error saving swap request:', err);
    return { success: false, error: err.message };
  }
}
