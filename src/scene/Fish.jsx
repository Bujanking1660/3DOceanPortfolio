import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import useGLTF from './gltf'
import { floorYAtZ, pathXAtZ } from './constants'
import { firstMesh, makeRandom, range } from './utils'

// 10 spesies biota laut realistis tersebar alami di tiap zona terumbu hingga palung dalam
const SPECIES = [
  {
    url: '/models/fish/01_clownfish.glb',
    count: 14,
    scale: [0.38, 0.56],
    spreadX: 4.5,
    z: [-24, -4],
    orbit: [0.6, 1.8],
    speed: [0.5, 0.9],
  },
  {
    url: '/models/fish/23_mandarinfish.glb',
    count: 8,
    scale: [0.34, 0.48],
    spreadX: 4.8,
    z: [-28, -6],
    orbit: [0.5, 1.4],
    speed: [0.35, 0.65],
  },
  {
    url: '/models/fish/20_seahorse.glb',
    count: 5,
    scale: [0.45, 0.65],
    spreadX: 5.0,
    z: [-38, -12],
    orbit: [0.2, 0.5],
    speed: [0.2, 0.35],
  },
  {
    url: '/models/fish/02_blue_tang.glb',
    count: 10,
    scale: [0.45, 0.65],
    spreadX: 5.0,
    z: [-44, -5],
    orbit: [0.8, 2.2],
    speed: [0.4, 0.75],
  },
  {
    url: '/models/fish/12_bluefin_tuna.glb',
    count: 5,
    scale: [1.1, 1.5],
    spreadX: 4.5,
    z: [-54, -22],
    orbit: [2.2, 4.0],
    speed: [0.22, 0.36],
  },
  {
    url: '/models/fish/03_lionfish.glb',
    count: 6,
    scale: [0.7, 1.0],
    spreadX: 4.6,
    z: [-64, -26],
    orbit: [0.6, 1.3],
    speed: [0.25, 0.45],
  },
  {
    url: '/models/fish/13_swordfish.glb',
    count: 2,
    scale: [1.8, 2.4],
    spreadX: 4.0,
    z: [-74, -44],
    orbit: [3.2, 5.2],
    speed: [0.16, 0.24],
  },
  {
    url: '/models/fish/04_anglerfish.glb',
    count: 4,
    scale: [0.75, 1.05],
    spreadX: 4.2,
    z: [-94, -58],
    orbit: [0.5, 1.1],
    speed: [0.15, 0.3],
  },
  {
    url: '/models/fish/14_hammerhead_shark.glb',
    count: 2,
    scale: [2.4, 3.2],
    spreadX: 3.8,
    z: [-84, -56],
    orbit: [3.5, 5.8],
    speed: [0.11, 0.17],
  },
  {
    url: '/models/fish/15_great_white_shark.glb',
    count: 2,
    scale: [2.8, 3.8],
    spreadX: 3.5,
    z: [-100, -76],
    orbit: [4.0, 6.5],
    speed: [0.1, 0.16],
  },
]

function buildFish() {
  const rand = makeRandom(8801)
  return SPECIES.map((s) => ({
    url: s.url,
    instances: Array.from({ length: s.count }, () => {
      const z = range(rand, s.z[0], s.z[1])
      return {
        center: [
          pathXAtZ(z) + range(rand, -s.spreadX, s.spreadX),
          floorYAtZ(z) + range(rand, 1.6, 4.6),
          z,
        ],
        radius: [range(rand, s.orbit[0], s.orbit[1]), 0.35, 0.7],
        speed: range(rand, s.speed[0], s.speed[1]),
        phase: rand() * Math.PI * 2,
        scale: range(rand, s.scale[0], s.scale[1]),
      }
    }),
    bandZ: s.z,
  }))
}

const FISH = buildFish()

function FishSpecies({ url, instances, bandZ }) {
  const { scene } = useGLTF(url)
  const ref = useRef()
  const { geometry, material } = useMemo(() => firstMesh(scene), [scene])
  const dummy = useMemo(() => new THREE.Object3D(), [])

  useLayoutEffect(() => {
    instances.forEach((fish, i) => {
      dummy.position.set(...fish.center)
      dummy.rotation.set(0, 0, 0)
      dummy.scale.setScalar(fish.scale)
      dummy.updateMatrix()
      ref.current.setMatrixAt(i, dummy.matrix)
    })
    ref.current.instanceMatrix.needsUpdate = true
  }, [dummy, instances])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const cameraZ = state.camera.position.z

    if (cameraZ > bandZ[1] + 28 || cameraZ < bandZ[0] - 28) {
      ref.current.visible = false
      return
    }
    ref.current.visible = true

    instances.forEach((fish, i) => {
      const a = t * fish.speed + fish.phase
      const rx = fish.radius[0]
      const rz = fish.radius[2]

      const x = fish.center[0] + Math.cos(a) * rx
      const z = fish.center[2] + Math.sin(a) * rz
      const y = fish.center[1] + Math.sin(a * 0.7 + fish.phase) * fish.radius[1]

      const dx = -Math.sin(a) * rx * fish.speed
      const dz = Math.cos(a) * rz * fish.speed
      const yaw = Math.atan2(dz, -dx)

      dummy.position.set(x, y, z)
      dummy.rotation.set(
        Math.sin(a * 0.9 + fish.phase) * 0.05,
        yaw + Math.sin(t * 5 + fish.phase) * 0.05,
        Math.sin(t * 3 + fish.phase) * 0.06,
      )
      dummy.scale.setScalar(fish.scale)
      dummy.updateMatrix()
      ref.current.setMatrixAt(i, dummy.matrix)
    })
    ref.current.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh
      ref={ref}
      args={[geometry, material, instances.length]}
      frustumCulled={false}
    />
  )
}

export default function Fish() {
  return (
    <group>
      {FISH.map((species) => (
        <FishSpecies
          key={species.url}
          url={species.url}
          instances={species.instances}
          bandZ={species.bandZ}
        />
      ))}
    </group>
  )
}

SPECIES.forEach((s) => useGLTF.preload(s.url))
