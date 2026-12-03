import { withBase } from '../utils/withBase'
import { useEffect, useRef, useState } from 'react'
import './AboutSection.css'

export default function AboutSection() {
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
      { threshold: 0.15 },
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <section
      ref={sectionRef}
      className={`about ${visible ? 'about--visible' : ''}`}
      aria-labelledby="about-title"
    >
      <div className="about__decor about__decor--left" aria-hidden="true" />
      <div className="about__decor about__decor--right" aria-hidden="true" />

      <div className="about__inner">
        <header className="about__header">
          <span className="about__badge">Основатель Школы LE</span>
          <h2 id="about-title" className="about__title">
            Меня зовут Лутфулло Элмуродов
          </h2>
          <p className="about__role">
            Я преподаватель русского языка как иностранного.
          </p>
        </header>

        <div className="about__grid">
          <div className="about__visual">
            <div className="about__photo-frame">
              <div className="about__photo-glow" aria-hidden="true" />
              <img
                src={withBase("/img_lutfullo.png")}
                alt="Лутфулло Элмуродов — преподаватель русского языка"
                className="about__photo"
                width={480}
                height={480}
                loading="lazy"
              />
              <div className="about__photo-accent" aria-hidden="true" />
            </div>
            <ul className="about__tags" aria-label="Направления обучения">
              <li>Грамматика</li>
              <li>Культура России</li>
              <li>Разговорная речь</li>
            </ul>
          </div>

          <div className="about__content">
            <p className="about__text">
              Как основатель и главный преподаватель Школы LE, я, Лутфулло
              Элмуродов, посвятил себя созданию эффективной и увлекательной среды
              для изучения русского языка. Моя миссия — помочь вам не только
              освоить грамматику и лексику, но и глубоко погрузиться в богатую
              культуру России.
            </p>
            <p className="about__text">
              В Школе LE мы используем современные методики, индивидуальный
              подход и интерактивные материалы, чтобы каждый урок был максимально
              полезным и интересным. Мы верим, что изучение языка должно быть не
              только эффективным, но и вдохновляющим путешествием. Присоединяйтесь
              к нам, чтобы открыть для себя мир русского языка и достичь своих
              целей!
            </p>
            <a href="#courses" className="about__cta">
              Начать обучение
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
