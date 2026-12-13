import { useEffect, useState } from 'react'
import { useI18n } from '../i18n'

/**
 * "Add to Home Screen": Android/Chrome gets a real Install button; iPhone (where a web page
 * cannot install itself) gets the 3 taps to do it. Hidden once the app runs from the home screen.
 */

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

let deferred: InstallPromptEvent | null = null
const listeners = new Set<() => void>()
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault() // we show our own button
    deferred = e as InstallPromptEvent
    listeners.forEach((l) => l())
  })
  window.addEventListener('appinstalled', () => {
    deferred = null
    listeners.forEach((l) => l())
  })
}

export function isInstalled(): boolean {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  )
}

function isIOS(): boolean {
  return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
}

const LATER_KEY = 'ffup-install-later'
function snoozed(): boolean {
  try {
    return Number(localStorage.getItem(LATER_KEY) ?? 0) > Date.now()
  } catch {
    return false
  }
}

function ShareIcon() {
  return (
    <svg className="share-icon" viewBox="0 0 24 24" aria-hidden>
      <path d="M12 3v12M7.5 7.5 12 3l4.5 4.5M5 11v9h14v-9" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/** variant "banner": shown at the top until installed or "Later"; "section": always shown (Account page). */
export default function InstallCard({ variant }: { variant: 'banner' | 'section' }) {
  const { t } = useI18n()
  const [, setTick] = useState(0)
  const [hidden, setHidden] = useState(() => variant === 'banner' && snoozed())

  useEffect(() => {
    const update = () => setTick((n) => n + 1)
    listeners.add(update)
    return () => {
      listeners.delete(update)
    }
  }, [])

  if (hidden) return null
  if (isInstalled()) return variant === 'section' ? <p className="notice">{t.installedOk}</p> : null

  const ios = isIOS()
  // banner only when we really can help: iPhone steps, or the browser offered the install
  if (variant === 'banner' && !ios && !deferred) return null

  async function install() {
    if (!deferred) return
    await deferred.prompt()
    await deferred.userChoice
    deferred = null
    setTick((n) => n + 1)
  }

  function later() {
    try {
      localStorage.setItem(LATER_KEY, String(Date.now() + 7 * 24 * 3600 * 1000))
    } catch {
      /* ignore */
    }
    setHidden(true)
  }

  return (
    <div className={`install-card ${variant === 'banner' ? 'install-banner no-print' : ''}`}>
      <img src="./icon-192.png" alt="" className="install-icon" />
      <div className="grow">
        <div className="install-title">{t.installTitle}</div>
        <div className="muted small">{t.installText}</div>

        {deferred ? (
          <div className="install-actions">
            <button className="btn btn-primary btn-small" onClick={install}>
              📲 {t.installButton}
            </button>
            {variant === 'banner' && (
              <button className="btn btn-ghost btn-small" onClick={later}>
                {t.installLater}
              </button>
            )}
          </div>
        ) : ios ? (
          <>
            <ol className="install-steps">
              <li>
                {t.iosStep1} <ShareIcon />
              </li>
              <li>{t.iosStep2}</li>
              <li>{t.iosStep3}</li>
            </ol>
            {variant === 'banner' && (
              <button className="btn btn-ghost btn-small" onClick={later}>
                {t.installLater}
              </button>
            )}
          </>
        ) : (
          <p className="small install-manual">{t.androidManual}</p>
        )}
      </div>
    </div>
  )
}
