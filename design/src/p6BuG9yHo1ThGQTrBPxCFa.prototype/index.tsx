import React, { useEffect, useState } from 'react'

import TitleScreen from '../ksFV7b8vmJpu4CKVbvA4Bn.frame'
import YourCards from '../hayBemVxLTCs9UmDXTLJ2h.frame'
import GooseQuestion from '../hSLDkxewbFunYr5eaZUz2V.frame'
import Privacy from '../deMSSHmFpCW7LnZTRKnCay.frame'
import ClosingScreen from '../hwApD2WDFM7CWR6XymMmNm.frame'

import type { Card } from '../shared/deck'
import { SAMPLE_CARDS, countPools, makeTurn } from '../shared/quiz'

const TITLE = 'ksFV7b8vmJpu4CKVbvA4Bn'
const START = 'hayBemVxLTCs9UmDXTLJ2h'
const GOOSE = 'hSLDkxewbFunYr5eaZUz2V'
const PRIVACY = 'deMSSHmFpCW7LnZTRKnCay'
const CLOSING = 'hwApD2WDFM7CWR6XymMmNm'

/** How long the right answer and feedback stay up before the next question. */
const ADVANCE_MS = 1600

/** The size every frame draws at, unless one exports its own. */
export const viewport = 'mobile'

type Props = { start?: string }

export default function MiniCapybaraStudy(props: Props) {
  const [screen, setScreen] = useState(() => props.start ?? TITLE)
  const [returnTo, setReturnTo] = useState(START)

  // Quiz state
  const [cards, setCards] = useState<Card[]>(SAMPLE_CARDS)
  const [levels, setLevels] = useState<number[]>(() => SAMPLE_CARDS.map(() => 0))
  const [index, setIndex] = useState(0)
  const [points, setPoints] = useState(0)
  const [selected, setSelected] = useState('')
  // The pool (1-3) the current card was in before it was answered.
  const [fromPool, setFromPool] = useState(1)
  // True once the deck was actually played through, so a real 0 / 0 run shows its own numbers.
  const [finished, setFinished] = useState(false)
  // True once a deck was started; until then the question screen shows its own sample pools.
  const [started, setStarted] = useState(false)
  // True between sets: the question screen shows the pools instead of a question.
  const [setDone, setSetDone] = useState(false)

  // After an answer, move on by itself once there has been time to read the feedback.
  // A set is one pass through every card; at its end the pools show before the next one.
  useEffect(() => {
    if (screen !== GOOSE || !selected || setDone) return
    const t = setTimeout(() => {
      if ((index + 1) % cards.length === 0) setSetDone(true)
      else {
        setSelected('')
        setIndex((i) => i + 1)
      }
    }, ADVANCE_MS)
    return () => clearTimeout(t)
  }, [screen, selected, setDone, index, cards.length])

  const openLegal = (id: string, from: string) => {
    setReturnTo(from)
    setScreen(id)
  }

  const startDeck = (deck: Card[]) => {
    setCards(deck)
    setLevels(deck.map(() => 0))
    setIndex(0)
    setPoints(0)
    setSelected('')
    setFinished(false)
    setSetDone(false)
    setStarted(true)
    setScreen(GOOSE)
  }

  if (screen === PRIVACY) return <Privacy onBack={() => setScreen(returnTo)} />

  if (screen === CLOSING) {
    // Opened straight on this screen, nothing has been played: leave the props out so the frame shows its sample summary.
    const summary = finished ? { learned: levels.filter((l) => l >= 1).length, points } : {}
    return <ClosingScreen {...summary} onNewDeck={() => setScreen(START)} />
  }

  if (screen === GOOSE) {
    const turn = makeTurn(cards, index)
    const cardIndex = index % cards.length
    const right = !!selected && selected.toLowerCase() === turn.card.answer.toLowerCase()
    return (
      <GooseQuestion
        turn={turn}
        points={points}
        pools={countPools(levels)}
        state={setDone ? 'pools' : !selected ? 'asking' : right ? 'correct' : 'wrong'}
        setNumber={Math.floor(index / cards.length) + 1}
        selected={selected}
        {...(selected ? { pool: levels[cardIndex] + 1 } : {})}
        fromPool={fromPool}
        onChoose={(choice) => {
          setSelected(choice)
          setFromPool(levels[cardIndex] + 1)
          const right = choice.toLowerCase() === turn.card.answer.toLowerCase()
          // Right: +10 and up one pool (3 is the top). Wrong: no points lost, the card goes back to pool 1.
          if (right) setPoints((p) => p + 10)
          setLevels((ls) => ls.map((l, i) => (i === cardIndex ? (right ? Math.min(2, l + 1) : 0) : l)))
        }}
        onContinue={() => {
          setSetDone(false)
          setSelected('')
          setIndex((i) => i + 1)
        }}
        onStop={() => {
          setSetDone(false)
          setSelected('')
          setFinished(true)
          setScreen(CLOSING)
        }}
        onMenu={() => setScreen(TITLE)}
      />
    )
  }

  if (screen === START) {
    return (
      <YourCards
        onStart={startDeck}
        onBack={() => setScreen(TITLE)}
        onOpenPrivacy={() => openLegal(PRIVACY, START)}
      />
    )
  }

  // PLAY goes straight in with the sample deck; your own cards are one step away.
  return <TitleScreen onPlay={() => startDeck(SAMPLE_CARDS)} onOwnCards={() => setScreen(START)} />
}
