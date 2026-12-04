import { withBase } from '../utils/withBase'
import type { CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import './Hero.css'

const features = [
  {
    title: 'Современные технологии',
    description:
      'Мы используем передовые технологии в обучении, создаём интерактивные платформы и обеспечиваем доступность образования.',
  },
  {
    title: 'Образовательные курсы',
    description:
      'Мы разрабатываем различные курсы для всех уровней, от начального изучения до подготовки к международным экзаменам.',
  },
  {
    title: 'Связь и поддержка',
    description:
      'Мы поддерживаем постоянную связь со студентами, решаем их вопросы и проблемы и контролируем процесс обучения.',
  },
] as const

export default function Hero() {
  return (
    <section id="home" className="hero">
      <div className="hero__bg" aria-hidden="true">
        <img src={withBase("/img_hero.jpg")} alt="" className="hero__bg-image" />
        <div className="hero__bg-overlay" />
        <div className="hero__bg-shine" />
      </div>

      <div className="hero__inner">
        <div className="hero__main">
          <h1 className="hero__title">
            Изучайте русский язык
            <span>с Школа LE</span>
          </h1>
          <p className="hero__subtitle">
            Современные методы обучения, опытные преподаватели и индивидуальный
            подход к каждому ученику
          </p>
          <div className="hero__actions">
            <a href="#courses" className="hero__cta">
              Подробнее...
            </a>
            <Link to="/level" className="hero__cta hero__cta--ghost">
              Узнать свой уровень
            </Link>
          </div>
        </div>

        <div className="hero__features">
          {features.map((item, index) => (
            <article
              key={item.title}
              className="hero__feature"
              style={
                { '--feature-delay': `${index * 120 + 400}ms` } as CSSProperties
              }
            >
              <span className="hero__feature-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none">
                  <circle
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M7 12.5l3 3 7-7"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
