import { useEffect, useState } from 'react'

const initial = () =>
  localStorage.getItem('theme') || (window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')

export function ThemeToggle() {
  const [theme, setTheme] = useState(initial)
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('theme', theme)
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#2a1f1a' : '#e8590c')
  }, [theme])
  const dark = theme === 'dark'
  return (
    <button
      className="theme-toggle"
      onClick={() => setTheme(dark ? 'light' : 'dark')}
      aria-label={dark ? 'Jasny motyw / Tema claro' : 'Ciemny motyw / Tema oscuro'}
      title={dark ? 'Jasny motyw / Tema claro' : 'Ciemny motyw / Tema oscuro'}
    >
      {dark ? '☀️' : '🌙'}
    </button>
  )
}
