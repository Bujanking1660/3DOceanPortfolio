import { profile } from '../data/profile'
import { projects } from '../data/projects'
import { experience } from '../data/experience'

export default function PlainTextView({ onBackTo3D }) {
  return (
    <div className="plain-view" role="main">
      <div className="plain-view__inner">
        <header className="plain-view__bar">
          <span className="plain-view__brand">DIVE PORTFOLIO — TEXT MODE</span>
          <button type="button" className="plain-view__btn" onClick={onBackTo3D}>
            Kembali ke Mode 3D
          </button>
        </header>

        <section className="plain-view__section">
          <p className="plain-view__kicker">Hello, I&rsquo;m</p>
          <h1 className="plain-view__title">{profile.name}</h1>
          <p className="plain-view__lead">{profile.tagline}</p>
        </section>

        <section className="plain-view__section">
          <h2>01 · About (Sunlight Zone)</h2>
          <p>{profile.about}</p>
          <p className="plain-view__meta">
            {profile.location} · {profile.focus}
          </p>
        </section>

        <section className="plain-view__section">
          <h2>02 · Skills (Twilight Zone)</h2>
          <div className="plain-view__grid">
            {profile.skills.map((group) => (
              <div key={group.group} className="plain-view__card">
                <h3>{group.group}</h3>
                <ul>
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section className="plain-view__section">
          <h2>03 · Projects (Midnight Zone)</h2>
          <div className="plain-view__grid">
            {projects.map((p) => (
              <article key={p.id} className="plain-view__card">
                <div className="plain-view__meta">{p.year}</div>
                <h3>{p.title}</h3>
                <p>{p.description}</p>
                <div className="plain-view__tags">{p.stack.join(' · ')}</div>
                {p.link && p.link !== '#' && (
                  <a href={p.link} target="_blank" rel="noreferrer">
                    Lihat Project →
                  </a>
                )}
              </article>
            ))}
          </div>
        </section>

        <section className="plain-view__section">
          <h2>04 · Experience (Abyss)</h2>
          <div className="plain-view__list">
            {experience.map((e) => (
              <div key={`${e.year}-${e.title}`} className="plain-view__card">
                <div className="plain-view__meta">
                  {e.year} · {e.org}
                </div>
                <h3>{e.title}</h3>
                <p>{e.description}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="plain-view__section">
          <h2>05 · Contact (Seafloor)</h2>
          <div className="plain-view__links">
            <a href={`mailto:${profile.contact.email}`}>{profile.contact.email}</a>
            <a href={profile.contact.github} target="_blank" rel="noreferrer">
              GitHub
            </a>
            <a href={profile.contact.linkedin} target="_blank" rel="noreferrer">
              LinkedIn
            </a>
            <a href={profile.contact.instagram} target="_blank" rel="noreferrer">
              Instagram
            </a>
          </div>
        </section>
      </div>
    </div>
  )
}
