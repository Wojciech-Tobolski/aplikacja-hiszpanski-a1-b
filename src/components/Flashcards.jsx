import { useMemo, useState } from 'react'
import { useI18n } from '../i18n.jsx'
import { VERBS, CATEGORIES, LEVELS } from '../data/index.js'
import { isDue, isKnown, getStatus } from '../lib/progress.js'

const shuffle = (a) => [...a].sort(() => Math.random() - 0.5)

export default function Flashcards({ progress, level, rateCard, preset, clearPreset }) {
  const { t, lang } = useI18n()
  const [deck, setDeck] = useState(preset ? 'preset' : 'cat:basicos')
  const [dir, setDir] = useState('es')
  const [round, setRound] = useState(0)
  const [i, setI] = useState(0)
  const [flipped, setFlipped] = useState(false)

  const deckVerbs = useMemo(() => {
    if (deck === 'preset' && preset) return VERBS.filter((v) => preset.verbs.includes(v.inf))
    const [kind, val] = deck.split(':')
    if (kind === 'st') return VERBS.filter((v) => getStatus(progress, v, level) === val)
    return VERBS.filter((v) => (kind === 'cat' ? v.cat === val : v.lvl === val))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deck, round])

  // Talia na rundę: najpierw karty do powtórki, potem reszta.
  const queue = useMemo(() => {
    const due = deckVerbs.filter((v) => isDue(progress.cards[v.inf]))
    return shuffle(due.length ? due : deckVerbs).slice(0, 20)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deckVerbs, round])

  const known = deckVerbs.filter((v) => isKnown(progress.cards[v.inf])).length
  const card = queue[i]

  function answer(knew) {
    rateCard(card.inf, knew)
    setFlipped(false)
    setI(i + 1)
  }
  function reset(newDeck) {
    if (newDeck) setDeck(newDeck)
    setI(0)
    setFlipped(false)
    setRound((r) => r + 1)
  }

  return (
    <section>
      <div className="filters">
        <label className="small">{t('deck')}
          <select value={deck} onChange={(e) => reset(e.target.value)}>
            {preset && <option value="preset">🎯 {t('deckLesson')}</option>}
            <option value="st:new">○ {t('st_new')}</option>
            <option value="st:learning">… {t('st_learning')}</option>
            {Object.entries(CATEGORIES).map(([id, c]) => <option key={id} value={`cat:${id}`}>{c.icon} {c[lang]}</option>)}
            {LEVELS.map((l) => <option key={l} value={`lvl:${l}`}>{l}</option>)}
          </select>
        </label>
        <label className="small">{t('cardDir')}
          <select value={dir} onChange={(e) => setDir(e.target.value)}>
            <option value="es">{t('esToPl')}</option>
            <option value="pl">{t('plToEs')}</option>
          </select>
        </label>
      </div>
      <div className="progressbar"><div style={{ width: `${(100 * known) / Math.max(deckVerbs.length, 1)}%` }} /></div>
      <p className="muted small">{known}/{deckVerbs.length} {t('meaningKnown')}</p>

      {card ? (
        <div className={`flashcard card ${flipped ? 'flipped' : ''}`} onClick={() => setFlipped(true)}>
          <p className="muted small">{i + 1}/{queue.length}</p>
          <p className="front">{dir === 'es' ? card.inf : card.pl}</p>
          {flipped ? (
            <>
              <p className="back">{dir === 'es' ? card.pl : card.inf}</p>
              <p className="es small">{card.ex[0][0]}</p>
              <p className="muted small">{card.ex[0][1]}</p>
              <div className="row">
                <button className="bad" onClick={(e) => { e.stopPropagation(); answer(false) }}>{t('dontKnow')}</button>
                <button className="good" onClick={(e) => { e.stopPropagation(); answer(true) }}>{t('know')}</button>
              </div>
            </>
          ) : (
            <button className="primary">{t('flip')}</button>
          )}
        </div>
      ) : (
        <div className="card center">
          <p>{t('cardsDone')}</p>
          <button className="primary" onClick={() => reset()}>{t('restart')}</button>
        </div>
      )}
    </section>
  )
}
