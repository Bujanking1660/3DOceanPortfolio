import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import useGLTF from './gltf'
import { floorYAtZ, pathXAtZ } from './constants'

// Siluet pari manta raksasa & hiu putih yang berpatroli tenang di paruh jauh penjelajahan
export default function AbyssSilhouette() {
  const manta = useGLTF('/models/fish/16_manta_ray.glb')
  const shark = useGLTF('/models/fish/15_great_white_shark.glb')

  const mantaScene = useMemo(() => manta.scene.clone(true), [manta.scene])
  const sharkScene = useMemo(() => shark.scene.clone(true), [shark.scene])

  const mantaRef = useRef()
  const sharkRef = useRef()

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (mantaRef.current) {
      const a = t * 0.1
      const z = -54 + Math.sin(a) * 8
      const x = pathXAtZ(z) + Math.cos(a) * 12
      const y = floorYAtZ(z) + 5.8 + Math.sin(a * 2) * 0.9
      mantaRef.current.position.set(x, y, z)
      const dx = -Math.sin(a) * 12
      const dz = Math.cos(a) * 8
      mantaRef.current.rotation.y = Math.atan2(dz, -dx)
      mantaRef.current.rotation.z = Math.sin(t * 0.9) * 0.08
    }

    if (sharkRef.current) {
      const a = t * 0.065 + 1.8
      const z = -88 + Math.sin(a) * 10
      const x = pathXAtZ(z) + Math.cos(a) * 14
      const y = floorYAtZ(z) + 5.2 + Math.sin(a * 1.5) * 0.8
      sharkRef.current.position.set(x, y, z)
      const dx = -Math.sin(a) * 16
      const dz = Math.cos(a) * 10
      sharkRef.current.rotation.y = Math.atan2(dz, -dx)
      sharkRef.current.rotation.z = Math.sin(t * 0.7) * 0.04
    }
  })

  return (
    <group>
      <group ref={mantaRef} scale={4.8}>
        <primitive object={mantaScene} />
      </group>
      <group ref={sharkRef} scale={6.8}>
        <primitive object={sharkScene} />
      </group>
    </group>
  )
}

useGLTF.preload('/models/fish/16_manta_ray.glb')
useGLTF.preload('/models/fish/15_great_white_shark.glb')
