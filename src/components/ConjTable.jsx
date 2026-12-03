import { useI18n, TENSE_NAMES } from '../i18n.jsx'
import { IMP_PERSONS, diffParts } from '../lib/conjugate.js'
import StatusPicker from './StatusPicker.jsx'

// Tabela jednej odmiany; części nieregularne są podświetlone.
export default function ConjTable({ verb, tense, level, showTitle = true, status, onStatus }) {
  const { t, lang } = useI18n()
  const forms = verb.conj[tense]
  if (!forms) return null
  const labels = tense.startsWith('imperativo') ? IMP_PERSONS : t('persons')
  const reg = verb.regular?.[tense]
  return (
    <div className="card tense">
      {showTitle && (
        <>
          <h3>
            {TENSE_NAMES[tense].es} {level && <span className={`badge lvl-${level}`}>{level}</span>}
          </h3>
          {lang === 'pl' && <p className="muted small">{TENSE_NAMES[tense].pl}</p>}
        </>
      )}
      <table>
        <tbody>
          {forms.map((form, i) => {
            const [a, mid, b] = diffParts(form, reg?.[i])
            return (
              <tr key={i}>
                <td className="muted">{labels[i]}</td>
                <td>
                  {a}
                  {mid && <mark>{mid}</mark>}
                  {b}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
      {onStatus && <StatusPicker status={status} onChange={onStatus} compact />}
    </div>
  )
}
