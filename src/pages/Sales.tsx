import { useCallback, useEffect, useMemo, useState } from 'react'
import { supabase } from '../supabase'
import { errorText, useI18n } from '../i18n'
import { dateTime, eur, periodRange, type Period } from '../format'
import type { Profile, Sale } from '../types'
import PeriodPicker from '../components/PeriodPicker'

export default function Sales() {
  const { t } = useI18n()
  const [period, setPeriod] = useState<Period>('today')
  const [sales, setSales] = useState<Sale[] | null>(null)
  const [people, setPeople] = useState<Map<string, string>>(new Map())
  const [employee, setEmployee] = useState('')
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    const { from, to } = periodRange(period)
    let query = supabase.from('sales').select('*').order('created_at', { ascending: false }).limit(1000)
    if (from) query = query.gte('created_at', from)
    if (to) query = query.lt('created_at', to)
    const [s, p] = await Promise.all([query, supabase.from('profiles').select('id, full_name')])
    if (s.error) setError(errorText(t, s.error))
    else setSales(s.data as Sale[])
    if (!p.error) setPeople(new Map((p.data as Pick<Profile, 'id' | 'full_name'>[]).map((x) => [x.id, x.full_name])))
  }, [period, t])

  useEffect(() => {
    setSales(null)
    load()
  }, [load])

  const visible = useMemo(() => (sales ?? []).filter((s) => !employee || s.employee_id === employee), [sales, employee])
  const totals = useMemo(
    () =>
      visible.reduce(
        (acc, s) => ({
          units: acc.units + s.quantity,
          revenue: acc.revenue + s.quantity * s.unit_price,
          profit: acc.profit + s.quantity * (s.unit_price - s.unit_cost),
        }),
        { units: 0, revenue: 0, profit: 0 },
      ),
    [visible],
  )

  async function remove(s: Sale) {
    if (!window.confirm(`${s.quantity} × ${s.product_name}\n${t.deleteSaleConfirm}`)) return
    const { error: err } = await supabase.rpc('cancel_sale', { p_sale_id: s.id })
    if (err) window.alert(errorText(t, err))
    load()
  }

  return (
    <div>
      <PeriodPicker value={period} onChange={setPeriod} />
      <select className="select-inline" value={employee} onChange={(e) => setEmployee(e.target.value)}>
        <option value="">
          {t.employee}: {t.all}
        </option>
        {[...people].map(([id, name]) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </select>

      {!sales ? (
        <p className="muted">{error || t.loading}</p>
      ) : (
        <>
          <div className="stats">
            <div className="stat">
              <div className="stat-label">{t.unitsSold}</div>
              <div className="stat-value">{totals.units}</div>
            </div>
            <div className="stat">
              <div className="stat-label">{t.revenue}</div>
              <div className="stat-value">{eur(totals.revenue)}</div>
            </div>
            <div className={`stat ${totals.profit >= 0 ? 'stat-good' : 'stat-bad'}`}>
              <div className="stat-label">{t.profit}</div>
              <div className="stat-value">{eur(totals.profit)}</div>
            </div>
          </div>

          {visible.length === 0 ? (
            <p className="muted">{t.noSales}</p>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>{t.date}</th>
                    <th>{t.product}</th>
                    <th>{t.employee}</th>
                    <th className="num">{t.quantity}</th>
                    <th className="num">{t.price}</th>
                    <th className="num">{t.cost}</th>
                    <th className="num">{t.profit}</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {visible.map((s) => (
                    <tr key={s.id}>
                      <td className="nowrap">{dateTime(s.created_at)}</td>
                      <td>{s.product_name}</td>
                      <td>{people.get(s.employee_id ?? '') ?? '—'}</td>
                      <td className="num">{s.quantity}</td>
                      <td className="num">{eur(s.unit_price)}</td>
                      <td className="num">{eur(s.unit_cost)}</td>
                      <td className="num">{eur(s.quantity * (s.unit_price - s.unit_cost))}</td>
                      <td>
                        <button className="icon-btn" onClick={() => remove(s)} aria-label={t.delete}>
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
