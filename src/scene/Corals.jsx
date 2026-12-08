import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import useGLTF from './gltf'
import { applyUnderwaterCaustics } from './causticsShader'
import { pathXAtZ, sandHeightAt } from './constants'
import { firstMesh, makeRandom, range } from './utils'

const CORAL_URLS = [
  '/models/coral/coral_01.glb',
  '/models/coral/coral_02.glb',
  '/models/coral/coral_03.glb',
  '/models/coral/coral_04.glb',
  '/models/coral/coral_05.glb',
  '/models/coral/coral_06.glb',
  '/models/coral/coral_07.glb',
  '/models/coral/coral_08.glb',
]

const CORAL_Z = [-3.5, -11.0, -19.5, -28.0, -37.0, -48.0, -61.0, -75.0, -89.0, -99.0]

const CORAL_SCALE = [
  [1.2, 2.1],
  [1.2, 2.1],
  [1.2, 2.0],
  [1.3, 2.1],
  [1.1, 1.9],
  [1.1, 1.9],
  [1.1, 1.8],
  [1.2, 1.9],
]

const CORAL_INSTANCES = (() => {
  const rand = makeRandom(1977)
  const buckets = CORAL_URLS.map(() => [])

  for (const cz of CORAL_Z) {
    const cx = pathXAtZ(cz)
    for (const side of [-1, 1]) {
      const count = cz > -52 ? 4 : 2
      for (let i = 0; i < count; i++) {
        const type = Math.floor(rand() * CORAL_URLS.length)
        const x = cx + side * range(rand, 5.0, 8.6)
        const z = cz + range(rand, -3.2, 3.2)
        const [minScale, maxScale] = CORAL_SCALE[type]
        const scale = range(rand, minScale, maxScale)
        const groundY = sandHeightAt(x, z)

        buckets[type].push({
          position: [x, groundY + scale * 0.22 - 0.28, z],
          rotation: rand() * Math.PI * 2,
          scale,
        })
      }
    }
  }
  return buckets
})()

// Bagi formasi batu fotogrametri Poly Haven ke 2 model kompak (coast_rocks_05 & boulder_01)
// dan tancapkan rapat ke dalam sandHeightAt(x, z) agar tidak ada bagian yang mengambang.
const ROCK_SETS = (() => {
  const rand = makeRandom(512)
  const coast5 = []
  const boulders = []

  for (let z = -3; z >= -102; z -= 7.8) {
    const cx = pathXAtZ(z)
    for (const side of [-1, 1]) {
      const bz = z + (side > 0 ? -3.0 : 0) + range(rand, -1.4, 1.4)
      const bx = cx + side * range(rand, 6.2, 9.8)
      const groundY = sandHeightAt(bx, bz)

      if (rand() < 0.55) {
        coast5.push({
          pos: [bx, groundY - 0.85, bz],
          rot: [range(rand, -0.03, 0.03), rand() * Math.PI * 2, range(rand, -0.03, 0.03)],
          scale: [range(rand, 2.1, 3.0), range(rand, 2.2, 3.0), range(rand, 2.0, 2.9)],
        })
      } else {
        boulders.push({
          pos: [bx, groundY - 0.55, bz],
          rot: [range(rand, -0.04, 0.04), rand() * Math.PI * 2, range(rand, -0.04, 0.04)],
          scale: [range(rand, 2.8, 4.2), range(rand, 2.4, 3.6), range(rand, 2.8, 4.0)],
        })
      }
    }
  }
  return { coast5, boulders }
})()

function CoralType({ url, transforms }) {
  const { scene } = useGLTF(url)
  const ref = useRef()
  const { geometry, material } = useMemo(() => {
    const first = firstMesh(scene)
    const mat = first.material.clone()
    mat.color.multiply(new THREE.Color('#d2f0f5'))
    applyUnderwaterCaustics(mat, { instanced: true, scale: 0.11, strength: 0.55 })
    return { geometry: first.geometry, material: mat }
  }, [scene])

  useEffect(() => () => material.dispose(), [material])

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D()
    transforms.forEach((t, i) => {
      dummy.position.set(...t.position)
      dummy.rotation.set(0, t.rotation, 0)
      dummy.scale.setScalar(t.scale)
      dummy.updateMatrix()
      ref.current.setMatrixAt(i, dummy.matrix)
    })
    ref.current.instanceMatrix.needsUpdate = true
  }, [transforms])

  return (
    <instancedMesh
      ref={ref}
      args={[geometry, material, transforms.length]}
      castShadow
      receiveShadow
      frustumCulled={false}
    />
  )
}

function RockGroup({ url, items, tint }) {
  const { scene } = useGLTF(url)
  const ref = useRef()

  const { geometry, material } = useMemo(() => {
    const first = firstMesh(scene)
    const mat = first.material.clone()
    mat.color.set(tint)
    mat.roughness = 0.85
    applyUnderwaterCaustics(mat, { instanced: true, scale: 0.09, strength: 0.78 })
    return { geometry: first.geometry, material: mat }
  }, [scene, tint])

  useEffect(() => () => material.dispose(), [material])

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D()
    items.forEach((b, i) => {
      dummy.position.set(...b.pos)
      dummy.rotation.set(...b.rot)
      dummy.scale.set(...b.scale)
      dummy.updateMatrix()
      ref.current.setMatrixAt(i, dummy.matrix)
    })
    ref.current.instanceMatrix.needsUpdate = true
  }, [items])

  if (!items.length) return null

  return (
    <instancedMesh
      ref={ref}
      args={[geometry, material, items.length]}
      castShadow
      receiveShadow
      frustumCulled={false}
    />
  )
}

export default function Corals() {
  return (
    <group>
      <RockGroup url="/models/rocks/coast_rocks_05.glb" items={ROCK_SETS.coast5} tint="#aad0d6" />
      <RockGroup url="/models/rocks/boulder_01.glb" items={ROCK_SETS.boulders} tint="#9ec2ca" />
      {CORAL_URLS.map((url, i) => (
        <CoralType key={url} url={url} transforms={CORAL_INSTANCES[i]} />
      ))}
    </group>
  )
}

CORAL_URLS.forEach((url) => useGLTF.preload(url))
useGLTF.preload('/models/rocks/coast_rocks_05.glb')
useGLTF.preload('/models/rocks/boulder_01.glb')
