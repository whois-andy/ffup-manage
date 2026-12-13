import { useState, type FormEvent } from 'react'
import { supabase } from '../supabase'
import { errorText, LANGUAGES, useI18n } from '../i18n'
import InstallCard from '../components/InstallCard'

// There is no sign-up here on purpose: accounts are created only by the owner
// in the Supabase dashboard (see docs/setup.md).
export default function Login() {
  const { t, lang, setLang } = useI18n()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    const { error: err } = await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password })
    if (err) setError(errorText(t, err))
    setBusy(false)
  }

  return (
    <div className="center login-wrap">
      <form className="card narrow" onSubmit={submit}>
        <div className="login-logo">
          <img src="./icon-192.png" alt="" width={72} height={72} className="brand-icon-lg" />
          <h1>{t.appName}</h1>
        </div>

        <label className="field">
          <span>{t.email}</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="username"
            inputMode="email"
            autoCapitalize="none"
          />
        </label>
        <label className="field">
          <span>{t.password}</span>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
        </label>

        {error && <p className="error">{error}</p>}

        <button className="btn btn-primary btn-block" disabled={busy}>
          {busy ? t.loading : t.signIn}
        </button>

        <p className="muted small login-hint">{t.noAccountHint}</p>

        <div className="lang-switch">
          {LANGUAGES.map(([code, label]) => (
            <button key={code} type="button" className={lang === code ? 'on' : ''} onClick={() => setLang(code)}>
              {label}
            </button>
          ))}
        </div>
      </form>
      <div className="narrow login-install">
        <InstallCard variant="banner" />
      </div>
    </div>
  )
}
