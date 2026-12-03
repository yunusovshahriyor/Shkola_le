import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { usePhraseDays } from '../hooks/usePhraseDays'
import './BlogSection.css'

const PHRASES_PREVIEW_COUNT = 6

type BlogPost = {
  id: string
  category: string
  title: string
  excerpt: string
  date: string
  readTime: string
  accent: string
}

const posts: BlogPost[] = [
  {
    id: '1',
    category: 'Фонетика',
    title: 'Как правильно произносить русские звуки «ы» и «р»',
    excerpt:
      'Разбираем самые сложные звуки для иностранцев: упражнения, типичные ошибки таджикоязычных студентов и простые приёмы для ежедневной практики.',
    date: '12 мая 2026',
    readTime: '6 мин',
    accent: '#2563eb',
  },
  {
    id: '2',
    category: 'Лексика',
    title: '10 полезных фраз для повседневного общения',
    excerpt:
      'Собрали живые выражения для магазина, работы и знакомств — с переводом и примерами в диалогах, которые можно сразу использовать.',
    date: '5 мая 2026',
    readTime: '4 мин',
    accent: '#0ea5e9',
  },
  {
    id: '3',
    category: 'Грамматика',
    title: 'Когда использовать «был», «была» и «было»',
    excerpt:
      'Прошедшее время в русском языке часто вызывает путаницу. Объясняем род и число на понятных примерах без сложной терминологии.',
    date: '28 апреля 2026',
    readTime: '7 мин',
    accent: '#2a5a48',
  },
  {
    id: '4',
    category: 'Культура',
    title: 'Русская культура: что важно знать иностранцу',
    excerpt:
      'Традиции, этикет, праздники и менталитет — как понимать русских собеседников и чувствовать себя увереннее в разговоре.',
    date: '20 апреля 2026',
    readTime: '8 мин',
    accent: '#8b5cf6',
  },
  {
    id: '5',
    category: 'Советы',
    title: 'Как расширить словарный запас за 30 дней',
    excerpt:
      'Пошаговый план: карточки, аудио, чтение и разговорная практика. Методика, которую мы используем в Школе LE на занятиях.',
    date: '14 апреля 2026',
    readTime: '5 мин',
    accent: '#ca8a04',
  },
  {
    id: '6',
    category: 'Экзамены',
    title: 'Подготовка к экзамену на патент: с чего начать',
    excerpt:
      'Структура экзамена, типичные задания и ресурсы для самостоятельной подготовки — включая наше приложение с тестами.',
    date: '8 апреля 2026',
    readTime: '9 мин',
    accent: '#059669',
  },
]

export default function BlogSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const [visible, setVisible] = useState(false)
  const { days: phraseDays } = usePhraseDays()
  const previewDay = phraseDays[0]
  const previewPhrases = previewDay?.phrases.slice(0, PHRASES_PREVIEW_COUNT) ?? []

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
      { threshold: 0.1 },
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <section
      ref={sectionRef}
      id="blog"
      className={`blog ${visible ? 'blog--visible' : ''}`}
      aria-labelledby="blog-title"
    >
      <div className="blog__decor" aria-hidden="true" />

      <div className="blog__inner">
        <header className="blog__header">
          <span className="blog__emoji" aria-hidden="true">
            📝
          </span>
          <h2 id="blog-title" className="blog__title">
            Блог о русском языке
          </h2>
          <p className="blog__lead">
            Полезные советы, интересные факты и практические материалы для
            изучения русского языка. Наш блог — это место, где вы найдёте
            вдохновение, мотивацию и инструменты для успешного прогресса.
          </p>
        </header>

        {previewPhrases.length > 0 ? (
          <div className="blog__phrases">
            <div className="blog__phrases-head">
              <span className="blog__phrases-badge">📚 Обновляется каждый день</span>
              <h3 className="blog__phrases-title">Слова и фразы дня</h3>
              <p className="blog__phrases-lead">
                Каждый день мы добавляем новую подборку слов и фраз. Вот немного
                из последней — «{previewDay?.title}»:
              </p>
            </div>

            <ul className="blog__phrases-list">
              {previewPhrases.map((phrase, index) => (
                <li
                  key={phrase.id}
                  className="blog__phrase-item"
                  style={{ '--phrase-delay': `${index * 60 + 100}ms` } as CSSProperties}
                >
                  <span className="blog__phrase-ru">{phrase.ru}</span>
                  <span className="blog__phrase-tj">{phrase.tj}</span>
                </li>
              ))}
            </ul>

            <Link to="/phrases" className="blog__phrases-cta">
              Смотреть все фразы и пройти тесты
              <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path
                  d="M4 10h12M11 5l5 5-5 5"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </Link>
          </div>
        ) : null}

        <div className="blog__grid">
          {posts.map((post, index) => (
            <article
              key={post.id}
              className={`blog__card ${index === 0 ? 'blog__card--featured' : ''}`}
              style={
                {
                  '--card-delay': `${index * 80 + 180}ms`,
                  '--card-accent': post.accent,
                } as CSSProperties
              }
            >
              <div className="blog__card-visual" aria-hidden="true">
                <span className="blog__card-icon">
                  {post.category === 'Фонетика' && '🗣️'}
                  {post.category === 'Лексика' && '📚'}
                  {post.category === 'Грамматика' && '✏️'}
                  {post.category === 'Культура' && '🏛️'}
                  {post.category === 'Советы' && '💡'}
                  {post.category === 'Экзамены' && '📋'}
                </span>
              </div>
              <div className="blog__card-body">
                <span className="blog__category">{post.category}</span>
                <h3>{post.title}</h3>
                <p>{post.excerpt}</p>
                <footer className="blog__meta">
                  <time dateTime="2026">{post.date}</time>
                  <span>{post.readTime} чтения</span>
                </footer>
                <a href="#contact" className="blog__read-more">
                  Читать далее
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
            </article>
          ))}
        </div>

        <div className="blog__cta">
          <p>Хотите получать новые статьи первыми?</p>
          <a href="#contact" className="blog__cta-btn">
            Подписаться на обновления
          </a>
        </div>
      </div>
    </section>
  )
}
