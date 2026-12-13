import { useCallback, useEffect, useMemo, useState } from 'react'
import { supabase } from '../supabase'
import { errorText, useI18n } from '../i18n'
import { dateTime, productLabel } from '../format'
import { ProductImage } from '../components/Modal'

interface Row {
  product_id: string
  name: string
  flavor: string
  category: string | null
  image_url: string | null
  stock: number
  reports: number
  reporters: string | null
  first_reported: string | null
}

export default function Restock({ onChange }: { onChange: () => void }) {
  const { t } = useI18n()
  const [reported, setReported] = useState<Row[] | null>(null)
  const [unreported, setUnreported] = useState<Row[]>([])
  const [includeAll, setIncludeAll] = useState(false)
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    const [r, p] = await Promise.all([
      supabase.rpc('restock_list'),
      supabase.from('products').select('id, name, flavor, image_url, stock, categories(name)').eq('active', true).eq('stock', 0),
    ])
    if (r.error) return setError(errorText(t, r.error))
    const rows = r.data as Row[]
    setReported(rows)
    const reportedIds = new Set(rows.map((x) => x.product_id))
    if (!p.error) {
      type P = { id: string; name: string; flavor: string; image_url: string | null; stock: number; categories: { name: string } | null }
      setUnreported(
        (p.data as unknown as P[])
          .filter((x) => !reportedIds.has(x.id))
          .map((x) => ({
            product_id: x.id,
            name: x.name,
            flavor: x.flavor,
            category: x.categories?.name ?? null,
            image_url: x.image_url,
            stock: x.stock,
            reports: 0,
            reporters: null,
            first_reported: null,
          }))
          .sort((a, b) => `${a.category}${a.name}${a.flavor}`.localeCompare(`${b.category}${b.name}${b.flavor}`)),
      )
    }
    setSelected(new Set())
  }, [t])

  useEffect(() => {
    load()
  }, [load])

  const rows = useMemo(() => [...(reported ?? []), ...(includeAll ? unreported : [])], [reported, unreported, includeAll])
  const selectedReported = (reported ?? []).filter((r) => selected.has(r.product_id)).map((r) => r.product_id)

  function toggle(id: string) {
    const next = new Set(selected)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    setSelected(next)
  }

  async function markOrdered() {
    if (selectedReported.length === 0) return
    setBusy(true)
    const { error: err } = await supabase.rpc('resolve_restock', { p_product_ids: selectedReported })
    setBusy(false)
    if (err) return setError(errorText(t, err))
    await load()
    onChange()
  }

  if (!reported) return <p className="muted">{error || t.loading}</p>

  return (
    <div>
      <div className="no-print">
        <p className="muted small">{t.restockAutoHint}</p>
        <label className="check">
          <input type="checkbox" checked={includeAll} onChange={(e) => setIncludeAll(e.target.checked)} />
          {t.includeOutOfStock} ({unreported.length})
        </label>

        {rows.length > 0 && (
          <div className="toolbar restock-actions">
            <button className="btn" onClick={() => window.print()}>
              🖨️ {t.print}
            </button>
            <button className="btn btn-primary" onClick={markOrdered} disabled={busy || selectedReported.length === 0}>
              ✓ {t.markOrdered} {selectedReported.length > 0 ? `(${selectedReported.length})` : ''}
            </button>
          </div>
        )}
        {error && <p className="error">{error}</p>}

        {rows.length === 0 ? (
          <p className="muted">{t.restockEmpty}</p>
        ) : (
          <>
            <label className="check">
              <input
                type="checkbox"
                checked={rows.length > 0 && rows.every((r) => selected.has(r.product_id))}
                onChange={(e) => setSelected(e.target.checked ? new Set(rows.map((r) => r.product_id)) : new Set())}
              />
              {t.selectAll}
            </label>
            <ul className="list">
              {rows.map((r) => (
                <li key={r.product_id} className="list-row restock-row" onClick={() => toggle(r.product_id)}>
                  <input type="checkbox" checked={selected.has(r.product_id)} onChange={() => toggle(r.product_id)} onClick={(e) => e.stopPropagation()} />
                  <ProductImage url={r.image_url} alt={productLabel(r)} size="sm" />
                  <div className="grow">
                    <span className="model-tag">{r.category ?? r.name}</span>
                    <div className="flavor-big">{r.flavor || r.name}</div>
                    <div className="muted small">
                      {t.stock}: {r.stock}
                      {r.reports > 0 ? ` · ${t.reportedBy}: ${r.reporters}` : ` · ${t.notReported}`}
                    </div>
                    {r.first_reported && <div className="muted small">{dateTime(r.first_reported)}</div>}
                  </div>
                  {r.reports > 0 && <span className="badge badge-warn">{r.reports}×</span>}
                </li>
              ))}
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
              <th>{t.reports}</th>
              <th>{t.qtyToOrder}</th>
            </tr>
          </thead>
          <tbody>
            {(selected.size > 0 ? rows.filter((r) => selected.has(r.product_id)) : rows).map((r) => (
              <tr key={r.product_id}>
                <td className="box">☐</td>
                <td>{r.category ?? r.name}</td>
                <td>{r.flavor || r.name}</td>
                <td>{r.stock}</td>
                <td>{r.reports || ''}</td>
                <td />
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
