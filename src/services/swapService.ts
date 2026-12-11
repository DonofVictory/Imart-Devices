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

export type SwapLeadStatus = 'pending' | 'contacted' | 'closed';

export interface SwapLead {
  id: string;
  calculation_id: string | null;
  current_device: string | null;
  current_storage: string | null;
  current_condition: string | null;
  screen_condition: string | null;
  battery_health: string | null;
  biometrics_status: string | null;
  screen_changed: string | null;
  battery_changed: string | null;
  target_device: string | null;
  target_storage: string | null;
  target_condition_type: string | null;
  target_retail_price: number | null;
  estimated_trade_value: number | null;
  net_difference: number | null;
  is_upgrade: boolean | null;
  customer_name: string | null;
  customer_phone: string | null;
  customer_email: string | null;
  status: string | null;
  created_at: string;
}

/** Admin: the latest swap requests, newest first. The database only returns these to admins. */
export async function fetchSwapLeads(): Promise<SwapLead[]> {
  const { data, error } = await supabase
    .from('swap_requests')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(500);
  if (error) throw new Error(error.message);
  return (data ?? []) as SwapLead[];
}

/** Admin: record where a swap request has got to. */
export async function updateSwapLeadStatus(id: string, status: SwapLeadStatus): Promise<void> {
  const { data, error } = await supabase.from('swap_requests').update({ status }).eq('id', id).select('id');
  if (error) throw new Error(error.message);
  // A blocked update returns no error, just no rows.
  if (!data?.length) throw new Error(`Swap request ${id} was not updated.`);
}

/** Anything unrecognised counts as new, so a lead is never hidden. */
export function swapLeadStatus(lead: SwapLead): SwapLeadStatus {
  return lead.status === 'contacted' || lead.status === 'closed' ? lead.status : 'pending';
}
