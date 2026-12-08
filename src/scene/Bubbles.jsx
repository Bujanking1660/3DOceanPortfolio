import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { floorYAtZ, FORWARD_TRAVEL, pathXAtZ, START_Z } from './constants'
import { makeRandom, range } from './utils'

const VERT = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  attribute float aSize;
  attribute float aSpeed;
  attribute float aPhase;

  void main() {
    vec3 pos = position;
    float rise = mod(uTime * aSpeed + aPhase * 8.0, 9.5);
    pos.y += rise;
    pos.x += sin(uTime * 1.4 + aPhase) * 0.14;
    pos.z += cos(uTime * 1.2 + aPhase * 1.3) * 0.14;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = aSize * uPixelRatio * (18.0 / max(-mvPos.z, 1.0));
    gl_Position = projectionMatrix * mvPos;
  }
`

const FRAG = /* glsl */ `
  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;

    float rim = smoothstep(0.24, 0.48, d) * (1.0 - smoothstep(0.45, 0.5, d));
    float spec = exp(-length(uv - vec2(-0.14, 0.14)) * 12.0);
    float alpha = clamp(rim * 0.55 + spec * 0.95, 0.0, 0.88);

    gl_FragColor = vec4(vec3(0.84, 0.97, 1.0), alpha);
  }
`

export default function Bubbles({ lite = false }) {
  const matRef = useRef()
  const count = lite ? 90 : 210

  const { positions, sizes, speeds, phases } = useMemo(() => {
    const rand = makeRandom(7171)
    const pos = new Float32Array(count * 3)
    const sz = new Float32Array(count)
    const sp = new Float32Array(count)
    const ph = new Float32Array(count)

    for (let i = 0; i < count; i++) {
      const z = range(rand, START_Z - FORWARD_TRAVEL - 10, START_Z + 2)
      pos[i * 3] = pathXAtZ(z) + range(rand, -10, 10)
      pos[i * 3 + 1] = floorYAtZ(z) + 0.2
      pos[i * 3 + 2] = z
      sz[i] = range(rand, 2.5, 6.0)
      sp[i] = range(rand, 0.45, 1.15)
      ph[i] = range(rand, 0, Math.PI * 2)
    }
    return { positions: pos, sizes: sz, speeds: sp, phases: ph }
  }, [count])

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: typeof window !== 'undefined' ? Math.min(window.devicePixelRatio, 2) : 1 },
    }),
    [],
  )

  useFrame((state) => {
    if (matRef.current) {
      matRef.current.uniforms.uTime.value = state.clock.elapsedTime
    }
  })

  return (
    <points frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aSize" args={[sizes, 1]} />
        <bufferAttribute attach="attributes-aSpeed" args={[speeds, 1]} />
        <bufferAttribute attach="attributes-aPhase" args={[phases, 1]} />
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
