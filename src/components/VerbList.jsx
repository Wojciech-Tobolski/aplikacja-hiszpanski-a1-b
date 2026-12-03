import { useMemo, useState } from 'react'
import { useI18n, TENSE_NAMES } from '../i18n.jsx'
import { TENSES } from '../lib/conjugate.js'
import { VERBS, LEVELS, CATEGORIES } from '../data/index.js'
import { getStatus, statusFor, STATUSES } from '../lib/progress.js'
import { STATUS_ICON } from './StatusPicker.jsx'

const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
const NEXT = { new: 'learning', learning: 'known', known: 'new' }

export default function VerbList({ onOpen, onDrill, onSaveLesson, progress, level, setStatus, setTenses, focusTenses, setFocusTenses }) {
  const { t, lang } = useI18n()
  const [q, setQ] = useState('')
  const [lvl, setLvl] = useState('')
  const [cat, setCat] = useState('')
  const [st, setSt] = useState('')
  const [kind, setKind] = useState('') // '' | 'reg' | 'irr'
  const focus = focusTenses

  // Nieregularne: czasowniki nieregularne w którymś z wybranych czasów (albo w ogóle, gdy nic nie wybrano).
  const isIrr = (v) => (focus.length ? focus.some((x) => v.irrTenses.includes(x)) : v.irrTenses.length > 0)
  const isReg = (v) => v.irrTenses.length === 0

  const filtered = useMemo(() => {
    const nq = norm(q.trim())
    return VERBS.filter(
      (v) =>
        (!focus.length || focus.some((x) => v.conj[x])) &&
        (!lvl || v.lvl === lvl) &&
        (!cat || v.cat === cat) &&
        (!nq || norm(v.inf).includes(nq) || norm(v.pl).includes(nq)),
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, lvl, cat, focus.join()])
  const kindCount = { '': filtered.length, reg: filtered.filter(isReg).length, irr: filtered.filter(isIrr).length }
  const base = kind === 'reg' ? filtered.filter(isReg) : kind === 'irr' ? filtered.filter(isIrr) : filtered

  const stOf = (v) => (focus.length ? statusFor(progress, v, focus) : getStatus(progress, v, level))
  const counts = Object.fromEntries(STATUSES.map((s) => [s, 0]))
  for (const v of base) counts[stOf(v)]++
  const list = st ? base.filter((v) => stOf(v) === st) : base
  const pct = (n) => `${(100 * n) / Math.max(base.length, 1)}%`

  const toggleTense = (id) => setFocusTenses(focus.includes(id) ? focus.filter((x) => x !== id) : TENSES.map((x) => x.id).filter((x) => x === id || focus.includes(x)))
  const cycle = (v, s) => (focus.length ? setTenses(v.inf, focus.filter((x) => v.conj[x]), NEXT[s]) : setStatus(v, NEXT[s]))

  return (
    <section>
      <div className="segmented kind-seg">
        {[['', t('allKinds')], ['reg', t('regular')], ['irr', t('irregularPl')]].map(([k, label]) => (
          <button key={k} className={kind === k ? 'active' : ''} onClick={() => setKind(k)}>
            {label} <small>{kindCount[k]}</small>
          </button>
        ))}
      </div>

      <div className="card focus-card">
        <p className="small row-between">
          <b>{t('focusTenses')}</b>
          {focus.length > 0 && <button className="link" onClick={() => setFocusTenses([])}>{t('clear')}</button>}
        </p>
        <div className="chips">
          {TENSES.map(({ id, level: l }) => (
            <button key={id} className={`chip ${focus.includes(id) ? 'on' : ''}`} onClick={() => toggleTense(id)}>
              {TENSE_NAMES[id].es} <span className="muted">{l}</span>
            </button>
          ))}
        </div>
        <p className="muted small">
          {focus.length ? t('focusOn', focus.length) : t('wholeVerb', level)}
          {kind === 'irr' && focus.length > 0 && ` ${t('irrInFocus')}`}
        </p>
      </div>

      <div className="card progress-card">
        <div className="progress-head">
          <b>{t('myProgress')}</b>
          <span className="muted small">{counts.known}/{base.length} {t('known')}</span>
        </div>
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
        {focus.length > 0 && list.length > 0 && (
          <button className="primary" onClick={() => onDrill(list.map((v) => v.inf), focus)}>✍️ {t('drillThese', list.length)}</button>
        )}
        {list.length > 0 && (lvl || cat || q || kind || focus.length > 0 || st) && (
          <button className="secondary-btn" onClick={() => onSaveLesson(list.map((v) => v.inf), focus.length ? focus : ['presente'])}>{t('saveAsLesson', list.length)}</button>
        )}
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
          const irrHere = (focus.length ? focus : []).filter((x) => v.irrTenses.includes(x))
          return (
            <li key={v.inf} className="verb-row">
              <button className={`st-dot st-${s}`} title={t(`st_${s}`)} aria-label={`${v.inf}: ${t(`st_${s}`)}`} onClick={() => cycle(v, s)}>
                {STATUS_ICON[s]}
              </button>
              <button className="verb-open" onClick={() => onOpen(v)}>
                <span className="inf">{v.inf}</span>
                <span className="pl">{v.pl}</span>
                <span className="badges">
                  {kind !== 'irr' && (focus.length ? irrHere.length : v.irrTenses.length) > 0 && (
                    <span className="badge warn" title={(focus.length ? irrHere : v.irrTenses).map((x) => TENSE_NAMES[x].es).join(', ')}>{t('irrShort')}</span>
                  )}
                  <span className={`badge lvl-${v.lvl}`}>{v.lvl}</span>
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
