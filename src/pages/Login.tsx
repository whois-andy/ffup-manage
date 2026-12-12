import { useState, type FormEvent } from 'react'
import { supabase } from '../supabase'
import { errorText, useI18n } from '../i18n'

export default function Login() {
  const { t, lang, setLang } = useI18n()
  const [setup, setSetup] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    const cleanEmail = email.trim().toLowerCase()
    if (setup) {
      if (password.length < 8) {
        setError(t.passwordTooShort)
        setBusy(false)
        return
      }
      const { error: err } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: { data: { full_name: name.trim() } },
      })
      if (err) setError(errorText(t, err))
    } else {
      const { error: err } = await supabase.auth.signInWithPassword({ email: cleanEmail, password })
      if (err) setError(errorText(t, err))
    }
    setBusy(false)
  }

  return (
    <div className="center">
      <form className="card narrow" onSubmit={submit}>
        <div className="login-logo">
          <img src="./icon.svg" alt="" width={56} height={56} />
          <h1>{t.appName}</h1>
        </div>

        {setup && <p className="muted small">{t.firstSetupHint}</p>}

        {setup && (
          <label className="field">
            <span>{t.fullName}</span>
            <input value={name} onChange={(e) => setName(e.target.value)} required autoComplete="name" />
          </label>
        )}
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
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete={setup ? 'new-password' : 'current-password'}
          />
        </label>

        {error && <p className="error">{error}</p>}

        <button className="btn btn-primary btn-block" disabled={busy}>
          {busy ? t.loading : setup ? t.createAdmin : t.signIn}
        </button>

        <button
          type="button"
          className="link"
          onClick={() => {
            setSetup(!setup)
            setError('')
          }}
        >
          {setup ? t.backToLogin : t.firstSetup}
        </button>

        <div className="lang-switch">
          <button type="button" className={lang === 'sq' ? 'on' : ''} onClick={() => setLang('sq')}>
            Shqip
          </button>
          <button type="button" className={lang === 'en' ? 'on' : ''} onClick={() => setLang('en')}>
            English
          </button>
        </div>
      </form>
    </div>
  )
}
