import { profile } from '../../data/profile'
import ZoneSection from './ZoneSection'

export default function Contact({ progress }) {
  const { contact } = profile

  return (
    <ZoneSection
      id="contact"
      kicker="The Trench"
      depth="6,000 m"
      title="Contact"
      lead="Sudah sampai dasar. Kalau ada ide atau peluang, kirim sinyal ke permukaan."
      progress={progress}
    >
      <div className="contact">
        <a className="contact__email" href={`mailto:${contact.email}`}>
          {contact.email}
          <span aria-hidden="true">↗</span>
        </a>

        <div className="contact__links">
          <a href={contact.github} target="_blank" rel="noreferrer">
            GitHub
          </a>
          <a href={contact.linkedin} target="_blank" rel="noreferrer">
            LinkedIn
          </a>
          <a href={`mailto:${contact.email}`}>Email</a>
        </div>

        <p className="contact__note">
          © {new Date().getFullYear()} {profile.name} — Built with React Three
          Fiber, Lenis, and a lot of compressed polygons.
        </p>
      </div>
    </ZoneSection>
  )
}
