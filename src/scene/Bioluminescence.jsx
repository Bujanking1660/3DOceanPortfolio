import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { floorYAtZ, pathXAtZ } from './constants'
import { makeRandom, range } from './utils'
import { scroll } from '../scroll'

const VERT = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  attribute float aSize;
  attribute float aPhase;
  attribute vec3 aColor;
  varying vec3 vColor;
  varying float vPulse;

  void main() {
    vColor = aColor;
    vec3 pos = position;
    pos.x += sin(uTime * 0.45 + aPhase) * 0.35;
    pos.y += cos(uTime * 0.35 + aPhase * 1.3) * 0.25;

    vPulse = 0.45 + 0.55 * sin(uTime * 1.6 + aPhase * 2.0);

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = aSize * uPixelRatio * (18.0 / max(-mvPos.z, 1.0));
    gl_Position = projectionMatrix * mvPos;
  }
`

const FRAG = /* glsl */ `
  uniform float uOpacity;
  varying vec3 vColor;
  varying float vPulse;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float glow = pow(1.0 - d * 2.0, 2.2);
    gl_FragColor = vec4(vColor, glow * vPulse * uOpacity);
  }
`

export default function Bioluminescence({ lite = false }) {
  const matRef = useRef()
  const count = lite ? 140 : 320

  const { positions, sizes, phases, colors } = useMemo(() => {
    const rand = makeRandom(4242)
    const pos = new Float32Array(count * 3)
    const sz = new Float32Array(count)
    const ph = new Float32Array(count)
    const col = new Float32Array(count * 3)

    const palette = [
      new THREE.Color('#38f2ff'),
      new THREE.Color('#64ffda'),
      new THREE.Color('#8b7dff'),
      new THREE.Color('#47c8ff'),
    ]

    for (let i = 0; i < count; i++) {
      const z = range(rand, -114, -28)
      pos[i * 3] = pathXAtZ(z) + range(rand, -13, 13)
      pos[i * 3 + 1] = floorYAtZ(z) + range(rand, 0.5, 9.0)
      pos[i * 3 + 2] = z
      sz[i] = range(rand, 2.5, 7.5)
      ph[i] = range(rand, 0, Math.PI * 2)

      const c = palette[Math.floor(rand() * palette.length)]
      col[i * 3] = c.r
      col[i * 3 + 1] = c.g
      col[i * 3 + 2] = c.b
    }
    return { positions: pos, sizes: sz, phases: ph, colors: col }
  }, [count])

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: typeof window !== 'undefined' ? Math.min(window.devicePixelRatio, 2) : 1 },
      uOpacity: { value: 0 },
    }),
    [],
  )

  useFrame((state) => {
    if (!matRef.current) return
    matRef.current.uniforms.uTime.value = state.clock.elapsedTime
    matRef.current.uniforms.uOpacity.value = THREE.MathUtils.smoothstep(scroll.progress, 0.25, 0.52)
  })

  return (
    <points frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aSize" args={[sizes, 1]} />
        <bufferAttribute attach="attributes-aPhase" args={[phases, 1]} />
        <bufferAttribute attach="attributes-aColor" args={[colors, 3]} />
      </bufferGeometry>
      <shaderMaterial
        ref={matRef}
        vertexShader={VERT}
        fragmentShader={FRAG}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}
