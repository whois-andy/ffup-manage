import { useEffect, useState } from 'react'
import { supabase } from './supabase'

/**
 * Sales made without internet wait here (on this phone) and are sent when the
 * connection comes back. Each one has its own id, so the database never counts
 * the same sale twice even if it is sent again.
 */
export interface PendingSale {
  client_id: string
  product_id: string
  label: string
  unit_price: number
  quantity: number
  sold_at: string
  error?: string // the database refused it (kept so the admin can see it)
}

const QUEUE_KEY = 'ffup-offline-sales'
const EVENT = 'ffup-queue-changed'

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}
function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* storage full or blocked */
  }
}

export function pendingSales(): PendingSale[] {
  return read<PendingSale[]>(QUEUE_KEY, [])
}
function save(list: PendingSale[]) {
  write(QUEUE_KEY, list)
  window.dispatchEvent(new Event(EVENT))
}
export function queueSale(sale: PendingSale) {
  save([...pendingSales(), sale])
}
export function dropSale(clientId: string) {
  save(pendingSales().filter((s) => s.client_id !== clientId))
}

/** True when the request never reached the server (no internet, server unreachable). */
export function isNetworkError(err: unknown): boolean {
  if (typeof navigator !== 'undefined' && !navigator.onLine) return true
  const msg = err instanceof Error ? err.message : typeof err === 'object' && err && 'message' in err ? String((err as { message: unknown }).message) : String(err)
  return /failed to fetch|load failed|networkerror|network request failed|fetch failed|timeout/i.test(msg)
}

let flushing = false
/** Sends the waiting sales, oldest first. Stops at the first network problem. */
export async function flushQueue(): Promise<void> {
  if (flushing || !navigator.onLine) return
  flushing = true
  try {
    for (const sale of pendingSales()) {
      if (sale.error) continue
      const { error } = await supabase.rpc('register_sale', {
        p_product_id: sale.product_id,
        p_quantity: sale.quantity,
        p_client_id: sale.client_id,
        p_sold_at: sale.sold_at,
      })
      if (!error) {
        dropSale(sale.client_id)
      } else if (isNetworkError(error) || /JWT|token/i.test(error.message)) {
        break // try again later
      } else {
        // refused for a real reason (product deleted, account switched off…): keep it visible
        save(pendingSales().map((s) => (s.client_id === sale.client_id ? { ...s, error: error.message } : s)))
      }
    }
  } finally {
    flushing = false
  }
}

/** Online/offline state and the waiting sales, kept up to date. */
export function useOffline() {
  const [online, setOnline] = useState(() => navigator.onLine)
  const [queue, setQueue] = useState<PendingSale[]>(pendingSales)

  useEffect(() => {
    const refresh = () => setQueue(pendingSales())
    const goOnline = () => {
      setOnline(true)
      flushQueue()
    }
    const goOffline = () => setOnline(false)
    window.addEventListener(EVENT, refresh)
    window.addEventListener('storage', refresh)
    window.addEventListener('online', goOnline)
    window.addEventListener('offline', goOffline)
    flushQueue()
    const timer = window.setInterval(flushQueue, 30_000)
    return () => {
      window.removeEventListener(EVENT, refresh)
      window.removeEventListener('storage', refresh)
      window.removeEventListener('online', goOnline)
      window.removeEventListener('offline', goOffline)
      window.clearInterval(timer)
    }
  }, [])

  return { online, queue }
}

/** Small cache so the sell screen and the login still work offline. */
export const cache = {
  get: <T,>(key: string): T | null => read<T | null>(`ffup-cache-${key}`, null),
  set: (key: string, value: unknown) => write(`ffup-cache-${key}`, value),
}
