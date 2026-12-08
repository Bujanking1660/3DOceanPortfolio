import { useEffect, useRef } from 'react'

export default function ProjectDrawer({ project, onClose }) {
  const closeRef = useRef(null)

  useEffect(() => {
    if (!project) return
    closeRef.current?.focus()
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [project, onClose])

  if (!project) return null

  return (
    <div
      className="drawer"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-title"
      onWheel={(e) => e.stopPropagation()}
      onTouchMove={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        className="drawer__backdrop"
        aria-label="Tutup detail project"
        onClick={onClose}
      />
      <aside className="drawer__panel">
        <div className="drawer__top">
          <span className="drawer__meta">
            {project.year} · {project.stack.join(' / ')}
          </span>
          <button
            ref={closeRef}
            type="button"
            className="drawer__close"
            onClick={onClose}
            aria-label="Tutup"
          >
            Close ✕
          </button>
        </div>

        <div className="drawer__media">
          <img src={project.image} alt={project.title} />
        </div>

        <h2 id="drawer-title" className="drawer__title">
          {project.title}
        </h2>
        <p className="drawer__desc">{project.description}</p>

        {project.link && project.link !== '#' && (
          <a
            className="drawer__link"
            href={project.link}
            target="_blank"
            rel="noreferrer"
          >
            Kunjungi Project ↗
          </a>
        )}
      </aside>
    </div>
  )
}
