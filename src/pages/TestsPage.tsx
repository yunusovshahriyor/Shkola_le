import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { useSearchParams } from 'react-router-dom'
import TestsSubnav from '../components/TestsSubnav'
import { useQuizzes, type Quiz } from '../hooks/useQuizzes'
import './TestsPage.css'

function dayKeyOf(date: Date): string {
  return date.toISOString().slice(0, 10)
}

function formatDayLabel(date: Date): string {
  return new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long' }).format(date)
}

function pluralizeQuestions(n: number): string {
  const mod10 = n % 10
  const mod100 = n % 100
  if (mod10 === 1 && mod100 !== 11) return 'вопрос'
  if ([2, 3, 4].includes(mod10) && ![12, 13, 14].includes(mod100)) return 'вопроса'
  return 'вопросов'
}

type Day = { key: string; label: string; count: number }

export default function TestsPage() {
  const { quizzes, loading } = useQuizzes()
  const [searchParams] = useSearchParams()
  const quizFromUrl = searchParams.get('quiz')
  const [selected, setSelected] = useState<Record<string, number>>({})
  const [selectedDayKey, setSelectedDayKey] = useState<string | null>(null)
  const highlightedRef = useRef<HTMLLIElement | null>(null)
  const [scrolled, setScrolled] = useState(false)

  const days = useMemo<Day[]>(() => {
    const map = new Map<string, Day>()
    quizzes.forEach((quiz) => {
      const key = dayKeyOf(quiz.createdAt)
      const existing = map.get(key)
      if (existing) existing.count += 1
      else map.set(key, { key, label: formatDayLabel(quiz.createdAt), count: 1 })
    })
    return Array.from(map.values()).sort((a, b) => a.key.localeCompare(b.key))
  }, [quizzes])

  const dayKeyForQuiz = (quizId: string | null): string | null => {
    if (!quizId) return null
    const target = quizzes.find((quiz) => quiz.id === quizId)
    return target ? dayKeyOf(target.createdAt) : null
  }

  const effectiveDayKey = selectedDayKey ?? dayKeyForQuiz(quizFromUrl) ?? days[0]?.key ?? null

  const filteredQuizzes = useMemo<Quiz[]>(
    () => (effectiveDayKey ? quizzes.filter((quiz) => dayKeyOf(quiz.createdAt) === effectiveDayKey) : []),
    [quizzes, effectiveDayKey],
  )

  useEffect(() => {
    if (scrolled || !quizFromUrl || !highlightedRef.current) return
    highlightedRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' })
    setScrolled(true)
  }, [scrolled, quizFromUrl, filteredQuizzes])

  const handleSelectDay = (dayKey: string) => {
    setSelectedDayKey(dayKey)
  }

  const handleAnswer = (quizId: string, optionIndex: number) => {
    setSelected((prev) => {
      if (prev[quizId] !== undefined) return prev
      return { ...prev, [quizId]: optionIndex }
    })
  }

  return (
    <main className="tests-page">
      <div className="tests-page__decor" aria-hidden="true" />

      <div className="tests-page__inner">
        <TestsSubnav />

        <header className="tests-page__header">
          <h1 className="tests-page__title">Тесты и викторины</h1>
          <p className="tests-page__intro">
            Мы регулярно добавляем новые викторины. Выберите день ниже и
            проверьте свои знания.
          </p>
        </header>

        {loading ? (
          <div className="tests-page__loading" role="status" aria-live="polite">
            <div className="tests-page__loading-track">
              <div className="tests-page__loading-fill" />
            </div>
            <span className="tests-page__loading-label">Загружаем тесты…</span>
          </div>
        ) : days.length === 0 ? (
          <p className="tests-page__empty">
            Пока нет опубликованных тестов. Совсем скоро здесь появится новая
            викторина.
          </p>
        ) : (
          <>
            <div className="tests-page__day-filter-wrap">
              <div className="tests-page__day-filter" role="tablist" aria-label="Выбор дня">
                {days.map((day, index) => (
                  <button
                    key={day.key}
                    type="button"
                    role="tab"
                    aria-selected={effectiveDayKey === day.key}
                    className={`tests-page__day ${effectiveDayKey === day.key ? 'tests-page__day--active' : ''}`}
                    style={{ '--day-delay': `${index * 60}ms` } as CSSProperties}
                    onClick={() => handleSelectDay(day.key)}
                    title={`${day.label} · ${day.count} ${pluralizeQuestions(day.count)}`}
                  >
                    <span className="tests-page__day-date">{day.label}</span>
                    <span className="tests-page__day-count">
                      {day.count} {pluralizeQuestions(day.count)}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <ul className="tests-page__list">
              {filteredQuizzes.map((quiz, index) => {
                const answeredIndex = selected[quiz.id]
                const answered = answeredIndex !== undefined
                const answerKnown = quiz.type === 'quiz' && quiz.correctOptionId !== null

                return (
                  <li
                    key={quiz.id}
                    ref={quiz.id === quizFromUrl ? highlightedRef : undefined}
                    className={`tests-page__card ${quiz.id === quizFromUrl ? 'tests-page__card--highlighted' : ''}`}
                    style={{ '--card-delay': `${Math.min(index, 8) * 40}ms` } as CSSProperties}
                  >
                    <div className="tests-page__card-head">
                      <span className="tests-page__card-num">{index + 1}</span>
                      <h2 className="tests-page__question">{quiz.question}</h2>
                    </div>

                    <ul className="tests-page__options">
                      {quiz.options.map((option, optionIndex) => {
                        let state = ''
                        if (answered && answerKnown) {
                          if (optionIndex === quiz.correctOptionId) state = 'correct'
                          else if (optionIndex === answeredIndex) state = 'incorrect'
                        } else if (answered && optionIndex === answeredIndex) {
                          state = 'picked'
                        }

                        return (
                          <li key={optionIndex}>
                            <button
                              type="button"
                              className={`tests-page__option ${state ? `tests-page__option--${state}` : ''}`}
                              disabled={answered}
                              onClick={() => handleAnswer(quiz.id, optionIndex)}
                            >
                              <span className="tests-page__option-text">{option}</span>
                              {state === 'correct' || state === 'incorrect' ? (
                                <span
                                  className={`tests-page__option-badge tests-page__option-badge--${state}`}
                                  aria-hidden="true"
                                >
                                  {state === 'correct' ? '✓' : '✗'}
                                </span>
                              ) : null}
                            </button>
                          </li>
                        )
                      })}
                    </ul>

                    {answered && quiz.type === 'quiz' && !answerKnown && (
                      <p className="tests-page__note">
                        Правильный ответ появится здесь после того, как викторина будет закрыта.
                      </p>
                    )}
                    {quiz.type !== 'quiz' && (
                      <p className="tests-page__note">Это обычный опрос — правильного ответа нет.</p>
                    )}
                  </li>
                )
              })}
            </ul>
          </>
        )}
      </div>
    </main>
  )
}
