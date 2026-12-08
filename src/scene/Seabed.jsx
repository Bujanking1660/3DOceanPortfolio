import { useEffect, useMemo } from 'react'
import { useLoader } from '@react-three/fiber'
import * as THREE from 'three'
import { applyUnderwaterCaustics } from './causticsShader'
import { sandHeightAt } from './constants'

// Dasar pasir laut bertekstur 2K (Poly Haven coast_sand_01) mengikuti alur belokan kanan-kiri koridor
export default function Seabed() {
  const [diffMap, norMap, roughMap] = useLoader(THREE.TextureLoader, [
    '/textures/sand/diff.jpg',
    '/textures/sand/nor.jpg',
    '/textures/sand/rough.jpg',
  ])

  const { geometry, material } = useMemo(() => {
    const [dTex, nTex, rTex] = [diffMap, norMap, roughMap].map((src) => {
      const tex = src.clone()
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping
      tex.repeat.set(36, 42)
      tex.anisotropy = 8
      tex.needsUpdate = true
      return tex
    })
    dTex.colorSpace = THREE.SRGBColorSpace

    const centerZ = -52
    const geo = new THREE.PlaneGeometry(240, 260, 96, 104)
    const pos = geo.attributes.position

    for (let i = 0; i < pos.count; i++) {
      const localX = pos.getX(i)
      const localY = pos.getY(i)
      const worldZ = centerZ - localY
      pos.setZ(i, sandHeightAt(localX, worldZ))
    }
    geo.computeVertexNormals()

    const mat = new THREE.MeshStandardMaterial({
      map: dTex,
      normalMap: nTex,
      normalScale: new THREE.Vector2(1.15, 1.15),
      roughnessMap: rTex,
      roughness: 0.92,
      metalness: 0.02,
      color: '#88c5cc',
    })
    applyUnderwaterCaustics(mat, { instanced: false, scale: 0.085, strength: 0.85 })

    return { geometry: geo, material: mat }
  }, [diffMap, norMap, roughMap])

  useEffect(() => {
    return () => {
      geometry.dispose()
      material.map?.dispose()
      material.normalMap?.dispose()
      material.roughnessMap?.dispose()
      material.dispose()
    }
  }, [geometry, material])

  return (
    <mesh
      geometry={geometry}
      material={material}
      receiveShadow
      position={[0, 0, -52]}
      rotation={[-Math.PI / 2, 0, 0]}
    />
  )
}
