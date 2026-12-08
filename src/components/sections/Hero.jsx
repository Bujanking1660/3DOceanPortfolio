import { profile } from '../../data/profile'
import { smoothstep } from './ranges'

export default function Hero({ progress, onNavigate }) {
  const t = 1 - smoothstep(progress, 0.006, 0.055)
  const hidden = t < 0.004

  return (
    <section
      className="hero"
      style={{
        opacity: t,
        transform: `translate3d(0, ${(progress * -160).toFixed(1)}px, 0)`,
        visibility: hidden ? 'hidden' : 'visible',
        pointerEvents: t > 0.5 ? 'auto' : 'none',
      }}
      aria-hidden={t < 0.5}
      inert={t < 0.5 || undefined}
    >
      <div className="hero__content">
        <p className="hero__role">{profile.focus}</p>
        <h1 className="hero__name">{profile.name}</h1>
        <p className="hero__tagline">{profile.tagline}</p>

        <div className="hero__cta">
          <button
            type="button"
            className="btn-primary"
            onClick={() => onNavigate?.(0.601)}
          >
            View Projects
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => onNavigate?.(0.144)}
          >
            About Me
          </button>
        </div>
      </div>

      <div className="hero__scroll" aria-hidden="true">
        <span>Scroll to explore</span>
        <svg width="14" height="9" viewBox="0 0 14 9" fill="none">
          <path
            d="M1 1l6 6 6-6"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </section>
  )
}
