import { useI18n } from '../i18n.jsx'

export const STATUS_ICON = { new: '○', learning: '…', known: '✓' }

// Trzy stany: do nauki / w toku / umiem
export default function StatusPicker({ status, onChange, compact }) {
  const { t } = useI18n()
  return (
    <div className={`status-picker ${compact ? 'compact' : ''}`} role="radiogroup">
      {['new', 'learning', 'known'].map((s) => (
        <button key={s} role="radio" aria-checked={status === s} className={`st-${s} ${status === s ? 'active' : ''}`} onClick={() => onChange(s)}>
          {STATUS_ICON[s]} {t(`st_${s}`)}
        </button>
      ))}
    </div>
  )
}
