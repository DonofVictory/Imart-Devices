const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 8;
const MAX_TRACKED_CLIENTS = 5_000;

const clients = new Map<string, { count: number; resetAt: number }>();

/**
 * Per-client limit held in memory, so each server instance counts separately.
 * That is enough to stop casual abuse. For a hard limit across instances, move
 * this to a shared store.
 */
export function isRateLimited(clientId: string, now = Date.now()): boolean {
  const entry = clients.get(clientId);

  if (!entry || entry.resetAt <= now) {
    if (clients.size >= MAX_TRACKED_CLIENTS) {
      for (const [id, value] of clients) {
        if (value.resetAt <= now) clients.delete(id);
      }
      if (clients.size >= MAX_TRACKED_CLIENTS) clients.clear();
    }
    clients.set(clientId, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }

  entry.count += 1;
  return entry.count > MAX_REQUESTS_PER_WINDOW;
}
