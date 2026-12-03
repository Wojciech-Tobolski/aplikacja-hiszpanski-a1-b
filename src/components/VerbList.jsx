import { useMemo, useState } from 'react'
import { useI18n, TENSE_NAMES } from '../i18n.jsx'
import { TENSES } from '../lib/conjugate.js'
import { VERBS, LEVELS, CATEGORIES } from '../data/index.js'
import { getStatus, STATUSES } from '../lib/progress.js'
import { STATUS_ICON } from './StatusPicker.jsx'

const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
const NEXT = { new: 'learning', learning: 'known', known: 'new' }

export default function VerbList({ onOpen, progress, level, setStatus, setTense }) {
  const { t, lang } = useI18n()
  const [q, setQ] = useState('')
  const [lvl, setLvl] = useState('')
  const [cat, setCat] = useState('')
  const [st, setSt] = useState('')
  const [tense, setTenseFilter] = useState('')

  const base = useMemo(() => {
    const nq = norm(q.trim())
    return VERBS.filter(
      (v) => (!tense || v.conj[tense]) && (!lvl || v.lvl === lvl) && (!cat || v.cat === cat) && (!nq || norm(v.inf).includes(nq) || norm(v.pl).includes(nq)),
    )
  }, [q, lvl, cat, tense])
  const counts = Object.fromEntries(STATUSES.map((s) => [s, 0]))
  const stOf = (v) => getStatus(progress, v, level, tense)
  for (const v of base) counts[stOf(v)]++
  const list = st ? base.filter((v) => stOf(v) === st) : base
  const pct = (n) => `${(100 * n) / Math.max(base.length, 1)}%`

  return (
    <section>
      <div className="card progress-card">
        <div className="progress-head">
          <b>{t('myProgress')}</b>
          <span className="muted small">{counts.known}/{base.length} {t('known')}</span>
        </div>
        <label className="small tense-filter">{t('progressFor')}
          <select value={tense} onChange={(e) => setTenseFilter(e.target.value)}>
            <option value="">{t('wholeVerb', level)}</option>
            {TENSES.map(({ id, level: l }) => <option key={id} value={id}>{TENSE_NAMES[id].es} ({l})</option>)}
          </select>
        </label>
        <div className="stack-bar">
          <div className="seg known" style={{ width: pct(counts.known) }} />
          <div className="seg learning" style={{ width: pct(counts.learning) }} />
        </div>
        <div className="status-tabs">
          <button className={!st ? 'active' : ''} onClick={() => setSt('')}>{t('all')} <b>{base.length}</b></button>
          {STATUSES.map((s) => (
            <button key={s} className={`st-${s} ${st === s ? 'active' : ''}`} onClick={() => setSt(st === s ? '' : s)}>
              {STATUS_ICON[s]} {t(`st_${s}`)} <b>{counts[s]}</b>
            </button>
          ))}
        </div>
      </div>
      <div className="filters">
        <input type="search" placeholder={t('search')} value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={lvl} onChange={(e) => setLvl(e.target.value)}>
          <option value="">{t('allLevels')}</option>
          {LEVELS.map((l) => <option key={l}>{l}</option>)}
        </select>
        <select value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="">{t('allCats')}</option>
          {Object.entries(CATEGORIES).map(([id, c]) => <option key={id} value={id}>{c.icon} {c[lang]}</option>)}
        </select>
      </div>
      <p className="muted small">{t('verbsCount', list.length)} · {t('tapStatus')}</p>
      <ul className="verb-list">
        {list.map((v) => {
          const s = stOf(v)
          return (
            <li key={v.inf} className="verb-row">
              <button className={`st-dot st-${s}`} title={t(`st_${s}`)} aria-label={`${v.inf}: ${t(`st_${s}`)}`} onClick={() => (tense ? setTense(v.inf, tense, NEXT[s]) : setStatus(v, NEXT[s]))}>
                {STATUS_ICON[s]}
              </button>
              <button className="verb-open" onClick={() => onOpen(v)}>
                <span className="inf">{v.inf}</span>
                <span className="pl">{v.pl}</span>
                <span className="badges"><span className={`badge lvl-${v.lvl}`}>{v.lvl}</span></span>
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
