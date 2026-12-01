import { useMemo, useState } from 'react'
import { useI18n, TENSE_NAMES } from '../i18n.jsx'
import { VERBS, BY_INF, LEVELS } from '../data/index.js'
import { GROUPS, TENSE_GUIDE, CONTRAST } from '../data/irregular.js'
import ConjTable from './ConjTable.jsx'

const FOCUS = ['presente', 'perfecto', 'indefinido', 'imperfecto']

export default function Irregular({ onOpenVerb, onPractice, group, setGroup }) {
  const { t, lang } = useI18n()
  const [view, setView] = useState('groups')
  const [lvl, setLvl] = useState('')

  const counts = useMemo(() => Object.fromEntries(GROUPS.map((g) => [g.id, VERBS.filter(g.match)])), [])
  const g = GROUPS.find((x) => x.id === group)

  if (g) {
    const verbs = counts[g.id].filter((v) => !lvl || v.lvl === lvl)
    const model = BY_INF[g.model]
    return (
      <section>
        <button className="link" onClick={() => setGroup(null)}>{t('back')}</button>
        <div className="card group-head">
          <p className="muted small">{TENSE_NAMES[g.tense].es}</p>
          <h2>{g[lang].title}</h2>
          <p>{g[lang].desc}</p>
          <button className="primary" onClick={() => onPractice(counts[g.id].map((v) => v.inf), g.tense)}>
            ✍️ {t('practiceGroup')}
          </button>
        </div>
        {model && (
          <>
            <h3 className="section-title">{t('model')}: {model.inf} <span className="muted small">({model.pl})</span></h3>
            <ConjTable verb={model} tense={g.tense} />
          </>
        )}
        <h3 className="section-title">{t('verbsInGroup')} ({verbs.length})</h3>
        <div className="chips">
          <button className={`chip ${!lvl ? 'on' : ''}`} onClick={() => setLvl('')}>{t('allLevels')}</button>
          {LEVELS.map((l) => <button key={l} className={`chip ${lvl === l ? 'on' : ''}`} onClick={() => setLvl(l)}>{l}</button>)}
        </div>
        <ul className="verb-list">
          {verbs.map((v) => (
            <li key={v.inf}>
              <button onClick={() => onOpenVerb(v)}>
                <span className="inf">{v.inf}</span>
                <span className="pl">{v.conj[g.tense]?.[0] ?? ''}</span>
                <span className="badges"><span className={`badge lvl-${v.lvl}`}>{v.lvl}</span></span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    )
  }

  return (
    <section>
      <div className="segmented">
        <button className={view === 'groups' ? 'active' : ''} onClick={() => setView('groups')}>{t('groupsTab')}</button>
        <button className={view === 'tenses' ? 'active' : ''} onClick={() => setView('tenses')}>{t('tensesTab')}</button>
      </div>

      {view === 'groups' &&
        FOCUS.map((tense) => {
          const list = GROUPS.filter((x) => x.tense === tense && counts[x.id].length)
          if (!list.length) return null
          return (
            <div key={tense}>
              <h3 className="section-title">{TENSE_NAMES[tense].es}</h3>
              <div className="group-grid">
                {list.map((x) => (
                  <button key={x.id} className="group-card" onClick={() => setGroup(x.id)}>
                    <span className="group-title">{x[lang].title}</span>
                    <span className="muted small">{counts[x.id].slice(0, 4).map((v) => v.inf).join(', ')}…</span>
                    <span className="badge">{counts[x.id].length}</span>
                  </button>
                ))}
              </div>
            </div>
          )
        })}

      {view === 'tenses' && (
        <>
          {TENSE_GUIDE.map((x) => (
            <div className="card guide" key={x.id}>
              <h3>{x[lang].name} <span className={`badge lvl-${x.level}`}>{x.level}</span></h3>
              <p className="small"><b>{t('formation')}:</b> {x[lang].form}</p>
              <p className="small"><b>{t('usage')}:</b></p>
              <ul className="small">{x[lang].use.map((u) => <li key={u}>{u}</li>)}</ul>
              <p className="small"><b>{t('markers')}:</b> <i>{x[lang].markers}</i></p>
              <ul className="examples">
                {x.ex.map(([es, pl]) => <li key={es}><span className="es">{es}</span><span className="muted">{pl}</span></li>)}
              </ul>
              <button className="chip" onClick={() => onPractice(null, x.id)}>✍️ {t('practiceTense')}</button>
            </div>
          ))}
          <div className="card guide contrast">
            <h3>{CONTRAST[lang].title}</h3>
            <ul className="small">{CONTRAST[lang].points.map((p) => <li key={p}>{p}</li>)}</ul>
            <ul className="examples">
              {CONTRAST[lang].ex.map(([es, pl]) => <li key={es}><span className="es">{es}</span><span className="muted">{pl}</span></li>)}
            </ul>
          </div>
        </>
      )}
    </section>
  )
}
