import { useEffect, useRef, useState } from 'react'
import { profile } from '../data/profile'
import { projects } from '../data/projects'
import { experience } from '../data/experience'
import { spatialState } from '../scene/spatialAnchors'

export default function SpatialStage({ onSelectProject }) {
  const stageRef = useRef(null)
  const refs = useRef({})
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    let raf
    const sync = () => {
      const fov = spatialState.fovPx
      if (stageRef.current) {
        stageRef.current.style.perspective = `${fov.toFixed(1)}px`
      }

      for (const id of Object.keys(spatialState.items)) {
        const el = refs.current[id]
        const item = spatialState.items[id]
        if (!el || !item) continue

        if (item.opacity < 0.01 || !item.matrix) {
          el.style.opacity = '0'
          el.style.visibility = 'hidden'
          el.style.pointerEvents = 'none'
        } else {
          el.style.visibility = 'visible'
          el.style.opacity = item.opacity.toFixed(3)
          el.style.pointerEvents = item.opacity > 0.45 ? 'auto' : 'none'
          el.style.transform = `translate3d(-50%, -50%, ${fov.toFixed(1)}px) ${item.matrix}`
        }
      }
      raf = requestAnimationFrame(sync)
    }
    raf = requestAnimationFrame(sync)
    return () => cancelAnimationFrame(raf)
  }, [])

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText(profile.contact.email)
    setCopied(true)
    setTimeout(() => setCopied(false), 2200)
  }

  return (
    <div ref={stageRef} className="spatial-stage">
      {/* 01 · ABOUT */}
      <section
        ref={(el) => {
          refs.current.about = el
        }}
        className="spatial-node"
        style={{ opacity: 0, visibility: 'hidden' }}
      >
        <article className="editorial editorial--narrow">
          <h2 className="editorial__title">About</h2>
          <p className="editorial__lead">{profile.about}</p>
          <dl className="editorial__facts">
            <div>
              <dt>Focus</dt>
              <dd>{profile.focus}</dd>
            </div>
            <div>
              <dt>Location</dt>
              <dd>{profile.location}</dd>
            </div>
            <div>
              <dt>Availability</dt>
              <dd>Open for new projects</dd>
            </div>
          </dl>
        </article>
      </section>

      {/* 02 · SKILLS */}
      <section
        ref={(el) => {
          refs.current.skills = el
        }}
        className="spatial-node"
        style={{ opacity: 0, visibility: 'hidden' }}
      >
        <article className="editorial">
          <h2 className="editorial__title">Skills &amp; Craft</h2>
          <div className="editorial__cols">
            {profile.skills.map((group) => (
              <div key={group.group} className="editorial__col">
                <h3>{group.group}</h3>
                <ul>
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </article>
      </section>

      {/* 03 · PROJECTS */}
      <section
        ref={(el) => {
          refs.current.projects = el
        }}
        className="spatial-node"
        style={{ opacity: 0, visibility: 'hidden' }}
      >
        <article className="editorial editorial--wide">
          <h2 className="editorial__title">Selected Works</h2>
          <div className="exhibits">
            {projects.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                className="exhibit"
                onClick={() => onSelectProject(p)}
              >
                <span className="exhibit__index">0{idx + 1}</span>
                <span className="exhibit__body">
                  <span className="exhibit__title">{p.title}</span>
                  <span className="exhibit__desc">{p.summary}</span>
                </span>
                <span className="exhibit__action">
                  <span className="exhibit__year">{p.year}</span>
                  <span className="exhibit__cta">Case Study →</span>
                </span>
              </button>
            ))}
          </div>
        </article>
      </section>

      {/* 04 · EXPERIENCE */}
      <section
        ref={(el) => {
          refs.current.experience = el
        }}
        className="spatial-node"
        style={{ opacity: 0, visibility: 'hidden' }}
      >
        <article className="editorial">
          <h2 className="editorial__title">Experience</h2>
          <div className="chronicle">
            {experience.map((item) => (
              <div key={`${item.year}-${item.title}`} className="chronicle__row">
                <div className="chronicle__year">{item.year}</div>
                <div>
                  <div className="chronicle__title">{item.title}</div>
                  <div className="chronicle__org">{item.org}</div>
                  <p className="chronicle__desc">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </article>
      </section>

      {/* 05 · CONTACT */}
      <section
        ref={(el) => {
          refs.current.contact = el
        }}
        className="spatial-node"
        style={{ opacity: 0, visibility: 'hidden' }}
      >
        <article className="editorial editorial--center">
          <h2 className="editorial__title">Let&rsquo;s Work Together</h2>
          <p className="editorial__lead">
            Available for frontend engineering, interactive WebGL experiences, and design-focused web products.
          </p>
          <div className="contact-actions">
            <a className="btn-primary" href={`mailto:${profile.contact.email}`}>
              Send Email
            </a>
            <button type="button" className="btn-secondary" onClick={handleCopyEmail}>
              {copied ? 'Copied!' : profile.contact.email}
            </button>
          </div>
          <div className="seafloor-links">
            <a href={profile.contact.github} target="_blank" rel="noreferrer">
              GitHub ↗
            </a>
            <a href={profile.contact.linkedin} target="_blank" rel="noreferrer">
              LinkedIn ↗
            </a>
            <a href={profile.contact.instagram} target="_blank" rel="noreferrer">
              Instagram ↗
            </a>
          </div>
        </article>
      </section>
    </div>
  )
}
