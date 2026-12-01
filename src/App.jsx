import { useState } from 'react'
import { useI18n, LangSwitch } from './i18n.jsx'
import { ThemeToggle } from './theme.jsx'
import { useAuth } from './lib/auth.jsx'
import { useProgress } from './lib/progress.js'
import Login from './components/Login.jsx'
import VerbList from './components/VerbList.jsx'
import VerbDetail from './components/VerbDetail.jsx'
import Flashcards from './components/Flashcards.jsx'
import Drill from './components/Drill.jsx'

const DEV_USER = { id: 'dev', email: 'dev@localhost' }

export default function App() {
  const { t } = useI18n()
  const auth = useAuth()
  // Bez skonfigurowanego Supabase podgląd działa tylko lokalnie (npm run dev).
  const devBypass = import.meta.env.DEV && (!auth.configured || import.meta.env.VITE_DEV_NOAUTH === '1')
  const user = auth.user ?? (devBypass ? DEV_USER : null)
  const progressApi = useProgress(user)
  const [tab, setTab] = useState('verbs')
  const [verb, setVerb] = useState(null)

  if (auth.loading) return <div className="center muted">…</div>
  if (!user) return <Login />

  const tabs = [
    ['verbs', t('tabVerbs')],
    ['cards', t('tabCards')],
    ['drill', t('tabDrill')],
    ['words', t('tabWords')],
  ]

  return (
    <div className="app">
      <header className="topbar">
        <h1 className="brand" onClick={() => { setTab('verbs'); setVerb(null) }}><span className="logo">Ñ</span>{t('appName')}</h1>
        <div className="topbar-right">
          <ThemeToggle />
          <LangSwitch />
          {auth.user && (
            <button className="link" onClick={auth.signOut} title={auth.user.email}>
              {t('logout')}
            </button>
          )}
        </div>
      </header>
      <nav className="tabs">
        {tabs.map(([id, label]) => (
          <button key={id} className={tab === id ? 'active' : ''} onClick={() => { setTab(id); setVerb(null) }}>
            {label}
          </button>
        ))}
      </nav>
      <main>
        {tab === 'verbs' && !verb && <VerbList onOpen={setVerb} progress={progressApi.progress} />}
        {tab === 'verbs' && verb && <VerbDetail verb={verb} onBack={() => setVerb(null)} />}
        {tab === 'cards' && <Flashcards {...progressApi} />}
        {tab === 'drill' && <Drill {...progressApi} />}
        {tab === 'words' && <p className="card muted">{t('soon')}</p>}
      </main>
      <footer className="muted small">{progressApi.synced ? t('syncOk') : t('syncOff')}</footer>
    </div>
  )
}
