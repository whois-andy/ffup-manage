import { useCallback, useEffect, useMemo, useState } from 'react'
import { supabase } from '../supabase'
import { errorText, useI18n } from '../i18n'
import { dateTime, eur, periodRange, productLabel, type Period } from '../format'
import type { Product, Purchase } from '../types'
import PeriodPicker from '../components/PeriodPicker'

export default function Purchases() {
  const { t } = useI18n()
  const [period, setPeriod] = useState<Period>('month')
  const [rows, setRows] = useState<Purchase[] | null>(null)
  const [names, setNames] = useState<Map<string, string>>(new Map())
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    const { from, to } = periodRange(period)
    let query = supabase.from('stock_purchases').select('*').order('created_at', { ascending: false }).limit(1000)
    if (from) query = query.gte('created_at', from)
    if (to) query = query.lt('created_at', to)
    const [r, p] = await Promise.all([query, supabase.from('products').select('id, name, flavor')])
    if (r.error) setError(errorText(t, r.error))
    else setRows(r.data as Purchase[])
    if (!p.error) setNames(new Map((p.data as Pick<Product, 'id' | 'name' | 'flavor'>[]).map((x) => [x.id, productLabel(x)])))
  }, [period, t])

  useEffect(() => {
    setRows(null)
    load()
  }, [load])

  const totals = useMemo(
    () => (rows ?? []).reduce((a, r) => ({ units: a.units + r.quantity, spent: a.spent + r.quantity * r.unit_cost }), { units: 0, spent: 0 }),
    [rows],
  )

  async function remove(r: Purchase) {
    if (!window.confirm(t.deletePurchaseConfirm)) return
    const { error: err } = await supabase.rpc('delete_purchase', { p_purchase_id: r.id })
    if (err) window.alert(errorText(t, err))
    load()
  }

  return (
    <div>
      <PeriodPicker value={period} onChange={setPeriod} />
      {!rows ? (
        <p className="muted">{error || t.loading}</p>
      ) : (
        <>
          <div className="stats">
            <div className="stat">
              <div className="stat-label">{t.spent}</div>
              <div className="stat-value">{eur(totals.spent)}</div>
            </div>
            <div className="stat">
              <div className="stat-label">{t.quantity}</div>
              <div className="stat-value">
                {totals.units} {t.pieces}
              </div>
            </div>
          </div>
          {rows.length === 0 ? (
            <p className="muted">{t.noPurchases}</p>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>{t.date}</th>
                    <th>{t.product}</th>
                    <th className="num">{t.quantity}</th>
                    <th className="num">{t.unitCost}</th>
                    <th className="num">{t.total}</th>
                    <th>{t.note}</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id}>
                      <td className="nowrap">{dateTime(r.created_at)}</td>
                      <td>{names.get(r.product_id) ?? '—'}</td>
                      <td className="num">{r.quantity}</td>
                      <td className="num">{eur(r.unit_cost)}</td>
                      <td className="num">{eur(r.quantity * r.unit_cost)}</td>
                      <td className="muted small">{r.note ?? ''}</td>
                      <td>
                        <button className="icon-btn" onClick={() => remove(r)} aria-label={t.delete}>
                          🗑
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  )
}
