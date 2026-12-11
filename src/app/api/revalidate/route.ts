import { revalidateTag } from 'next/cache';
import { PRODUCTS_TAG } from '@/lib/catalog';

/** Called after an admin save so customers see the change straight away. Only clears a cache. */
export async function POST() {
  revalidateTag(PRODUCTS_TAG);
  return Response.json({ ok: true });
}
