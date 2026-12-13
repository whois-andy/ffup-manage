import { useCallback, useEffect, useMemo, useState } from 'react'
import { supabase } from '../supabase'
import { errorText, useI18n, type Strings } from '../i18n'
import { dateTime, productLabel } from '../format'
import { ProductImage } from '../components/Modal'

const PACK_SIZE = 10

interface Suggestion {
  product_id: string
  name: string
  flavor: string
  category: string | null
  image_url: string | null
  stock: number
  sold: number
  per_week: number
  days_left: number | null
  suggested_packs: number
}
interface Report {
  product_id: string
  reports: number
  reporters: string | null
  first_reported: string | null
}
interface Row extends Suggestion {
  reports: number
  reporters: string | null
  first_reported: string | null
}

const COVER: [number, keyof Strings][] = [
  [7, 'weeks1'],
  [14, 'weeks2'],
  [28, 'weeks4'],
]

function packsText(t: Strings, n: number) {
  return `${n} ${n === 1 ? t.packOne : t.packMany} (${n * PACK_SIZE})`
}

/** The order as a plain message, grouped by type, ready for WhatsApp. */
function orderMessage(t: Strings, rows: Row[], packs: Map<string, number>) {
  const lines = [`*FFUP – ${t.orderMessageTitle} ${dateTime(new Date().toISOString()).slice(0, 10)}*`]
  let total = 0
  const groups = new Map<string, Row[]>()
  for (const r of rows) {
    const n = packs.get(r.product_id) ?? 0
    if (n <= 0) continue
    total += n
    const key = r.category ?? r.name
    groups.set(key, [...(groups.get(key) ?? []), r])
  }
  for (const [cat, list] of groups) {
    lines.push('', `*${cat}*`)
    for (const r of list) lines.push(`• ${r.flavor || r.name} — ${packsText(t, packs.get(r.product_id) ?? 0)}`)
  }
  lines.push('', `${t.total}: ${packsText(t, total)}`)
  return lines.join('\n')
}

export default function Restock({ onChange }: { onChange: () => void }) {
  const { t } = useI18n()
  const [cover, setCover] = useState(14)
  const [all, setAll] = useState<Row[] | null>(null)
  const [includeAll, setIncludeAll] = useState(false)
  const [packs, setPacks] = useState<Map<string, number>>(new Map())
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    const [s, r] = await Promise.all([
      supabase.rpc('restock_suggestions', { p_cover_days: cover, p_window_days: 28 }),
      supabase.rpc('restock_list'),
    ])
    if (s.error) return setError(errorText(t, s.error))
    if (r.error) return setError(errorText(t, r.error))
    const reports = new Map((r.data as Report[]).map((x) => [x.product_id, x]))
    const rows: Row[] = (s.data as Suggestion[]).map((x) => ({
      ...x,
      per_week: Number(x.per_week),
      reports: Number(reports.get(x.product_id)?.reports ?? 0),
      reporters: reports.get(x.product_id)?.reporters ?? null,
      first_reported: reports.get(x.product_id)?.first_reported ?? null,
    }))
    setAll(rows)
    // Starting number of packs: the suggestion, or at least 1 when it was reported or is sold out.
    setPacks(new Map(rows.map((x) => [x.product_id, Math.max(x.suggested_packs, x.reports > 0 || x.stock === 0 ? 1 : 0)])))
    setSelected(new Set())
  }, [t, cover])

  useEffect(() => {
    load()
  }, [load])

  const rows = useMemo(
    () =>
      (all ?? [])
        .filter((r) => r.reports > 0 || r.suggested_packs > 0 || (includeAll && r.stock === 0))
        // most urgent first: reported, then fewest days left
        .sort((a, b) => b.reports - a.reports || (a.days_left ?? 9999) - (b.days_left ?? 9999) || a.stock - b.stock),
    [all, includeAll],
  )
  const extraOutOfStock = (all ?? []).filter((r) => r.stock === 0 && r.reports === 0 && r.suggested_packs === 0).length
  const chosen = selected.size > 0 ? rows.filter((r) => selected.has(r.product_id)) : rows
  const chosenReported = chosen.filter((r) => r.reports > 0).map((r) => r.product_id)
  const message = orderMessage(t, chosen, packs)

  function setPack(id: string, n: number) {
    setPacks(new Map(packs).set(id, Math.max(0, Math.min(50, n))))
  }
  function toggle(id: string) {
    const next = new Set(selected)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    setSelected(next)
  }

  async function markOrdered() {
    if (chosenReported.length === 0) return
    setBusy(true)
    const { error: err } = await supabase.rpc('resolve_restock', { p_product_ids: chosenReported })
    setBusy(false)
    if (err) return setError(errorText(t, err))
    await load()
    onChange()
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(message)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      window.prompt(t.copy, message)
    }
  }

  if (!all) return <p className="muted">{error || t.loading}</p>

  return (
    <div>
      <div className="no-print">
        <div className="cover-row">
          <span className="muted small">{t.coverFor}</span>
          <div className="chips">
            {COVER.map(([days, key]) => (
              <button key={days} className={`chip ${cover === days ? 'chip-on' : ''}`} onClick={() => setCover(days)}>
                {t[key]}
              </button>
            ))}
          </div>
        </div>
        <p className="muted small">{t.suggestHint}</p>
        {extraOutOfStock > 0 && (
          <label className="check">
            <input type="checkbox" checked={includeAll} onChange={(e) => setIncludeAll(e.target.checked)} />
            {t.includeOutOfStock} ({extraOutOfStock})
          </label>
        )}
        {error && <p className="error">{error}</p>}

        {rows.length === 0 ? (
          <p className="muted">{t.restockEmpty}</p>
        ) : (
          <>
            <div className="restock-actions">
              <a className="btn btn-whatsapp" href={`https://wa.me/?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer">
                💬 {t.whatsapp}
              </a>
              <button className="btn" onClick={copy}>
                {copied ? t.copied : `📋 ${t.copy}`}
              </button>
              <button className="btn" onClick={() => window.print()}>
                🖨️ {t.print}
              </button>
              {chosenReported.length > 0 && (
                <button className="btn btn-primary" onClick={markOrdered} disabled={busy}>
                  ✓ {t.markOrdered} ({chosenReported.length})
                </button>
              )}
            </div>
            <p className="muted small">{selected.size > 0 ? `${selected.size} ✓` : t.restockAllHint}</p>

            <ul className="list">
              {rows.map((r) => {
                const n = packs.get(r.product_id) ?? 0
                return (
                  <li key={r.product_id} className={`list-row restock-row ${selected.has(r.product_id) ? 'restock-on' : ''}`}>
                    <input type="checkbox" checked={selected.has(r.product_id)} onChange={() => toggle(r.product_id)} aria-label={productLabel(r)} />
                    <ProductImage url={r.image_url} alt={productLabel(r)} size="sm" />
                    <div className="grow" onClick={() => toggle(r.product_id)}>
                      <span className="model-tag">{r.category ?? r.name}</span>
                      <div className="flavor-big">{r.flavor || r.name}</div>
                      <div className="muted small">
                        {r.stock === 0 ? (
                          <b className="bad">{t.outOfStock}</b>
                        ) : (
                          <>
                            {t.stock}: <b>{r.stock}</b>
                          </>
                        )}
                        {r.sold > 0 && ` · ~${r.per_week} ${t.perWeek}`}
                        {r.stock > 0 && r.days_left !== null && r.sold > 0 && ` · ${r.days_left} ${t.daysLeft}`}
                      </div>
                      {r.reports > 0 && (
                        <div className="small warn-text">
                          ⚠️ {r.reports}× {t.reportedBy}: {r.reporters} {r.first_reported && `· ${dateTime(r.first_reported)}`}
                        </div>
                      )}
                    </div>
                    <div className="pack-stepper">
                      <button className="icon-btn" onClick={() => setPack(r.product_id, n - 1)} aria-label="-">
                        −
                      </button>
                      <div>
                        <b>{n}</b>
                        <small>📦</small>
                      </div>
                      <button className="icon-btn" onClick={() => setPack(r.product_id, n + 1)} aria-label="+">
                        +
                      </button>
                    </div>
                  </li>
                )
              })}
            </ul>
          </>
        )}
      </div>

      {/* What comes out of the printer: a clean table to take to the supplier. */}
      <div className="print-only">
        <h1>
          FFUP · {t.orderListTitle} · {dateTime(new Date().toISOString())}
        </h1>
        <table className="print-table">
          <thead>
            <tr>
              <th>✓</th>
              <th>{t.category}</th>
              <th>{t.flavor}</th>
              <th>{t.stock}</th>
              <th>{t.packsCol}</th>
            </tr>
          </thead>
          <tbody>
            {chosen
              .filter((r) => (packs.get(r.product_id) ?? 0) > 0)
              .map((r) => (
                <tr key={r.product_id}>
                  <td className="box">☐</td>
                  <td>{r.category ?? r.name}</td>
                  <td>{r.flavor || r.name}</td>
                  <td>{r.stock}</td>
                  <td>{packsText(t, packs.get(r.product_id) ?? 0)}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
