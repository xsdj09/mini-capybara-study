import React, { useEffect, useState } from 'react'

import TitleScreen from '../ksFV7b8vmJpu4CKVbvA4Bn.frame'
import ChooseMode from '../voAiXLkKip9ja8cEV7i6MS.frame'
import YourCards from '../hayBemVxLTCs9UmDXTLJ2h.frame'
import GooseQuestion from '../hSLDkxewbFunYr5eaZUz2V.frame'
import Flashcards from '../c9kMJ1fzDrss3cihWRW15P.frame'
import Pools from '../pg9LMD1yKbRRN5ZfHzcz6V.frame'
import Privacy from '../deMSSHmFpCW7LnZTRKnCay.frame'
import ClosingScreen from '../hwApD2WDFM7CWR6XymMmNm.frame'
import GiftPond from '../o8LkEyQ4ZBvNiUqEjZfxFa.frame'
import YourGoose from '../u5TouUhQ2pyXahqEGZauBH.frame'

import type { Card } from '../shared/deck'
import { SAMPLE_CARDS, buildSet, countPools, makeTurn } from '../shared/quiz'

const TITLE = 'ksFV7b8vmJpu4CKVbvA4Bn'
const MODE = 'voAiXLkKip9ja8cEV7i6MS'
const START = 'hayBemVxLTCs9UmDXTLJ2h'
const GOOSE = 'hSLDkxewbFunYr5eaZUz2V'
const FLASH = 'c9kMJ1fzDrss3cihWRW15P'
const POOLS = 'pg9LMD1yKbRRN5ZfHzcz6V'
const PRIVACY = 'deMSSHmFpCW7LnZTRKnCay'
const CLOSING = 'hwApD2WDFM7CWR6XymMmNm'
const GIFTS = 'o8LkEyQ4ZBvNiUqEjZfxFa'
const YOUR_GOOSE = 'u5TouUhQ2pyXahqEGZauBH'

/** The gift pond's fixed price list. */
const GIFT_LIST = [
  { id: 'hat', name: 'Straw hat', price: 250 },
  { id: 'scarf', name: 'Bean Necklace', price: 250 },
  { id: 'crown', name: 'Yuzu crown', price: 400 },
]

/** How long the feedback stays up before the next question: short when right, longer when wrong so the right answer can sink in. */
const ADVANCE_RIGHT_MS = 900
const ADVANCE_WRONG_MS = 1750

/** The size every frame draws at, unless one exports its own. */
export const viewport = 'mobile'

type Mode = 'mcq' | 'flashcards'
type Props = { start?: string }

export default function MiniCapybaraStudy(props: Props) {
  const [screen, setScreen] = useState(() => props.start ?? TITLE)
  const [returnTo, setReturnTo] = useState(START)
  // Multiple choice or flashcards, picked after PLAY.
  const [mode, setMode] = useState<Mode>(() => (props.start === FLASH ? 'flashcards' : 'mcq'))
  // The full-screen menu over the title screen.
  const [menuOpen, setMenuOpen] = useState(false)

  // Quiz state
  const [cards, setCards] = useState<Card[]>(SAMPLE_CARDS)
  const [levels, setLevels] = useState<number[]>(() => SAMPLE_CARDS.map(() => 0))
  // Turns taken so far (varies the choices and the goose's claim).
  const [index, setIndex] = useState(0)
  // The current set: which cards it asks, where we are in it, and which set it is.
  const [queue, setQueue] = useState<number[]>(() => SAMPLE_CARDS.map((_, i) => i))
  const [pos, setPos] = useState(0)
  const [setNumber, setSetNumber] = useState(1)
  // A card is done once it is answered right while already in pool 3. Done cards only come back for review.
  const [doneCards, setDoneCards] = useState<boolean[]>(() => SAMPLE_CARDS.map(() => false))
  // Cards missed during the current set; the next set asks them twice.
  const [missed, setMissed] = useState<boolean[]>(() => SAMPLE_CARDS.map(() => false))
  const [points, setPoints] = useState(0)
  const [selected, setSelected] = useState('')
  // Flashcards: whether the current card is turned over.
  const [flipped, setFlipped] = useState(false)
  // The pool (1-3) the current card was in before it was answered.
  const [fromPool, setFromPool] = useState(1)
  // True once the deck was actually played through, so a real 0 / 0 run shows its own numbers.
  const [finished, setFinished] = useState(false)
  // True between sets: the study screen shows the pools instead of a card.
  const [setDone, setSetDone] = useState(false)
  // How many right and wrong answers so far, so the goose rotates through its lines.
  const [rightCount, setRightCount] = useState(0)
  const [wrongCount, setWrongCount] = useState(0)
  // The gift pond wallet: it outlives each deck. Starts at 80 so the pond can be tried before playing, grows 10 per right answer.
  const [wallet, setWallet] = useState(80)
  const [ownedGifts, setOwnedGifts] = useState<string[]>([])

  const currentCard = queue[pos] ?? 0

  /** Scores one answer: right moves the card up a pool, wrong sends it back to pool 1. */
  const record = (right: boolean) => {
    const cardIndex = currentCard
    setFromPool(levels[cardIndex] + 1)
    if (right) {
      setPoints((p) => p + 10)
      setWallet((w) => w + 10)
      setRightCount((c) => c + 1)
    } else {
      setWrongCount((c) => c + 1)
      setMissed((ms) => ms.map((m, i) => (i === cardIndex ? true : m)))
    }
    setLevels((ls) => ls.map((l, i) => (i === cardIndex ? (right ? Math.min(2, l + 1) : 0) : l)))
    // Right while already in pool 3: the card is done. A miss on a done card brings it back into play.
    setDoneCards((ds) => ds.map((d, i) => (i === cardIndex ? (right ? d || levels[i] >= 2 : false) : d)))
  }

  /** Next card, or the pools at the end of a set, or the closing screen once every card is done. */
  const advance = (allDone: boolean) => {
    setSelected('')
    setFlipped(false)
    if (pos + 1 >= queue.length) {
      if (allDone) {
        setFinished(true)
        setScreen(CLOSING)
      } else setSetDone(true)
    } else {
      setPos((p) => p + 1)
      setIndex((i) => i + 1)
    }
  }

  // Multiple choice: after an answer, move on by itself once there has been time to read the feedback.
  useEffect(() => {
    if (screen !== GOOSE || !selected || setDone) return
    const wasRight = selected.toLowerCase() === cards[currentCard].answer.toLowerCase()
    const t = setTimeout(() => advance(doneCards.every(Boolean)), wasRight ? ADVANCE_RIGHT_MS : ADVANCE_WRONG_MS)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen, selected, setDone, pos, queue, cards, currentCard, doneCards])

  const nextSet = () => {
    // The next set skips most done cards: everything still open, plus a third of the done ones.
    const next = setNumber + 1
    setQueue(buildSet(levels, doneCards, next, missed))
    setMissed(cards.map(() => false))
    setSetNumber(next)
    setPos(0)
    setSetDone(false)
    setSelected('')
    setFlipped(false)
    setIndex((i) => i + 1)
  }

  const stop = () => {
    setSetDone(false)
    setSelected('')
    setFinished(true)
    setScreen(CLOSING)
  }

  const openLegal = (id: string, from: string) => {
    setReturnTo(from)
    setScreen(id)
  }

  const startDeck = (deck: Card[], m: Mode = mode) => {
    setCards(deck)
    setLevels(deck.map(() => 0))
    setDoneCards(deck.map(() => false))
    setMissed(deck.map(() => false))
    setQueue(deck.map((_, i) => i))
    setPos(0)
    setSetNumber(1)
    setIndex(0)
    setPoints(0)
    setSelected('')
    setFlipped(false)
    setFinished(false)
    setSetDone(false)
    setMenuOpen(false)
    setScreen(m === 'flashcards' ? FLASH : GOOSE)
  }

  const allMastered = levels.every((l) => l >= 2) && !doneCards.every(Boolean)

  if (screen === PRIVACY) return <Privacy onBack={() => setScreen(returnTo)} />

  if (screen === YOUR_GOOSE) {
    // The goose only ever wears what was bought in the gift pond. Before any play, the stats fall back to the sample card's.
    const played = ownedGifts.length > 0 || finished
    return (
      <YourGoose
        worn={ownedGifts}
        owned={ownedGifts}
        {...(played
          ? {
              cardsLearned: levels.filter((l) => l >= 1).length,
              points: wallet,
              date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
            }
          : {})}
        onBack={() => setScreen(GIFTS)}
      />
    )
  }

  if (screen === GIFTS) {
    return (
      <GiftPond
        points={wallet}
        gifts={GIFT_LIST.map((g) => ({ ...g, owned: ownedGifts.includes(g.id) }))}
        onBuy={(id) => {
          const gift = GIFT_LIST.find((g) => g.id === id)
          if (!gift || ownedGifts.includes(id) || wallet < gift.price) return
          setWallet((w) => w - gift.price)
          setOwnedGifts((o) => [...o, id])
        }}
        onBack={() => setScreen(returnTo === GIFTS ? TITLE : returnTo)}
        onYourGoose={() => setScreen(YOUR_GOOSE)}
      />
    )
  }

  if (screen === POOLS) {
    // Opened straight on this screen, nothing has been played: leave the props out so the frame shows its sample pools.
    const played = index > 0 || points > 0 || finished
    return (
      <Pools
        {...(played ? { pools: countPools(levels), points } : {})}
        onBack={() => setScreen(returnTo === POOLS ? TITLE : returnTo)}
      />
    )
  }

  if (screen === CLOSING) {
    // Opened straight on this screen, nothing has been played: leave the props out so the frame shows its sample summary.
    const summary = finished ? { learned: levels.filter((l) => l >= 1).length, points } : {}
    return (
      <ClosingScreen
        {...summary}
        onGiftPond={() => openLegal(GIFTS, CLOSING)}
        onNewDeck={() => setScreen(MODE)}
        onKeepPlaying={() => startDeck(cards)}
        onExit={() => setScreen(TITLE)}
      />
    )
  }

  if (screen === FLASH) {
    return (
      <Flashcards
        card={cards[currentCard]}
        state={setDone ? 'pools' : flipped ? 'back' : 'front'}
        points={points}
        pools={countPools(levels)}
        pool={levels[currentCard] + 1}
        setNumber={setNumber}
        allMastered={allMastered}
        onReveal={() => setFlipped(true)}
        onRate={(gotIt) => {
          record(gotIt)
          // Whether every card is done once this rating counts.
          const willBeDone = doneCards.map((d, i) =>
            i === currentCard ? (gotIt ? d || levels[i] >= 2 : false) : d,
          )
          advance(willBeDone.every(Boolean))
        }}
        onContinue={nextSet}
        onStop={stop}
        onMenu={() => setScreen(TITLE)}
      />
    )
  }

  if (screen === GOOSE) {
    const turn = makeTurn(cards, index, currentCard)
    const right = !!selected && selected.toLowerCase() === turn.card.answer.toLowerCase()
    return (
      <GooseQuestion
        turn={turn}
        points={points}
        pools={countPools(levels)}
        state={setDone ? 'pools' : !selected ? 'asking' : right ? 'correct' : 'wrong'}
        setNumber={setNumber}
        allMastered={allMastered}
        lineIndex={Math.max(0, (right ? rightCount : wrongCount) - 1)}
        selected={selected}
        {...(selected ? { pool: levels[currentCard] + 1 } : {})}
        fromPool={fromPool}
        onChoose={(choice) => {
          setSelected(choice)
          record(choice.toLowerCase() === turn.card.answer.toLowerCase())
        }}
        onContinue={nextSet}
        onStop={stop}
        onMenu={() => setScreen(TITLE)}
      />
    )
  }

  if (screen === START) {
    return (
      <YourCards
        mode={mode}
        // Multiple choice needs four different answers to offer; flashcards work with any cards.
        minAnswers={mode === 'flashcards' ? 1 : 4}
        onStart={startDeck}
        onBack={() => setScreen(MODE)}
        onOpenPrivacy={() => openLegal(PRIVACY, START)}
      />
    )
  }

  if (screen === MODE) {
    return (
      <ChooseMode
        onChoose={(m) => {
          setMode(m)
          setScreen(START)
        }}
        onBack={() => setScreen(TITLE)}
      />
    )
  }

  // PLAY leads to the choice between multiple choice and flashcards.
  return (
    <TitleScreen
      menuOpen={menuOpen}
      onPlay={() => setScreen(MODE)}
      onOpenMenu={() => setMenuOpen(true)}
      onCloseMenu={() => setMenuOpen(false)}
      // The menu stays open underneath, so ← Back lands where you left it.
      onGiftPond={() => openLegal(GIFTS, TITLE)}
      onSelectMode={(picked) => {
        const m: Mode = picked === 'flashcards' ? 'flashcards' : 'mcq'
        setMode(m)
        startDeck(SAMPLE_CARDS, m)
      }}
      onSelectPlace={(place) => {
        if (place === 'newDeck') {
          setMenuOpen(false)
          setScreen(MODE)
        }
        // The menu stays open underneath, so ← Back lands where you left it.
        if (place === 'pools') openLegal(POOLS, TITLE)
      }}
    />
  )
}
