import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import { IMAGE_BUCKET, supabase } from '../supabase'
import { errorText, useI18n } from '../i18n'
import { eur, parsePrice, productLabel } from '../format'
import type { Category, Product } from '../types'
import Modal, { ProductImage } from '../components/Modal'

export default function Products() {
  const { t } = useI18n()
  const [products, setProducts] = useState<Product[] | null>(null)
  const [categories, setCategories] = useState<Category[]>([])
  const [showArchived, setShowArchived] = useState(false)
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState<Product | 'new' | null>(null)
  const [restocking, setRestocking] = useState<{ product: Product; qty: string } | null>(null)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    const [p, c] = await Promise.all([
      supabase.from('products').select('*').order('name').order('flavor'),
      supabase.from('categories').select('id, name').order('name'),
    ])
    if (p.error) setError(errorText(t, p.error))
    else setProducts(p.data as Product[])
    if (!c.error) setCategories(c.data as Category[])
  }, [t])

  useEffect(() => {
    load()
  }, [load])

  const categoryName = useMemo(() => new Map(categories.map((c) => [c.id, c.name])), [categories])

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase()
    return (products ?? []).filter(
      (p) =>
        (showArchived || p.active) &&
        (!q || `${p.name} ${p.flavor} ${categoryName.get(p.category_id ?? '') ?? ''}`.toLowerCase().includes(q)),
    )
  }, [products, showArchived, search, categoryName])

  if (!products) return <p className="muted">{error || t.loading}</p>

  return (
    <div>
      <div className="toolbar">
        <input className="search" placeholder={t.search} value={search} onChange={(e) => setSearch(e.target.value)} />
        <button className="btn btn-primary" onClick={() => setEditing('new')}>
          + {t.addProduct}
        </button>
      </div>
      <label className="check">
        <input type="checkbox" checked={showArchived} onChange={(e) => setShowArchived(e.target.checked)} />
        {t.showArchived}
      </label>

      <div className="plist">
        {visible.map((p) => {
          const profit = p.selling_price - p.purchase_price
          const low = p.active && p.stock <= p.low_stock_at
          return (
            <div key={p.id} className={`prow ${p.active ? '' : 'prow-off'}`}>
              <ProductImage url={p.image_url} alt={productLabel(p)} size="sm" />
              <div className="prow-main">
                <span className="model-tag">{categoryName.get(p.category_id ?? '') ?? p.name}</span>
                <div className="flavor-big">
                  {p.flavor || p.name} {!p.active && <span className="badge">{t.archived}</span>}
                </div>
                <div className="prow-nums">
                  <span>
                    {t.purchasePrice}: <b>{eur(p.purchase_price)}</b>
                  </span>
                  <span>
                    {t.sellingPrice}: <b>{eur(p.selling_price)}</b>
                  </span>
                  <span className={profit >= 0 ? 'good' : 'bad'}>
                    {t.profitPerUnit}: <b>{eur(profit)}</b>
                  </span>
                </div>
              </div>
              <div className="prow-side">
                <div className={`stock ${low ? 'stock-low' : ''}`}>
                  {p.stock}
                  {low && <small> {t.low}</small>}
                </div>
              </div>
              <div className="prow-actions">
                <button className="btn btn-small btn-pack" onClick={() => setRestocking({ product: p, qty: String(PACK_SIZE) })} disabled={!p.active}>
                  📦 {t.buyPack}
                </button>
                <button className="btn btn-small" onClick={() => setRestocking({ product: p, qty: '' })} disabled={!p.active}>
                  + {t.stock}
                </button>
                <button className="btn btn-small btn-ghost" onClick={() => setEditing(p)}>
                  {t.edit}
                </button>
              </div>
            </div>
          )
        })}
        {visible.length === 0 && <p className="muted">{t.none}</p>}
      </div>

      <CategoriesCard categories={categories} onChange={load} />

      {editing && (
        <ProductForm
          product={editing === 'new' ? null : editing}
          categories={categories}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null)
            load()
          }}
        />
      )}
      {restocking && (
        <RestockForm
          product={restocking.product}
          initialQty={restocking.qty}
          onClose={() => setRestocking(null)}
          onSaved={() => {
            setRestocking(null)
            load()
          }}
        />
      )}
    </div>
  )
}

/** JNR sells by the box: one pack = 10 vapes of the same flavor. */
const PACK_SIZE = 10

/** Shrinks a photo to at most 600 px and turns it into WebP before uploading. */
async function shrinkImage(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, 600 / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('image'))), 'image/webp', 0.85),
  )
}

function ProductForm({
  product,
  categories,
  onClose,
  onSaved,
}: {
  product: Product | null
  categories: Category[]
  onClose: () => void
  onSaved: () => void
}) {
  const { t } = useI18n()
  const [name, setName] = useState(product?.name ?? '')
  const [flavor, setFlavor] = useState(product?.flavor ?? '')
  const [categoryId, setCategoryId] = useState(product?.category_id ?? '')
  const [purchase, setPurchase] = useState(product ? String(product.purchase_price) : '')
  const [selling, setSelling] = useState(product ? String(product.selling_price) : '')
  const [stock, setStock] = useState(product ? String(product.stock) : '0')
  const [lowAt, setLowAt] = useState(String(product?.low_stock_at ?? 5))
  const [imageUrl, setImageUrl] = useState(product?.image_url ?? '')
  const [uploading, setUploading] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const p = parsePrice(purchase)
  const s = parsePrice(selling)

  async function upload(file: File) {
    setUploading(true)
    setError('')
    try {
      const blob = await shrinkImage(file)
      const path = `${crypto.randomUUID()}.webp`
      const { error: err } = await supabase.storage.from(IMAGE_BUCKET).upload(path, blob, { contentType: 'image/webp' })
      if (err) throw err
      setImageUrl(supabase.storage.from(IMAGE_BUCKET).getPublicUrl(path).data.publicUrl)
    } catch (err) {
      setError(errorText(t, err))
    }
    setUploading(false)
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    setError('')
    const stockNum = Number(stock)
    const lowNum = Number(lowAt)
    if (!name.trim()) return setError(t.requiredName)
    if (p === null || s === null) return setError(t.badPrice)
    if (!Number.isInteger(stockNum) || stockNum < 0 || !Number.isInteger(lowNum) || lowNum < 0) return setError(t.badQuantity)

    setBusy(true)
    const fields = {
      name: name.trim(),
      flavor: flavor.trim(),
      category_id: categoryId || null,
      purchase_price: p,
      selling_price: s,
      low_stock_at: lowNum,
      image_url: imageUrl.trim() || null,
      updated_at: new Date().toISOString(),
    }

    if (product) {
      const { error: err } = await supabase.from('products').update({ ...fields, stock: stockNum }).eq('id', product.id)
      setBusy(false)
      if (err) return setError(errorText(t, err))
      return onSaved()
    }

    const { data, error: err } = await supabase.from('products').insert({ ...fields, stock: 0 }).select('id').single()
    if (err) {
      setBusy(false)
      return setError(errorText(t, err))
    }
    if (stockNum > 0) {
      const { error: err2 } = await supabase.rpc('add_stock', {
        p_product_id: data.id,
        p_quantity: stockNum,
        p_unit_cost: p,
        p_note: null,
      })
      if (err2) {
        setBusy(false)
        return setError(errorText(t, err2))
      }
    }
    setBusy(false)
    onSaved()
  }

  async function toggleArchive() {
    if (!product) return
    setBusy(true)
    const { error: err } = await supabase.from('products').update({ active: !product.active }).eq('id', product.id)
    setBusy(false)
    if (err) return setError(errorText(t, err))
    onSaved()
  }

  async function remove() {
    if (!product || !window.confirm(t.deleteProductConfirm)) return
    setBusy(true)
    const { error: err } = await supabase.from('products').delete().eq('id', product.id)
    setBusy(false)
    if (err) return setError(errorText(t, err))
    onSaved()
  }

  return (
    <Modal title={product ? t.editProduct : t.addProduct} onClose={onClose}>
      <form onSubmit={submit}>
        <div className="img-edit">
          <ProductImage url={imageUrl || null} alt={name} />
          <div className="grow">
            <label className="btn btn-small file-btn">
              {uploading ? t.uploading : t.uploadImage}
              <input
                type="file"
                accept="image/*"
                hidden
                disabled={uploading}
                onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])}
              />
            </label>
            <label className="field">
              <span>{t.imageUrl}</span>
              <input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="https://…" inputMode="url" />
            </label>
          </div>
        </div>

        <label className="field">
          <span>{t.name}</span>
          <input value={name} onChange={(e) => setName(e.target.value)} required />
        </label>
        <label className="field">
          <span>{t.flavor}</span>
          <input value={flavor} onChange={(e) => setFlavor(e.target.value)} />
        </label>
        <label className="field">
          <span>{t.category}</span>
          <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
            <option value="">{t.none}</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>

        <div className="row2">
          <label className="field">
            <span>{t.purchasePrice} (€)</span>
            <input value={purchase} onChange={(e) => setPurchase(e.target.value)} inputMode="decimal" placeholder="0,00" required />
          </label>
          <label className="field">
            <span>{t.sellingPrice} (€)</span>
            <input value={selling} onChange={(e) => setSelling(e.target.value)} inputMode="decimal" placeholder="0,00" required />
          </label>
        </div>
        {p !== null && s !== null && (
          <p className={`small ${s - p >= 0 ? 'good' : 'bad'}`}>
            {t.profitPerUnit}: <b>{eur(s - p)}</b>
          </p>
        )}

        <div className="row2">
          <label className="field">
            <span>{product ? t.stockCorrection : t.initialStock}</span>
            <input value={stock} onChange={(e) => setStock(e.target.value)} inputMode="numeric" />
          </label>
          <label className="field">
            <span>{t.lowStockAt}</span>
            <input value={lowAt} onChange={(e) => setLowAt(e.target.value)} inputMode="numeric" />
          </label>
        </div>

        {error && <p className="error">{error}</p>}

        <button className="btn btn-primary btn-block" disabled={busy || uploading}>
          {busy ? t.saving : t.save}
        </button>

        {product && (
          <div className="danger-row">
            <button type="button" className="btn btn-ghost" onClick={toggleArchive} disabled={busy}>
              {product.active ? t.archive : t.unarchive}
            </button>
            <button type="button" className="btn btn-danger" onClick={remove} disabled={busy}>
              {t.delete}
            </button>
          </div>
        )}
      </form>
    </Modal>
  )
}

function RestockForm({
  product,
  initialQty,
  onClose,
  onSaved,
}: {
  product: Product
  initialQty: string
  onClose: () => void
  onSaved: () => void
}) {
  const { t } = useI18n()
  const [qty, setQty] = useState(initialQty)
  const [cost, setCost] = useState(String(product.purchase_price))
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const q = Number(qty)
  const c = parsePrice(cost)

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!Number.isInteger(q) || q < 1) return setError(t.badQuantity)
    if (c === null) return setError(t.badPrice)
    setBusy(true)
    const { error: err } = await supabase.rpc('add_stock', {
      p_product_id: product.id,
      p_quantity: q,
      p_unit_cost: c,
      p_note: note,
    })
    setBusy(false)
    if (err) return setError(errorText(t, err))
    onSaved()
  }

  return (
    <Modal title={t.restockTitle} onClose={onClose}>
      <form onSubmit={submit}>
        <p>
          <span className="model-tag">{product.name}</span>
          <span className="flavor-big">{product.flavor || product.name}</span>
          <span className="muted small">
            {t.stock}: {product.stock}
          </span>
        </p>
        <div className="field">
          <span className="muted small">{t.packsOf10}</span>
          <div className="pack-row">
            {[1, 2, 3, 5].map((n) => (
              <button
                key={n}
                type="button"
                className={`btn btn-small btn-pack ${q === n * PACK_SIZE ? 'btn-pack-on' : ''}`}
                onClick={() => setQty(String(n * PACK_SIZE))}
              >
                📦 ×{n} <small>({n * PACK_SIZE})</small>
              </button>
            ))}
          </div>
        </div>
        <div className="row2">
          <label className="field">
            <span>{t.quantity}</span>
            <input value={qty} onChange={(e) => setQty(e.target.value)} inputMode="numeric" autoFocus={!initialQty} required />
          </label>
          <label className="field">
            <span>{t.unitCost} (€)</span>
            <input value={cost} onChange={(e) => setCost(e.target.value)} inputMode="decimal" required />
          </label>
        </div>
        <label className="field">
          <span>{t.note}</span>
          <input value={note} onChange={(e) => setNote(e.target.value)} />
        </label>
        {Number.isInteger(q) && q > 0 && c !== null && (
          <p className="small">
            {t.total}: <b>{eur(q * c)}</b>
          </p>
        )}
        {error && <p className="error">{error}</p>}
        <button className="btn btn-primary btn-block" disabled={busy}>
          {busy ? t.saving : t.restock}
        </button>
      </form>
    </Modal>
  )
}

function CategoriesCard({ categories, onChange }: { categories: Category[]; onChange: () => void }) {
  const { t } = useI18n()
  const [name, setName] = useState('')
  const [error, setError] = useState('')

  async function add(e: FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    const { error: err } = await supabase.from('categories').insert({ name: name.trim() })
    if (err) return setError(errorText(t, err))
    setName('')
    setError('')
    onChange()
  }

  async function remove(c: Category) {
    if (!window.confirm(`${c.name}: ${t.deleteCategoryConfirm}`)) return
    const { error: err } = await supabase.from('categories').delete().eq('id', c.id)
    if (err) return setError(errorText(t, err))
    onChange()
  }

  return (
    <section className="card section">
      <h3>{t.categories}</h3>
      <div className="chips">
        {categories.map((c) => (
          <span key={c.id} className="chip chip-static">
            {c.name}
            <button className="chip-x" onClick={() => remove(c)} aria-label={t.delete}>
              ✕
            </button>
          </span>
        ))}
      </div>
      <form className="inline-form" onSubmit={add}>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder={t.newCategory} />
        <button className="btn">{t.addCategory}</button>
      </form>
      {error && <p className="error">{error}</p>}
    </section>
  )
}
