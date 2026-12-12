import { useCallback, useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './supabase'
import { useI18n, type Strings } from './i18n'
import type { Profile } from './types'
import Login from './pages/Login'
import Sell from './pages/Sell'
import Dashboard from './pages/Dashboard'
import Products from './pages/Products'
import Sales from './pages/Sales'
import Purchases from './pages/Purchases'
import Employees from './pages/Employees'
import Account from './pages/Account'

type Page = 'sell' | 'dashboard' | 'products' | 'sales' | 'purchases' | 'employees' | 'account'

const ADMIN_PAGES: Page[] = ['dashboard', 'sell', 'products', 'sales', 'purchases', 'employees', 'account']
const EMPLOYEE_PAGES: Page[] = ['sell', 'account']

const LABEL: Record<Page, keyof Strings> = {
  sell: 'navSell',
  dashboard: 'navDashboard',
  products: 'navProducts',
  sales: 'navSales',
  purchases: 'navPurchases',
  employees: 'navEmployees',
  account: 'navAccount',
}

function pageFromHash(): Page | null {
  const name = window.location.hash.replace(/^#\/?/, '') as Page
  return name in LABEL ? name : null
}

export default function App() {
  const { t } = useI18n()
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [ready, setReady] = useState(false)
  const [page, setPage] = useState<Page | null>(pageFromHash)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      if (!data.session) setReady(true)
    })
    const { data } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next)
      if (!next) {
        setProfile(null)
        setReady(true)
      }
    })
    return () => data.subscription.unsubscribe()
  }, [])

  const userId = session?.user.id
  const loadProfile = useCallback(async () => {
    if (!userId) return
    const { data } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle()
    setProfile((data as Profile | null) ?? null)
    setReady(true)
  }, [userId])

  useEffect(() => {
    loadProfile()
  }, [loadProfile])

  useEffect(() => {
    const onHash = () => setPage(pageFromHash())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  if (!ready) return <div className="center muted">{t.loading}</div>
  if (!session) return <Login />

  if (!profile || !profile.active) {
    return (
      <div className="center">
        <div className="card narrow">
          <h1>{t.appName}</h1>
          <p>{t.notActive}</p>
          <button className="btn" onClick={() => supabase.auth.signOut()}>
            {t.signOut}
          </button>
        </div>
      </div>
    )
  }

  const isAdmin = profile.role === 'admin'
  const allowed = isAdmin ? ADMIN_PAGES : EMPLOYEE_PAGES
  const current: Page = page && allowed.includes(page) ? page : allowed[0]
  const go = (p: Page) => {
    window.location.hash = `/${p}`
    setPage(p)
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <img src="./icon.svg" alt="" width={28} height={28} />
          <span>FFUP</span>
        </div>
        <div className="who">
          <span>{profile.full_name}</span>
          <span className={`badge ${isAdmin ? 'badge-accent' : ''}`}>{isAdmin ? t.roleAdmin : t.roleEmployee}</span>
        </div>
      </header>

      <nav className="tabs">
        {allowed.map((p) => (
          <button key={p} className={`tab ${p === current ? 'tab-on' : ''}`} onClick={() => go(p)}>
            {t[LABEL[p]]}
          </button>
        ))}
      </nav>

      <main className="content">
        {current === 'sell' && <Sell />}
        {current === 'dashboard' && isAdmin && <Dashboard />}
        {current === 'products' && isAdmin && <Products />}
        {current === 'sales' && isAdmin && <Sales />}
        {current === 'purchases' && isAdmin && <Purchases />}
        {current === 'employees' && isAdmin && <Employees me={profile} />}
        {current === 'account' && <Account />}
      </main>
    </div>
  )
}
