import { activeZoneAt, distanceAt, NAV_ZONES } from './sections/ranges'

function SoundIcon({ active }) {
  return (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M3 8h3.5L11 4.2v11.6L6.5 12H3V8z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {active ? (
        <path
          d="M14 7.2a4.2 4.2 0 010 5.6M16.5 5a7.2 7.2 0 010 10"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      ) : (
        <path
          d="M14 8l4 4m0-4l-4 4"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      )}
    </svg>
  )
}

export default function Hud({
  progress,
  lite,
  audioOn,
  onNavigate,
  onToggleAudio,
  onToggleLite,
  onOpenText,
}) {
  const distance = Math.round(distanceAt(progress))
  const current = activeZoneAt(progress)

  return (
    <header className="nav-shell">
      <nav className="topnav" aria-label="Main navigation">
        <button
          type="button"
          className="topnav__brand"
          onClick={() => onNavigate?.(0)}
        >
          Rizkya Gusnaldy
        </button>

        <div className="topnav__links">
          {NAV_ZONES.map((zone) => {
            const isActive = current.id === zone.id
            return (
              <button
                key={zone.id}
                type="button"
                className={`topnav__link ${isActive ? 'is-active' : ''}`}
                onClick={() => onNavigate?.(zone.target)}
                aria-current={isActive ? 'location' : undefined}
              >
                {zone.label}
              </button>
            )
          })}
        </div>

        <div className="topnav__utils">
          <button
            type="button"
            className={`util-btn ${audioOn ? 'is-on' : ''}`}
            onClick={onToggleAudio}
            aria-pressed={audioOn}
            title="Toggle ambient soundtrack"
          >
            <SoundIcon active={audioOn} />
            <span>{audioOn ? 'Audio On' : 'Audio'}</span>
          </button>
          <button
            type="button"
            className={`util-btn ${lite ? 'is-on' : ''}`}
            onClick={onToggleLite}
            aria-pressed={lite}
          >
            {lite ? 'Lite' : 'HD'}
          </button>
          <button type="button" className="util-btn" onClick={onOpenText}>
            Index
          </button>
        </div>
      </nav>

      {/* Indikator posisi eksplorasi kanan (Jakob's Law: section stepper) */}
      <aside className="stepper" aria-label="Section progress">
        {NAV_ZONES.map((zone) => {
          const isActive = current.id === zone.id
          return (
            <button
              key={zone.id}
              type="button"
              className={`stepper__item ${isActive ? 'is-active' : ''}`}
              onClick={() => onNavigate?.(zone.target)}
              aria-label={`Jump to ${zone.label}`}
            >
              <span className="stepper__label">{zone.label}</span>
              <span className="stepper__tick" aria-hidden="true" />
            </button>
          )
        })}
      </aside>

      {/* Telemetri jarak bersih di kiri bawah */}
      <div className="telemetry" aria-hidden="true">
        <span>{distance} m</span>
        <span>/</span>
        <span>{current.name}</span>
      </div>
    </header>
  )
}
