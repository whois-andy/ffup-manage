import { useEffect, useState } from 'react'
import { supabase } from '../supabase'
import { errorText, useI18n } from '../i18n'
import { eur, periodRange, type Period } from '../format'
import type { Stats } from '../types'
import PeriodPicker from '../components/PeriodPicker'
import { BarChart, RankBars } from '../components/Charts'

interface Charts {
  bucket: 'day' | 'week'
  by_time: { t: string; revenue: number; units: number; profit: number }[]
  by_hour: { h: number; units: number }[]
  top_flavors: { name: string; units: number; revenue: number }[]
}

/** 'JNR 18K Hawaii' -> tag 'JNR 18K' + name 'Hawaii' */
function splitName(full: string): { tag?: string; name: string } {
  const m = full.match(/^(JNR \d+K)\s+(.*)$/)
  return m ? { tag: m[1], name: m[2] } : { name: full }
}


export default function Dashboard() {
  const { t } = useI18n()
  const [period, setPeriod] = useState<Period>('today')
  const [stats, setStats] = useState<Stats | null>(null)
  const [error, setError] = useState('')
  const [charts, setCharts] = useState<Charts | null>(null)

  useEffect(() => {
    let alive = true
    const { from, to } = periodRange(period)
    setStats(null)
    setCharts(null)
    supabase.rpc('admin_stats', { p_from: from, p_to: to }).then(({ data, error: err }) => {
      if (!alive) return
      if (err) setError(errorText(t, err))
      else setStats(data as Stats)
    })
    supabase.rpc('admin_charts', { p_from: from, p_to: to }).then(({ data }) => {
      if (alive && data) setCharts(data as Charts)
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

          {charts && <ChartsSection charts={charts} period={period} />}

          <div className="two-col one">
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

function ChartsSection({ charts, period }: { charts: Charts; period: Period }) {
  const { t, lang } = useI18n()
  const locale = lang === 'sq' ? 'sq-AL' : lang === 'en' ? 'en-GB' : 'fr-FR'
  const hasSales = charts.by_hour.some((h) => h.units > 0)
  const days = charts.by_time.map((d) => {
    const date = new Date(`${d.t}T12:00:00`)
    const short =
      charts.bucket === 'week'
        ? date.toLocaleDateString(locale, { day: 'numeric', month: 'short' })
        : charts.by_time.length > 10
          ? String(date.getDate())
          : date.toLocaleDateString(locale, { weekday: 'short' })
    const long =
      (charts.bucket === 'week' ? `${t.weekOf} ` : '') +
      date.toLocaleDateString(locale, { weekday: charts.bucket === 'week' ? undefined : 'long', day: 'numeric', month: 'long' })
    return { label: short, title: long, value: Number(d.revenue), detail: `${d.units} ${t.pieces} · ${t.profit} ${eur(d.profit)}` }
  })
  const hours = charts.by_hour.map((h) => ({ label: `${h.h}h`, title: `${h.h}h – ${h.h + 1}h`, value: Number(h.units) }))
  return (
    <div className="charts">
      {period !== 'today' && (
        <section className="card">
          <h3>{charts.bucket === 'week' ? t.chartSalesByWeek : t.chartSalesByDay}</h3>
          {hasSales ? (
            <BarChart
              bars={days}
              format={(v) => eur(v).replace(',00', '')}
              labelEvery={days.length > 16 ? Math.ceil(days.length / 8) : 1}
              ariaLabel={charts.bucket === 'week' ? t.chartSalesByWeek : t.chartSalesByDay}
            />
          ) : (
            <p className="muted small">{t.noSales}</p>
          )}
        </section>
      )}
      <section className="card">
        <h3>{t.chartByHour}</h3>
        {hasSales ? (
          <BarChart bars={hours} format={(v) => String(Math.round(v))} labelEvery={3} ariaLabel={t.chartByHour} />
        ) : (
          <p className="muted small">{t.noSales}</p>
        )}
      </section>
      <section className="card">
        <h3>{t.chartTopFlavors}</h3>
        {charts.top_flavors.length === 0 ? (
          <p className="muted small">{t.noSales}</p>
        ) : (
          <RankBars
            rows={charts.top_flavors.map((f) => ({ ...splitName(f.name), value: Number(f.units) }))}
            format={(v) => `${v} ${t.pieces}`}
          />
        )}
      </section>
      <p className="muted small chart-hint">{t.chartTapHint}</p>
    </div>
  )
}
