import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { signupClient, supabase } from '../supabase'
import { errorText, useI18n } from '../i18n'
import type { Profile, Role } from '../types'
import Modal from '../components/Modal'

export default function Employees({ me }: { me: Profile }) {
  const { t } = useI18n()
  const [people, setPeople] = useState<Profile[] | null>(null)
  const [adding, setAdding] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    const { data, error: err } = await supabase.from('profiles').select('*').order('role').order('full_name')
    if (err) setError(errorText(t, err))
    else setPeople(data as Profile[])
  }, [t])

  useEffect(() => {
    load()
  }, [load])

  async function update(p: Profile, fields: Partial<Pick<Profile, 'active' | 'role'>>) {
    setError('')
    const { error: err } = await supabase.from('profiles').update(fields).eq('id', p.id)
    if (err) setError(errorText(t, err))
    load()
  }

  if (!people) return <p className="muted">{error || t.loading}</p>

  return (
    <div>
      <div className="toolbar">
        <div className="grow" />
        <button className="btn btn-primary" onClick={() => setAdding(true)}>
          + {t.addEmployee}
        </button>
      </div>
      {notice && <p className="notice">{notice}</p>}
      {error && <p className="error">{error}</p>}

      <ul className="list">
        {people.map((p) => (
          <li key={p.id} className={`list-row person ${p.active ? '' : 'prow-off'}`}>
            <div className="grow">
              <div className="pcard-name">
                {p.full_name} {p.id === me.id && <span className="muted small">({t.you})</span>}
              </div>
              <div className="muted small">{p.email}</div>
            </div>
            <select
              value={p.role}
              onChange={(e) => update(p, { role: e.target.value as Role })}
              disabled={p.id === me.id}
              aria-label={t.role}
            >
              <option value="employee">{t.roleEmployee}</option>
              <option value="admin">{t.roleAdmin}</option>
            </select>
            <button
              className={`btn btn-small ${p.active ? 'btn-ghost' : ''}`}
              onClick={() => update(p, { active: !p.active })}
              disabled={p.id === me.id}
            >
              {p.active ? t.deactivate : t.activate}
            </button>
          </li>
        ))}
      </ul>

      {adding && (
        <AddEmployee
          onClose={() => setAdding(false)}
          onCreated={(msg) => {
            setAdding(false)
            setNotice(msg)
            load()
          }}
        />
      )}
    </div>
  )
}

function AddEmployee({ onClose, onCreated }: { onClose: () => void; onCreated: (msg: string) => void }) {
  const { t } = useI18n()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(e: FormEvent) {
    e.preventDefault()
    setError('')
    const cleanEmail = email.trim().toLowerCase()
    if (password.length < 8) return setError(t.passwordTooShort)
    setBusy(true)

    // 1. The invite lets exactly this email sign up (see handle_new_user in the database).
    await supabase.from('employee_invites').delete().eq('email', cleanEmail)
    const { error: inviteErr } = await supabase.from('employee_invites').insert({ email: cleanEmail, full_name: name.trim() })
    if (inviteErr) {
      setBusy(false)
      return setError(errorText(t, inviteErr))
    }

    // 2. Create the account with a separate client, so the admin stays logged in.
    const { data, error: err } = await signupClient().auth.signUp({ email: cleanEmail, password })
    if (err || !data.user || data.user.identities?.length === 0) {
      await supabase.from('employee_invites').delete().eq('email', cleanEmail)
      setBusy(false)
      return setError(err ? errorText(t, err) : t.emailTaken)
    }
    setBusy(false)
    onCreated(`${t.employeeCreated} ${cleanEmail}`)
  }

  return (
    <Modal title={t.addEmployee} onClose={onClose}>
      <form onSubmit={submit}>
        <label className="field">
          <span>{t.fullName}</span>
          <input value={name} onChange={(e) => setName(e.target.value)} required />
        </label>
        <label className="field">
          <span>{t.email}</span>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoCapitalize="none" inputMode="email" />
          <small className="muted">{t.employeeEmailHint}</small>
        </label>
        <label className="field">
          <span>{t.password}</span>
          <input value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="new-password" />
        </label>
        {error && <p className="error">{error}</p>}
        <button className="btn btn-primary btn-block" disabled={busy}>
          {busy ? t.saving : t.addEmployee}
        </button>
      </form>
    </Modal>
  )
}
