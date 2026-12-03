import AboutSection from '../components/AboutSection'
import AchievementsSection from '../components/AchievementsSection'
import Hero from '../components/Hero'
import CoursesSection from '../components/CoursesSection'
import MissionSection from '../components/MissionSection'
import BlogSection from '../components/BlogSection'
import ContactSection from '../components/ContactSection'
import ProjectsSection from '../components/ProjectsSection'

export default function HomePage() {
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
