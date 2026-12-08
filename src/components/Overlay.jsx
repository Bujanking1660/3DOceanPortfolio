import Hero from './sections/Hero'
import About from './sections/About'
import Skills from './sections/Skills'
import Projects from './sections/Projects'
import Experience from './sections/Experience'
import Contact from './sections/Contact'

// Semua overlay DOM di atas canvas; menerima progress dari App (scroll.js)
export default function Overlay({ progress }) {
  return (
    <>
      <Hero progress={progress} />
      <About progress={progress} />
      <Skills progress={progress} />
      <Projects progress={progress} />
      <Experience progress={progress} />
      <Contact progress={progress} />
    </>
  )
}
