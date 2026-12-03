import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import { useSearchParams } from 'react-router-dom'
import { usePhraseDays } from '../hooks/usePhraseDays'
import StudySession from '../components/StudySession'
import './PhrasesPage.css'

const TOTAL_STAGES = 3

export default function PhrasesPage() {
  const { days: phraseDays, loading } = usePhraseDays()
  const [searchParams] = useSearchParams()
  const dayFromUrl = searchParams.get('day')
  const [selectedDayId, setSelectedDayId] = useState<string | null>(null)
  const [studyOpen, setStudyOpen] = useState(false)
  const [progress, setProgress] = useState<Record<string, number>>({})
  const [appliedUrlDay, setAppliedUrlDay] = useState(false)

  // Агар тавассути линки бот (масалан аз тугмаи «Омӯзиш») ба саҳифа бо
  // ?day=<id> ворид шуда бошем, ҳамон рӯзро мустақим кушоем.
  useEffect(() => {
    if (appliedUrlDay || !dayFromUrl) return
    const match = phraseDays.find((d) => d.id === dayFromUrl)
    if (match) {
      setSelectedDayId(match.id)
      setStudyOpen(true)
      setAppliedUrlDay(true)
    }
  }, [appliedUrlDay, dayFromUrl, phraseDays])

  const selectedDay = phraseDays.find((d) => d.id === selectedDayId) ?? phraseDays[0]

  const progressKey = (id: number) => `${selectedDay?.id}:${id}`
  const getProgress = (id: number) => progress[progressKey(id)] ?? 0

  const dayProgress = useMemo(() => {
    const map: Record<number, number> = {}
    selectedDay?.phrases.forEach((p) => {
      map[p.id] = progress[progressKey(p.id)] ?? 0
    })
    return map
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [progress, selectedDay])

  useEffect(() => {
    document.body.style.overflow = studyOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [studyOpen])

  const effectiveSelectedId = selectedDayId ?? phraseDays[0]?.id ?? null

  const handleSelectDay = (dayId: string) => {
    setSelectedDayId(dayId)
    setStudyOpen(false)
  }

  const handleMarkKnown = (id: number) => {
    setProgress((prev) => ({ ...prev, [progressKey(id)]: TOTAL_STAGES }))
  }

  const handleStagePass = (ids: number[]) => {
    setProgress((prev) => {
      const next = { ...prev }
      ids.forEach((id) => {
        const key = progressKey(id)
        next[key] = Math.min(TOTAL_STAGES, (next[key] ?? 0) + 1)
      })
      return next
    })
  }

  const handleResetDay = () => {
    setProgress((prev) => {
      const next = { ...prev }
      selectedDay.phrases.forEach((p) => {
        delete next[progressKey(p.id)]
      })
      return next
    })
    setStudyOpen(false)
    requestAnimationFrame(() => setStudyOpen(true))
  }

  if (studyOpen && selectedDay) {
    return (
      <div className="study-focus" role="dialog" aria-modal="true" aria-label="Режим обучения">
        <div className="study-focus__bar">
          <button
            type="button"
            className="study-focus__exit"
            onClick={() => setStudyOpen(false)}
          >
            ✕ Выйти
          </button>
          <span className="study-focus__day">
            {selectedDay.date} · {selectedDay.title}
          </span>
        </div>

        <div className="study-focus__body">
          <StudySession
            key={selectedDay.id}
            phrases={selectedDay.phrases}
            progress={dayProgress}
            onMarkKnown={handleMarkKnown}
            onStagePass={handleStagePass}
            onResetDay={handleResetDay}
            onExit={() => setStudyOpen(false)}
          />
        </div>
      </div>
    )
  }

  return (
    <main className="phrases-page">
      <div className="phrases-page__decor" aria-hidden="true" />

      <div className="phrases-page__inner">
        <header className="phrases-page__header">
          <h1 className="phrases-page__title">Ежедневные фразы и слова</h1>
          <p className="phrases-page__intro">
            Каждый день мы добавляем новую подборку слов и фраз. Выберите день
            ниже, изучите лексику и закрепите её с помощью карточек, тестов и
            игры на память.
          </p>
        </header>

        {selectedDay ? (
          <>
            <div className="phrases-page__day-filter-wrap">
              <div className="phrases-page__day-filter" role="tablist" aria-label="Выбор дня">
                {phraseDays.map((day, index) => (
                  <button
                    key={day.id}
                    type="button"
                    role="tab"
                    aria-selected={effectiveSelectedId === day.id}
                    className={`phrases-page__day ${effectiveSelectedId === day.id ? 'phrases-page__day--active' : ''}`}
                    style={{ '--day-delay': `${index * 60}ms` } as CSSProperties}
                    onClick={() => handleSelectDay(day.id)}
                    title={`${day.date} · ${day.title}`}
                  >
                    <span className="phrases-page__day-date">{day.date}</span>
                    <span className="phrases-page__day-title">{day.title}</span>
                  </button>
                ))}
              </div>
            </div>

            <section className="phrases-page__list-block" aria-labelledby="phrases-page-list-title">
              <div className="phrases-page__list-head">
                <h2 id="phrases-page-list-title" className="phrases-page__subtitle">
                  {selectedDay.date} · {selectedDay.title}
                </h2>
              </div>

              <ul className="phrases-page__list">
                {selectedDay.phrases.map((item, index) => {
                  const stages = getProgress(item.id)
                  return (
                    <li
                      key={item.id}
                      className="phrases-page__list-item"
                      style={{ '--item-delay': `${index * 30}ms` } as CSSProperties}
                    >
                      <div className="phrases-page__list-text">
                        <span className="phrases-page__list-ru">{item.ru}</span>
                        <span className="phrases-page__list-tj">{item.tj}</span>
                      </div>
                      <div
                        className={`phrases-page__list-progress ${stages === TOTAL_STAGES ? 'phrases-page__list-progress--done' : ''}`}
                        style={{ '--progress-pct': `${(stages / TOTAL_STAGES) * 100}%` } as CSSProperties}
                        aria-label={`Прогресс изучения: ${stages} из ${TOTAL_STAGES}`}
                        title={`Прогресс изучения: ${stages} из ${TOTAL_STAGES}`}
                      >
                        {stages === TOTAL_STAGES ? (
                          <span className="phrases-page__list-progress-check" aria-hidden="true">
                            ✓
                          </span>
                        ) : (
                          <span className="phrases-page__list-progress-count" aria-hidden="true">
                            {stages}
                          </span>
                        )}
                      </div>
                    </li>
                  )
                })}
              </ul>

              <div className="phrases-page__study-bar">
                <button type="button" className="phrases-page__study-btn" onClick={() => setStudyOpen(true)}>
                  🎓 Начать обучение
                </button>
              </div>
            </section>
          </>
        ) : loading ? (
          <div className="phrases-page__loading" role="status" aria-live="polite">
            <div className="phrases-page__loading-track">
              <div className="phrases-page__loading-fill" />
            </div>
            <span className="phrases-page__loading-label">Загружаем подборки слов…</span>
          </div>
        ) : (
          <p className="phrases-page__empty">
            Пока нет опубликованных подборок. Совсем скоро здесь появятся новые
            слова и фразы.
          </p>
        )}
      </div>
    </main>
  )
}
