import { Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import * as THREE from 'three'
import Lenis from 'lenis'
import Scene from './scene/Scene'
import WorldContent from './scene/WorldContent'
import Hud from './components/Hud'
import Hero from './components/sections/Hero'
import SpatialStage from './components/SpatialStage'
import ProjectDrawer from './components/ProjectDrawer'
import LoadingScreen from './components/LoadingScreen'
import PlainTextView from './components/PlainTextView'
import { oceanAudio } from './audio/oceanAudio'
import { scroll } from './scroll'

function detectLiteDefault() {
  if (typeof window === 'undefined') return false
  const narrow = window.matchMedia('(max-width: 768px)').matches
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  return narrow || reduced
}

export default function App() {
  const [progress, setProgress] = useState(0)
  const [lite, setLite] = useState(detectLiteDefault)
  const [textMode, setTextMode] = useState(false)
  const [audioOn, setAudioOn] = useState(false)
  const [selectedProject, setSelectedProject] = useState(null)
  const lenisRef = useRef(null)

  useEffect(() => {
    if (textMode) return

    const lenis = new Lenis()
    lenisRef.current = lenis

    lenis.on('scroll', ({ progress: p, velocity }) => {
      scroll.progress = p
      scroll.velocity = velocity
      setProgress(p)
    })

    let raf
    const loop = (time) => {
      lenis.raf(time)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [textMode])

  const handleNavigate = useCallback((targetProgress) => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight
    const targetPx = Math.max(0, Math.min(maxScroll, targetProgress * maxScroll))
    if (lenisRef.current) {
      lenisRef.current.scrollTo(targetPx, { duration: 1.5 })
    } else {
      window.scrollTo({ top: targetPx, behavior: 'smooth' })
    }
  }, [])

  const handleToggleAudio = () => {
    setAudioOn(oceanAudio.toggle())
  }

  if (textMode) {
    return <PlainTextView onBackTo3D={() => setTextMode(false)} />
  }

  return (
    <>
      <div className="stage">
        <Canvas
          shadows={!lite}
          dpr={lite ? [1, 1.25] : [1, 2]}
          camera={{ position: [0, 0, 6], rotation: [0, 0, 0], fov: 50 }}
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.12,
          }}
        >
          <WorldContent />
          <Suspense fallback={null}>
            <Scene lite={lite} />
          </Suspense>
        </Canvas>
      </div>

      <Hero progress={progress} onNavigate={handleNavigate} />
      <SpatialStage onSelectProject={setSelectedProject} />

      <Hud
        progress={progress}
        lite={lite}
        audioOn={audioOn}
        onNavigate={handleNavigate}
        onToggleAudio={handleToggleAudio}
        onToggleLite={() => setLite((v) => !v)}
        onOpenText={() => setTextMode(true)}
      />

      <ProjectDrawer
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />

      <LoadingScreen onSkipToText={() => setTextMode(true)} />

      <main className="scroll-space" aria-hidden="true" />
    </>
  )
}
