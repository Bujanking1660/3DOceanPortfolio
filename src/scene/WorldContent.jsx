import { useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { ZONE_ANCHORS, spatialState } from './spatialAnchors'

const PX_PER_UNIT = 115

function epsilon(value) {
  return Math.abs(value) < 1e-10 ? 0 : value
}

// Menghitung matriks CSS3D persis dari posisi & rotasi 3D di Three.js tanpa bergantung pada drei <Html>
export default function WorldContent() {
  const objMat = useMemo(() => new THREE.Matrix4(), [])
  const viewMat = useMemo(() => new THREE.Matrix4(), [])
  const pos = useMemo(() => new THREE.Vector3(), [])
  const quat = useMemo(() => new THREE.Quaternion(), [])
  const euler = useMemo(() => new THREE.Euler(), [])
  const scale = useMemo(() => new THREE.Vector3(1, 1, 1), [])

  useFrame(({ camera, size, clock }) => {
    const t = clock.elapsedTime
    const fovPx = camera.projectionMatrix.elements[5] * (size.height * 0.5)
    spatialState.fovPx = fovPx

    for (const anchor of ZONE_ANCHORS) {
      const dz = camera.position.z - anchor.z
      const item = spatialState.items[anchor.id]

      if (dz < 2.2 || dz > 24) {
        item.opacity = 0
        continue
      }

      const fadeIn = 1 - THREE.MathUtils.smoothstep(dz, 11.5, 22)
      const fadeOut = THREE.MathUtils.smoothstep(dz, 2.4, 5.2)
      item.opacity = Math.min(fadeIn, fadeOut)

      const bobY = Math.sin(t * 0.65 + anchor.phase) * 0.08
      const swayZ = Math.sin(t * 0.45 + anchor.phase) * 0.008

      pos.set(anchor.x, anchor.y + bobY, anchor.z)
      euler.set(0, anchor.rotY, swayZ)
      quat.setFromEuler(euler)
      objMat.compose(pos, quat, scale)

      viewMat.multiplyMatrices(camera.matrixWorldInverse, objMat)
      const e = viewMat.elements

      // Skalakan translasi dari unit Three.js ke piksel CSS agar perspektif 1:1 dengan scene 3D
      const tx = epsilon(e[12] * PX_PER_UNIT)
      const ty = epsilon(-e[13] * PX_PER_UNIT)
      const tz = epsilon(e[14] * PX_PER_UNIT)

      item.matrix = `matrix3d(${epsilon(e[0])},${epsilon(-e[1])},${epsilon(e[2])},${epsilon(e[3])},${epsilon(-e[4])},${epsilon(e[5])},${epsilon(-e[6])},${epsilon(-e[7])},${epsilon(e[8])},${epsilon(-e[9])},${epsilon(e[10])},${epsilon(e[11])},${tx},${ty},${tz},1)`
    }
  })

  return null
}
