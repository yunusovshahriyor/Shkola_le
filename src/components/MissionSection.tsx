import { useEffect, useRef, useState, type CSSProperties } from 'react'
import './MissionSection.css'

const missionItems = [
  {
    num: '01',
    title: 'Улучшить фонетику',
    description: 'правильное произношение русских звуков',
  },
  {
    num: '02',
    title: 'Изучить русскую грамматику',
    description: 'от основ до сложных конструкций',
  },
  {
    num: '03',
    title: 'Познакомиться с русской культурой',
    description: 'традиции, обычаи, менталитет',
  },
  {
    num: '04',
    title: 'Узнать новую лексику',
    description: 'расширение словарного запаса',
  },
  {
    num: '05',
    title: 'Научиться общаться по-русски',
    description: 'преодоление языкового барьера',
  },
  {
    num: '06',
    title: 'Найти отличных преподавателей-носителей языка',
    description: 'профессиональные педагоги',
  },
] as const

export default function MissionSection() {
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
      { threshold: 0.12 },
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <section
      ref={sectionRef}
      id="mission"
      className={`mission ${visible ? 'mission--visible' : ''}`}
      aria-labelledby="mission-title"
    >
      <div className="mission__pattern" aria-hidden="true" />

      <div className="mission__inner">
        <header className="mission__header">
          <span className="mission__icon" aria-hidden="true">
            🎯
          </span>
          <h2 id="mission-title" className="mission__title">
            Наша миссия
          </h2>
          <p className="mission__lead">
            Мы создали этот проект, чтобы помочь иностранцам:
          </p>
        </header>

        <ul className="mission__grid">
          {missionItems.map((item, index) => (
            <li
              key={item.num}
              className="mission__card"
              style={
                { '--card-delay': `${index * 80 + 200}ms` } as CSSProperties
              }
            >
              <span className="mission__card-num">{item.num}</span>
              <div className="mission__card-body">
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
              <span className="mission__card-line" aria-hidden="true" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
