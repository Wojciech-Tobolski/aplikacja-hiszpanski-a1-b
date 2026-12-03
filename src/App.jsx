import { useRef, useState } from 'react'
import { useI18n, LangSwitch } from './i18n.jsx'
import { ThemeToggle } from './theme.jsx'
import { useAuth } from './lib/auth.jsx'
import { useProgress } from './lib/progress.js'
import Login from './components/Login.jsx'
import VerbList from './components/VerbList.jsx'
import VerbDetail from './components/VerbDetail.jsx'
import Flashcards from './components/Flashcards.jsx'
import Drill from './components/Drill.jsx'
import Irregular from './components/Irregular.jsx'
import Lessons from './components/Lessons.jsx'

const DEV_USER = { id: 'dev', email: 'dev@localhost' }

export default function App() {
  const { t } = useI18n()
  const auth = useAuth()
  // Bez skonfigurowanego Supabase podgląd działa tylko lokalnie (npm run dev).
  const devBypass = import.meta.env.DEV && (!auth.configured || import.meta.env.VITE_DEV_NOAUTH === '1')
  const user = auth.user ?? (devBypass ? DEV_USER : null)
  const progressApi = useProgress(user)
  const [tab, setTab] = useState('lessons')
  const [lessonId, setLessonId] = useState(null)
  const [cardsPreset, setCardsPreset] = useState(null)
  const [verb, setVerb] = useState(null)
  const [group, setGroup] = useState(null)
  const [preset, setPreset] = useState(null)
  const [draft, setDraft] = useState(null)

  const go = (id) => {
    setTab(id)
    setVerb(null)
    if (id !== 'irregular') setGroup(null)
    window.scrollTo(0, 0)
  }
  const scrollRef = useRef(0)
  const openVerb = (v) => {
    scrollRef.current = window.scrollY
    setVerb(v)
    window.scrollTo(0, 0)
  }
  const back = () => {
    setVerb(null)
    setTimeout(() => window.scrollTo(0, scrollRef.current), 0)
  }

  if (auth.loading) return <div className="center muted">…</div>
  if (!user) return <Login />

  const tabs = [
    ['lessons', '🎯', t('tabLessons')],
    ['verbs', '📚', t('tabVerbs')],
    ['irregular', '🔀', t('tabIrregular')],
    ['cards', '🃏', t('tabCards')],
    ['drill', '✍️', t('tabDrill')],
  ]

  return (
    <div className="app">
      <header className="topbar">
        <h1 className="brand" onClick={() => go('lessons')}><span className="logo">Ñ</span>{t('appName')}</h1>
        <div className="topbar-right">
          <ThemeToggle />
          <LangSwitch />
          {auth.user && (
            <button className="icon-btn" onClick={auth.signOut} title={`${t('logout')} (${auth.user.email})`} aria-label={t('logout')}>
              ⎋
            </button>
          )}
        </div>
      </header>
      <main>
        {verb && (
          <VerbDetail verb={verb} {...progressApi} onBack={back} onGroup={(id) => { setVerb(null); setGroup(id); setTab('irregular'); window.scrollTo(0, 0) }} />
        )}
        <div hidden={Boolean(verb)}>
            {tab === 'lessons' && (
              <Lessons
                {...progressApi}
                lessonId={lessonId}
                setLessonId={(id) => { setLessonId(id); window.scrollTo(0, 0) }}
                onOpenVerb={openVerb}
                onCards={(verbs) => { setCardsPreset({ verbs, key: Date.now() }); go('cards') }}
                onDrill={(verbs, tenses) => { setPreset({ verbs, tenses, key: Date.now() }); go('drill') }}
                draft={draft}
                clearDraft={() => setDraft(null)}
              />
            )}
            {tab === 'verbs' && <VerbList onOpen={openVerb} {...progressApi} onDrill={(verbs, tenses) => { setPreset({ verbs, tenses, key: Date.now() }); go('drill') }} onSaveLesson={(verbs, tenses) => { setLessonId(null); setDraft({ verbs, tenses }); go('lessons') }} />}
            {tab === 'irregular' && (
              <Irregular
                group={group}
                setGroup={(id) => { setGroup(id); window.scrollTo(0, 0) }}
                onOpenVerb={openVerb}
                onPractice={(verbs, tense) => { setPreset({ verbs, tense, key: Date.now() }); go('drill') }}
              />
            )}
            {tab === 'cards' && <Flashcards key={cardsPreset?.key || 'cards'} {...progressApi} preset={cardsPreset} clearPreset={() => setCardsPreset(null)} />}
            {tab === 'drill' && <Drill key={preset?.key || 'drill'} {...progressApi} preset={preset} clearPreset={() => setPreset(null)} />}
        </div>
      </main>
      <nav className="bottom-nav">
        {tabs.map(([id, icon, label]) => (
          <button key={id} className={tab === id ? 'active' : ''} onClick={() => go(id)}>
            <span className="icon">{icon}</span>
            <span>{label}</span>
          </button>
        ))}
      </nav>
      <footer className="muted small">{progressApi.sync.state === 'ok' ? t('syncOk') : progressApi.sync.state === 'error' ? t('syncErr', progressApi.sync.message) : t('syncOff')}</footer>
    </div>
  )
}
