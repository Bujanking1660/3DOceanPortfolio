import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { pathXAtZ, sandHeightAt } from './constants'
import { makeRandom, range } from './utils'

function makeKelpTexture() {
  const w = 128
  const h = 512
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')

  ctx.clearRect(0, 0, w, h)
  ctx.beginPath()
  const steps = 48
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const y = h * (1 - t)
    const width = Math.sin(Math.pow(t, 0.65) * Math.PI) * (w * 0.34) * (1 - t * 0.25)
    const ruffle = Math.sin(t * 22) * 5 * (1 - t * 0.5)
    const x = w * 0.5 - width - ruffle
    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  for (let i = steps; i >= 0; i--) {
    const t = i / steps
    const y = h * (1 - t)
    const width = Math.sin(Math.pow(t, 0.65) * Math.PI) * (w * 0.34) * (1 - t * 0.25)
    const ruffle = Math.sin(t * 22 + 1.2) * 5 * (1 - t * 0.5)
    const x = w * 0.5 + width + ruffle
    ctx.lineTo(x, y)
  }
  ctx.closePath()

  const grad = ctx.createLinearGradient(0, h, 0, 0)
  grad.addColorStop(0, '#163f2c')
  grad.addColorStop(0.5, '#2b6f44')
  grad.addColorStop(1, '#79d668')
  ctx.fillStyle = grad
  ctx.fill()

  ctx.strokeStyle = 'rgba(180, 245, 150, 0.28)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(w * 0.5, h)
  ctx.lineTo(w * 0.5, h * 0.08)
  ctx.stroke()

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function makeBlade() {
  const geometry = new THREE.PlaneGeometry(0.42, 1, 2, 14)
  const pos = geometry.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const t = pos.getY(i) + 0.5
    pos.setZ(i, Math.sin(t * Math.PI) * 0.14 + t * t * 0.22)
    pos.setY(i, t)
  }
  geometry.computeVertexNormals()
  return geometry
}

function makeTuftGeometry() {
  const blades = [0, 1, 2, 3, 4].map((i) => {
    const blade = makeBlade()
    const k = i - 2
    blade.scale(1 - Math.abs(k) * 0.08, 1 - Math.abs(k) * 0.08, 1)
    blade.rotateZ(k * 0.15)
    blade.rotateY((i * Math.PI) / 5)
    return blade
  })
  return mergeGeometries(blades)
}

const PATCH_Z = [-3.5, -14.0, -28.0, -34.0, -45.0, -58.0]

const TUFTS = (() => {
  const rand = makeRandom(3301)
  const list = []

  for (const pz of PATCH_Z) {
    const cx = pathXAtZ(pz)
    for (const side of [-1, 1]) {
      for (let i = 0; i < 8; i++) {
        const z = pz + range(rand, -2.5, 2.5)
        const x = cx + side * range(rand, 4.8, 8.2)
        list.push({
          position: [x, sandHeightAt(x, z) - 0.12, z],
          rotation: rand() * Math.PI * 2,
          scale: [range(rand, 0.9, 1.35), range(rand, 1.6, 3.2), 1],
          phase: rand() * Math.PI * 2,
          speed: range(rand, 0.65, 1.15),
        })
      }
    }
  }
  return list
})()

export default function Seaweed() {
  const ref = useRef()
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const geometry = useMemo(() => makeTuftGeometry(), [])
  const map = useMemo(() => makeKelpTexture(), [])
  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map,
        alphaTest: 0.35,
        roughness: 0.62,
        metalness: 0.02,
        emissive: '#092415',
        side: THREE.DoubleSide,
      }),
    [map],
  )

  useEffect(() => {
    return () => {
      geometry.dispose()
      map.dispose()
      material.dispose()
    }
  }, [geometry, map, material])

  useLayoutEffect(() => {
    TUFTS.forEach((t, i) => {
      dummy.position.set(...t.position)
      dummy.rotation.set(0, t.rotation, 0)
      dummy.scale.set(...t.scale)
      dummy.updateMatrix()
      ref.current.setMatrixAt(i, dummy.matrix)
    })
    ref.current.instanceMatrix.needsUpdate = true
  }, [dummy])

  useFrame((state) => {
    const time = state.clock.elapsedTime
    TUFTS.forEach((t, i) => {
      const sway = Math.sin(time * t.speed + t.phase) * 0.14
      dummy.position.set(...t.position)
      dummy.rotation.set(sway * 0.35, t.rotation, sway)
      dummy.scale.set(...t.scale)
      dummy.updateMatrix()
      ref.current.setMatrixAt(i, dummy.matrix)
    })
    ref.current.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh
      ref={ref}
      args={[geometry, material, TUFTS.length]}
      frustumCulled={false}
    />
  )
}
