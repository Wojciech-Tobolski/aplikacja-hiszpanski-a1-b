// Silnik odmiany hiszpańskich czasowników.
// Odmiany regularne i zmiany ortograficzne liczone są automatycznie,
// nieregularności opisuje pole `irr` w danych czasownika.
// Wynik jest sprawdzany skryptem scripts/verify_conjugations.py
// względem niezależnej biblioteki verbecc.

export const PERSONS = ['yo', 'tú', 'él/ella/usted', 'nosotros', 'vosotros', 'ellos/ellas/ustedes']
export const REFL = ['me', 'te', 'se', 'nos', 'os', 'se']
export const IMP_PERSONS = ['tú', 'usted', 'nosotros', 'vosotros', 'ustedes']

export const TENSE_GROUPS = [
  { id: 'present', tenses: ['presente'] },
  { id: 'past', tenses: ['perfecto', 'indefinido', 'imperfecto'] },
  { id: 'future', tenses: ['futuro', 'condicional'] },
  { id: 'subj', tenses: ['subjuntivo', 'subjImperfecto'] },
  { id: 'imp', tenses: ['imperativo', 'imperativoNeg'] },
]

export const TENSES = [
  { id: 'presente', level: 'A1' },
  { id: 'perfecto', level: 'A2' },
  { id: 'indefinido', level: 'A2' },
  { id: 'imperfecto', level: 'A2' },
  { id: 'imperativo', level: 'A2' },
  { id: 'futuro', level: 'B1' },
  { id: 'condicional', level: 'B1' },
  { id: 'subjuntivo', level: 'B1' },
  { id: 'imperativoNeg', level: 'B1' },
  { id: 'subjImperfecto', level: 'B2' },
]

const END = {
  pres: {
    ar: ['o', 'as', 'a', 'amos', 'áis', 'an'],
    er: ['o', 'es', 'e', 'emos', 'éis', 'en'],
    ir: ['o', 'es', 'e', 'imos', 'ís', 'en'],
  },
  pret: {
    ar: ['é', 'aste', 'ó', 'amos', 'asteis', 'aron'],
    er: ['í', 'iste', 'ió', 'imos', 'isteis', 'ieron'],
  },
  strongPret: ['e', 'iste', 'o', 'imos', 'isteis', 'ieron'],
  imperf: {
    ar: ['aba', 'abas', 'aba', 'ábamos', 'abais', 'aban'],
    er: ['ía', 'ías', 'ía', 'íamos', 'íais', 'ían'],
  },
  fut: ['é', 'ás', 'á', 'emos', 'éis', 'án'],
  cond: ['ía', 'ías', 'ía', 'íamos', 'íais', 'ían'],
  subj: {
    ar: ['e', 'es', 'e', 'emos', 'éis', 'en'],
    er: ['a', 'as', 'a', 'amos', 'áis', 'an'],
  },
}

const HABER = ['he', 'has', 'ha', 'hemos', 'habéis', 'han']
const BOOT = [0, 1, 2, 5]
const ACCENT = { a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú' }
const UNACCENT = { á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u' }
const STRONG = 'aeoáéíóú'
const VOWELS = 'aeiouáéíóúü'

const isVowel = (c) => VOWELS.includes(c)
const stripAccents = (w) => w.replace(/[áéíóú]/g, (c) => UNACCENT[c])

// --- akcent przy dołączaniu zaimków (levántate, dámelo) -------------------
function nuclei(word) {
  // Zwraca listę [start, end) jąder sylabicznych.
  const w = word.toLowerCase()
  const res = []
  let i = 0
  while (i < w.length) {
    if (!isVowel(w[i]) || ((w[i] === 'u') && i > 0 && (w[i - 1] === 'q' || (w[i - 1] === 'g' && 'eiéí'.includes(w[i + 1] || ''))))) {
      i++
      continue
    }
    let j = i + 1
    while (j < w.length && isVowel(w[j])) {
      const prevStrong = STRONG.includes(w[j - 1])
      const curStrong = STRONG.includes(w[j])
      if (prevStrong && curStrong) break // hiat
      j++
    }
    res.push([i, j])
    i = j
  }
  return res
}

function stressedNucleus(word) {
  const n = nuclei(word)
  const acc = n.findIndex(([s, e]) => /[áéíóú]/.test(word.slice(s, e)))
  if (acc >= 0) return acc
  if (n.length < 2) return n.length - 1
  return /[aeiouns]$/.test(word) ? n.length - 2 : n.length - 1
}

function withAccentOn(word, idx) {
  const plain = stripAccents(word)
  const [s, e] = nuclei(plain)[idx]
  const seg = plain.slice(s, e)
  let pos = -1
  for (let k = 0; k < seg.length; k++) if ('aeo'.includes(seg[k])) pos = k
  if (pos < 0) pos = seg.length - 1
  const p = s + pos
  return plain.slice(0, p) + ACCENT[plain[p]] + plain.slice(p + 1)
}

export function attach(base, clitic) {
  const stressed = stressedNucleus(base)
  const plain = stripAccents(base) + clitic
  const natural = stressedNucleus(plain)
  return natural === stressed ? plain : withAccentOn(plain, stressed)
}

// --- pomocnicze -------------------------------------------------------------
function changeVowel(stem, from, to) {
  const i = stem.lastIndexOf(from)
  if (i < 0) return stem
  return stem.slice(0, i) + to + stem.slice(i + from.length)
}

function accentLastWeak(stem) {
  // enviar -> envío, continuar -> continúo, reunir -> reúno
  for (let i = stem.length - 1; i >= 0; i--) {
    if (stem[i] === 'i' || stem[i] === 'u') return stem.slice(0, i) + ACCENT[stem[i]] + stem.slice(i + 1)
  }
  return stem
}

function frontOrtho(stem) {
  // ortografia przed e: -car/-gar/-zar/-guar
  if (stem.endsWith('c')) return stem.slice(0, -1) + 'qu'
  if (stem.endsWith('gu')) return stem.slice(0, -2) + 'gü'
  if (stem.endsWith('g')) return stem + 'u'
  if (stem.endsWith('z')) return stem.slice(0, -1) + 'c'
  return stem
}

function backOrtho(stem, inf) {
  // ortografia przed a/o: -ger/-gir, -guir, -cer/-cir, -uir
  if (/(ger|gir)$/.test(inf)) return stem.slice(0, -1) + 'j'
  if (/guir$/.test(inf)) return stem.slice(0, -2) + 'g'
  if (/[aeiou]c(er|ir)$/.test(inf)) return stem.slice(0, -1) + 'zc'
  if (/[^aeiou]c(er|ir)$/.test(inf)) return stem.slice(0, -1) + 'z'
  if (/[^gq]uir$/.test(inf)) return stem + 'y'
  return stem
}

const WEAK = { 'e>ie': ['e', 'i'], 'o>ue': ['o', 'u'], 'e>i': ['e', 'i'] }
const STRONG_CHANGE = { 'e>ie': ['e', 'ie'], 'o>ue': ['o', 'ue'], 'u>ue': ['u', 'ue'], 'e>i': ['e', 'i'], 'i>ie': ['i', 'ie'] }

// --- główna funkcja -------------------------------------------------------
export function conjugate(verb) {
  const irr = verb.irr || {}
  const reflexive = verb.inf.endsWith('se')
  const inf = reflexive ? verb.inf.slice(0, -2) : verb.inf
  const cls = inf.slice(-2) // ar | er | ir
  const ir = cls === 'ir' || cls === 'ír'
  const ec = cls === 'ar' ? 'ar' : 'er'
  const stem = inf.slice(0, -2)
  const sc = irr.stem
  const strong = sc ? STRONG_CHANGE[sc] : null
  const weak = sc && ir ? WEAK[sc] : null
  const vowelStem = ec === 'er' && /[aeo]$/.test(stem)
  const uir = /[^gq]uir$/.test(inf)

  const strongStem = strong ? changeVowel(stem, strong[0], strong[1]) : stem
  const weakStem = weak ? changeVowel(stem, weak[0], weak[1]) : stem
  const bootStem = irr.stress ? accentLastWeak(stem) : strongStem

  // presente
  let pres = irr.pres
  if (!pres) {
    pres = END.pres[cls === 'ír' ? 'ir' : cls].map((e, i) => {
      let s = BOOT.includes(i) ? bootStem : stem
      if (i === 0) s = backOrtho(s, inf)
      else if (uir && BOOT.includes(i)) s = s + 'y'
      return s + e
    })
    if (irr.yo) pres[0] = irr.yo
  }

  // pretérito indefinido
  let pret = irr.pret
  if (!pret) {
    if (irr.pretStem) {
      const ps = irr.pretStem
      pret = END.strongPret.map((e, i) => (i === 5 && ps.endsWith('j') ? ps + 'eron' : ps + e))
    } else if (ec === 'ar') {
      pret = END.pret.ar.map((e, i) => (i === 0 ? frontOrtho(stem) : stem) + e)
    } else {
      pret = END.pret.er.map((e, i) => {
        if (i === 2 || i === 5) {
          if (vowelStem || uir) return stem + (i === 2 ? 'yó' : 'yeron')
          return weakStem + e
        }
        if (vowelStem && i !== 0) return stem + e.replace('i', 'í')
        return stem + e
      })
    }
  }

  // imperfecto
  const imperf = irr.imperf || END.imperf[ec].map((e) => stem + e)

  // futuro / condicional
  const futStem = irr.fut || inf.replace('ír', 'ir')
  const fut = END.fut.map((e) => futStem + e)
  const cond = END.cond.map((e) => futStem + e)

  // subjuntivo presente
  let subj = irr.subj
  if (!subj) {
    const yoStem = pres[0].replace(/o$/, '')
    const irregularYo = irr.yo != null || irr.pres != null
    subj = END.subj[ec].map((e, i) => {
      if (irr.subjStem) return irr.subjStem + e
      if (irregularYo) return yoStem + e
      const base = BOOT.includes(i) ? bootStem : weakStem
      return (ec === 'ar' ? frontOrtho(base) : backOrtho(base, inf)) + e
    })
  }

  let ger = null
  // -ñir, -llir, -ñer: po ñ/ll znika nieakcentowane i (riñó, gruñeron, riñendo)
  const palatal = (f) => f.replace(/(ñ|ll)i(e|ó)/g, '$1$2')
  if (/(ñ|ll)$/.test(stem) && ec === 'er') {
    pret = pret.map(palatal)
    if (!irr.ger) ger = null
  }

  // subjuntivo imperfecto (-ra) z 3. os. l.mn. indefinido
  const raBase = pret[5].replace(/ron$/, '')
  const subjImperf = ['ra', 'ras', 'ra', 'ramos', 'rais', 'ran'].map((e, i) =>
    i === 3 ? raBase.slice(0, -1) + ACCENT[raBase.slice(-1)] + e : raBase + e,
  )

  // formy nieosobowe
  if (!ger) ger = irr.ger
  if (!ger) {
    if (ec === 'ar') ger = stem + 'ando'
    else if (vowelStem || uir) ger = stem + 'yendo'
    else ger = weakStem + 'iendo'
    if (/(ñ|ll)$/.test(stem)) ger = palatal(ger)
  }
  let part = irr.part
  if (!part) {
    if (ec === 'ar') part = stem + 'ado'
    else if (vowelStem) part = stem + 'ído'
    else part = stem + 'ido'
  }

  // tryb rozkazujący
  const tu = irr.impTu || pres[2]
  const vos = irr.impVos || inf.slice(0, -1) + 'd'
  let imp = [tu, subj[2], irr.impNos || subj[3], vos, subj[5]]
  let impNeg = [subj[1], subj[2], subj[3], subj[4], subj[5]].map((f) => 'no ' + f)

  const perfecto = HABER.map((h) => h + ' ' + part)

  let forms = { presente: pres, indefinido: pret, imperfecto: imperf, futuro: fut, condicional: cond, subjuntivo: subj, subjImperfecto: subjImperf, perfecto }

  if (reflexive) {
    const pre = (arr) => arr.map((f, i) => REFL[i] + ' ' + f)
    forms = Object.fromEntries(Object.entries(forms).map(([k, v]) => [k, pre(v)]))
    const impClitic = ['te', 'se', 'nos', 'os', 'se']
    imp = imp && imp.map((f, i) => {
      if (i === 2) return attach(f.slice(0, -1), 'nos') // levantemos -> levantémonos
      if (i === 3) {
        if (inf === 'ir') return 'idos'
        const b = f.slice(0, -1)
        return (ir ? b.slice(0, -1) + 'í' : b) + 'os' // levantaos, vestíos
      }
      return attach(f, impClitic[i])
    })
    impNeg = impNeg && impNeg.map((f, i) => f.replace(/^no /, 'no ' + impClitic[i] + ' '))
    ger = attach(ger, 'se')
  }

  if (irr.noImp) {
    imp = null
    impNeg = null
  }

  return { ...forms, irregular: Boolean(verb.irr), imperativo: imp, imperativoNeg: impNeg, gerundio: ger, participio: part, reflexive }
}

// --- czasowniki pochodne: {"inf":"mantener","like":"tener"} --------------
// Kopiuje nieregularności wzorca i dokleja przedrostek (man-tengo, man-tuv-).
export function resolveIrr(verb, byInf) {
  if (!verb.like) return verb
  const model = byInf[verb.like]
  if (!model) throw new Error(`${verb.inf}: nieznany wzorzec ${verb.like}`)
  const base = resolveIrr(model, byInf)
  const strip = (s) => s.replace(/se$/, '')
  const prefix = strip(verb.inf).slice(0, strip(verb.inf).length - strip(base.inf).length)
  if (!strip(verb.inf).endsWith(strip(base.inf))) throw new Error(`${verb.inf} nie kończy się na ${base.inf}`)
  const add = (v) => (Array.isArray(v) ? v.map(add) : typeof v === 'string' ? prefix + v : v)
  const irr = {}
  for (const [k, v] of Object.entries(base.irr || {})) {
    irr[k] = k === 'stem' || typeof v === 'boolean' ? v : add(v)
  }
  // ten -> mantén, pon -> propón, ven -> convén (jednosylabowe na -n dostają akcent)
  if (prefix && base.irr?.impTu && /^[^aeiou]*[aeiou]n$/.test(base.irr.impTu)) irr.impTu = prefix + base.irr.impTu.replace(/([aeiou])n$/, (m, v) => ACCENT[v] + 'n')
  return { ...verb, irr: { ...irr, ...(verb.irr || {}) } }
}

// --- formy "jak gdyby regularne" do podświetlania nieregularności ---------
const MODELS = { ar: 'hablar', er: 'comer', ir: 'vivir', ír: 'vivir' }
export function regularForms(inf) {
  const reflexive = inf.endsWith('se')
  const bare = reflexive ? inf.slice(0, -2) : inf
  const model = MODELS[bare.slice(-2)]
  const c = conjugate({ inf: model + (reflexive ? 'se' : '') })
  const from = model.slice(0, -2)
  const to = bare.slice(0, -2)
  const sub = (f) => f.replace(new RegExp(`(^|\\s)${from}`), `$1${to}`)
  const out = {}
  for (const k of ['presente', 'indefinido', 'imperfecto', 'futuro', 'condicional', 'subjuntivo', 'subjImperfecto', 'perfecto']) out[k] = c[k].map(sub)
  out.participio = sub(c.participio)
  return out
}

// Dzieli formę na [przed, różnica, po] względem formy regularnej.
export function diffParts(form, regular) {
  if (!regular || form === regular) return [form, '', '']
  let a = 0
  while (a < form.length && form[a] === regular[a]) a++
  let b = 0
  while (b < form.length - a && b < regular.length - a && form[form.length - 1 - b] === regular[regular.length - 1 - b]) b++
  let end = form.length - b
  // tienes: podświetl całe "ie", nie tylko "i"
  if (/^[aeiouáéíóú]$/.test(form.slice(a, end))) {
    while (a > 0 && isVowel(form[a - 1])) a--
    while (end < form.length && isVowel(form[end])) end++
  }
  return [form.slice(0, a), form.slice(a, end), form.slice(end)]
}
