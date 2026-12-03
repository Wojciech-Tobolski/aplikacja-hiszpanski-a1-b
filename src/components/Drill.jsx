import { useMemo, useRef, useState } from 'react'
import { useI18n, TENSE_NAMES } from '../i18n.jsx'
import { VERBS, LEVELS } from '../data/index.js'
import { TENSES, IMP_PERSONS } from '../lib/conjugate.js'
import { STREAK_TO_KNOW, tenseStatus } from '../lib/progress.js'

const plain = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim().replace(/\s+/g, ' ')
const pick = (a) => a[Math.floor(Math.random() * a.length)]

function makeTask(levels, tenses, only) {
  const verbs = VERBS.filter((v) => levels.includes(v.lvl) && (!only || only.includes(v.inf)))
  for (let n = 0; n < 50; n++) {
    const v = pick(verbs.length ? verbs : VERBS)
    const tense = pick(tenses)
    const forms = v.conj[tense]
    if (!forms) continue
    const i = Math.floor(Math.random() * forms.length)
    // gustar ćwiczymy tylko w 3. osobie
    if (v.inf === 'gustar' && i !== 2 && i !== 5) continue
    return { v, tense, i, answer: forms[i] }
  }
  return null
}

export default function Drill({ progress, drillResult, preset, clearPreset, focusTenses }) {
  const { t, lang } = useI18n()
  const only = preset?.verbs || null
  const [levels, setLevels] = useState(preset ? LEVELS : ['A1', 'A2'])
  const startTenses = preset?.tenses || (preset?.tense ? [preset.tense] : focusTenses?.length ? focusTenses : ['presente'])
  const [tenses, setTenses] = useState(startTenses)
  const [task, setTask] = useState(() => makeTask(preset ? LEVELS : ['A1', 'A2'], startTenses, only))
  const [value, setValue] = useState('')
  const [result, setResult] = useState(null)
  const [wasKnown, setWasKnown] = useState(false)
  const input = useRef(null)

  const persons = t('persons')
  const availableTenses = useMemo(() => TENSES, [])

  function toggle(list, setList, item) {
    const next = list.includes(item) ? list.filter((x) => x !== item) : [...list, item]
    if (next.length) setList(next)
    return next.length ? next : list
  }

  function next(lv = levels, ts = tenses) {
    setTask(makeTask(lv, ts, only))
    setValue('')
    setResult(null)
    setTimeout(() => input.current?.focus(), 0)
  }

  function check(e) {
    e.preventDefault()
    if (result) return next()
    const given = value.trim().toLowerCase().replace(/\s+/g, ' ')
    const ans = task.answer.toLowerCase()
    const r = given === ans ? 'ok' : plain(given) === plain(ans) ? 'almost' : 'wrong'
    setResult(r)
    setWasKnown(tenseStatus(progress, task.v.inf, task.tense) === 'known')
    drillResult(task.v.inf, task.tense, r === 'ok')
  }

  const isImp = task?.tense.startsWith('imperativo')
  const personLabel = task ? (isImp ? IMP_PERSONS : persons)[task.i] : ''

  return (
    <section>
      <div className="card">
        {only && (
          <p className="small">
            <span className="badge warn">{t('onlyGroup', only.length)}</span>{' '}
            <button className="link" onClick={clearPreset}>{t('allVerbs')}</button>
          </p>
        )}
        <p className="small"><b>{t('tensesToPractice')}</b></p>
        <div className="chips">
          {LEVELS.map((l) => (
            <button key={l} className={`chip ${levels.includes(l) ? 'on' : ''}`} onClick={() => next(toggle(levels, setLevels, l), tenses)}>{l}</button>
          ))}
        </div>
        <div className="chips">
          {availableTenses.map(({ id }) => (
            <button key={id} className={`chip ${tenses.includes(id) ? 'on' : ''}`} onClick={() => next(levels, toggle(tenses, setTenses, id))}>
              {TENSE_NAMES[id].es}
            </button>
          ))}
        </div>
      </div>

      {task && (
        <form className="card drill" onSubmit={check}>
          <p className="muted small">{TENSE_NAMES[task.tense].es}{lang === 'pl' ? ` · ${TENSE_NAMES[task.tense].pl}` : ''}</p>
          <p className="front">{task.v.inf} <span className="muted small">({task.v.pl})</span></p>
          <p className="person">{personLabel}</p>
          <input
            ref={input}
            autoFocus
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck="false"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            readOnly={Boolean(result)}
            className={result || ''}
          />
          <div className="accents">
            {['á', 'é', 'í', 'ó', 'ú', 'ñ', 'ü'].map((ch) => (
              <button type="button" key={ch} onClick={() => { setValue(value + ch); input.current?.focus() }}>{ch}</button>
            ))}
          </div>
          {result === 'ok' && <p className="good-text">{t('correct')}</p>}
          {result === 'almost' && <p className="warn-text">{t('almost')} <b>{task.answer}</b></p>}
          {result === 'wrong' && <p className="bad-text">{t('wrong')} <b>{task.answer}</b></p>}
          {result && task && (() => {
            const n = progress.streak?.[`${task.v.inf}|${task.tense}`] || 0
            const done = !wasKnown && tenseStatus(progress, task.v.inf, task.tense) === 'known'
            return done ? <p className="good-text">✓ {t('tenseDone')}</p> : tenseStatus(progress, task.v.inf, task.tense) !== 'known' && <p className="muted small">{t('streakInfo', Math.min(n, STREAK_TO_KNOW), STREAK_TO_KNOW)}</p>
          })()}
          <button className="primary">{result ? t('next') : t('check')}</button>
          <p className="muted small">{t('score')}: {progress.drill.ok}/{progress.drill.total}</p>
        </form>
      )}
    </section>
  )
}
