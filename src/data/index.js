import verbs from './verbs.json'
import { conjugate, resolveIrr, regularForms } from '../lib/conjugate.js'

export const LEVELS = ['A1', 'A2', 'B1', 'B2']
const RAW = Object.fromEntries(verbs.map((v) => [v.inf, v]))
export const VERBS = verbs.map((v) => {
  const full = resolveIrr(v, RAW)
  return { ...full, conj: conjugate(full), regular: regularForms(v.inf) }
})
export const BY_INF = Object.fromEntries(VERBS.map((v) => [v.inf, v]))
export { CATEGORIES } from './categories.js'
