import { useEffect, type ReactNode } from 'react'

export default function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2>{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="close">
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function ProductImage({ url, alt, size = 'md' }: { url: string | null; alt: string; size?: 'sm' | 'md' }) {
  return url ? (
    <img className={`pimg pimg-${size}`} src={url} alt={alt} loading="lazy" referrerPolicy="no-referrer" />
  ) : (
    <div className={`pimg pimg-${size} pimg-empty`} aria-hidden>
      💨
    </div>
  )
}
