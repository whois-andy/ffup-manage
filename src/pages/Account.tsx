import { useState, type FormEvent } from 'react'
import { supabase } from '../supabase'
import { errorText, LANGUAGES, useI18n } from '../i18n'
import InstallCard from '../components/InstallCard'

export default function Account() {
  const { t, lang, setLang } = useI18n()
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function change(e: FormEvent) {
    e.preventDefault()
    setMessage('')
    setError('')
    if (password.length < 8) return setError(t.passwordTooShort)
    setBusy(true)
    const { error: err } = await supabase.auth.updateUser({ password })
    setBusy(false)
    if (err) return setError(errorText(t, err))
    setPassword('')
    setMessage(t.passwordChanged)
  }

  return (
    <div className="narrow-page">
      <section className="card">
        <h3>{t.language}</h3>
        <div className="lang-switch">
          {LANGUAGES.map(([code, label]) => (
            <button key={code} type="button" className={lang === code ? 'on' : ''} onClick={() => setLang(code)}>
              {label}
            </button>
          ))}
        </div>
      </section>

      <form className="card section" onSubmit={change}>
        <h3>{t.changePassword}</h3>
        <label className="field">
          <span>{t.newPassword}</span>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
        </label>
        {message && <p className="notice">{message}</p>}
        {error && <p className="error">{error}</p>}
        <button className="btn btn-primary" disabled={busy}>
          {busy ? t.saving : t.save}
        </button>
      </form>

      <section className="section">
        <InstallCard variant="section" />
      </section>

      <button className="btn btn-danger btn-block section" onClick={() => supabase.auth.signOut()}>
        {t.signOut}
      </button>
    </div>
  )
}
