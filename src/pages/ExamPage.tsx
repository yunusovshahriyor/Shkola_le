import { withBase } from '../utils/withBase'
import { useEffect, useState, type CSSProperties } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import TestsSubnav from '../components/TestsSubnav'
import {
  examMeta,
  examTypes,
  isGradable,
  isOpenQuestion,
  isUnkeyedQuestion,
  loadExam,
  type ExamQuestion,
  type ExamType,
  type ExamVariant,
} from '../data/exam'
import './ExamPage.css'

type BestScores = Record<number, number>

const storageKey = (type: ExamType) => `shkolale-exam-best-${type}`

function loadBest(type: ExamType): BestScores {
  try {
    const raw = window.localStorage.getItem(storageKey(type))
    return raw ? (JSON.parse(raw) as BestScores) : {}
  } catch {
    return {}
  }
}

function saveBest(type: ExamType, scores: BestScores) {
  try {
    window.localStorage.setItem(storageKey(type), JSON.stringify(scores))
  } catch {
    // localStorage недоступен — результат просто не сохранится
  }
}

function pluralizeQuestions(n: number): string {
  const mod10 = n % 10
  const mod100 = n % 100
  if (mod10 === 1 && mod100 !== 11) return 'вопрос'
  if ([2, 3, 4].includes(mod10) && ![12, 13, 14].includes(mod100)) return 'вопроса'
  return 'вопросов'
}

const typeLabels: Record<ExamQuestion['type'], string> = {
  text: 'Чтение и грамматика',
  audio: 'Аудирование',
  image: 'История и символы',
  input: 'Впишите слово',
}

export default function ExamPage() {
  const { examType } = useParams<{ examType: string }>()
  if (!examTypes.includes(examType as ExamType)) return <Navigate to="/exam/patent" replace />
  return <ExamScreen key={examType} type={examType as ExamType} />
}

function ExamScreen({ type }: { type: ExamType }) {
  const meta = examMeta[type]
  const [variants, setVariants] = useState<ExamVariant[] | null>(null)
  const [variantId, setVariantId] = useState<number | null>(null)
  const [best, setBest] = useState<BestScores>(() => loadBest(type))

  useEffect(() => {
    let cancelled = false
    loadExam(type).then((loaded) => {
      if (!cancelled) setVariants(loaded)
    })
    return () => {
      cancelled = true
    }
  }, [type])

  const variant = variants?.find((v) => v.id === variantId) ?? null

  const handleFinish = (id: number, score: number) => {
    setBest((prev) => {
      if ((prev[id] ?? -1) >= score) return prev
      const next = { ...prev, [id]: score }
      saveBest(type, next)
      return next
    })
  }

  return (
    <main className="exam-page">
      <div className="exam-page__decor" aria-hidden="true" />

      <div className="exam-page__inner">
        {variant && variants ? (
          <ExamPlayer
            key={variant.id}
            variant={variant}
            variants={variants}
            onFinish={(score) => handleFinish(variant.id, score)}
            onExit={() => setVariantId(null)}
            onPickVariant={(id) => setVariantId(id)}
          />
        ) : (
          <>
            <TestsSubnav />

            <header className="exam-page__header">
              <h1 className="exam-page__title">{meta.title}</h1>
              <p className="exam-page__intro">{meta.intro} Выберите вариант и проверьте себя.</p>
            </header>

            {variants ? (
              <ul className="exam-page__variants">
                {variants.map((v, index) => {
                  const gradable = v.questions.filter(isGradable).length
                  const manual = v.questions.length - gradable
                  return (
                    <li
                      key={v.id}
                      className="exam-page__variant-item"
                      style={{ '--variant-delay': `${index * 40}ms` } as CSSProperties}
                    >
                      <button type="button" className="exam-page__variant" onClick={() => setVariantId(v.id)}>
                        <span className="exam-page__variant-num">{v.id}</span>
                        <span className="exam-page__variant-name">Вариант {v.id}</span>
                        <span className="exam-page__variant-meta">
                          {v.questions.length} {pluralizeQuestions(v.questions.length)}
                        </span>
                        {manual > 0 ? (
                          <span className="exam-page__variant-note">{manual} без автопроверки</span>
                        ) : null}
                        {best[v.id] !== undefined ? (
                          <span className="exam-page__variant-best">
                            Лучший результат: {best[v.id]}/{gradable}
                          </span>
                        ) : null}
                      </button>
                    </li>
                  )
                })}
              </ul>
            ) : (
              <div className="exam-page__loading" role="status" aria-live="polite">
                <div className="exam-page__loading-track">
                  <div className="exam-page__loading-fill" />
                </div>
                <span className="exam-page__loading-label">Загружаем варианты…</span>
              </div>
            )}

            <p className="exam-page__disclaimer">
              Это учебные материалы для подготовки, а не официальное тестирование.
            </p>
          </>
        )}
      </div>
    </main>
  )
}

type PlayerProps = {
  variant: ExamVariant
  variants: ExamVariant[]
  onFinish: (score: number) => void
  onExit: () => void
  onPickVariant: (id: number) => void
}

type Result = boolean | null

function ExamPlayer({ variant, variants, onFinish, onExit, onPickVariant }: PlayerProps) {
  const total = variant.questions.length
  const [index, setIndex] = useState(0)
  const [results, setResults] = useState<Result[]>([])
  const finished = results.length === total

  const handleNext = (result: Result) => {
    const nextResults = [...results, result]
    setResults(nextResults)
    setIndex((i) => i + 1)
    if (nextResults.length === total) onFinish(nextResults.filter((r) => r === true).length)
  }

  const handleRestart = () => {
    setResults([])
    setIndex(0)
  }

  if (finished) {
    const gradedTotal = variant.questions.filter(isGradable).length
    const score = results.filter((r) => r === true).length
    const wrong = variant.questions.filter((_, i) => results[i] === false)
    const manualCount = total - gradedTotal
    const percent = gradedTotal > 0 ? Math.round((score / gradedTotal) * 100) : 0
    const nextVariant = variants.find((v) => v.id === variant.id + 1)

    return (
      <div className="exam-result">
        <div className="exam-result__hero">
          <span className="exam-result__emoji" aria-hidden="true">
            {percent >= 80 ? '🏆' : percent >= 50 ? '👍' : '📚'}
          </span>
          <h2 className="exam-result__title">Вариант {variant.id} пройден</h2>
          {gradedTotal > 0 ? (
            <p className="exam-result__score">
              {score} из {gradedTotal} <span>({percent}%)</span>
            </p>
          ) : null}
          {manualCount > 0 ? (
            <p className="exam-result__manual">
              Ещё {manualCount} {pluralizeQuestions(manualCount)} без автопроверки (открытые задания) —
              оцените свои ответы самостоятельно или вместе с преподавателем.
            </p>
          ) : null}
        </div>

        {wrong.length > 0 ? (
          <div className="exam-result__review">
            <h3 className="exam-result__review-title">Разберите ошибки</h3>
            <ul className="exam-result__review-list">
              {wrong.map((q) => (
                <li key={q.id} className="exam-result__review-item">
                  <span className="exam-result__review-q">{q.title}</span>
                  {q.text ? <span className="exam-result__review-text">{q.text}</span> : null}
                  {q.type === 'image' ? (
                    <span className="exam-result__review-img">
                      <span className="exam-result__review-a">Правильный ответ:</span>
                      <img src={withBase(q.images?.find((img) => img.isCorrect)?.src)} alt="Правильный ответ" />
                    </span>
                  ) : (
                    <span className="exam-result__review-a">Правильный ответ: {correctAnswerText(q)}</span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ) : gradedTotal > 0 ? (
          <p className="exam-result__perfect">Ошибок нет — отличный результат!</p>
        ) : null}

        <div className="exam-result__actions">
          <button type="button" className="exam-btn exam-btn--outline" onClick={onExit}>
            Все варианты
          </button>
          <button type="button" className="exam-btn exam-btn--outline" onClick={handleRestart}>
            🔁 Пройти ещё раз
          </button>
          {nextVariant ? (
            <button type="button" className="exam-btn exam-btn--primary" onClick={() => onPickVariant(nextVariant.id)}>
              Вариант {nextVariant.id} →
            </button>
          ) : null}
        </div>
      </div>
    )
  }

  const question = variant.questions[index]

  return (
    <div className="exam-player">
      <div className="exam-player__top">
        <button type="button" className="exam-player__back" onClick={onExit}>
          ← Все варианты
        </button>
        <span className="exam-player__variant">Вариант {variant.id}</span>
      </div>

      <div className="exam-player__progress" aria-hidden="true">
        <div className="exam-player__progress-track">
          <div className="exam-player__progress-fill" style={{ width: `${(index / total) * 100}%` }} />
        </div>
        <span className="exam-player__progress-label">
          Вопрос {index + 1} из {total}
        </span>
      </div>

      <QuestionView
        key={question.id}
        question={question}
        isLast={index + 1 === total}
        onNext={handleNext}
      />
    </div>
  )
}

function correctAnswerText(q: ExamQuestion): string {
  if (q.type === 'input') return q.correctInputAnswer ?? ''
  return (q.groups ?? [])
    .map((g) => g.answers.find((a) => a.isCorrect)?.text ?? '')
    .filter(Boolean)
    .join(' · ')
}

type QuestionViewProps = {
  question: ExamQuestion
  isLast: boolean
  onNext: (result: Result) => void
}

function normalize(s: string): string {
  return s.trim().replace(/\s+/g, ' ').toLowerCase().replace(/ё/g, 'е')
}

function QuestionView({ question, isLast, onNext }: QuestionViewProps) {
  const groups = question.groups ?? []
  const [picks, setPicks] = useState<(number | undefined)[]>(() => groups.map(() => undefined))
  const [imagePick, setImagePick] = useState<number | undefined>(undefined)
  const [input, setInput] = useState('')
  const [inputChecked, setInputChecked] = useState(false)

  const isInput = question.type === 'input'
  const isImage = question.type === 'image'
  const isOpen = isOpenQuestion(question)
  const unkeyed = isUnkeyedQuestion(question)
  const graded = isGradable(question)

  const allPicked = isOpen
    ? true
    : isInput
      ? inputChecked
      : isImage
        ? imagePick !== undefined
        : picks.every((p) => p !== undefined)

  let correct = false
  if (allPicked && graded) {
    if (isInput) {
      correct = normalize(input) === normalize(question.correctInputAnswer ?? '')
    } else if (isImage) {
      correct = question.images?.[imagePick as number]?.isCorrect === true
    } else {
      correct = groups.every((g, gi) => g.answers[picks[gi] as number]?.isCorrect === true)
    }
  }

  const handlePick = (groupIndex: number, optionIndex: number) => {
    setPicks((prev) => {
      if (prev[groupIndex] !== undefined) return prev
      const next = [...prev]
      next[groupIndex] = optionIndex
      return next
    })
  }

  const handleCheckInput = () => {
    if (!input.trim()) return
    setInputChecked(true)
  }

  const illustrations = !isImage ? (question.images ?? []) : []
  const showMarks = graded && !unkeyed

  return (
    <article className="exam-question">
      <span className="exam-question__type">{isOpen ? 'Открытое задание' : typeLabels[question.type]}</span>
      <h2 className="exam-question__title">{question.title}</h2>
      {question.text ? <p className="exam-question__text">{question.text}</p> : null}

      {illustrations.map((img) => (
        <img key={img.src} className="exam-question__illustration" src={withBase(img.src)} alt="Иллюстрация к заданию" />
      ))}

      {question.audioUrl ? (
        <audio className="exam-question__audio" controls preload="metadata" src={withBase(question.audioUrl)}>
          Ваш браузер не поддерживает аудио.
        </audio>
      ) : null}

      {isImage ? (
        <ul className="exam-question__images">
          {question.images?.map((img, i) => {
            let state = ''
            if (imagePick !== undefined) {
              if (img.isCorrect) state = 'correct'
              else if (i === imagePick) state = 'incorrect'
            }
            return (
              <li key={img.src}>
                <button
                  type="button"
                  className={`exam-question__image-btn ${state ? `exam-question__image-btn--${state}` : ''}`}
                  disabled={imagePick !== undefined}
                  onClick={() => setImagePick(i)}
                >
                  <img src={withBase(img.src)} alt={`Вариант ${i + 1}`} />
                  {state === 'correct' || state === 'incorrect' ? (
                    <span className={`exam-badge exam-badge--${state}`} aria-hidden="true">
                      {state === 'correct' ? '✓' : '✗'}
                    </span>
                  ) : null}
                </button>
              </li>
            )
          })}
        </ul>
      ) : null}

      {isOpen ? (
        <div className="exam-question__open">
          <textarea
            className="exam-question__textarea"
            rows={4}
            value={input}
            placeholder="Напишите свой ответ (необязательно)"
            onChange={(e) => setInput(e.target.value)}
          />
          <p className="exam-question__hint">
            Это открытое задание: единого правильного ответа нет. Ответьте своими словами.
          </p>
        </div>
      ) : null}

      {isInput && !isOpen ? (
        <div className="exam-question__input-wrap">
          <input
            type="text"
            className={`exam-question__input ${
              inputChecked ? (correct ? 'exam-question__input--correct' : 'exam-question__input--incorrect') : ''
            }`}
            value={input}
            disabled={inputChecked}
            placeholder="Впишите слово"
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleCheckInput()
            }}
          />
          {!inputChecked ? (
            <button type="button" className="exam-btn exam-btn--primary" onClick={handleCheckInput} disabled={!input.trim()}>
              Проверить
            </button>
          ) : null}
          {inputChecked && !correct ? (
            <p className="exam-question__correct-hint">
              Правильный ответ: <strong>{question.correctInputAnswer}</strong>
            </p>
          ) : null}
        </div>
      ) : null}

      {groups.map((group, gi) => (
        <div key={gi} className="exam-question__group">
          {group.label ? <p className="exam-question__group-label">{group.label}</p> : null}
          <ul className="exam-question__options">
            {group.answers.map((answer, ai) => {
              const picked = picks[gi]
              let state = ''
              if (picked !== undefined) {
                if (!showMarks) state = ai === picked ? 'picked' : ''
                else if (answer.isCorrect) state = 'correct'
                else if (ai === picked) state = 'incorrect'
              }
              return (
                <li key={ai}>
                  <button
                    type="button"
                    className={`exam-question__option ${state ? `exam-question__option--${state}` : ''}`}
                    disabled={picked !== undefined}
                    onClick={() => handlePick(gi, ai)}
                  >
                    <span className="exam-question__option-text">{answer.text}</span>
                    {state === 'correct' || state === 'incorrect' ? (
                      <span className={`exam-badge exam-badge--${state}`} aria-hidden="true">
                        {state === 'correct' ? '✓' : '✗'}
                      </span>
                    ) : null}
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      ))}

      {unkeyed && allPicked ? (
        <p className="exam-question__hint">Для этого задания ключ ответов пока не добавлен — оно не оценивается.</p>
      ) : null}

      {allPicked ? (
        <div className="exam-question__footer">
          <button
            type="button"
            className="exam-btn exam-btn--primary"
            onClick={() => onNext(graded ? correct : null)}
          >
            {isLast ? 'Показать результат' : 'Далее →'}
          </button>
        </div>
      ) : null}
    </article>
  )
}
