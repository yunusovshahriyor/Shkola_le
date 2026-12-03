import { useEffect, useRef, useState, type CSSProperties } from 'react'
import './AchievementsSection.css'

type Achievement = {
  id: string
  value: number
  suffix: string
  label: string
  icon: 'years' | 'lessons' | 'followers' | 'students'
}

const achievements: Achievement[] = [
  {
    id: 'years',
    value: 5,
    suffix: ' лет',
    label: 'опыта в преподавании русского языка',
    icon: 'years',
  },
  {
    id: 'lessons',
    value: 1000,
    suffix: '+',
    label: 'проведённых занятий',
    icon: 'lessons',
  },
  {
    id: 'followers',
    value: 250000,
    suffix: '+',
    label: 'подписчиков на YouTube и Instagram',
    icon: 'followers',
  },
  {
    id: 'students',
    value: 1000,
    suffix: '+',
    label: 'студентов из разных стран мира',
    icon: 'students',
  },
]

function formatValue(value: number, suffix: string): string {
  if (suffix === ' лет') return `${value}${suffix}`
  const formatted = value.toLocaleString('ru-RU').replace(/\s/g, ' ')
  return `${formatted}${suffix}`
}

function useCountUp(target: number, active: boolean, duration = 1800) {
  const [count, setCount] = useState(0)

  useEffect(() => {
    if (!active) return

    let start: number | null = null
    let frameId: number

    const step = (timestamp: number) => {
      if (start === null) start = timestamp
      const progress = Math.min((timestamp - start) / duration, 1)
      const eased = 1 - (1 - progress) ** 3
      setCount(Math.floor(eased * target))
      if (progress < 1) frameId = requestAnimationFrame(step)
    }

    frameId = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frameId)
  }, [active, target, duration])

  return count
}

function AchievementIcon({ type }: { type: Achievement['icon'] }) {
  const icons = {
    years: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" />
        <path
          d="M12 7v5l3 2"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    ),
    lessons: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M4 6h16M4 12h10M4 18h14"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <rect
          x="16"
          y="9"
          width="5"
          height="7"
          rx="1"
          stroke="currentColor"
          strokeWidth="1.5"
        />
      </svg>
    ),
    followers: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M17 11a4 4 0 10-8 0M3 20a7 7 0 0114 0M21 8v6M18 11h6"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    ),
    students: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="8" r="3.5" stroke="currentColor" strokeWidth="1.5" />
        <path
          d="M5 20a7 7 0 0114 0M19 9l2 2-2 2"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  }

  return <span className="achievements__icon">{icons[type]}</span>
}

function StatCard({
  item,
  active,
  delay,
}: {
  item: Achievement
  active: boolean
  delay: number
}) {
  const count = useCountUp(item.value, active)

  return (
    <article
      className="achievements__card"
      style={{ '--card-delay': `${delay}ms` } as CSSProperties}
    >
      <AchievementIcon type={item.icon} />
      <p className="achievements__value">
        {formatValue(count, item.suffix)}
      </p>
      <p className="achievements__label">{item.label}</p>
      <span className="achievements__card-shine" aria-hidden="true" />
    </article>
  )
}

export default function AchievementsSection() {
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
      { threshold: 0.2 },
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <section
      ref={sectionRef}
      id="achievements"
      className={`achievements ${visible ? 'achievements--visible' : ''}`}
      aria-labelledby="achievements-title"
    >
      <div className="achievements__blob achievements__blob--1" aria-hidden="true" />
      <div className="achievements__blob achievements__blob--2" aria-hidden="true" />

      <div className="achievements__inner">
        <header className="achievements__header">
          <span className="achievements__emoji" aria-hidden="true">
            📊
          </span>
          <h2 id="achievements-title" className="achievements__title">
            Наши достижения
          </h2>
          <p className="achievements__lead">
            За годы работы мы достигли впечатляющих результатов:
          </p>
        </header>

        <div className="achievements__grid">
          {achievements.map((item, index) => (
            <StatCard
              key={item.id}
              item={item}
              active={visible}
              delay={index * 100 + 250}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
