import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

const SITE_URL = 'https://shkolale.ru'

type PageMeta = { title: string; description: string }

const defaultMeta: PageMeta = {
  title: 'Школа LE — онлайн-уроки русского языка, тесты на патент, РВП и ВНЖ',
  description:
    'Школа LE — языковая школа: уроки русского языка онлайн для таджикоязычных, подготовка к экзаменам на патент, РВП и ВНЖ, тесты, фразы и русско-таджикский словарь.',
}

const pages: Record<string, PageMeta> = {
  '/phrases': {
    title: 'Русские фразы и слова для практики — Школа LE',
    description:
      'Учите русские фразы и слова по дням: карточки, тесты «русский → таджикский», «таджикский → русский» и игра «Найди пару».',
  },
  '/level': {
    title: 'Тест на уровень русского языка онлайн (A1–C1) — Школа LE',
    description:
      'Бесплатный тест из 40 вопросов: узнайте свой уровень русского языка от A0 до C1 и получите рекомендации по обучению.',
  },
  '/tests': {
    title: 'Тесты и викторины по русскому языку — Школа LE',
    description: 'Регулярно обновляемые викторины по русскому языку: выберите день и проверьте свои знания.',
  },
  '/exam/patent': {
    title: 'Тест на патент 2026 — все варианты с ответами — Школа LE',
    description:
      'Тренировочные варианты экзамена на патент: русский язык, история России и основы законодательства. Проверка ответов и результат сразу.',
  },
  '/exam/rvp': {
    title: 'Тест на РВП 2026 — все варианты с ответами — Школа LE',
    description:
      'Тренировочные варианты комплексного экзамена на РВП: чтение, аудирование, письмо и говорение. Проверьте себя онлайн.',
  },
  '/exam/vnz': {
    title: 'Тест на ВНЖ 2026 — все варианты с ответами — Школа LE',
    description:
      'Тренировочные варианты комплексного экзамена на вид на жительство: чтение, аудирование, история и право. Проверьте себя онлайн.',
  },
}

function setMeta(selector: string, attribute: string, value: string) {
  document.head.querySelector(selector)?.setAttribute(attribute, value)
}

/** Обновляет title/description/canonical/og при смене страницы (сайт одностраничный). */
export default function RouteMeta() {
  const { pathname } = useLocation()

  useEffect(() => {
    const path = pathname.length > 1 ? pathname.replace(/\/$/, '') : pathname
    const meta = pages[path] ?? defaultMeta
    const url = `${SITE_URL}${path === '/' ? '/' : path}`

    document.title = meta.title
    setMeta('meta[name="description"]', 'content', meta.description)
    setMeta('link[rel="canonical"]', 'href', url)
    setMeta('meta[property="og:url"]', 'content', url)
    setMeta('meta[property="og:title"]', 'content', meta.title)
    setMeta('meta[property="og:description"]', 'content', meta.description)
    setMeta('meta[name="twitter:title"]', 'content', meta.title)
    setMeta('meta[name="twitter:description"]', 'content', meta.description)
  }, [pathname])

  return null
}
