import verbs from './verbs.json'
import { conjugate, resolveIrr, regularForms } from '../lib/conjugate.js'

export const LEVELS = ['A1', 'A2', 'B1', 'B2']
const RAW = Object.fromEntries(verbs.map((v) => [v.inf, v]))
// Zmiany tylko w pisowni (busqué, llegué, realicé, cojo, venzo, distingo) nie czynią czasownika nieregularnym.
const ortho = (f) =>
  f
    .replace(/gü([eé])/g, 'gu$1')
    .replace(/qu([eé])/g, 'c$1')
    .replace(/gu([eéoaáó])/g, 'g$1')
    .replace(/c([eé])/g, 'z$1')
    .replace(/z([oaáó])/g, 'c$1')
    .replace(/j([oaáó])/g, 'g$1')
const differs = (forms, reg) => Boolean(forms && reg) && forms.some((f, i) => ortho(f) !== ortho(reg[i]))

// Czasy, w których czasownik jest naprawdę nieregularny.
function irregularTenses(v) {
  const { conj: c, regular: r } = v
  const out = ['presente', 'perfecto', 'indefinido', 'imperfecto', 'futuro', 'condicional', 'subjuntivo', 'subjImperfecto'].filter((t) =>
    t === 'perfecto' ? c.participio && ortho(c.participio) !== ortho(r.participio) : differs(c[t], r[t]),
  )
  if (c.imperativo && (out.includes('presente') || out.includes('subjuntivo') || v.irr?.impTu || v.irr?.impNos)) out.push('imperativo')
  if (c.imperativoNeg && out.includes('subjuntivo')) out.push('imperativoNeg')
  return out
}

export const VERBS = verbs.map((v) => {
  const full = resolveIrr(v, RAW)
  const verb = { ...full, conj: conjugate(full), regular: regularForms(v.inf) }
  verb.irrTenses = irregularTenses(verb)
  return verb
})
export const BY_INF = Object.fromEntries(VERBS.map((v) => [v.inf, v]))
export { CATEGORIES } from './categories.js'
