import { VERBS, LEVELS, CATEGORIES } from './index.js'

// Każdy poziom ma swoje czasy; lekcje danego poziomu przechodzą przez nie po kolei.
export const LEVEL_TENSES = {
  A1: ['presente'],
  A2: ['perfecto', 'indefinido', 'imperfecto', 'imperativo'],
  B1: ['futuro', 'condicional', 'subjuntivo', 'imperativoNeg'],
  B2: ['subjImperfecto', 'subjuntivo', 'condicional', 'indefinido'],
}
const SIZE = 8

// Lekcja = ok. 8 czasowników z jednego działu i poziomu + jeden czas do przećwiczenia.
export const LESSONS = (() => {
  const out = []
  for (const lvl of LEVELS) {
    let n = 0
    for (const cat of Object.keys(CATEGORIES)) {
      const verbs = VERBS.filter((v) => v.lvl === lvl && v.cat === cat).map((v) => v.inf)
      if (!verbs.length) continue
      const chunks = []
      for (let i = 0; i < verbs.length; i += SIZE) chunks.push(verbs.slice(i, i + SIZE))
      // zbyt mała końcówka dołącza do poprzedniej lekcji
      if (chunks.length > 1 && chunks.at(-1).length < 4) chunks.at(-2).push(...chunks.pop())
      chunks.forEach((chunk, i) => {
        const tenses = LEVEL_TENSES[lvl]
        out.push({
          id: `${lvl}-${cat}-${i + 1}`,
          lvl,
          cat,
          part: chunks.length > 1 ? i + 1 : null,
          tense: tenses[n % tenses.length],
          verbs: chunk,
        })
        n++
      })
    }
  }
  return out
})()

export const LESSON_BY_ID = Object.fromEntries(LESSONS.map((l) => [l.id, l]))

// Lekcja gotowa albo własna, z czasami wybranymi przez użytkownika.
export function getLesson(id, progress) {
  const custom = (progress.customLessons || []).find((l) => l.id === id)
  const base = custom ? { ...custom, custom: true } : LESSON_BY_ID[id]
  if (!base) return null
  const chosen = progress.lessonTenses?.[id]
  const tenses = custom ? custom.tenses : chosen?.length ? chosen : [base.tense]
  return { ...base, tenses: tenses.length ? tenses : ['presente'] }
}
