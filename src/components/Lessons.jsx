import { useState } from 'react'
import { useI18n, TENSE_NAMES } from '../i18n.jsx'
import { BY_INF, CATEGORIES, LEVELS } from '../data/index.js'
import { LESSONS, LESSON_BY_ID } from '../data/lessons.js'
import { TENSE_GUIDE } from '../data/irregular.js'
import { tenseStatus } from '../lib/progress.js'
import { STATUS_ICON } from './StatusPicker.jsx'

const NEXT = { new: 'learning', learning: 'known', known: 'new' }

function lessonTitle(l, lang, t) {
  return `${CATEGORIES[l.cat].icon} ${CATEGORIES[l.cat][lang]}${l.part ? ` (${t('lessonN', l.part)})` : ''}`
}

function Bar({ progress, lesson }) {
  const known = lesson.verbs.filter((v) => tenseStatus(progress, v, lesson.tense) === 'known').length
  const learning = lesson.verbs.filter((v) => tenseStatus(progress, v, lesson.tense) === 'learning').length
  const pct = (n) => `${(100 * n) / lesson.verbs.length}%`
  return (
    <div className="stack-bar thin">
      <div className="seg known" style={{ width: pct(known) }} />
      <div className="seg learning" style={{ width: pct(learning) }} />
    </div>
  )
}

export default function Lessons({ progress, setTense, setCurrentLesson, onOpenVerb, onCards, onDrill, lessonId, setLessonId }) {
  const { t, lang } = useI18n()
  const [lvl, setLvl] = useState(() => LESSON_BY_ID[progress.currentLesson]?.lvl || 'A1')
  const current = LESSON_BY_ID[progress.currentLesson]
  const lesson = LESSON_BY_ID[lessonId]

  if (lesson) {
    const guide = TENSE_GUIDE.find((g) => g.id === lesson.tense)
    const isCur = progress.currentLesson === lesson.id
    return (
      <section>
        <button className="link" onClick={() => setLessonId(null)}>{t('back')}</button>
        <div className="card group-head">
          <p className="muted small"><span className={`badge lvl-${lesson.lvl}`}>{lesson.lvl}</span> {t('tabLessons')}</p>
          <h2>{lessonTitle(lesson, lang, t)}</h2>
          <Bar progress={progress} lesson={lesson} />
          <button className={isCur ? 'good' : 'primary'} onClick={() => setCurrentLesson(isCur ? null : lesson.id)}>
            {isCur ? `✓ ${t('isCurrent')}` : `🎯 ${t('setCurrent')}`}
          </button>
        </div>
        <div className="card">
          <p className="muted small">{t('focusTense')}</p>
          <h3>{TENSE_NAMES[lesson.tense].es}</h3>
          {lang === 'pl' && <p className="muted small">{TENSE_NAMES[lesson.tense].pl}</p>}
          {guide && <ul className="small">{guide[lang].use.map((u) => <li key={u}>{u}</li>)}</ul>}
          <div className="row wrap">
            <button className="primary" onClick={() => onCards(lesson.verbs)}>🃏 {t('lessonCards')}</button>
            <button className="primary" onClick={() => onDrill(lesson.verbs, lesson.tense)}>✍️ {t('lessonDrill')}</button>
          </div>
        </div>
        <h3 className="section-title">{t('lessonVerbs')}</h3>
        <p className="muted small">{t('lessonTenseHint', TENSE_NAMES[lesson.tense].es)}</p>
        <ul className="verb-list">
          {lesson.verbs.map((inf) => {
            const v = BY_INF[inf]
            const s = tenseStatus(progress, inf, lesson.tense)
            return (
              <li key={inf} className="verb-row">
                <button className={`st-dot st-${s}`} aria-label={t(`st_${s}`)} onClick={() => setTense(inf, lesson.tense, NEXT[s])}>{STATUS_ICON[s]}</button>
                <button className="verb-open" onClick={() => onOpenVerb(v)}>
                  <span className="inf">{inf}</span>
                  <span className="pl">{v.conj[lesson.tense]?.[0] ?? v.pl}</span>
                  <span className="badges" />
                </button>
              </li>
            )
          })}
        </ul>
      </section>
    )
  }

  return (
    <section>
      <div className="card now-card">
        <p className="muted small">{t('nowLearning')}</p>
        {current ? (
          <>
            <h2>{lessonTitle(current, lang, t)} <span className={`badge lvl-${current.lvl}`}>{current.lvl}</span></h2>
            <p className="small muted">{TENSE_NAMES[current.tense].es} · {current.verbs.join(', ')}</p>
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
      </div>
      <div className="lesson-list">
        {LESSONS.filter((l) => l.lvl === lvl).map((l, i) => (
          <button key={l.id} className={`lesson-card ${progress.currentLesson === l.id ? 'current' : ''}`} onClick={() => setLessonId(l.id)}>
            <span className="lesson-num">{i + 1}</span>
            <span className="lesson-body">
              <span className="group-title">{lessonTitle(l, lang, t)}</span>
              <span className="muted small">{TENSE_NAMES[l.tense].es} · {l.verbs.length}</span>
              <Bar progress={progress} lesson={l} />
            </span>
            {progress.currentLesson === l.id && <span className="badge ok">🎯</span>}
          </button>
        ))}
      </div>
    </section>
  )
}
