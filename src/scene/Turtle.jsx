import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useAnimations } from '@react-three/drei'
import useGLTF from './gltf'

// Penyu berenang tenang di perairan terbuka terumbu awal
export default function Turtle() {
  const group = useRef()
  const { scene, animations } = useGLTF('/models/turtle/turtle.glb')
  const { actions } = useAnimations(animations, group)

  useEffect(() => {
    scene.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = true
      }
    })
    const clip = animations[0]
    const action = clip && actions[clip.name]
    if (!action) return

    action.reset().play()
    return () => action.stop()
  }, [actions, animations, scene])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const a = t * 0.085
    const radiusX = 5.5
    const radiusZ = 4.2
    const speed = 0.085
    const phase = -0.85

    group.current.position.set(
      1.8 - Math.sin(a + phase) * radiusX * 0.65,
      0.35 + Math.sin(a * 0.8) * 0.25,
      -8.5 + Math.cos(a + phase) * radiusZ,
    )

    const dx = -Math.cos(a + phase) * radiusX * speed
    const dz = -Math.sin(a + phase) * radiusZ * speed
    group.current.rotation.y = Math.atan2(-dz, dx)
    group.current.rotation.z = Math.sin(t * 0.7) * 0.045
  })

  return (
    <group ref={group} scale={0.78}>
      <primitive object={scene} />
    </group>
  )
}

useGLTF.preload('/models/turtle/turtle.glb')
