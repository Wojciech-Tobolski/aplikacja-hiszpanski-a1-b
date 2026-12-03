import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase } from './auth.jsx'
import { TENSES } from './conjugate.js'
import { LEVELS } from '../data/index.js'

// Postęp:
// {
//   tenses: { [inf]: { [tense]: 'learning' | 'known' } }   // postęp osobno dla każdego czasu
//   streak: { 'inf|tense': n }                              // poprawne odpowiedzi z rzędu w ćwiczeniach
//   cards:  { [inf]: { box, due } }                          // fiszki (znaczenie czasownika)
//   level:  'A1' | 'A2' | 'B1' | 'B2'                        // czasy do tego poziomu liczą się do "zaliczony"
//   drill:  { ok, total }, currentLesson, updatedAt
// }
// Trzymany lokalnie (działa offline) i synchronizowany z tabelą `progress` w Supabase.
const EMPTY = { tenses: {}, streak: {}, cards: {}, drill: { ok: 0, total: 0 }, updatedAt: 0 }
const DAY = 24 * 60 * 60 * 1000
const INTERVALS = [0, 1, 3, 7, 16, 35] // dni dla pudełek Leitnera
export const STREAK_TO_KNOW = 3
const TENSE_LEVEL = Object.fromEntries(TENSES.map((x) => [x.id, x.level]))

// Stary format miał jeden status na cały czasownik; przenosimy go na presente.
function migrate(p) {
  if (!p) return EMPTY
  const out = { ...EMPTY, ...p, tenses: { ...(p.tenses || {}) }, streak: p.streak || {} }
  if (p.status) {
    for (const [inf, s] of Object.entries(p.status)) {
      if (!out.tenses[inf] && (s === 'learning' || s === 'known')) out.tenses[inf] = { presente: s }
    }
    delete out.status
  }
  return out
}

const dirtyKey = (k) => `${k}:dirty`
// Brak internetu to nie błąd: zmiany czekają lokalnie i pójdą przy następnym zapisie.
const syncError = (error) =>
  /fetch|network/i.test(error.message || '') ? { state: 'local' } : { state: 'error', message: error.message }

export function useProgress(user) {
  const uid = user?.id ?? null
  const storageKey = uid ? `progress:${uid}` : null
  const [progress, setProgress] = useState(EMPTY)
  const [sync, setSync] = useState({ state: 'local' }) // local | ok | error
  const timer = useRef(null)
  const latest = useRef(EMPTY)

  const push = useCallback(
    async (data) => {
      if (!supabase || !uid) return
      const { error } = await supabase
        .from('progress')
        .upsert({ user_id: uid, data, updated_at: new Date().toISOString() })
      if (error) {
        setSync(syncError(error))
      } else {
        localStorage.removeItem(dirtyKey(storageKey))
        setSync({ state: 'ok' })
      }
    },
    [uid, storageKey],
  )

  useEffect(() => {
    if (!storageKey) return
    let cancelled = false
    const local = migrate(JSON.parse(localStorage.getItem(storageKey) || 'null'))
    latest.current = local
    setProgress(local)
    if (!supabase) return
    supabase
      .from('progress')
      .select('data')
      .eq('user_id', uid)
      .maybeSingle()
      .then(({ data, error }) => {
        if (cancelled) return
        if (error) return setSync(syncError(error))
        const remote = data?.data ? migrate(data.data) : null
        const cur = latest.current
        const dirty = localStorage.getItem(dirtyKey(storageKey))
        if (remote && !dirty && (remote.updatedAt || 0) > (cur.updatedAt || 0)) {
          latest.current = remote
          setProgress(remote)
          localStorage.setItem(storageKey, JSON.stringify(remote))
          setSync({ state: 'ok' })
        } else if (!remote || dirty || (cur.updatedAt || 0) > (remote.updatedAt || 0)) {
          // Lokalnie są zmiany, których nie ma w chmurze: wysyłamy je.
          push(cur)
        } else {
          setSync({ state: 'ok' })
        }
      })
    return () => {
      cancelled = true
    }
  }, [storageKey, uid, push])

  // Zamknięcie aplikacji na telefonie: wysyłamy zaległe zmiany od razu.
  useEffect(() => {
    if (!storageKey) return
    const flush = () => {
      if (timer.current && localStorage.getItem(dirtyKey(storageKey))) {
        clearTimeout(timer.current)
        timer.current = null
        push(latest.current)
      }
    }
    const onVis = () => document.visibilityState === 'hidden' && flush()
    document.addEventListener('visibilitychange', onVis)
    window.addEventListener('pagehide', flush)
    return () => {
      document.removeEventListener('visibilitychange', onVis)
      window.removeEventListener('pagehide', flush)
    }
  }, [storageKey, push])

  const update = useCallback(
    (fn) => {
      if (!storageKey) return
      const next = { ...fn(latest.current), updatedAt: Date.now() }
      latest.current = next
      setProgress(next)
      localStorage.setItem(storageKey, JSON.stringify(next))
      localStorage.setItem(dirtyKey(storageKey), '1')
      clearTimeout(timer.current)
      if (supabase) timer.current = setTimeout(() => { timer.current = null; push(next) }, 800)
    },
    [storageKey, push],
  )

  const level = progress.level || localStorage.getItem('maxLevel') || 'A2'

  // Ustaw status kilku czasów naraz ('new' kasuje postęp tych czasów).
  const setTenses = useCallback(
    (inf, tenses, status) =>
      update((p) => {
        const cur = { ...(p.tenses[inf] || {}) }
        const streak = { ...p.streak }
        for (const t of tenses) {
          if (status === 'new') delete cur[t]
          else cur[t] = status
          delete streak[`${inf}|${t}`]
        }
        const all = { ...p.tenses }
        if (Object.keys(cur).length) all[inf] = cur
        else delete all[inf]
        return { ...p, tenses: all, streak }
      }),
    [update],
  )
  const setTense = useCallback((inf, tense, status) => setTenses(inf, [tense], status), [setTenses])

  // Cały czasownik = wszystkie czasy do wybranego poziomu.
  const setStatus = useCallback(
    (verb, status) => setTenses(verb.inf, scopeTenses(verb, level), status),
    [setTenses, level],
  )

  // Wynik ćwiczenia: każda odpowiedź zaczyna naukę czasu, 3 poprawne z rzędu go zaliczają.
  const drillResult = useCallback(
    (inf, tense, ok) =>
      update((p) => {
        const key = `${inf}|${tense}`
        const n = ok ? (p.streak[key] || 0) + 1 : 0
        const cur = { ...(p.tenses[inf] || {}) }
        if (ok && n >= STREAK_TO_KNOW) cur[tense] = 'known'
        else if (!cur[tense]) cur[tense] = 'learning'
        return {
          ...p,
          tenses: { ...p.tenses, [inf]: cur },
          streak: { ...p.streak, [key]: n },
          drill: { ok: p.drill.ok + (ok ? 1 : 0), total: p.drill.total + 1 },
        }
      }),
    [update],
  )

  const rateCard = useCallback(
    (id, knew) =>
      update((p) => {
        const box = knew ? Math.min((p.cards[id]?.box ?? 0) + 1, INTERVALS.length - 1) : 0
        return { ...p, cards: { ...p.cards, [id]: { box, due: Date.now() + INTERVALS[box] * DAY } } }
      }),
    [update],
  )

  const setCurrentLesson = useCallback((id) => update((p) => ({ ...p, currentLesson: id })), [update])
  // Własne lekcje i wybrane czasy dla lekcji.
  const saveCustomLesson = useCallback(
    (lesson) =>
      update((p) => {
        const list = p.customLessons || []
        const i = list.findIndex((l) => l.id === lesson.id)
        return { ...p, customLessons: i < 0 ? [...list, lesson] : list.map((l) => (l.id === lesson.id ? lesson : l)) }
      }),
    [update],
  )
  const deleteCustomLesson = useCallback(
    (id) =>
      update((p) => ({
        ...p,
        customLessons: (p.customLessons || []).filter((l) => l.id !== id),
        currentLesson: p.currentLesson === id ? null : p.currentLesson,
      })),
    [update],
  )
  const setLessonTenses = useCallback(
    (id, tenses) => update((p) => ({ ...p, lessonTenses: { ...(p.lessonTenses || {}), [id]: tenses } })),
    [update],
  )
  const setFocusTenses = useCallback((ts) => update((p) => ({ ...p, focusTenses: ts })), [update])
  const setLevel = useCallback(
    (l) => {
      localStorage.setItem('maxLevel', l)
      update((p) => ({ ...p, level: l }))
    },
    [update],
  )

  return { progress, level, sync, synced: sync.state === 'ok', rateCard, drillResult, setStatus, setTense, setTenses, setCurrentLesson, setLevel, setFocusTenses, focusTenses: progress.focusTenses || [], saveCustomLesson, deleteCustomLesson, setLessonTenses }
}

export const isDue = (card) => !card || card.due <= Date.now()
export const isKnown = (card) => (card?.box ?? 0) >= 3
export const STATUSES = ['new', 'learning', 'known']

// Czasy, które ma czasownik, do danego poziomu włącznie.
export function scopeTenses(verb, level) {
  const max = LEVELS.indexOf(level)
  return TENSES.filter((x) => LEVELS.indexOf(x.level) <= max && verb.conj[x.id]).map((x) => x.id)
}

export const tenseStatus = (progress, inf, tense) => progress.tenses?.[inf]?.[tense] || 'new'

// Status czasownika: dla jednego czasu albo dla wszystkich czasów do poziomu.
export function getStatus(progress, verb, level, tense) {
  if (tense) return tenseStatus(progress, verb.inf, tense)
  const ts = scopeTenses(verb, level)
  const st = ts.map((t) => tenseStatus(progress, verb.inf, t))
  if (st.length && st.every((s) => s === 'known')) return 'known'
  if (st.some((s) => s !== 'new')) return 'learning'
  return 'new'
}

// Status dla wybranych czasów (zaliczony, gdy wszystkie wybrane są zaliczone).
export function statusFor(progress, verb, tenses) {
  const st = tenses.filter((t) => verb.conj[t]).map((t) => tenseStatus(progress, verb.inf, t))
  if (st.length && st.every((s) => s === 'known')) return 'known'
  if (st.some((s) => s !== 'new')) return 'learning'
  return 'new'
}

// Ile czasów do poziomu jest zaliczonych.
export function tenseCount(progress, verb, level) {
  const ts = scopeTenses(verb, level)
  return { known: ts.filter((t) => tenseStatus(progress, verb.inf, t) === 'known').length, total: ts.length }
}

export { TENSE_LEVEL }
