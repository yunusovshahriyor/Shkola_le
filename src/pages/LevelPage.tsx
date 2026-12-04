import { useState } from 'react'
import { Link } from 'react-router-dom'
import TestsSubnav from '../components/TestsSubnav'
import {
  computeLevel,
  levelInfo,
  levelOrder,
  levelPassMark,
  levelQuestions,
  type Level,
  type ResultLevel,
} from '../data/levelTest'
import './ExamPage.css'
import './LevelPage.css'

const STORAGE_KEY = 'shkolale-level-result'

type SavedResult = { level: ResultLevel; score: number; date: string }

function loadSaved(): SavedResult | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as SavedResult) : null
  } catch {
    return null
  }
}

function save(result: SavedResult) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(result))
  } catch {
    // localStorage недоступен — результат просто не сохранится
  }
}

const total = levelQuestions.length
const levelSizes = Object.fromEntries(
  levelOrder.map((level) => [level, levelQuestions.filter((q) => q.level === level).length]),
) as Record<Level, number>

type Stage = 'intro' | 'test' | 'result'

export default function LevelPage() {
  const [stage, setStage] = useState<Stage>('intro')
  const [answers, setAnswers] = useState<number[]>([])
  const [saved, setSaved] = useState<SavedResult | null>(() => loadSaved())

  const start = () => {
    setAnswers([])
    setStage('test')
    window.scrollTo({ top: 0 })
  }

  const handleAnswer = (optionIndex: number) => {
    const next = [...answers, optionIndex]
    setAnswers(next)
    if (next.length === total) {
      const correctByLevel = countCorrect(next)
      const result: SavedResult = {
        level: computeLevel(correctByLevel),
        score: Object.values(correctByLevel).reduce((a, b) => a + b, 0),
        date: new Date().toISOString(),
      }
      save(result)
      setSaved(result)
      setStage('result')
      window.scrollTo({ top: 0 })
    }
  }

  return (
    <main className="exam-page level-page">
      <div className="exam-page__decor" aria-hidden="true" />
      <div className="exam-page__inner">
        {stage === 'intro' ? <Intro saved={saved} onStart={start} /> : null}
        {stage === 'test' ? (
          <Player answers={answers} onAnswer={handleAnswer} onExit={() => setStage('intro')} />
        ) : null}
        {stage === 'result' ? <Result answers={answers} onRestart={start} /> : null}
      </div>
    </main>
  )
}

function countCorrect(answers: number[]): Record<Level, number> {
  const counts = { A1: 0, A2: 0, B1: 0, B2: 0, C1: 0 } as Record<Level, number>
  levelQuestions.forEach((q, i) => {
    if (answers[i] === q.correct) counts[q.level] += 1
  })
  return counts
}

function Intro({ saved, onStart }: { saved: SavedResult | null; onStart: () => void }) {
  return (
    <>
      <TestsSubnav />
      <header className="exam-page__header">
        <h1 className="exam-page__title">Определите свой уровень русского языка</h1>
        <p className="exam-page__intro">
          Бесплатный тест из {total} вопросов — от простых к сложным. Внимательно читайте каждый вопрос и
          выбирайте один ответ — правильный ответ будет показан сразу. В конце вы узнаете свой уровень (от A0 до C1) и получите рекомендации.
        </p>
      </header>

      <div className="level-intro">
        <ul className="level-intro__facts">
          <li>
            <strong>{total}</strong>
            <span>вопросов</span>
          </li>
          <li>
            <strong>~15</strong>
            <span>минут</span>
          </li>
          <li>
            <strong>A0–C1</strong>
            <span>результат</span>
          </li>
        </ul>

        <ul className="level-intro__scale">
          {(['A0', ...levelOrder] as ResultLevel[]).map((level) => (
            <li key={level}>
              <span className="level-badge level-badge--sm" data-level={level}>
                {level}
              </span>
              <span>{levelInfo[level].name}</span>
            </li>
          ))}
        </ul>

        {saved ? (
          <p className="level-intro__saved">
            Ваш прошлый результат: <strong>{saved.level}</strong> — {levelInfo[saved.level].name} ({saved.score} из{' '}
            {total})
          </p>
        ) : null}

        <button type="button" className="exam-btn exam-btn--primary level-intro__start" onClick={onStart}>
          {saved ? 'Пройти тест ещё раз' : 'Начать тест'}
        </button>
      </div>
    </>
  )
}

type PlayerProps = { answers: number[]; onAnswer: (optionIndex: number) => void; onExit: () => void }

function Player({ answers, onAnswer, onExit }: PlayerProps) {
  const index = answers.length
  const question = levelQuestions[index]
  const [picked, setPicked] = useState<number | null>(null)

  const next = () => {
    if (picked === null) return
    setPicked(null)
    onAnswer(picked)
  }

  return (
    <div className="exam-player">
      <div className="exam-player__top">
        <button type="button" className="exam-player__back" onClick={onExit}>
          ← Выйти
        </button>
        <span className="exam-player__variant">Тест на уровень</span>
      </div>

      <div className="exam-player__progress" aria-hidden="true">
        <div className="exam-player__progress-track">
          <div className="exam-player__progress-fill" style={{ width: `${(index / total) * 100}%` }} />
        </div>
        <span className="exam-player__progress-label">
          Вопрос {index + 1} из {total}
        </span>
      </div>

      <article key={question.id} className="exam-question">
        <span className="exam-question__type">{question.hint ?? 'Выберите правильный ответ'}</span>
        <h2 className="exam-question__title">{question.title}</h2>

        <div className="exam-question__group">
          <ul className="exam-question__options">
            {question.options.map((option, i) => {
              let state = ''
              if (picked !== null) {
                if (i === question.correct) state = 'correct'
                else if (i === picked) state = 'incorrect'
              }
              return (
                <li key={option}>
                  <button
                    type="button"
                    className={`exam-question__option ${state ? `exam-question__option--${state}` : ''}`}
                    disabled={picked !== null}
                    onClick={() => setPicked(i)}
                  >
                    <span className="exam-question__option-text">{option}</span>
                    {state ? (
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

        {picked !== null ? (
          <p
            className={`level-feedback ${picked === question.correct ? 'level-feedback--ok' : 'level-feedback--bad'}`}
            role="status"
          >
            {picked === question.correct ? 'Правильно! 👍' : `Неправильно. Правильный ответ: ${question.options[question.correct]}`}
          </p>
        ) : null}

        <div className="exam-question__footer">
          <button type="button" className="exam-btn exam-btn--primary" disabled={picked === null} onClick={next}>
            {index + 1 === total ? 'Узнать уровень' : 'Далее →'}
          </button>
        </div>
      </article>
    </div>
  )
}

function Result({ answers, onRestart }: { answers: number[]; onRestart: () => void }) {
  const [showReview, setShowReview] = useState(false)
  const correctByLevel = countCorrect(answers)
  const level = computeLevel(correctByLevel)
  const info = levelInfo[level]
  const score = Object.values(correctByLevel).reduce((a, b) => a + b, 0)
  const wrong = levelQuestions.filter((q, i) => answers[i] !== q.correct)

  return (
    <div className="exam-result">
      <div className="exam-result__hero level-result__hero">
        <span className="level-result__label">Ваш уровень</span>
        <span className="level-badge" data-level={level}>
          {level}
        </span>
        <h2 className="exam-result__title">{info.name}</h2>
        <p className="level-result__group">{info.group}</p>
        <p className="exam-result__score">
          {score} из {total} <span>правильных ответов</span>
        </p>
        <p className="level-result__desc">{info.description}</p>
        <p className="level-result__advice">{info.advice}</p>
      </div>

      <div className="level-result__breakdown">
        <h3 className="exam-result__review-title">Результат по уровням</h3>
        <ul>
          {levelOrder.map((l) => {
            const size = levelSizes[l]
            const passed = correctByLevel[l] >= levelPassMark[l]
            return (
              <li key={l} className={passed ? 'is-passed' : ''}>
                <span className="level-badge level-badge--sm" data-level={l}>
                  {l}
                </span>
                <span className="level-result__bar">
                  <span style={{ width: `${(correctByLevel[l] / size) * 100}%` }} />
                </span>
                <span className="level-result__count">
                  {correctByLevel[l]}/{size}
                </span>
              </li>
            )
          })}
        </ul>
        <p className="level-result__note">
          Уровень засчитывается, если правильно отвечено на большую часть вопросов этого уровня и всех уровней
          ниже.
        </p>
      </div>

      <div className="level-result__cta">
        <h3>Хотите повысить уровень?</h3>
        <p>Запишитесь на занятия — мы подберём группу под ваш уровень {level}.</p>
        <Link to="/#contact" className="exam-btn exam-btn--primary">
          Записаться на курс
        </Link>
      </div>

      {wrong.length > 0 ? (
        <div className="exam-result__review">
          <button type="button" className="exam-btn exam-btn--outline" onClick={() => setShowReview((v) => !v)}>
            {showReview ? 'Скрыть ошибки' : `Посмотреть ошибки (${wrong.length})`}
          </button>
          {showReview ? (
            <ul className="exam-result__review-list">
              {wrong.map((q) => (
                <li key={q.id} className="exam-result__review-item">
                  <span className="exam-result__review-q">{q.title}</span>
                  <span className="exam-result__review-a">Правильный ответ: {q.options[q.correct]}</span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}

      <div className="exam-result__actions">
        <button type="button" className="exam-btn exam-btn--outline" onClick={onRestart}>
          🔁 Пройти ещё раз
        </button>
      </div>
    </div>
  )
}
