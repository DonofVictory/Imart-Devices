import { swapLeadSchema, type SwapLeadData } from './validationSchemas';

/**
 * The email (and optional WhatsApp number) a visitor gave to see a swap
 * estimate. Shared by the swap page and the chat, so it's only asked once
 * per browser.
 */
const LEAD_STORAGE_KEY = 'imart_swap_lead';

export function readSavedLead(): SwapLeadData | null {
  try {
    const raw = localStorage.getItem(LEAD_STORAGE_KEY);
    const parsed = raw ? swapLeadSchema.safeParse(JSON.parse(raw)) : null;
    return parsed?.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export function saveLead(lead: SwapLeadData): void {
  try {
    localStorage.setItem(LEAD_STORAGE_KEY, JSON.stringify(lead));
  } catch {
    // Storage can be blocked; the visitor is just asked again next time.
  }
}

export function clearSavedLead(): void {
  try {
    localStorage.removeItem(LEAD_STORAGE_KEY);
  } catch {
    // Nothing to clear if storage is blocked.
  }
}

/** Shown wherever the email is collected. Keep both places in sync. */
export const LEAD_USE_NOTICE =
  "We'll email you to follow up on this swap estimate. We won't share your details or add you to a marketing list.";
