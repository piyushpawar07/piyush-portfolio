import { useEffect } from 'react'
import { Navigation } from '../components/layout/Navigation'
import { Footer } from '../components/layout/Footer'
import { About, Services } from '../components/sections/ProfileSections'
import { Hero } from '../components/sections/Hero'
import { WorkSection } from '../components/sections/WorkSection'
import { Credentials } from '../components/sections/Credentials'
import { Contact } from '../components/sections/Contact'
import { personal } from '../data/personal'
import '../styles/home.css'
import '../styles/closing.css'

export function Home() {
  useEffect(() => {
    // Direct fragment requests can arrive before React mounts the target.
    const element = document.getElementById(window.location.hash.slice(1))
    if (!element?.matches('main, section, #education')) return
    element.focus({ preventScroll: true })
    element.scrollIntoView({ behavior: 'instant' })
  }, [])

  return (
    <div className="portfolio">
      <a className="skip" href="#home">Skip to content</a>
      <Navigation />
      <main id="home" tabIndex={-1}>
        <title>Piyush Pawar · Full Stack Developer</title>
        <meta name="description" content={personal.introduction} />
        <Hero />
        <About />
        <WorkSection />
        <Services />
        <Credentials />
        <Contact />
      </main>
      <Footer />
    </div>
  )
}
