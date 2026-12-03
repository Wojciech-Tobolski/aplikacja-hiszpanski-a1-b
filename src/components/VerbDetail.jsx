import { useState } from 'react'
import { useI18n } from '../i18n.jsx'
import { TENSES, TENSE_GROUPS, diffParts } from '../lib/conjugate.js'
import { CATEGORIES, LEVELS } from '../data/index.js'
import { GROUPS } from '../data/irregular.js'
import { TENSE_NAMES } from '../i18n.jsx'
import ConjTable from './ConjTable.jsx'
import StatusPicker from './StatusPicker.jsx'
import { getStatus, tenseStatus, tenseCount, scopeTenses } from '../lib/progress.js'
import { STATUS_ICON } from './StatusPicker.jsx'

const NEXT = { new: 'learning', learning: 'known', known: 'new' }

export default function VerbDetail({ verb, onBack, onGroup, progress, level, setLevel, setStatus, setTense }) {
  const { t, lang } = useI18n()
  const [grp, setGrp] = useState('all')
  const maxLvl = level
  const setMaxLvl = setLevel
  const cnt = tenseCount(progress, verb, level)
  const c = verb.conj
  const groups = GROUPS.filter((g) => g.match(verb))
  const [pa, pm, pb] = diffParts(c.participio, verb.regular?.participio)
  const levelOf = Object.fromEntries(TENSES.map((x) => [x.id, x.level]))
  const allowed = (id) => c[id] && LEVELS.indexOf(levelOf[id]) <= LEVELS.indexOf(maxLvl)
  const groups2 = TENSE_GROUPS.map((g) => ({ ...g, tenses: g.tenses.filter(allowed) })).filter((g) => g.tenses.length)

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

      <div className="card whole-verb">
        <p className="small row-between">
          <b>{t('wholeVerb', level)}</b>
          <span className="muted">{t('tensesKnown', cnt.known, cnt.total)}</span>
        </p>
        <div className="tense-dots">
          {scopeTenses(verb, level).map((id) => {
            const s = tenseStatus(progress, verb.inf, id)
            return (
              <button key={id} className={`tense-dot st-${s}`} onClick={() => setTense(verb.inf, id, NEXT[s])} title={TENSE_NAMES[id].es}>
                {STATUS_ICON[s]} {TENSE_NAMES[id].es}
              </button>
            )
          })}
        </div>
        <StatusPicker status={getStatus(progress, verb, level)} onChange={(s) => setStatus(verb, s)} />
      </div>

      <div className="card">
        <h3>{t('examples')}</h3>
        <ul className="examples">
          {verb.ex.map(([es, pl]) => (
            <li key={es}><span className="es">{es}</span><span className="muted">{pl}</span></li>
          ))}
        </ul>
      </div>

      <div className="card level-pick">
        <span className="small"><b>{t('myLevel')}</b></span>
        <div className="seg-mini">
          {LEVELS.map((l) => (
            <button key={l} className={maxLvl === l ? 'active' : ''} onClick={() => setMaxLvl(l)}>{l}</button>
          ))}
        </div>
        <p className="muted small">{t('myLevelHint')}</p>
      </div>
      <div className="chips scroll-x sticky-chips">
        <button className={`chip ${grp === 'all' ? 'on' : ''}`} onClick={() => setGrp('all')}>{t('allTenses')}</button>
        {groups2.map((g) => (
          <button key={g.id} className={`chip ${grp === g.id ? 'on' : ''}`} onClick={() => setGrp(g.id)}>{t(`tg_${g.id}`)}</button>
        ))}
      </div>
      {c.irregular && <p className="muted small legend"><mark>abc</mark> {t('irrLegend')}</p>}
      {groups2.filter((g) => grp === 'all' || grp === g.id).map((g) => (
        <div key={g.id}>
          <h3 className="section-title">{t(`tg_${g.id}`)}</h3>
          <div className="tense-grid">
            {g.tenses.map((id) => (
              <ConjTable key={id} verb={verb} tense={id} level={levelOf[id]}
                status={tenseStatus(progress, verb.inf, id)} onStatus={(s) => setTense(verb.inf, id, s)} />
            ))}
          </div>
        </div>
      ))}
    </section>
  )
}
