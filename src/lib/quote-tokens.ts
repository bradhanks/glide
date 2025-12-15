/**
 * Shared token storage for email verification flow.
 * In production, replace with persistent storage (Redis, Supabase, etc.)
 */

export const tokenStore = new Map<
  string,
  { email: string; address: string; expiresAt: number; used: boolean }
>()

export const rateStore = new Map<string, number[]>()

const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000
const RATE_LIMIT_MAX = 3

export function recordRate(email: string): number {
  const now = Date.now()
  const windowStart = now - RATE_LIMIT_WINDOW_MS
  const entries = (rateStore.get(email) || []).filter((t) => t > windowStart)
  entries.push(now)
  rateStore.set(email, entries)
  return entries.length
}

export function isRateLimited(email: string): boolean {
  const now = Date.now()
  const windowStart = now - RATE_LIMIT_WINDOW_MS
  const entries = (rateStore.get(email) || []).filter((t) => t > windowStart)
  return entries.length > RATE_LIMIT_MAX
}

