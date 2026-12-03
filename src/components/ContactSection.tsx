import { useEffect, useRef, useState, type CSSProperties } from 'react'
import './ContactSection.css'

const contacts = [
  {
    id: 'phone',
    label: 'Телефон',
    value: '+992 00 788 75 98',
    href: 'tel:+992007887598',
    hint: 'Звоните или пишите в мессенджерах',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M5 4h4l2 5-2 1.5a11 11 0 005.5 5.5L16 14l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    id: 'email',
    label: 'Электронная почта',
    value: 'lutfullo.haq@gmail.com',
    href: 'mailto:lutfullo.haq@gmail.com',
    hint: 'Ответим в течение 24 часов',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect
          x="3"
          y="5"
          width="18"
          height="14"
          rx="2"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <path
          d="M3 7l9 6 9-6"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
] as const

export default function ContactSection() {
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
      id="contact"
      className={`contact ${visible ? 'contact--visible' : ''}`}
      aria-labelledby="contact-title"
    >
      <div className="contact__pattern" aria-hidden="true" />

      <div className="contact__inner">
        <header className="contact__header">
          <span className="contact__emoji" aria-hidden="true">
            ✉️
          </span>
          <h2 id="contact-title" className="contact__title">
            Контактная информация
          </h2>
          <p className="contact__lead">
            Свяжитесь с нами удобным способом — мы подберём группу по уровню,
            ответим на вопросы и назначим время для пробного занятия.
          </p>
        </header>

        <div className="contact__grid">
          {contacts.map((item, index) => (
            <a
              key={item.id}
              href={item.href}
              className="contact__card"
              style={
                { '--card-delay': `${index * 100 + 200}ms` } as CSSProperties
              }
            >
              <span className="contact__card-icon">{item.icon}</span>
              <span className="contact__card-label">{item.label}</span>
              <span className="contact__card-value">{item.value}</span>
              <span className="contact__card-hint">{item.hint}</span>
            </a>
          ))}

          <div className="contact__info">
            <h3>Школа LE</h3>
            <p>
              Онлайн-уроки русского языка для студентов из разных стран.
              Занятия проходят через Telegram и Zoom в удобное для вас время.
            </p>
            <ul className="contact__features">
              <li>Бесплатная консультация</li>
              <li>Подбор группы по уровню</li>
              <li>Пробное занятие</li>
            </ul>
            <a href="#courses" className="contact__courses-link">
              Смотреть курсы
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
