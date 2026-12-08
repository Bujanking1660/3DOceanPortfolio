import { RANGES, sectionVisibility } from './ranges'

// Wrapper panel kaca ala HUD. Tampil/hilang mengikuti scroll.progress.
export default function ZoneSection({
  id,
  kicker,
  depth,
  title,
  lead,
  progress,
  wide = false,
  children,
}) {
  const t = sectionVisibility(progress, RANGES[id])
  const [from, to] = RANGES[id]
  const center = (from + to) / 2
  const offset = (center - progress) * 220
  const hidden = t < 0.004

  return (
    <section
      id={id}
      className={`zone${wide ? ' zone--wide' : ''}`}
      style={{
        opacity: t,
        transform: `translate3d(0, ${offset.toFixed(2)}px, 0)`,
        visibility: hidden ? 'hidden' : 'visible',
        pointerEvents: t > 0.65 ? 'auto' : 'none',
        '--glow': (0.2 + progress * 0.8).toFixed(3),
      }}
      aria-hidden={hidden}
      inert={hidden || undefined}
    >
      <div className="zone__panel">
        <header className="zone__head">
          <p className="zone__kicker">
            <span className="zone__dot" aria-hidden="true" />
            {kicker}
            <span className="zone__depth">{depth}</span>
          </p>
          <h2 className="zone__title">{title}</h2>
          {lead ? <p className="zone__lead">{lead}</p> : null}
        </header>
        {children}
      </div>
    </section>
  )
}
