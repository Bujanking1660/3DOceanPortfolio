import { useEffect, useState } from 'react'
import { useProgress } from '@react-three/drei'

export default function LoadingScreen({ onSkipToText }) {
  const { progress, active, loaded, total } = useProgress()
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    if (!active && (progress >= 100 || total === 0)) {
      const t = setTimeout(() => setHidden(true), 450)
      return () => clearTimeout(t)
    }
  }, [active, progress, total])

  if (hidden) return null

  const pct = Math.min(100, Math.round(progress))
  const fading = !active && (progress >= 100 || total === 0)

  return (
    <div
      className={`loader ${fading ? 'loader--done' : ''}`}
      role="status"
      aria-live="polite"
      aria-label="Loading 3D underwater portfolio"
    >
      <div className="loader__box">
        <p className="loader__title">Rizkya Gusnaldy</p>
        <p className="loader__status">
          Preparing underwater reef environment ({loaded}/{Math.max(total, loaded)} assets)
        </p>
        <div className="loader__track" aria-hidden="true">
          <div className="loader__bar" style={{ width: `${pct}%` }} />
        </div>
        <div className="loader__footer">
          <span className="loader__pct">{pct}%</span>
          <button type="button" className="loader__skip" onClick={onSkipToText}>
            Open accessible text index
          </button>
        </div>
      </div>
    </div>
  )
}
