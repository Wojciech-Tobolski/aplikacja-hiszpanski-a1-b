import { createContext, useContext, useEffect, useState } from 'react'

const STRINGS = {
  pl: {
    appName: 'Español A1–B2',
    login: 'Zaloguj się',
    logout: 'Wyloguj',
    email: 'E-mail',
    password: 'Hasło',
    loginError: 'Nieprawidłowy e-mail lub hasło.',
    loginHint: 'Dostęp tylko dla zaproszonych osób.',
    notConfigured: 'Logowanie nie jest jeszcze skonfigurowane (brak danych Supabase).',
    tabVerbs: 'Czasowniki',
    tabCards: 'Fiszki',
    tabDrill: 'Ćwiczenia',
    tabWords: 'Słówka',
    soon: 'Wkrótce: słówka tematyczne w małych grupach.',
    search: 'Szukaj (hiszpański lub polski)…',
    allLevels: 'Wszystkie poziomy',
    allCats: 'Wszystkie działy',
    verbsCount: (n) => `${n} czasowników`,
    back: '← Wróć',
    examples: 'Przykłady',
    gerund: 'Gerundio (imiesłów)',
    participle: 'Participio (imiesłów bierny)',
    irregular: 'nieregularny',
    reflexive: 'zwrotny',
    flip: 'Pokaż odpowiedź',
    know: 'Umiem',
    dontKnow: 'Jeszcze nie',
    cardsDone: 'Wszystko powtórzone w tym zestawie!',
    restart: 'Jeszcze raz',
    deck: 'Zestaw',
    cardDir: 'Kierunek',
    esToPl: 'hiszpański → polski',
    plToEs: 'polski → hiszpański',
    known: 'umiem',
    conjugate: 'Odmień',
    check: 'Sprawdź',
    next: 'Dalej',
    correct: 'Dobrze!',
    almost: 'Prawie! Uważaj na akcent:',
    wrong: 'Poprawna odpowiedź:',
    tensesToPractice: 'Czasy do ćwiczenia',
    score: 'Wynik',
    syncOk: 'Postęp zapisany',
    syncOff: 'Postęp zapisany na tym urządzeniu',
    persons: ['yo', 'tú', 'él/ella/usted', 'nosotros', 'vosotros', 'ellos/ellas/ustedes'],
  },
  es: {
    appName: 'Español A1–B2',
    login: 'Iniciar sesión',
    logout: 'Cerrar sesión',
    email: 'Correo electrónico',
    password: 'Contraseña',
    loginError: 'Correo o contraseña incorrectos.',
    loginHint: 'Acceso solo para personas invitadas.',
    notConfigured: 'El inicio de sesión aún no está configurado (faltan datos de Supabase).',
    tabVerbs: 'Verbos',
    tabCards: 'Tarjetas',
    tabDrill: 'Ejercicios',
    tabWords: 'Vocabulario',
    soon: 'Próximamente: vocabulario temático en grupos pequeños.',
    search: 'Buscar (español o polaco)…',
    allLevels: 'Todos los niveles',
    allCats: 'Todas las categorías',
    verbsCount: (n) => `${n} verbos`,
    back: '← Volver',
    examples: 'Ejemplos',
    gerund: 'Gerundio',
    participle: 'Participio',
    irregular: 'irregular',
    reflexive: 'reflexivo',
    flip: 'Mostrar respuesta',
    know: 'Lo sé',
    dontKnow: 'Todavía no',
    cardsDone: '¡Has repasado todo este grupo!',
    restart: 'Otra vez',
    deck: 'Grupo',
    cardDir: 'Dirección',
    esToPl: 'español → polaco',
    plToEs: 'polaco → español',
    known: 'sabidos',
    conjugate: 'Conjuga',
    check: 'Comprobar',
    next: 'Siguiente',
    correct: '¡Correcto!',
    almost: '¡Casi! Cuidado con la tilde:',
    wrong: 'La respuesta correcta es:',
    tensesToPractice: 'Tiempos para practicar',
    score: 'Resultado',
    syncOk: 'Progreso guardado',
    syncOff: 'Progreso guardado en este dispositivo',
    persons: ['yo', 'tú', 'él/ella/usted', 'nosotros', 'vosotros', 'ellos/ellas/ustedes'],
  },
}

export const TENSE_NAMES = {
  presente: { es: 'Presente', pl: 'czas teraźniejszy' },
  perfecto: { es: 'Pretérito perfecto', pl: 'przeszły złożony (he hablado)' },
  indefinido: { es: 'Pretérito indefinido', pl: 'przeszły prosty (hablé)' },
  imperfecto: { es: 'Pretérito imperfecto', pl: 'przeszły niedokonany (hablaba)' },
  imperativo: { es: 'Imperativo afirmativo', pl: 'tryb rozkazujący' },
  imperativoNeg: { es: 'Imperativo negativo', pl: 'zakaz (no hables)' },
  futuro: { es: 'Futuro simple', pl: 'czas przyszły' },
  condicional: { es: 'Condicional', pl: 'tryb przypuszczający' },
  subjuntivo: { es: 'Presente de subjuntivo', pl: 'subjuntivo teraźniejszy' },
  subjImperfecto: { es: 'Imperfecto de subjuntivo', pl: 'subjuntivo przeszły' },
}

const I18nContext = createContext(null)

export function I18nProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('lang') || 'pl')
  useEffect(() => {
    localStorage.setItem('lang', lang)
    document.documentElement.lang = lang
  }, [lang])
  const t = (key, ...args) => {
    const v = STRINGS[lang][key] ?? STRINGS.pl[key] ?? key
    return typeof v === 'function' ? v(...args) : v
  }
  return <I18nContext.Provider value={{ lang, setLang, t }}>{children}</I18nContext.Provider>
}

export const useI18n = () => useContext(I18nContext)

export function LangSwitch() {
  const { lang, setLang } = useI18n()
  return (
    <div className="lang-switch" role="group" aria-label="Język / Idioma">
      <button className={lang === 'pl' ? 'active' : ''} onClick={() => setLang('pl')}>PL</button>
      <button className={lang === 'es' ? 'active' : ''} onClick={() => setLang('es')}>ES</button>
    </div>
  )
}
