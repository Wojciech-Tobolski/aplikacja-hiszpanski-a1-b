import { useMemo, useState } from 'react'
import { useI18n, TENSE_NAMES } from '../i18n.jsx'
import { BY_INF, VERBS, CATEGORIES, LEVELS } from '../data/index.js'
import { LESSONS, getLesson } from '../data/lessons.js'
import { TENSE_GUIDE } from '../data/irregular.js'
import { TENSES } from '../lib/conjugate.js'
import { statusFor } from '../lib/progress.js'
import { STATUS_ICON } from './StatusPicker.jsx'

const NEXT = { new: 'learning', learning: 'known', known: 'new' }
const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
const ORDER = TENSES.map((x) => x.id)

function lessonTitle(l, lang, t) {
  if (l.custom) return `⭐ ${l.name}`
  return `${CATEGORIES[l.cat].icon} ${CATEGORIES[l.cat][lang]}${l.part ? ` (${t('lessonN', l.part)})` : ''}`
}
const tenseList = (l) => l.tenses.map((x) => TENSE_NAMES[x].es).join(', ')

function Bar({ progress, lesson }) {
  const st = lesson.verbs.filter((v) => BY_INF[v]).map((v) => statusFor(progress, BY_INF[v], lesson.tenses))
  const known = st.filter((s) => s === 'known').length
  const learning = st.filter((s) => s === 'learning').length
  const pct = (n) => `${(100 * n) / Math.max(st.length, 1)}%`
  return (
    <div className="stack-bar thin">
      <div className="seg known" style={{ width: pct(known) }} />
      <div className="seg learning" style={{ width: pct(learning) }} />
    </div>
  )
}

function TenseChips({ value, onChange }) {
  const toggle = (id) => {
    const next = value.includes(id) ? value.filter((x) => x !== id) : ORDER.filter((x) => x === id || value.includes(x))
    if (next.length) onChange(next)
  }
  return (
    <div className="chips">
      {TENSES.map(({ id, level }) => (
        <button key={id} type="button" className={`chip ${value.includes(id) ? 'on' : ''}`} onClick={() => toggle(id)}>
          {TENSE_NAMES[id].es} <span className="muted">{level}</span>
        </button>
      ))}
    </div>
  )
}

// Tworzenie i edycja własnej lekcji.
function LessonEditor({ initial, onSave, onCancel, onDelete }) {
  const { t } = useI18n()
  const [name, setName] = useState(initial?.name || '')
  const [tenses, setTenses] = useState(initial?.tenses || ['presente'])
  const [verbs, setVerbs] = useState(initial?.verbs || [])
  const [q, setQ] = useState('')
  const hits = useMemo(() => {
    const nq = norm(q.trim())
    if (!nq) return []
    return VERBS.filter((v) => !verbs.includes(v.inf) && (norm(v.inf).includes(nq) || norm(v.pl).includes(nq))).slice(0, 8)
  }, [q, verbs])
  const ok = name.trim() && verbs.length && tenses.length

  return (
    <section>
      <button className="link" onClick={onCancel}>{t('back')}</button>
      <div className="card editor">
        <h2>{initial?.id ? t('editLesson') : t('newLesson')}</h2>
        <label className="small"><b>{t('lessonName')}</b>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder={t('lessonNamePh')} />
        </label>
        <p className="small"><b>{t('lessonTenses')}</b></p>
        <TenseChips value={tenses} onChange={setTenses} />
        <p className="small"><b>{t('lessonVerbs')} ({verbs.length})</b></p>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('addVerbPh')} />
        {hits.length > 0 && (
          <ul className="hit-list">
            {hits.map((v) => (
              <li key={v.inf}>
                <button type="button" onClick={() => { setVerbs([...verbs, v.inf]); setQ('') }}>
                  ＋ <b>{v.inf}</b> <span className="muted">{v.pl}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className="chips">
          {verbs.map((inf) => (
            <button key={inf} type="button" className="chip on" onClick={() => setVerbs(verbs.filter((x) => x !== inf))}>{inf} ✕</button>
          ))}
        </div>
        {!verbs.length && <p className="muted small">{t('noVerbsYet')}</p>}
        <div className="row wrap">
          <button className="primary" disabled={!ok} onClick={() => onSave({ id: initial?.id || `c-${Date.now()}`, name: name.trim(), tenses, verbs })}>
            💾 {t('save')}
          </button>
          {onDelete && <button className="bad" onClick={onDelete}>🗑 {t('delete')}</button>}
        </div>
      </div>
    </section>
  )
}

export default function Lessons({
  progress, setTenses, setCurrentLesson, onOpenVerb, onCards, onDrill, lessonId, setLessonId,
  saveCustomLesson, deleteCustomLesson, setLessonTenses, draft, clearDraft,
}) {
  const { t, lang } = useI18n()
  const current = getLesson(progress.currentLesson, progress)
  const [lvl, setLvl] = useState(() => (current?.custom ? 'mine' : current?.lvl) || 'A1')
  const [editing, setEditing] = useState(null) // null | 'new' | lesson
  const [confirmDel, setConfirmDel] = useState(false)
  const lesson = getLesson(lessonId, progress)
  const custom = progress.customLessons || []

  // Szkic z listy czasowników („Zapisz jako lekcję”).
  if (draft || editing) {
    const initial = editing && editing !== 'new' ? editing : draft ? { ...draft, id: undefined } : null
    const close = () => { setEditing(null); clearDraft?.() }
    return (
      <LessonEditor
        initial={initial?.name || initial?.verbs ? initial : null}
        onCancel={close}
        onSave={(l) => { saveCustomLesson(l); close(); setLvl('mine'); setLessonId(l.id) }}
        onDelete={editing && editing !== 'new' ? () => { deleteCustomLesson(editing.id); close(); setLessonId(null) } : null}
      />
    )
  }

  if (lesson) {
    const guides = lesson.tenses.map((id) => TENSE_GUIDE.find((g) => g.id === id)).filter(Boolean)
    const isCur = progress.currentLesson === lesson.id
    return (
      <section>
        <button className="link" onClick={() => setLessonId(null)}>{t('back')}</button>
        <div className="card group-head">
          <p className="muted small">
            {lesson.custom ? t('myLessons') : <><span className={`badge lvl-${lesson.lvl}`}>{lesson.lvl}</span> {t('tabLessons')}</>}
          </p>
          <h2>{lessonTitle(lesson, lang, t)}</h2>
          <Bar progress={progress} lesson={lesson} />
          <div className="row wrap">
            <button className={isCur ? 'good' : 'primary'} onClick={() => setCurrentLesson(isCur ? null : lesson.id)}>
              {isCur ? `✓ ${t('isCurrent')}` : `🎯 ${t('setCurrent')}`}
            </button>
            {lesson.custom && <button onClick={() => setEditing(lesson)}>✏️ {t('editLesson')}</button>}
          </div>
        </div>
        <div className="card">
          <p className="small"><b>{t('lessonTenses')}</b></p>
          <TenseChips
            value={lesson.tenses}
            onChange={(ts) => (lesson.custom ? saveCustomLesson({ id: lesson.id, name: lesson.name, verbs: lesson.verbs, tenses: ts }) : setLessonTenses(lesson.id, ts))}
          />
          {guides.length === 1 && <ul className="small">{guides[0][lang].use.map((u) => <li key={u}>{u}</li>)}</ul>}
          <div className="row wrap">
            <button className="primary" onClick={() => onCards(lesson.verbs)}>🃏 {t('lessonCards')}</button>
            <button className="primary" onClick={() => onDrill(lesson.verbs, lesson.tenses)}>✍️ {t('lessonDrill')}</button>
          </div>
        </div>
        <h3 className="section-title">{t('lessonVerbs')}</h3>
        <p className="muted small">{t('lessonTenseHint', tenseList(lesson))}</p>
        <ul className="verb-list">
          {lesson.verbs.filter((inf) => BY_INF[inf]).map((inf) => {
            const v = BY_INF[inf]
            const s = statusFor(progress, v, lesson.tenses)
            return (
              <li key={inf} className="verb-row">
                <button className={`st-dot st-${s}`} aria-label={t(`st_${s}`)} onClick={() => setTenses(inf, lesson.tenses.filter((x) => v.conj[x]), NEXT[s])}>{STATUS_ICON[s]}</button>
                <button className="verb-open" onClick={() => onOpenVerb(v)}>
                  <span className="inf">{inf}</span>
                  <span className="pl">{lesson.tenses.length === 1 ? v.conj[lesson.tenses[0]]?.[0] ?? v.pl : v.pl}</span>
                  <span className="badges" />
                </button>
              </li>
            )
          })}
        </ul>
        {lesson.custom && (
          confirmDel ? (
            <div className="row wrap">
              <button className="bad" onClick={() => { deleteCustomLesson(lesson.id); setConfirmDel(false); setLessonId(null) }}>🗑 {t('confirmDelete')}</button>
              <button onClick={() => setConfirmDel(false)}>{t('cancel')}</button>
            </div>
          ) : (
            <button className="link" onClick={() => setConfirmDel(true)}>🗑 {t('delete')}</button>
          )
        )}
      </section>
    )
  }

  const list = lvl === 'mine' ? custom.map((l) => getLesson(l.id, progress)) : LESSONS.filter((l) => l.lvl === lvl).map((l) => getLesson(l.id, progress))
  return (
    <section>
      <div className="card now-card">
        <p className="muted small">{t('nowLearning')}</p>
        {current ? (
          <>
            <h2>{lessonTitle(current, lang, t)} {!current.custom && <span className={`badge lvl-${current.lvl}`}>{current.lvl}</span>}</h2>
            <p className="small muted">{tenseList(current)} · {current.verbs.join(', ')}</p>
            <Bar progress={progress} lesson={current} />
            <button className="primary" onClick={() => setLessonId(current.id)}>▶ {t('continue')}</button>
          </>
        ) : (
          <p>{t('pickLesson')}</p>
        )}
      </div>
      <p className="muted small">{t('lessonsIntro')}</p>
      <div className="segmented">
        {LEVELS.map((l) => (
          <button key={l} className={lvl === l ? 'active' : ''} onClick={() => setLvl(l)}>{l}</button>
        ))}
        <button className={lvl === 'mine' ? 'active' : ''} onClick={() => setLvl('mine')}>⭐ {t('mine')}</button>
      </div>
      {lvl === 'mine' && (
        <>
          <button className="primary wide" onClick={() => setEditing('new')}>➕ {t('newLesson')}</button>
          {!custom.length && <p className="muted small">{t('myLessonsEmpty')}</p>}
        </>
      )}
      <div className="lesson-list">
        {list.map((l, i) => (
          <button key={l.id} className={`lesson-card ${progress.currentLesson === l.id ? 'current' : ''}`} onClick={() => setLessonId(l.id)}>
            <span className="lesson-num">{i + 1}</span>
            <span className="lesson-body">
              <span className="group-title">{lessonTitle(l, lang, t)}</span>
              <span className="muted small">{tenseList(l)} · {l.verbs.length}</span>
              <Bar progress={progress} lesson={l} />
            </span>
            {progress.currentLesson === l.id && <span className="badge ok">🎯</span>}
          </button>
        ))}
      </div>
    </section>
  )
}
