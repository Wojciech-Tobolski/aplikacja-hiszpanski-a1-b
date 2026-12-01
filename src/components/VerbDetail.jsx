import { useState } from 'react'
import { useI18n } from '../i18n.jsx'
import { TENSES, diffParts } from '../lib/conjugate.js'
import { CATEGORIES } from '../data/index.js'
import { GROUPS } from '../data/irregular.js'
import { TENSE_NAMES } from '../i18n.jsx'
import ConjTable from './ConjTable.jsx'
import StatusPicker from './StatusPicker.jsx'
import { getStatus } from '../lib/progress.js'

export default function VerbDetail({ verb, onBack, onGroup, progress, setStatus }) {
  const { t, lang } = useI18n()
  const [tense, setTense] = useState('all')
  const c = verb.conj
  const groups = GROUPS.filter((g) => g.match(verb))
  const [pa, pm, pb] = diffParts(c.participio, verb.regular?.participio)
  const shown = TENSES.filter(({ id }) => c[id] && (tense === 'all' || tense === id))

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
        <p className="small"><b>{t('gerund')}:</b> {c.gerundio} · <b>{t('participle')}:</b> {pa}{pm && <mark>{pm}</mark>}{pb}</p>
        {groups.length > 0 && (
          <div className="chips">
            {groups.map((g) => (
              <button key={g.id} className="chip on-hero" onClick={() => onGroup?.(g.id)}>{g[lang].title}</button>
            ))}
          </div>
        )}
      </div>

      <StatusPicker status={getStatus(progress, verb.inf)} onChange={(s) => setStatus(verb.inf, s)} />

      <div className="card">
        <h3>{t('examples')}</h3>
        <ul className="examples">
          {verb.ex.map(([es, pl]) => (
            <li key={es}><span className="es">{es}</span><span className="muted">{pl}</span></li>
          ))}
        </ul>
      </div>

      <div className="chips scroll-x sticky-chips">
        <button className={`chip ${tense === 'all' ? 'on' : ''}`} onClick={() => setTense('all')}>{t('allTenses')}</button>
        {TENSES.filter(({ id }) => c[id]).map(({ id }) => (
          <button key={id} className={`chip ${tense === id ? 'on' : ''}`} onClick={() => setTense(id)}>{TENSE_NAMES[id].es}</button>
        ))}
      </div>
      {c.irregular && <p className="muted small legend"><mark>abc</mark> {t('irrLegend')}</p>}
      <div className="tense-grid">
        {shown.map(({ id, level }) => <ConjTable key={id} verb={verb} tense={id} level={level} />)}
      </div>
    </section>
  )
}
