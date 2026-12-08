import { Suspense, useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import { scroll } from '../scroll'
import { oceanAudio } from '../audio/oceanAudio'
import { cameraPathAt, floorYAtZ, pathSlopeAtZ, pathXAtZ } from './constants'
import { causticUniforms } from './causticsShader'
import MarineSnow from './MarineSnow'
import Bubbles from './Bubbles'
import Turtle from './Turtle'
import Corals from './Corals'
import Seaweed from './Seaweed'
import Fish from './Fish'
import WaterSurface from './WaterSurface'
import GodRays from './GodRays'
import Seabed from './Seabed'
import Bioluminescence from './Bioluminescence'
import AbyssSilhouette from './AbyssSilhouette'
import Flashlight from './Flashlight'
import UnderwaterWorld from './UnderwaterWorld'

const STOPS = [
  [0.0, new THREE.Color('#0c5e8e')],
  [0.25, new THREE.Color('#094a7d')],
  [0.55, new THREE.Color('#06284d')],
  [0.82, new THREE.Color('#031224')],
  [1.0, new THREE.Color('#020814')],
]

function colorAt(p, target) {
  for (let i = 0; i < STOPS.length - 1; i++) {
    const [p0, c0] = STOPS[i]
    const [p1, c1] = STOPS[i + 1]
    if (p <= p1) {
      const t = (p - p0) / (p1 - p0)
      return target.copy(c0).lerp(c1, THREE.MathUtils.clamp(t, 0, 1))
    }
  }
  return target.copy(STOPS[STOPS.length - 1][1])
}

export default function Scene({ lite = false }) {
  const lightRef = useRef()
  const sunTarget = useMemo(() => new THREE.Object3D(), [])
  const hemiRef = useRef()
  const domeRef = useRef()
  const domeMatRef = useRef()
  const tmp = useMemo(() => new THREE.Color(), [])
  const lookTarget = useMemo(() => new THREE.Vector3(), [])
  const tmpLook = useMemo(() => new THREE.Vector3(), [])
  const lookReady = useRef(false)

  useEffect(() => {
    return () => {
      sunTarget.removeFromParent()
    }
  }, [sunTarget])

  useFrame(({ camera, scene, pointer, clock }, delta) => {
    const p = scroll.progress
    const damp = Math.min(1, delta * 5.5)

    // Kamera meluncur menyusuri belokan kanan-kiri ngarai (pathXAtZ)
    const [px, py, pz] = cameraPathAt(p)
    const targetX = px + pointer.x * 0.4
    const targetY = py + pointer.y * 0.22
    const targetZ = pz

    camera.position.x += (targetX - camera.position.x) * damp
    camera.position.y += (targetY - camera.position.y) * damp
    camera.position.z += (targetZ - camera.position.z) * damp

    // Arah pandang menyapu mengikuti titik 9 meter di depan sepanjang tikungan ngarai
    const lookZ = pz - 9.0
    const lookX = pathXAtZ(lookZ) + pointer.x * 0.65
    const lookY = floorYAtZ(lookZ) + 4.0 + pointer.y * 0.4
    tmpLook.set(lookX, lookY, lookZ)
    if (!lookReady.current) {
      lookTarget.copy(tmpLook)
      lookReady.current = true
    } else {
      lookTarget.lerp(tmpLook, damp)
    }
    camera.up.set(0, 1, 0)
    camera.lookAt(lookTarget)

    // Kemiringan halus (banking) saat berbelok ke kanan dan kiri
    const slope = pathSlopeAtZ(pz)
    camera.rotateZ(-slope * 0.14)

    colorAt(p, tmp)
    scene.background.copy(tmp)
    scene.fog.color.copy(tmp)
    scene.fog.density = THREE.MathUtils.lerp(0.032, 0.048, p)
    scene.environmentIntensity = THREE.MathUtils.lerp(0.65, 0.22, p)

    // Geser cahaya & bayangan matahari mengikuti posisi kamera sepanjang terumbu
    if (lightRef.current) {
      lightRef.current.position.set(px + 4, py + 16, pz - 4)
      sunTarget.position.set(px, floorYAtZ(pz - 8), pz - 8)
      sunTarget.updateMatrixWorld()
      lightRef.current.intensity = THREE.MathUtils.lerp(2.6, 0.28, p)
    }
    if (hemiRef.current) {
      hemiRef.current.intensity = THREE.MathUtils.lerp(1.15, 0.26, p)
    }

    if (domeRef.current) {
      domeRef.current.position.copy(camera.position)
    }
    if (domeMatRef.current) {
      domeMatRef.current.color.copy(tmp)
    }

    causticUniforms.uCausticTime.value = clock.elapsedTime
    causticUniforms.uCausticStrength.value = 1 - THREE.MathUtils.smoothstep(p, 0.35, 0.72)

    oceanAudio.setDepth(p)
  })

  return (
    <>
      <color attach="background" args={['#0c5e8e']} />
      <fogExp2 attach="fog" args={['#0c5e8e', 0.032]} />

      {/* Environment IBL bawah laut untuk refleksi basah realistis pada batu, karang, & biota */}
      <Environment resolution={128} frames={1}>
        <Lightformer
          form="circle"
          intensity={3.5}
          color="#d8f7ff"
          position={[0, 10, -4]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={18}
        />
        <Lightformer
          form="ring"
          intensity={1.4}
          color="#2ba3d4"
          position={[0, 2, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={28}
        />
        <Lightformer
          form="rect"
          intensity={0.75}
          color="#1a5e6b"
          position={[0, -8, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[30, 30, 1]}
        />
      </Environment>

      <hemisphereLight ref={hemiRef} args={['#a4ecff', '#093447', 1.15]} />
      <primitive object={sunTarget} />
      <directionalLight
        ref={lightRef}
        target={sunTarget}
        position={[4, 16, 2]}
        intensity={2.6}
        color="#ecfcff"
        castShadow={!lite}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0005}
        shadow-camera-near={1}
        shadow-camera-far={45}
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={18}
        shadow-camera-bottom={-18}
      />

      <mesh ref={domeRef} scale={200} renderOrder={-30}>
        <sphereGeometry args={[1, 24, 16]} />
        <meshBasicMaterial ref={domeMatRef} color="#0c5e8e" side={THREE.BackSide} fog={false} depthWrite={false} />
      </mesh>

      <WaterSurface />
      <GodRays lite={lite} />
      <MarineSnow />
      <Bubbles lite={lite} />
      <Bioluminescence lite={lite} />
      {!lite && <Flashlight />}

      <Suspense fallback={null}>
        <UnderwaterWorld />
        <Seabed />
        <Corals />
        <Seaweed />
        <Fish />
        <Turtle />
        <AbyssSilhouette />
      </Suspense>
    </>
  )
}
