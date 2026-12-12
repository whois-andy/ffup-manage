import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../supabase'
import { errorText, useI18n } from '../i18n'
import type { Profile, Role } from '../types'

// Accounts are created only by the owner in the Supabase dashboard.
// Here the admin can rename people, change roles and switch accounts off and on.
export default function Employees({ me }: { me: Profile }) {
  const { t } = useI18n()
  const [people, setPeople] = useState<Profile[] | null>(null)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    const { data, error: err } = await supabase.from('profiles').select('*').order('role').order('full_name')
    if (err) setError(errorText(t, err))
    else setPeople(data as Profile[])
  }, [t])

  useEffect(() => {
    load()
  }, [load])

  async function update(p: Profile, fields: Partial<Pick<Profile, 'active' | 'role' | 'full_name'>>) {
    setError('')
    const { error: err } = await supabase.from('profiles').update(fields).eq('id', p.id)
    if (err) setError(errorText(t, err))
    load()
  }

  function rename(p: Profile) {
    const name = window.prompt(t.fullName, p.full_name)?.trim()
    if (name && name !== p.full_name) update(p, { full_name: name })
  }

  if (!people) return <p className="muted">{error || t.loading}</p>

  return (
    <div>
      <p className="muted small">{t.accountsByOwner}</p>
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
            <button className="btn btn-small btn-ghost" onClick={() => rename(p)}>
              {t.edit}
            </button>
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
    </div>
  )
}
