// Sprawdza strukturę danych: pola, poziomy, kategorie, duplikaty, przykłady.
import { readFileSync } from 'node:fs'
import { CATEGORIES } from '../src/data/categories.js'

const verbs = JSON.parse(readFileSync(new URL('../src/data/verbs.json', import.meta.url)))
const LEVELS = ['A1', 'A2', 'B1', 'B2']
const errors = []
const seen = new Set()
for (const v of verbs) {
  const id = v.inf || '(brak inf)'
  if (!/^[a-záéíóúñü]+(se)?$/.test(v.inf || '')) errors.push(`${id}: niepoprawny bezokolicznik`)
  if (!/(ar|er|ir|ír)(se)?$/.test(v.inf || '')) errors.push(`${id}: nieznana koniugacja`)
  if (seen.has(v.inf)) errors.push(`${id}: duplikat`)
  seen.add(v.inf)
  if (!v.pl) errors.push(`${id}: brak tłumaczenia`)
  if (!LEVELS.includes(v.lvl)) errors.push(`${id}: zły poziom ${v.lvl}`)
  if (!CATEGORIES[v.cat]) errors.push(`${id}: nieznana kategoria ${v.cat}`)
  if (!Array.isArray(v.ex) || v.ex.length < 1) errors.push(`${id}: brak przykładu`)
  if (v.like && !verbs.some((m) => m.inf === v.like)) errors.push(`${id}: wzorzec ${v.like} nie istnieje`)
  for (const e of v.ex || []) if (!Array.isArray(e) || e.length !== 2 || !e[0] || !e[1]) errors.push(`${id}: zły przykład`)
}
if (errors.length) {
  console.error(errors.join('\n'))
  process.exit(1)
}
console.log(`Dane OK: ${verbs.length} czasowników.`)
