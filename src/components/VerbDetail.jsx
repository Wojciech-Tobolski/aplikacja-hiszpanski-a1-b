import { useI18n, TENSE_NAMES } from '../i18n.jsx'
import { TENSES, IMP_PERSONS } from '../lib/conjugate.js'
import { CATEGORIES } from '../data/index.js'

export default function VerbDetail({ verb, onBack }) {
  const { t, lang } = useI18n()
  const c = verb.conj
  const persons = t('persons')
  return (
    <section>
      <button className="link" onClick={onBack}>{t('back')}</button>
      <div className="card verb-head">
        <h2>{verb.inf}</h2>
        <p className="pl">{verb.pl}</p>
        <p className="small">
          <span className={`badge lvl-${verb.lvl}`}>{verb.lvl}</span> {CATEGORIES[verb.cat].icon} {CATEGORIES[verb.cat][lang]}
          {c.irregular && <span className="badge warn">{t('irregular')}</span>}
          {c.reflexive && <span className="badge">{t('reflexive')}</span>}
        </p>
        <p className="small"><b>{t('gerund')}:</b> {c.gerundio} · <b>{t('participle')}:</b> {c.participio}</p>
      </div>

      <div className="card">
        <h3>{t('examples')}</h3>
        <ul className="examples">
          {verb.ex.map(([es, pl]) => (
            <li key={es}><span className="es">{es}</span><span className="muted">{pl}</span></li>
          ))}
        </ul>
      </div>

      <div className="tense-grid">
        {TENSES.filter(({ id }) => c[id]).map(({ id, level }) => {
          const isImp = id.startsWith('imperativo')
          const labels = isImp ? IMP_PERSONS : persons
          return (
            <div className="card tense" key={id}>
              <h3>
                {TENSE_NAMES[id].es} <span className={`badge lvl-${level}`}>{level}</span>
              </h3>
              {lang === 'pl' && <p className="muted small">{TENSE_NAMES[id].pl}</p>}
              <table>
                <tbody>
                  {c[id].map((form, i) => (
                    <tr key={i}><td className="muted">{labels[i]}</td><td>{form}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        })}
      </div>
    </section>
  )
}
