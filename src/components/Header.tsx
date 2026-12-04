import { useEffect, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { Link, useLocation } from 'react-router-dom'
import { withBase } from '../utils/withBase'
import './Header.css'

type NavChild = { label: string; href: string }
type NavItem = { label: string; href: string; children?: readonly NavChild[] }

const testsChildren: readonly NavChild[] = [
  { label: 'Уровень русского', href: '/level' },
  { label: 'Патент', href: '/exam/patent' },
  { label: 'РВП', href: '/exam/rvp' },
  { label: 'ВНЖ', href: '/exam/vnz' },
  { label: 'Викторины', href: '/tests' },
]

const navItems: readonly NavItem[] = [
  { label: 'Главная', href: '#home' },
  { label: 'Достижения', href: '#achievements' },
  { label: 'Занятия', href: '#courses' },
  { label: 'Фразы', href: '/phrases' },
  { label: 'Тесты', href: '/tests', children: testsChildren },
  { label: 'Блог', href: '#blog' },
  { label: 'Контакт', href: '#contact' },
]

function isRoutePath(href: string): boolean {
  return href.startsWith('/')
}

/** Блокҳо бо фони торик — Header низ бояд торик бошад */
const darkSectionIds = ['home', 'mission', 'contact'] as const

const HEADER_PROBE_Y = 56

function isOverDarkSection(): boolean {
  return darkSectionIds.some((id) => {
    const el = document.getElementById(id)
    if (!el) return false
    const { top, bottom } = el.getBoundingClientRect()
    return top <= HEADER_PROBE_Y && bottom > HEADER_PROBE_Y
  })
}

export default function Header() {
  const location = useLocation()
  const onHome = location.pathname === '/'
  const [onDarkSection, setOnDarkSection] = useState(true)
  const [isCompact, setIsCompact] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeHref, setActiveHref] = useState('#home')
  const [mounted, setMounted] = useState(false)
  const [openGroup, setOpenGroup] = useState<string | null>(null)

  const resolveHref = (href: string) => {
    if (isRoutePath(href)) return href
    return onHome ? href : (withBase(`/${href}`) as string)
  }

  const isItemActive = (href: string) =>
    isRoutePath(href) ? location.pathname === href : onHome && activeHref === href

  const isGroupActive = (item: NavItem) =>
    item.children?.some((child) => location.pathname === child.href) ?? false

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    const updateHeader = () => {
      setOnDarkSection(isOverDarkSection())
      setIsCompact(window.scrollY > 24)
    }

    window.addEventListener('scroll', updateHeader, { passive: true })
    window.addEventListener('resize', updateHeader, { passive: true })
    updateHeader()

    return () => {
      window.removeEventListener('scroll', updateHeader)
      window.removeEventListener('resize', updateHeader)
    }
  }, [])

  useEffect(() => {
    if (!onHome) return

    const sections = navItems
      .filter((item) => !isRoutePath(item.href))
      .map((item) => document.querySelector(item.href))
      .filter(Boolean) as HTMLElement[]

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        if (visible?.target.id) {
          setActiveHref(`#${visible.target.id}`)
        }
      },
      { rootMargin: '-40% 0px -50% 0px', threshold: [0, 0.25, 0.5] },
    )

    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [onHome])

  useEffect(() => {
    if (!openGroup) return
    const close = (event: Event) => {
      if (event instanceof KeyboardEvent) {
        if (event.key === 'Escape') setOpenGroup(null)
        return
      }
      if (!(event.target as HTMLElement).closest('.site-header__item--group')) setOpenGroup(null)
    }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', close)
    }
  }, [openGroup])

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [menuOpen])

  const handleNavClick = (href: string) => {
    setActiveHref(href)
    setMenuOpen(false)
    setOpenGroup(null)
  }

  const mobileMenu = (
    <div
      className={[
        'site-header__mobile',
        menuOpen ? 'site-header__mobile--open' : '',
        onDarkSection ? 'site-header__mobile--dark' : 'site-header__mobile--light',
      ]
        .filter(Boolean)
        .join(' ')}
      aria-hidden={!menuOpen}
    >
      <div
        className="site-header__backdrop"
        onClick={() => setMenuOpen(false)}
        role="presentation"
      />
      <nav className="site-header__drawer" aria-label="Мобильное меню">
        <ul className="site-header__drawer-list">
          {navItems.map((item, index) => (
            <li
              key={item.href}
              style={{ '--drawer-delay': `${index * 55 + 100}ms` } as CSSProperties}
            >
              {item.children ? (
                <>
                  <span
                    className={`site-header__drawer-group ${isGroupActive(item) ? 'is-active' : ''}`}
                  >
                    <span className="site-header__drawer-num">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span>{item.label}</span>
                  </span>
                  <ul className="site-header__drawer-sub">
                    {item.children.map((child) => (
                      <li key={child.href}>
                        <Link
                          to={child.href}
                          className={isItemActive(child.href) ? 'is-active' : ''}
                          onClick={() => handleNavClick(child.href)}
                        >
                          {child.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </>
              ) : isRoutePath(item.href) ? (
                <Link
                  to={item.href}
                  className={isItemActive(item.href) ? 'is-active' : ''}
                  onClick={() => handleNavClick(item.href)}
                >
                  <span className="site-header__drawer-num">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span>{item.label}</span>
                </Link>
              ) : (
                <a
                  href={resolveHref(item.href)}
                  className={isItemActive(item.href) ? 'is-active' : ''}
                  onClick={() => handleNavClick(item.href)}
                >
                  <span className="site-header__drawer-num">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span>{item.label}</span>
                </a>
              )}
            </li>
          ))}
        </ul>

        <div className="site-header__drawer-actions">
          <a
            href={resolveHref('#courses')}
            className="site-header__drawer-cta site-header__drawer-cta--primary"
            onClick={() => handleNavClick('#courses')}
          >
            Записаться на курс
          </a>
          <a
            href={resolveHref('#contact')}
            className="site-header__drawer-cta site-header__drawer-cta--secondary"
            onClick={() => handleNavClick('#contact')}
          >
            Связаться с нами
          </a>
        </div>
      </nav>
    </div>
  )

  return (
    <>
      <header
        className={[
          'site-header',
          onDarkSection ? 'site-header--dark' : 'site-header--light',
          isCompact ? 'site-header--compact' : '',
          menuOpen ? 'site-header--menu-open' : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <div className="site-header__glow" aria-hidden="true" />

        <div className="site-header__inner">
          <a
            href={resolveHref('#home')}
            className="site-header__logo"
            onClick={() => handleNavClick('#home')}
          >
            <span className="site-header__logo-mark">LE</span>
            <span className="site-header__logo-text">Школа LE</span>
          </a>

          <nav className="site-header__nav" aria-label="Основное меню">
            <ul className="site-header__list">
              {navItems.map((item, index) => (
                <li
                  key={item.href}
                  className={`site-header__item ${item.children ? 'site-header__item--group' : ''}`}
                  style={{ '--nav-delay': `${index * 60}ms` } as CSSProperties}
                  onMouseEnter={item.children ? () => setOpenGroup(item.label) : undefined}
                  onMouseLeave={item.children ? () => setOpenGroup(null) : undefined}
                >
                  {item.children ? (
                    <>
                      <button
                        type="button"
                        className={`site-header__link site-header__link--button ${
                          isGroupActive(item) ? 'site-header__link--active' : ''
                        }`}
                        aria-haspopup="true"
                        aria-expanded={openGroup === item.label}
                        onClick={() => setOpenGroup((g) => (g === item.label ? null : item.label))}
                      >
                        <span className="site-header__link-text">{item.label}</span>
                        <svg className="site-header__chevron" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                          <path d="M3 4.5l3 3 3-3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        <span className="site-header__link-glow" aria-hidden="true" />
                      </button>
                      <ul
                        className={`site-header__dropdown ${openGroup === item.label ? 'site-header__dropdown--open' : ''}`}
                      >
                        {item.children.map((child) => (
                          <li key={child.href}>
                            <Link
                              to={child.href}
                              className={`site-header__dropdown-link ${
                                isItemActive(child.href) ? 'site-header__dropdown-link--active' : ''
                              }`}
                              onClick={() => handleNavClick(child.href)}
                            >
                              {child.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </>
                  ) : isRoutePath(item.href) ? (
                    <Link
                      to={item.href}
                      className={`site-header__link ${
                        isItemActive(item.href) ? 'site-header__link--active' : ''
                      }`}
                      onClick={() => handleNavClick(item.href)}
                    >
                      <span className="site-header__link-text">{item.label}</span>
                      <span className="site-header__link-glow" aria-hidden="true" />
                    </Link>
                  ) : (
                    <a
                      href={resolveHref(item.href)}
                      className={`site-header__link ${
                        isItemActive(item.href) ? 'site-header__link--active' : ''
                      }`}
                      onClick={() => handleNavClick(item.href)}
                    >
                      <span className="site-header__link-text">{item.label}</span>
                      <span className="site-header__link-glow" aria-hidden="true" />
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          <a href={resolveHref('#courses')} className="site-header__cta">
            Записаться
          </a>

          <button
            type="button"
            className={`site-header__burger ${menuOpen ? 'site-header__burger--open' : ''}`}
            aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </header>

      {mounted && createPortal(mobileMenu, document.body)}
    </>
  )
}
