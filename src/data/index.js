import verbs from './verbs.json'
import { conjugate } from '../lib/conjugate.js'

export const LEVELS = ['A1', 'A2', 'B1', 'B2']
export const VERBS = verbs.map((v) => ({ ...v, conj: conjugate(v) }))
export const BY_INF = Object.fromEntries(VERBS.map((v) => [v.inf, v]))
export { CATEGORIES } from './categories.js'
