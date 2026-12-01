import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase } from './auth.jsx'

// Postęp: { cards: { [inf]: { box, due } }, drill: { ok, total } }
// Trzymany lokalnie (działa offline) i synchronizowany z tabelą `progress` w Supabase.
const EMPTY = { cards: {}, drill: { ok: 0, total: 0 }, updatedAt: 0 }
const DAY = 24 * 60 * 60 * 1000
const INTERVALS = [0, 1, 3, 7, 16, 35] // dni dla pudełek Leitnera

export function useProgress(user) {
  const storageKey = user ? `progress:${user.id}` : null
  const [progress, setProgress] = useState(EMPTY)
  const [synced, setSynced] = useState(false)
  const timer = useRef(null)

  useEffect(() => {
    if (!storageKey) return
    const local = JSON.parse(localStorage.getItem(storageKey) || 'null') || EMPTY
    setProgress(local)
    if (!supabase) return
    supabase
      .from('progress')
      .select('data')
      .eq('user_id', user.id)
      .maybeSingle()
      .then(({ data, error }) => {
        if (error) return
        const remote = data?.data
        if (remote && (remote.updatedAt || 0) > (local.updatedAt || 0)) {
          setProgress(remote)
          localStorage.setItem(storageKey, JSON.stringify(remote))
        }
        setSynced(true)
      })
  }, [storageKey, user])

  const update = useCallback(
    (fn) => {
      setProgress((prev) => {
        const next = { ...fn(prev), updatedAt: Date.now() }
        localStorage.setItem(storageKey, JSON.stringify(next))
        clearTimeout(timer.current)
        if (supabase) {
          timer.current = setTimeout(async () => {
            const { error } = await supabase
              .from('progress')
              .upsert({ user_id: user.id, data: next, updated_at: new Date().toISOString() })
            setSynced(!error)
          }, 1500)
        }
        return next
      })
    },
    [storageKey, user],
  )

  const rateCard = useCallback(
    (id, knew) =>
      update((p) => {
        const box = knew ? Math.min((p.cards[id]?.box ?? 0) + 1, INTERVALS.length - 1) : 0
        return { ...p, cards: { ...p.cards, [id]: { box, due: Date.now() + INTERVALS[box] * DAY } } }
      }),
    [update],
  )

  const recordDrill = useCallback(
    (ok) => update((p) => ({ ...p, drill: { ok: p.drill.ok + (ok ? 1 : 0), total: p.drill.total + 1 } })),
    [update],
  )

  return { progress, synced, rateCard, recordDrill }
}

export const isDue = (card) => !card || card.due <= Date.now()
export const isKnown = (card) => (card?.box ?? 0) >= 3
