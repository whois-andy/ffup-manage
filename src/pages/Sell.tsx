import { useCallback, useEffect, useMemo, useState } from 'react'
import { supabase } from '../supabase'
import { errorText, useI18n } from '../i18n'
import { eur, productLabel, time } from '../format'
import type { MySale, ShopProduct } from '../types'
import Modal, { ProductImage } from '../components/Modal'
import { cache, isNetworkError, queueSale, useOffline } from '../offline'

export default function Sell() {
  const { t } = useI18n()
  const [products, setProducts] = useState<ShopProduct[] | null>(null)
  const [mine, setMine] = useState<MySale[]>([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<string>('')
  const [picked, setPicked] = useState<ShopProduct | null>(null)
  const [qty, setQty] = useState(1)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [toast, setToast] = useState('')
  const [reportedIds, setReportedIds] = useState<Set<string>>(new Set())
  const { online, queue } = useOffline()

  const load = useCallback(async () => {
    const [p, s] = await Promise.all([supabase.rpc('list_available_products'), supabase.rpc('my_recent_sales')])
    if (p.error) {
      // no internet: use the list saved the last time
      const saved = cache.get<ShopProduct[]>('products')
      if (saved && isNetworkError(p.error)) setProducts(saved)
      else setError(errorText(t, p.error))
    } else {
      setProducts(p.data as ShopProduct[])
      cache.set('products', p.data)
    }
    if (!s.error) setMine(s.data as MySale[])
  }, [t])

  // back online: refresh the list (stock, prices) and my sales
  useEffect(() => {
    if (online) load()
  }, [online, queue.length, load])

  useEffect(() => {
    load()
  }, [load])

  const categories = useMemo(
    () => Array.from(new Set((products ?? []).map((p) => p.category).filter((c): c is string => !!c))),
    [products],
  )

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase()
    return (products ?? []).filter(
      (p) =>
        (!category || p.category === category) &&
        (!q || `${p.name} ${p.flavor} ${p.category ?? ''}`.toLowerCase().includes(q)),
    )
  }, [products, search, category])

  function open(p: ShopProduct) {
    setPicked(p)
    setQty(1)
    setError('')
  }

  async function confirm() {
    if (!picked) return
    setBusy(true)
    setError('')
    const clientId = crypto.randomUUID()
    const soldAt = new Date().toISOString()
    const { error: err } = await supabase.rpc('register_sale', { p_product_id: picked.id, p_quantity: qty, p_client_id: clientId })
    setBusy(false)
    if (err && isNetworkError(err)) {
      // no internet: keep the sale on this phone, it is sent as soon as the connection is back
      queueSale({ client_id: clientId, product_id: picked.id, label: productLabel(picked), unit_price: picked.selling_price, quantity: qty, sold_at: soldAt })
      setPicked(null)
      setToast(t.offlineSaved)
      setTimeout(() => setToast(''), 3500)
      return
    }
    if (err) {
      setError(errorText(t, err))
      load()
      return
    }
    setPicked(null)
    setToast(`${t.sold} ${qty} × ${productLabel(picked)}`)
    setTimeout(() => setToast(''), 2500)
    load()
  }

  async function report(p: ShopProduct) {
    setBusy(true)
    setError('')
    const { error: err } = await supabase.rpc('report_missing', { p_product_id: p.id })
    setBusy(false)
    if (err) return setError(errorText(t, err))
    setReportedIds(new Set(reportedIds).add(p.id))
    setPicked(null)
    setToast(`${t.reported} ${productLabel(p)}`)
    setTimeout(() => setToast(''), 2500)
  }

  async function cancelSale(id: string) {
    if (!window.confirm(t.cancelSaleConfirm)) return
    const { error: err } = await supabase.rpc('cancel_sale', { p_sale_id: id })
    if (err) window.alert(errorText(t, err))
    load()
  }

  if (!products) return <p className="muted">{error || t.loading}</p>

  return (
    <div>
      <input className="search" placeholder={t.search} value={search} onChange={(e) => setSearch(e.target.value)} />

      {categories.length > 0 && (
        <div className="chips">
          <button className={`chip ${category === '' ? 'chip-on' : ''}`} onClick={() => setCategory('')}>
            {t.all}
          </button>
          {categories.map((c) => (
            <button key={c} className={`chip ${category === c ? 'chip-on' : ''}`} onClick={() => setCategory(c)}>
              {c}
            </button>
          ))}
        </div>
      )}

      {products.length === 0 && <p className="muted">{t.noProducts}</p>}

      <div className="grid">
        {visible.map((p) => (
          <button key={p.id} className={`pcard ${p.in_stock ? '' : 'pcard-off'}`} onClick={() => open(p)}>
            <ProductImage url={p.image_url} alt={productLabel(p)} />
            <div className="pcard-body">
              <span className="model-tag">{p.category ?? p.name}</span>
              <div className="flavor-big">{p.flavor || p.name}</div>
              <div className="pcard-price">{p.in_stock ? eur(p.selling_price) : t.outOfStock}</div>
              {reportedIds.has(p.id) && <div className="pcard-reported">{t.reported}</div>}
            </div>
          </button>
        ))}
      </div>

      <section className="section">
        <h3>{t.mySales}</h3>
        {queue.length > 0 && (
          <ul className="list pending-list">
            {queue.map((s) => (
              <li key={s.client_id} className="list-row pending-row">
                <span className="muted small">{time(s.sold_at)}</span>
                <span className="grow">
                  {s.quantity} × {s.label}
                </span>
                <span className={`small ${s.error ? 'bad' : 'warn-text'}`}>{s.error ? `✕ ${t.syncFailed}` : t.pendingTag}</span>
              </li>
            ))}
          </ul>
        )}
        {mine.length === 0 && queue.length === 0 ? (
          <p className="muted small">{t.noSalesYet}</p>
        ) : (
          <ul className="list">
            {mine.map((s) => (
              <li key={s.id} className="list-row">
                <span className="muted small">{time(s.created_at)}</span>
                <span className="grow">
                  {s.quantity} × {s.product_name}
                </span>
                {s.can_cancel && (
                  <button className="btn btn-small btn-ghost" onClick={() => cancelSale(s.id)}>
                    {t.cancel}
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      {picked && (
        <Modal title={picked.in_stock ? t.sell : t.outOfStock} onClose={() => setPicked(null)}>
          <div className="sell-pick">
            <ProductImage url={picked.image_url} alt={productLabel(picked)} />
            <div>
              <span className="model-tag">{picked.category ?? picked.name}</span>
              <div className="flavor-big flavor-xl">{picked.flavor || picked.name}</div>
              <div className="pcard-price">{picked.in_stock ? eur(picked.selling_price) : t.outOfStock}</div>
            </div>
          </div>

          {picked.in_stock ? (
            <>
              <div className="stepper">
                <button className="btn" onClick={() => setQty(Math.max(1, qty - 1))} aria-label="-">
                  −
                </button>
                <div className="stepper-value">
                  <div className="muted small">{t.quantity}</div>
                  <div className="big">{qty}</div>
                </div>
                <button className="btn" onClick={() => setQty(Math.min(100, qty + 1))} aria-label="+">
                  +
                </button>
              </div>

              <div className="sell-total">
                {t.total}: <strong>{eur(picked.selling_price * qty)}</strong>
              </div>

              {error && <p className="error">{error}</p>}

              <button className="btn btn-primary btn-block btn-big" onClick={confirm} disabled={busy}>
                {busy ? t.saving : t.confirmSale}
              </button>
              <button className="btn btn-ghost btn-block report-btn" onClick={() => report(picked)} disabled={busy || reportedIds.has(picked.id)}>
                {reportedIds.has(picked.id) ? t.reported : `⚠️ ${t.reportLow}`}
              </button>
            </>
          ) : (
            <>
              <p className="muted">{t.reportHint}</p>
              {error && <p className="error">{error}</p>}
              <button className="btn btn-primary btn-block btn-big" onClick={() => report(picked)} disabled={busy || reportedIds.has(picked.id)}>
                {reportedIds.has(picked.id) ? t.reported : `⚠️ ${t.reportMissing}`}
              </button>
            </>
          )}
        </Modal>
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  )
}
