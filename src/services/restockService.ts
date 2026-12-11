import { supabase, isSupabaseConfigured } from '../lib/supabase';
import type { Product } from '../types/product';
import { leadStatus, type LeadStatus } from './swapService';

export interface RestockRequest {
  id: string;
  product_id: string;
  product_name: string;
  storage: string | null;
  condition: string | null;
  customer_email: string | null;
  customer_phone: string | null;
  status: string | null;
  created_at: string;
}

/** Customer: ask to be told when a phone is back. Throws if it wasn't saved. */
export async function saveRestockRequest(product: Product, contact: { email: string; phone: string }): Promise<void> {
  if (!isSupabaseConfigured()) throw new Error('Supabase is not configured.');
  // Not read back: the public key may send requests but not see them.
  const { error } = await supabase.from('restock_requests').insert([
    {
      product_id: product.id,
      product_name: product.name,
      storage: product.storage || null,
      condition: product.conditionType ?? product.condition ?? null,
      customer_email: contact.email || null,
      customer_phone: contact.phone || null,
    },
  ]);
  if (error) throw new Error(error.message);
}

/** Admin: the latest requests, newest first. Null when the table hasn't been created yet. */
export async function fetchRestockRequests(): Promise<RestockRequest[] | null> {
  const { data, error } = await supabase
    .from('restock_requests')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(500);
  if (error?.code === 'PGRST205' || error?.code === '42P01') return null;
  if (error) throw new Error(error.message);
  return (data ?? []) as RestockRequest[];
}

/** Admin: record where a request has got to. */
export async function updateRestockStatus(id: string, status: LeadStatus): Promise<void> {
  const { data, error } = await supabase.from('restock_requests').update({ status }).eq('id', id).select('id');
  if (error) throw new Error(error.message);
  // A blocked update returns no error, just no rows.
  if (!data?.length) throw new Error(`Restock request ${id} was not updated.`);
}

/** True when the phone, in the storage they wanted, can be ordered again. */
export function isBackInStock(request: RestockRequest, products: Product[]): boolean {
  const product = products.find((p) => p.id === request.product_id);
  if (product?.status !== 'available') return false;
  const option = product.storageOptions?.find((o) => o.storage === request.storage);
  return (option?.status ?? 'available') === 'available';
}

/** Open requests for phones that are back, so the customer can be told. */
export function isReadyToTell(request: RestockRequest, products: Product[]): boolean {
  return leadStatus(request) === 'pending' && isBackInStock(request, products);
}
