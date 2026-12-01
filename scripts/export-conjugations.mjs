// Zapisuje odmiany wygenerowane przez silnik do build/conjugations.json,
// żeby skrypt Pythona mógł je porównać z biblioteką verbecc.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { conjugate, resolveIrr } from '../src/lib/conjugate.js'

const verbs = JSON.parse(readFileSync(new URL('../src/data/verbs.json', import.meta.url)))
const raw = Object.fromEntries(verbs.map((v) => [v.inf, v]))
const out = Object.fromEntries(verbs.map((v) => [v.inf, conjugate(resolveIrr(v, raw))]))
mkdirSync(new URL('../build/', import.meta.url), { recursive: true })
writeFileSync(new URL('../build/conjugations.json', import.meta.url), JSON.stringify(out, null, 1))
console.log(`Wyeksportowano odmiany ${verbs.length} czasowników.`)
