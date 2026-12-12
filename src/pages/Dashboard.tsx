import { useEffect, useState } from 'react'
import { supabase } from '../supabase'
import { errorText, useI18n } from '../i18n'
import { eur, periodRange, type Period } from '../format'
import type { Stats } from '../types'
import PeriodPicker from '../components/PeriodPicker'

export default function Dashboard() {
  const { t } = useI18n()
  const [period, setPeriod] = useState<Period>('today')
  const [stats, setStats] = useState<Stats | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true
    const { from, to } = periodRange(period)
    setStats(null)
    supabase.rpc('admin_stats', { p_from: from, p_to: to }).then(({ data, error: err }) => {
      if (!alive) return
      if (err) setError(errorText(t, err))
      else setStats(data as Stats)
    })
    return () => {
      alive = false
    }
  }, [period, t])

  return (
    <div>
      <PeriodPicker value={period} onChange={setPeriod} />
      {!stats ? (
        <p className="muted">{error || t.loading}</p>
      ) : (
        <>
          <div className="stats">
            <Stat label={t.revenue} value={eur(stats.revenue)} />
            <Stat label={t.profit} value={eur(stats.profit)} tone={stats.profit >= 0 ? 'good' : 'bad'} />
            <Stat label={t.spent} value={eur(stats.spent)} sub={`${stats.units_bought} ${t.pieces}`} />
            <Stat label={t.unitsSold} value={String(stats.units_sold)} />
          </div>

          <h3 className="section-title">{t.stockNow}</h3>
          <div className="stats">
            <Stat label={t.stockLeft} value={`${stats.stock_units} ${t.pieces}`} />
            <Stat label={t.lowStock} value={String(stats.low_stock)} tone={stats.low_stock > 0 ? 'warn' : undefined} />
            <Stat label={t.stockValueCost} value={eur(stats.stock_value_cost)} />
            <Stat label={t.stockValueRetail} value={eur(stats.stock_value_retail)} />
          </div>

          <div className="two-col">
            <section className="card">
              <h3>{t.topProducts}</h3>
              {stats.top_products.length === 0 ? (
                <p className="muted small">{t.noSales}</p>
              ) : (
                <table className="table">
                  <thead>
                    <tr>
                      <th>{t.product}</th>
                      <th className="num">{t.pieces}</th>
                      <th className="num">{t.profit}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.top_products.map((p) => (
                      <tr key={p.name}>
                        <td>{p.name}</td>
                        <td className="num">{p.units}</td>
                        <td className="num">{eur(p.profit)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </section>

            <section className="card">
              <h3>{t.byEmployee}</h3>
              {stats.by_employee.length === 0 ? (
                <p className="muted small">{t.noSales}</p>
              ) : (
                <table className="table">
                  <thead>
                    <tr>
                      <th>{t.employee}</th>
                      <th className="num">{t.pieces}</th>
                      <th className="num">{t.revenue}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.by_employee.map((e) => (
                      <tr key={e.name}>
                        <td>{e.name}</td>
                        <td className="num">{e.units}</td>
                        <td className="num">{eur(e.revenue)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  )
}

function Stat({ label, value, sub, tone }: { label: string; value: string; sub?: string; tone?: 'good' | 'bad' | 'warn' }) {
  return (
    <div className={`stat ${tone ? `stat-${tone}` : ''}`}>
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      {sub && <div className="stat-sub">{sub}</div>}
    </div>
  )
}
