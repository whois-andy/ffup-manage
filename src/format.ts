const money = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' })

export function eur(value: number | string | null | undefined): string {
  return money.format(Number(value ?? 0))
}

export function dateTime(iso: string): string {
  const d = new Date(iso)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export function time(iso: string): string {
  const d = new Date(iso)
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

/** Accepts "2,50" as well as "2.50". */
export function parsePrice(input: string): number | null {
  const cleaned = input.trim().replace(',', '.')
  if (cleaned === '') return null
  const n = Number(cleaned)
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : null
}

export function productLabel(p: { name: string; flavor: string }): string {
  return p.flavor ? `${p.name} · ${p.flavor}` : p.name
}

export type Period = 'today' | 'week' | 'month' | 'all'

export function periodRange(period: Period): { from: string | null; to: string | null } {
  const now = new Date()
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  if (period === 'today') return { from: start.toISOString(), to: null }
  if (period === 'week') {
    start.setDate(start.getDate() - 6)
    return { from: start.toISOString(), to: null }
  }
  if (period === 'month') return { from: new Date(now.getFullYear(), now.getMonth(), 1).toISOString(), to: null }
  return { from: null, to: null }
}
