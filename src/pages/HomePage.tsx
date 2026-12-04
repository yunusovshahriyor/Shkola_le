import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import AboutSection from '../components/AboutSection'
import AchievementsSection from '../components/AchievementsSection'
import Hero from '../components/Hero'
import CoursesSection from '../components/CoursesSection'
import MissionSection from '../components/MissionSection'
import BlogSection from '../components/BlogSection'
import ContactSection from '../components/ContactSection'
import ProjectsSection from '../components/ProjectsSection'

export default function HomePage() {
  const { hash } = useLocation()

  useEffect(() => {
    if (!hash) return
    const timer = window.setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView(), 50)
    return () => window.clearTimeout(timer)
  }, [hash])

  return (
    <>
      <Hero />
      <AboutSection />
      <AchievementsSection />

      <main className="site-main">
        <MissionSection />
        <CoursesSection />
        <ProjectsSection />
        <BlogSection />
        <ContactSection />
      </main>
    </>
  )
}
