import { useI18n } from '../i18n'
import type { Period } from '../format'

export default function PeriodPicker({ value, onChange }: { value: Period; onChange: (p: Period) => void }) {
  const { t } = useI18n()
  const options: [Period, string][] = [
    ['today', t.today],
    ['week', t.week],
    ['month', t.month],
    ['all', t.allTime],
  ]
  return (
    <div className="chips">
      {options.map(([p, label]) => (
        <button key={p} className={`chip ${value === p ? 'chip-on' : ''}`} onClick={() => onChange(p)}>
          {label}
        </button>
      ))}
    </div>
  )
}
