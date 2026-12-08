import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { scroll } from '../scroll'

// Senter kapal selam yang menyorot ke depan (-Z) mengikuti kursor saat memasuki zona lebih gelap
export default function Flashlight() {
  const lightRef = useRef()
  const target = useMemo(() => new THREE.Object3D(), [])
  const tmpTarget = useMemo(() => new THREE.Vector3(), [])
  const { scene } = useThree()

  useEffect(() => {
    scene.add(target)
    return () => scene.remove(target)
  }, [scene, target])

  useFrame(({ camera, pointer }) => {
    if (!lightRef.current) return
    const p = scroll.progress
    const strength = THREE.MathUtils.smoothstep(p, 0.35, 0.65)

    lightRef.current.position.set(
      camera.position.x,
      camera.position.y + 0.3,
      camera.position.z - 0.5,
    )

    const tx = camera.position.x + pointer.x * 8.5
    const ty = camera.position.y - 0.8 + pointer.y * 5.0
    const tz = camera.position.z - 16.0

    tmpTarget.set(tx, ty, tz)
    target.position.lerp(tmpTarget, 0.12)
    target.updateMatrixWorld()

    lightRef.current.intensity = strength * 2.8
  })

  return (
    <spotLight
      ref={lightRef}
      target={target}
      color="#8ce8ff"
      angle={0.56}
      penumbra={0.95}
      distance={36}
      decay={1.6}
      intensity={0}
    />
  )
}
