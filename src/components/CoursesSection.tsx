import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import './CoursesSection.css'

const formatBenefits = [
  'Практика разговорной речи в реальном времени с преподавателем и одногруппниками.',
  'Небольшие группы (8–10 человек) — максимум внимания каждому ученику.',
  'Персонализированная обратная связь и рекомендации по ошибкам.',
  'Регулярные домашние задания и проверка результатов.',
  'Аутентичные учебные материалы: диалоги, аудио‑ и видеоматериалы, интерактивные задания.',
  'Гибкий график — дневные и вечерние группы, возможность выбрать интенсивность.',
  'Доступ из любой точки мира — учитесь из дома или в пути.',
] as const

const courses = [
  {
    id: 'course-1',
    num: '01',
    title: 'Русский язык за 3 месяца',
    price: '6 500',
    currency: 'рублей',
    priceNote: 'за весь курс, 3 месяца',
    featured: true,
    details: [
      {
        label: 'Краткое описание',
        text: 'интенсивный курс для быстрого прогресса — систематизация грамматики, расширение словарного запаса и развитие навыков письма и речи.',
      },
      {
        label: 'Формат',
        text: 'онлайн‑занятия с преподавателем, регулярные разговорные клубы, домашние задания и контроль прогресса.',
      },
      {
        label: 'Включено',
        text: 'учебные материалы, проверка домашних заданий, обратная связь от преподавателя.',
      },
      {
        label: 'Подходит',
        text: 'начинающим и тем, кто хочет быстро научиться разговаривать за короткий срок.',
      },
    ],
  },
  {
    id: 'course-2',
    num: '02',
    title: 'Разговорный клуб русского языка',
    price: '2 000',
    currency: '₽',
    priceNote: 'в месяц',
    featured: false,
    details: [
      {
        label: 'Краткое описание',
        text: 'практическая группа для развития устной речи, беглости и уверенности в разговоре.',
      },
      {
        label: 'Формат',
        text: 'регулярные онлайн‑встречи с преподавателем и одногруппниками, тематические обсуждения и ролевые диалоги.',
      },
      {
        label: 'Включено',
        text: 'активная практика в реальном времени и обратная связь по устной речи.',
      },
      {
        label: 'Подходит',
        text: 'для всех уровней русского языка.',
      },
    ],
  },
] as const

const audienceItems = [
  'Начинающим, желающим уверенно заговорить на русском.',
  'Тем, кто хочет улучшить произношение и беглость речи.',
  'Тому, кто готов к регулярной практике и хочет результат.',
] as const

export default function CoursesSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { threshold: 0.08 },
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <section
      ref={sectionRef}
      id="courses"
      className={`courses ${visible ? 'courses--visible' : ''}`}
      aria-labelledby="courses-title"
    >
      <div className="courses__decor" aria-hidden="true" />

      <div className="courses__inner">
        <header className="courses__header">
          <h2 id="courses-title" className="courses__title">
            Групповые онлайн-занятия
          </h2>
          <p className="courses__intro">
            Групповые онлайн‑занятия с опытным преподавателем русского языка —
            эффективный формат для тех, кто хочет улучшить разговорную речь,
            расширить словарный запас и уверенно общаться в повседневных и
            профессиональных ситуациях. Занятия проходят в удобное для вас время
            через{' '}
            <span className="courses__platform courses__platform--tg">
              Telegram
            </span>{' '}
            и{' '}
            <span className="courses__platform courses__platform--zoom">
              Zoom
            </span>
          </p>
          <Link to="/level" className="courses__level-link">
            Не знаете свой уровень? Пройдите бесплатный тест →
          </Link>
        </header>

        <div className="courses__benefits-block">
          <h3 className="courses__subtitle">Преимущества формата</h3>
          <ul className="courses__benefits">
            {formatBenefits.map((item, index) => (
              <li
                key={item}
                className="courses__benefit"
                style={
                  { '--item-delay': `${index * 60 + 150}ms` } as CSSProperties
                }
              >
                <span className="courses__benefit-check" aria-hidden="true">
                  <svg viewBox="0 0 20 20" fill="none">
                    <path
                      d="M5 10l3 3 7-7"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="courses__courses-lead">
          У нас сейчас есть два вида онлайн‑курсов русского языка. Ниже — краткое
          и удобное описание каждого курса с ценами, преимуществами и инструкцией
          по записи.
        </p>

        <div className="courses__cards">
          {courses.map((course, index) => (
            <article
              key={course.id}
              className={`courses__card ${course.featured ? 'courses__card--featured' : ''}`}
              style={
                { '--card-delay': `${index * 120 + 200}ms` } as CSSProperties
              }
            >
              <span className="courses__card-num">Курс №{index + 1}</span>
              <h3 className="courses__card-title">«{course.title}»</h3>
              <div className="courses__price">
                <span className="courses__price-value">{course.price}</span>
                <span className="courses__price-currency">{course.currency}</span>
                <span className="courses__price-note">({course.priceNote})</span>
              </div>
              <ul className="courses__details">
                {course.details.map((detail) => (
                  <li key={detail.label}>
                    <strong>{detail.label}:</strong> {detail.text}
                  </li>
                ))}
              </ul>
              <a href="#contact" className="courses__card-btn">
                Записаться
              </a>
            </article>
          ))}
        </div>

        <div className="courses__bottom">
          <div className="courses__audience">
            <h3>Для кого подходит</h3>
            <ul>
              {audienceItems.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div className="courses__signup">
            <h3>Как записаться</h3>
            <p>
              Свяжитесь с нами по ссылке ниже. Мы подберём группу по уровню и
              назначим удобное время для пробного занятия.
            </p>
            <a href="#contact" className="courses__signup-btn">
              Связаться с нами
              <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path
                  d="M4 10h12M11 5l5 5-5 5"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
