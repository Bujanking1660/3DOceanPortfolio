import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { floorYAtZ, FORWARD_TRAVEL, START_Z } from './constants'

function makeRandom(seed) {
  let t = seed
  return () => {
    t += 0x6d2b79f5
    let r = Math.imul(t ^ (t >>> 15), 1 | t)
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r)
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296
  }
}

export default function MarineSnow({ count = 900 }) {
  const ref = useRef()
  const positions = useMemo(() => {
    const rand = makeRandom(200903)
    const arr = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const z = START_Z + 8 - rand() * (FORWARD_TRAVEL + 24)
      arr[i * 3] = (rand() - 0.5) * 28
      arr[i * 3 + 1] = floorYAtZ(z) + rand() * 10
      arr[i * 3 + 2] = z
    }
    return arr
  }, [count])

  useFrame((_, delta) => {
    if (ref.current) {
      ref.current.rotation.z += delta * 0.004
    }
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.055}
        color="#d4f0ff"
        transparent
        opacity={0.62}
        depthWrite={false}
      />
    </points>
  )
}
