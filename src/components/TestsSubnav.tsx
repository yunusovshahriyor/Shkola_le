import { NavLink } from 'react-router-dom'
import './TestsSubnav.css'

const testsLinks = [
  { to: '/level', label: 'Уровень' },
  { to: '/exam/patent', label: 'Патент' },
  { to: '/exam/rvp', label: 'РВП' },
  { to: '/exam/vnz', label: 'ВНЖ' },
  { to: '/tests', label: 'Викторины' },
] as const

export default function TestsSubnav() {
  return (
    <nav className="tests-subnav" aria-label="Разделы тестов">
      {testsLinks.map((link) => (
        <NavLink
          key={link.to}
          to={link.to}
          className={({ isActive }) => `tests-subnav__link ${isActive ? 'tests-subnav__link--active' : ''}`}
        >
          {link.label}
        </NavLink>
      ))}
    </nav>
  )
}
