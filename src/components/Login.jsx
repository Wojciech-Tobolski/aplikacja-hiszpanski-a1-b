import { useState } from 'react'
import { useI18n, LangSwitch } from '../i18n.jsx'
import { useAuth } from '../lib/auth.jsx'
import { ThemeToggle } from '../theme.jsx'

export default function Login() {
  const { t } = useI18n()
  const { signIn, configured } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(false)
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError(false)
    const { error } = await signIn(email.trim(), password)
    setBusy(false)
    if (error) setError(true)
  }

  return (
    <div className="login">
      <div className="login-box card">
        <div className="login-head">
          <img src={`${import.meta.env.BASE_URL}icon.svg`} alt="" width="56" height="56" />
          <div className="topbar-right"><ThemeToggle /><LangSwitch /></div>
        </div>
        <h1>{t('appName')}</h1>
        <p className="muted">¡Hola! 👋</p>
        {!configured ? (
          <p className="error">{t('notConfigured')}</p>
        ) : (
          <form onSubmit={submit}>
            <label>
              {t('email')}
              <input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </label>
            <label>
              {t('password')}
              <input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </label>
            {error && <p className="error">{t('loginError')}</p>}
            <button className="primary" disabled={busy}>{t('login')}</button>
          </form>
        )}
        <p className="muted small">{t('loginHint')}</p>
      </div>
    </div>
  )
}
