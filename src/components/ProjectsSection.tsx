import { withBase } from '../utils/withBase'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import './ProjectsSection.css'

const projects = [
  {
    id: 'audiobook',
    image: '/img_app_audiobook.png',
    title: 'Омӯзиши забони руси аз сифр барои навомӯзон',
    description:
      'Китоб барои инсон ғизои маънавӣ буда инсон ба воситаи мутолиаи он метавонад худро аз вартаи ҷаҳолат раҳоӣ диҳад. Тамоми комёбиҳои илмие, ки то ба имрӯз дар сайёраи Замин ба амал омадааст натиҷаи мутолиаи китоб ва дар амал татбиқ намудани маҳсули он мебошад.',
    url: 'https://play.google.com/store/apps/details?id=tjk.programs.audiobookrus&pcampaignid=web_share',
    storeLabel: 'Забони рӯси барои навомӯзон',
    accent: '#2563eb',
  },
  {
    id: 'patent',
    image: '/img_app_patent.png',
    title: 'Тесты на экзамен патент 2025',
    description:
      'Мо ба диққати шумо барномаи саволҳои имтиҳони патентӣ дар Русия дар соли 2025 пешниҳод менамоем. Ин дастур ба шумо барои бомуваффақият омода шудан ба имтиҳон кӯмак хоҳад кард.',
    url: 'https://play.google.com/store/apps/details?id=com.e2.quizapp&pcampaignid=web_share',
    storeLabel: 'Тесты ПАТЕНТ, РВП, ВНЖ 2026',
    accent: '#0ea5e9',
  },
  {
    id: 'dictionary',
    image: '/img_app_dictionary.png',
    title: 'Русско - таджикский словарь',
    description:
      'Приложение «Русско-таджикский словарь» представляет собой удобный и многофункциональный инструмент для пользователей, желающих расширить свой словарный запас в русско-таджикской лексике.',
    url: 'https://play.google.com/store/apps/details?id=tjk.programs.rustjk&pcampaignid=web_share',
    storeLabel: 'Русско - таджикский словарь',
    accent: '#eab308',
  },
] as const

export default function ProjectsSection() {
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
      { threshold: 0.1 },
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <section
      ref={sectionRef}
      id="projects"
      className={`projects ${visible ? 'projects--visible' : ''}`}
      aria-labelledby="projects-title"
    >
      <div className="projects__inner">
        <header className="projects__header">
          <span className="projects__emoji" aria-hidden="true">
            📱
          </span>
          <h2 id="projects-title" className="projects__title">
            Наши проекты
          </h2>
          <p className="projects__lead">
            Мы разработали несколько инновационных мобильных приложений, которые
            делают изучение русского языка удобным, эффективным и доступным в
            любое время и в любом месте.
          </p>
        </header>

        <div className="projects__grid">
          {projects.map((project, index) => (
            <article
              key={project.id}
              className="projects__card"
              style={
                {
                  '--card-delay': `${index * 100 + 200}ms`,
                  '--card-accent': project.accent,
                } as CSSProperties
              }
            >
              <div className="projects__visual">
                <div className="projects__phone">
                  <img
                    src={withBase(project.image)}
                    alt={project.title}
                    loading="lazy"
                  />
                </div>
              </div>

              <div className="projects__content">
                <h3>{project.title}</h3>
                <p>{project.description}</p>
                <a
                  href={project.url}
                  className="projects__link"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Скачать в Google Play
                  <span className="projects__link-sub">{project.storeLabel}</span>
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
