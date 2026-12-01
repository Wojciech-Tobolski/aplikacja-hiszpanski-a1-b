import { useMemo, useState } from 'react'
import { useI18n } from '../i18n.jsx'
import { VERBS, LEVELS, CATEGORIES } from '../data/index.js'
import { isKnown } from '../lib/progress.js'

const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

export default function VerbList({ onOpen, progress }) {
  const { t, lang } = useI18n()
  const [q, setQ] = useState('')
  const [lvl, setLvl] = useState('')
  const [cat, setCat] = useState('')

  const list = useMemo(() => {
    const nq = norm(q.trim())
    return VERBS.filter(
      (v) => (!lvl || v.lvl === lvl) && (!cat || v.cat === cat) && (!nq || norm(v.inf).includes(nq) || norm(v.pl).includes(nq)),
    )
  }, [q, lvl, cat])

  return (
    <section>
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
      <p className="muted small">{t('verbsCount', list.length)}</p>
      <ul className="verb-list">
        {list.map((v) => (
          <li key={v.inf}>
            <button onClick={() => onOpen(v)}>
              <span className="inf">{v.inf}</span>
              <span className="pl">{v.pl}</span>
              <span className="badges">
                {isKnown(progress.cards[v.inf]) && <span className="badge ok">✓</span>}
                <span className={`badge lvl-${v.lvl}`}>{v.lvl}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
