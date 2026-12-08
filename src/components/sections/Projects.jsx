import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { projects } from '../../data/projects'
import ZoneSection from './ZoneSection'

export default function Projects({ progress }) {
  const [selected, setSelected] = useState(null)
  const closeRef = useRef(null)

  useEffect(() => {
    if (!selected) return

    closeRef.current?.focus()

    const onKeyDown = (event) => {
      if (event.key === 'Escape') setSelected(null)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [selected])

  return (
    <ZoneSection
      id="projects"
      kicker="Midnight Zone"
      depth="1,000–4,000 m"
      title="Projects"
      lead="Klik salah satu kartu untuk membuka briefing lengkapnya."
      progress={progress}
      wide
    >
      <div className="projects">
        {projects.map((project) => (
          <button
            key={project.id}
            type="button"
            className="project-card"
            onClick={() => setSelected(project)}
            aria-haspopup="dialog"
          >
            <span className="project-card__media">
              <img src={project.image} alt="" loading="lazy" />
              <span className="project-card__year">{project.year}</span>
            </span>
            <span className="project-card__body">
              <span className="project-card__title">{project.title}</span>
              <span className="project-card__summary">{project.summary}</span>
              <span className="project-card__more">Open briefing ↗</span>
            </span>
          </button>
        ))}
      </div>

      {selected
        ? createPortal(
            <div
              className="modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="project-modal-title"
              onWheel={(event) => event.stopPropagation()}
              onTouchMove={(event) => event.stopPropagation()}
            >
              <button
                type="button"
                className="modal__backdrop"
                aria-label="Close project"
                onClick={() => setSelected(null)}
              />
              <article className="modal__card">
                <button
                  ref={closeRef}
                  type="button"
                  className="modal__close"
                  aria-label="Close project"
                  onClick={() => setSelected(null)}
                >
                  ×
                </button>
                <img src={selected.image} alt="" />
                <div className="modal__body">
                  <p className="modal__meta">
                    {selected.year} · {selected.stack.join(' / ')}
                  </p>
                  <h3 id="project-modal-title">{selected.title}</h3>
                  <p>{selected.description}</p>
                  <a
                    className="modal__link"
                    href={selected.link}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Visit project ↗
                  </a>
                </div>
              </article>
            </div>,
            document.body,
          )
        : null}
    </ZoneSection>
  )
}
