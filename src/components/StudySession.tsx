import { useMemo, useRef, useState } from 'react'
import type { Phrase } from '../data/phraseDays'
import './StudySession.css'

const BATCH_SIZE = 7

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function shuffleIds(items: Phrase[]): number[] {
  return shuffleArray(items.map((item) => item.id))
}

type Stage = 'quiz-ru-tj' | 'quiz-tj-ru' | 'match'

const stageOrder: Stage[] = ['quiz-ru-tj', 'quiz-tj-ru', 'match']

const stageLabels: Record<Stage, string> = {
  'quiz-ru-tj': '📝 Тест: RU → TJ',
  'quiz-tj-ru': '🔄 Тест: TJ → RU',
  match: '🎯 Найди пару',
}

type StageStats = Record<Stage, { correct: number; total: number }>

const initialStageStats: StageStats = {
  'quiz-ru-tj': { correct: 0, total: 0 },
  'quiz-tj-ru': { correct: 0, total: 0 },
  match: { correct: 0, total: 0 },
}

type Props = {
  phrases: Phrase[]
  progress: Record<number, number>
  onMarkKnown: (id: number) => void
  onStagePass: (ids: number[]) => void
  onResetDay: () => void
  onExit: () => void
}

export default function StudySession({
  phrases,
  progress,
  onMarkKnown,
  onStagePass,
  onResetDay,
  onExit,
}: Props) {
  const [toScreen] = useState<Phrase[]>(() => phrases.filter((p) => (progress[p.id] ?? 0) < 3))
  const [screenIndex, setScreenIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [pendingBatch, setPendingBatch] = useState<Phrase[]>([])
  const [currentBatch, setCurrentBatch] = useState<Phrase[] | null>(null)
  const [stageIdx, setStageIdx] = useState(0)
  const [knownCount, setKnownCount] = useState(0)
  const [stageStats, setStageStats] = useState<StageStats>(initialStageStats)
  const [batchSummary, setBatchSummary] = useState<{
    total: number
    learnedCount: number
    reviewWords: Phrase[]
  } | null>(null)
  const batchPassesRef = useRef<Map<number, Set<Stage>>>(new Map())

  const screeningDone = screenIndex >= toScreen.length

  const startBatchIfReady = (nextPending: Phrase[], nextScreenIndex: number) => {
    const nextScreeningDone = nextScreenIndex >= toScreen.length
    if (nextPending.length >= BATCH_SIZE || (nextScreeningDone && nextPending.length > 0)) {
      batchPassesRef.current = new Map()
      setCurrentBatch(nextPending)
      setPendingBatch([])
      setStageIdx(0)
    } else {
      setPendingBatch(nextPending)
    }
  }

  const handleKnow = () => {
    const phrase = toScreen[screenIndex]
    onMarkKnown(phrase.id)
    setKnownCount((c) => c + 1)
    const nextIndex = screenIndex + 1
    setScreenIndex(nextIndex)
    setFlipped(false)
    startBatchIfReady(pendingBatch, nextIndex)
  }

  const handleStudy = () => {
    const phrase = toScreen[screenIndex]
    const nextIndex = screenIndex + 1
    setScreenIndex(nextIndex)
    setFlipped(false)
    startBatchIfReady([...pendingBatch, phrase], nextIndex)
  }

  const handleStageComplete = (correctIds: number[]) => {
    const stage = stageOrder[stageIdx]
    const batchTotal = currentBatch?.length ?? 0
    setStageStats((prev) => ({
      ...prev,
      [stage]: { correct: prev[stage].correct + correctIds.length, total: prev[stage].total + batchTotal },
    }))

    correctIds.forEach((id) => {
      const passed = batchPassesRef.current.get(id) ?? new Set<Stage>()
      passed.add(stage)
      batchPassesRef.current.set(id, passed)
    })

    if (correctIds.length) onStagePass(correctIds)

    if (stageIdx + 1 < stageOrder.length) {
      setStageIdx((s) => s + 1)
      return
    }

    const batch = currentBatch
    const isLastBatch = screeningDone && pendingBatch.length === 0
    if (batch && !isLastBatch) {
      const learnedIds = new Set(
        batch.filter((p) => batchPassesRef.current.get(p.id)?.size === stageOrder.length).map((p) => p.id),
      )
      setBatchSummary({
        total: batch.length,
        learnedCount: learnedIds.size,
        reviewWords: batch.filter((p) => !learnedIds.has(p.id)),
      })
    }
    setCurrentBatch(null)
  }

  const sessionDone = screeningDone && !currentBatch && pendingBatch.length === 0

  if (toScreen.length === 0) {
    return (
      <div className="study__done">
        <span className="study__done-emoji" aria-hidden="true">
          ✅
        </span>
        <h3>Все слова этого дня уже выучены!</h3>
        <p>Вы можете пройти день ещё раз, чтобы закрепить материал.</p>
        <div className="study__actions">
          <button type="button" className="study__btn study__btn--outline" onClick={onExit}>
            Вернуться к списку
          </button>
          <button type="button" className="study__btn study__btn--primary" onClick={onResetDay}>
            🔁 Повторить весь день
          </button>
        </div>
      </div>
    )
  }

  if (batchSummary) {
    return (
      <BatchSummary
        total={batchSummary.total}
        learnedCount={batchSummary.learnedCount}
        reviewWords={batchSummary.reviewWords}
        onContinue={() => setBatchSummary(null)}
      />
    )
  }

  if (sessionDone) {
    const learnedNow = toScreen.filter((p) => (progress[p.id] ?? 0) >= 3)
    const needsReview = toScreen.filter((p) => (progress[p.id] ?? 0) < 3)

    return (
      <StudyResults
        totalWords={toScreen.length}
        knownCount={knownCount}
        sentCount={toScreen.length - knownCount}
        learnedCount={learnedNow.length}
        stageStats={stageStats}
        reviewWords={needsReview}
        onRestart={onResetDay}
        onExit={onExit}
      />
    )
  }

  if (currentBatch) {
    const stage = stageOrder[stageIdx]
    return (
      <div className="study">
        <div className="study__stage-head">
          <span className="study__stage-badge">
            Этап {stageIdx + 1} из {stageOrder.length}
          </span>
          <span className="study__stage-label">{stageLabels[stage]}</span>
        </div>

        {stage === 'quiz-ru-tj' ? (
          <BatchQuiz key="quiz-ru-tj" phrases={currentBatch} direction="ru-tj" onComplete={handleStageComplete} />
        ) : null}
        {stage === 'quiz-tj-ru' ? (
          <BatchQuiz key="quiz-tj-ru" phrases={currentBatch} direction="tj-ru" onComplete={handleStageComplete} />
        ) : null}
        {stage === 'match' ? (
          <BatchMatch key="match" phrases={currentBatch} onComplete={handleStageComplete} />
        ) : null}
      </div>
    )
  }

  const currentCard = toScreen[screenIndex]
  if (!currentCard) return null

  return (
    <div className="study">
      <div className="study__progress" aria-hidden="true">
        <div className="study__progress-track">
          <div className="study__progress-fill" style={{ width: `${(screenIndex / toScreen.length) * 100}%` }} />
        </div>
        <span className="study__progress-label">
          Слово {screenIndex + 1} из {toScreen.length}
          {pendingBatch.length > 0 ? ` · В очереди на тест: ${pendingBatch.length}/${BATCH_SIZE}` : ''}
        </span>
      </div>

      <div
        className={`study__card ${flipped ? 'study__card--flipped' : ''}`}
        role="button"
        tabIndex={0}
        onClick={() => setFlipped((f) => !f)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            setFlipped((f) => !f)
          }
        }}
        aria-label="Нажмите, чтобы увидеть перевод"
      >
        <div className="study__card-inner">
          <div className="study__card-face study__card-face--front">
            <span className="study__flag study__flag--ru" aria-hidden="true">
              RU
            </span>
            <p className="study__phrase">{currentCard.ru}</p>
            <span className="study__hint">Нажмите, чтобы увидеть перевод</span>
          </div>
          <div className="study__card-face study__card-face--back">
            <span className="study__flag study__flag--tj" aria-hidden="true">
              TJ
            </span>
            <p className="study__phrase">{currentCard.tj}</p>
            <span className="study__hint">Нажмите, чтобы вернуться</span>
          </div>
        </div>
      </div>

      <div className="study__actions">
        <button type="button" className="study__btn study__btn--outline" onClick={handleKnow}>
          ✅ Медонам
        </button>
        <button type="button" className="study__btn study__btn--primary" onClick={handleStudy}>
          📚 Омӯзиш
        </button>
      </div>
    </div>
  )
}

function StudyResults({
  totalWords,
  knownCount,
  sentCount,
  learnedCount,
  stageStats,
  reviewWords,
  onRestart,
  onExit,
}: {
  totalWords: number
  knownCount: number
  sentCount: number
  learnedCount: number
  stageStats: StageStats
  reviewWords: Phrase[]
  onRestart: () => void
  onExit: () => void
}) {
  const allLearned = learnedCount === totalWords
  const stagesRun = stageOrder.filter((s) => stageStats[s].total > 0)

  return (
    <div className="results">
      <div className="results__hero">
        <span className="results__emoji" aria-hidden="true">
          {allLearned ? '🏆' : '🎉'}
        </span>
        <h3 className="results__title">{allLearned ? 'Все слова выучены!' : 'Сессия завершена!'}</h3>
        <p className="results__subtitle">
          {learnedCount} из {totalWords} слов теперь полностью выучены
        </p>
      </div>

      <div className="results__stats">
        <div className="results__stat">
          <span className="results__stat-value">{totalWords}</span>
          <span className="results__stat-label">Всего слов</span>
        </div>
        <div className="results__stat">
          <span className="results__stat-value">{knownCount}</span>
          <span className="results__stat-label">Уже знали</span>
        </div>
        <div className="results__stat">
          <span className="results__stat-value">{sentCount}</span>
          <span className="results__stat-label">Изучали</span>
        </div>
        <div className="results__stat results__stat--highlight">
          <span className="results__stat-value">{learnedCount}</span>
          <span className="results__stat-label">Выучено</span>
        </div>
      </div>

      {stagesRun.length > 0 ? (
        <div className="results__stages">
          {stagesRun.map((stage) => {
            const { correct, total } = stageStats[stage]
            const pct = total > 0 ? Math.round((correct / total) * 100) : 0
            return (
              <div key={stage} className="results__stage-row">
                <span className="results__stage-label">{stageLabels[stage]}</span>
                <div className="results__stage-track">
                  <div className="results__stage-fill" style={{ width: `${pct}%` }} />
                </div>
                <span className="results__stage-value">
                  {correct}/{total}
                </span>
              </div>
            )
          })}
        </div>
      ) : null}

      {reviewWords.length > 0 ? (
        <div className="results__review">
          <h4 className="results__review-title">Стоит повторить ещё раз</h4>
          <ul className="results__review-list">
            {reviewWords.map((p) => (
              <li key={p.id} className="results__review-item">
                <span className="results__review-ru">{p.ru}</span>
                <span className="results__review-tj">{p.tj}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="study__actions">
        <button type="button" className="study__btn study__btn--outline" onClick={onExit}>
          Вернуться к списку
        </button>
        <button type="button" className="study__btn study__btn--primary" onClick={onRestart}>
          🔁 Повторить весь день
        </button>
      </div>
    </div>
  )
}

function BatchSummary({
  total,
  learnedCount,
  reviewWords,
  onContinue,
}: {
  total: number
  learnedCount: number
  reviewWords: Phrase[]
  onContinue: () => void
}) {
  return (
    <div className="results">
      <div className="results__hero">
        <span className="results__emoji" aria-hidden="true">
          ✅
        </span>
        <h3 className="results__title">Группа пройдена!</h3>
        <p className="results__subtitle">
          {learnedCount} из {total} слов в этой группе выучены полностью
        </p>
      </div>

      {reviewWords.length > 0 ? (
        <div className="results__review">
          <h4 className="results__review-title">Стоит повторить ещё раз</h4>
          <ul className="results__review-list">
            {reviewWords.map((p) => (
              <li key={p.id} className="results__review-item">
                <span className="results__review-ru">{p.ru}</span>
                <span className="results__review-tj">{p.tj}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <button type="button" className="study__btn study__btn--primary" onClick={onContinue}>
        Продолжить →
      </button>
    </div>
  )
}

type Direction = 'ru-tj' | 'tj-ru'

function BatchQuiz({
  phrases,
  direction,
  onComplete,
}: {
  phrases: Phrase[]
  direction: Direction
  onComplete: (correctIds: number[]) => void
}) {
  const total = phrases.length
  const [order] = useState<number[]>(() => shuffleIds(phrases))
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState<string | null>(null)
  const [score, setScore] = useState(0)
  const resultsRef = useRef<number[]>([])

  const current = phrases.find((p) => p.id === order[index])
  const getQuestion = (p: Phrase) => (direction === 'ru-tj' ? p.ru : p.tj)
  const getAnswer = (p: Phrase) => (direction === 'ru-tj' ? p.tj : p.ru)

  const options = useMemo(() => {
    if (!current) return []
    const distractors = shuffleArray(phrases.filter((p) => p.id !== current.id)).slice(
      0,
      Math.min(3, phrases.length - 1),
    )
    return shuffleArray([...distractors.map(getAnswer), getAnswer(current)])
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current?.id, phrases, direction])

  const handleSelect = (option: string) => {
    if (selected || !current) return
    setSelected(option)
    if (option === getAnswer(current)) {
      resultsRef.current.push(current.id)
      setScore((s) => s + 1)
    }
  }

  const handleNext = () => {
    if (index + 1 >= total) {
      onComplete(resultsRef.current)
      return
    }
    setSelected(null)
    setIndex((i) => i + 1)
  }

  if (!current) return null

  return (
    <>
      <div className="study__progress" aria-hidden="true">
        <div className="study__progress-track">
          <div className="study__progress-fill" style={{ width: `${(index / total) * 100}%` }} />
        </div>
        <span className="study__progress-label">
          Вопрос {index + 1} из {total} · Правильно: {score}
        </span>
      </div>

      <div className="study__quiz-card">
        <span
          className={`study__flag ${direction === 'ru-tj' ? 'study__flag--ru' : 'study__flag--tj'}`}
          aria-hidden="true"
        >
          {direction === 'ru-tj' ? 'RU' : 'TJ'}
        </span>
        <p className="study__quiz-question">{getQuestion(current)}</p>
        <span className="study__hint">
          Выберите правильный перевод на {direction === 'ru-tj' ? 'таджикский' : 'русский'}
        </span>
      </div>

      <div className="study__quiz-options">
        {options.map((option) => {
          const isCorrect = option === getAnswer(current)
          const isSelected = option === selected
          let stateClass = ''
          if (selected) {
            if (isCorrect) stateClass = 'study__quiz-option--correct'
            else if (isSelected) stateClass = 'study__quiz-option--wrong'
          }

          return (
            <button
              key={option}
              type="button"
              className={`study__quiz-option ${stateClass}`}
              onClick={() => handleSelect(option)}
              disabled={!!selected}
            >
              {option}
            </button>
          )
        })}
      </div>

      {selected ? (
        <button type="button" className="study__btn study__btn--primary" onClick={handleNext}>
          {index + 1 === total ? 'Завершить этап →' : 'Далее →'}
        </button>
      ) : null}
    </>
  )
}

function BatchMatch({
  phrases,
  onComplete,
}: {
  phrases: Phrase[]
  onComplete: (correctIds: number[]) => void
}) {
  const [leftItems] = useState<Phrase[]>(() => shuffleArray(phrases))
  const [rightItems] = useState<Phrase[]>(() => shuffleArray(phrases))
  const [matchedIds, setMatchedIds] = useState<Set<number>>(new Set())
  const [selectedLeft, setSelectedLeft] = useState<number | null>(null)
  const [selectedRight, setSelectedRight] = useState<number | null>(null)
  const [wrongPair, setWrongPair] = useState<{ left: number; right: number } | null>(null)
  const [mistakes, setMistakes] = useState(0)
  const mistakeIdsRef = useRef<Set<number>>(new Set())

  const total = phrases.length

  const attemptMatch = (leftId: number, rightId: number) => {
    if (leftId === rightId) {
      const nextMatched = new Set(matchedIds)
      nextMatched.add(leftId)
      setMatchedIds(nextMatched)
      setSelectedLeft(null)
      setSelectedRight(null)
      if (nextMatched.size === total) {
        const correctIds = phrases.filter((p) => !mistakeIdsRef.current.has(p.id)).map((p) => p.id)
        onComplete(correctIds)
      }
      return
    }
    mistakeIdsRef.current.add(leftId)
    mistakeIdsRef.current.add(rightId)
    setMistakes((m) => m + 1)
    setWrongPair({ left: leftId, right: rightId })
    window.setTimeout(() => {
      setSelectedLeft(null)
      setSelectedRight(null)
      setWrongPair(null)
    }, 500)
  }

  const handlePickLeft = (id: number) => {
    if (matchedIds.has(id) || wrongPair) return
    if (selectedLeft === id) {
      setSelectedLeft(null)
      return
    }
    setSelectedLeft(id)
    if (selectedRight !== null) attemptMatch(id, selectedRight)
  }

  const handlePickRight = (id: number) => {
    if (matchedIds.has(id) || wrongPair) return
    if (selectedRight === id) {
      setSelectedRight(null)
      return
    }
    setSelectedRight(id)
    if (selectedLeft !== null) attemptMatch(selectedLeft, id)
  }

  return (
    <>
      <div className="study__progress" aria-hidden="true">
        <div className="study__progress-track">
          <div className="study__progress-fill" style={{ width: `${(matchedIds.size / total) * 100}%` }} />
        </div>
        <span className="study__progress-label">
          Найдено пар: {matchedIds.size} из {total} · Ошибок: {mistakes}
        </span>
      </div>

      <div className="study__match-grid">
        <div className="study__match-col">
          {leftItems.map((item) => {
            const matched = matchedIds.has(item.id)
            const selected = selectedLeft === item.id
            const wrong = wrongPair?.left === item.id
            return (
              <button
                key={item.id}
                type="button"
                className={[
                  'study__match-item',
                  matched ? 'study__match-item--matched' : '',
                  selected ? 'study__match-item--selected' : '',
                  wrong ? 'study__match-item--wrong' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                onClick={() => handlePickLeft(item.id)}
                disabled={matched}
              >
                {item.ru}
              </button>
            )
          })}
        </div>
        <div className="study__match-col">
          {rightItems.map((item) => {
            const matched = matchedIds.has(item.id)
            const selected = selectedRight === item.id
            const wrong = wrongPair?.right === item.id
            return (
              <button
                key={item.id}
                type="button"
                className={[
                  'study__match-item',
                  matched ? 'study__match-item--matched' : '',
                  selected ? 'study__match-item--selected' : '',
                  wrong ? 'study__match-item--wrong' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                onClick={() => handlePickRight(item.id)}
                disabled={matched}
              >
                {item.tj}
              </button>
            )
          })}
        </div>
      </div>
    </>
  )
}
