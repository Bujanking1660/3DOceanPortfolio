import { Suspense, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { Canvas } from '@react-three/fiber'
import * as THREE from 'three'
import { useProgress } from '@react-three/drei'
import './src/index.css'
import Scene from './src/scene/Scene'
import WorldContent from './src/scene/WorldContent'
import Hero from './src/components/sections/Hero'
import SpatialStage from './src/components/SpatialStage'
import Hud from './src/components/Hud'
import { scroll } from './src/scroll'
import { cameraPathAt } from './src/scene/constants'

const p = Math.min(1, Math.max(0, Number(new URLSearchParams(location.search).get('p') || 0)))
scroll.progress = p
const [cx, cy, cz] = cameraPathAt(p)

function Ready() {
  const active = useProgress((s) => s.active)
  const total = useProgress((s) => s.total)
  useEffect(() => {
    if (!active && total > 0) {
      const id = setTimeout(() => {
        window.__ready = true
      }, 1500)
      return () => clearTimeout(id)
    }
  }, [active, total])
  return null
}

createRoot(document.getElementById('root')).render(
  <>
    <div className="stage">
      <Canvas
        shadows
        dpr={[1, 1.5]}
        camera={{ position: [cx, cy, cz], rotation: [0, 0, 0], fov: 50 }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.12,
        }}
      >
        <WorldContent />
        <Suspense fallback={null}>
          <Scene />
        </Suspense>
        <Ready />
      </Canvas>
    </div>
    <Hero progress={p} onNavigate={() => {}} />
    <SpatialStage onSelectProject={() => {}} />
    <Hud
      progress={p}
      lite={false}
      audioOn={false}
      onNavigate={() => {}}
      onToggleAudio={() => {}}
      onToggleLite={() => {}}
      onOpenText={() => {}}
    />
  </>,
)
