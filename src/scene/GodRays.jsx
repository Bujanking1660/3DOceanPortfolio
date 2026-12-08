import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { scroll } from '../scroll'

const VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uIntensity;
  uniform float uSeed;
  varying vec2 vUv;

  void main() {
    float horiz = sin(vUv.x * 3.14159265);
    horiz = pow(max(horiz, 0.0), 1.8);

    float vert = smoothstep(0.0, 0.35, vUv.y) * (1.0 - smoothstep(0.75, 1.0, vUv.y));

    float s1 = sin(vUv.x * 18.0 + uTime * 0.45 + uSeed) * 0.5 + 0.5;
    float s2 = sin(vUv.x * 31.0 - uTime * 0.3 + uSeed * 2.1) * 0.5 + 0.5;
    float shafts = pow(s1 * 0.6 + s2 * 0.4, 2.2);

    float alpha = horiz * vert * (0.28 + shafts * 0.72) * uIntensity;
    vec3 color = mix(vec3(0.32, 0.85, 1.0), vec3(0.85, 0.98, 1.0), shafts);

    gl_FragColor = vec4(color, alpha);
  }
`

import { pathXAtZ } from './constants'

const RAYS = [
  { pos: [pathXAtZ(-7.5) - 2.6, -1.2, -7.5], rot: [0, 0.15, -0.22], scale: [8, 14, 1], seed: 1.1 },
  { pos: [pathXAtZ(-10.5) + 0.4, -1.0, -10.5], rot: [0, -0.1, 0.04], scale: [10, 15, 1], seed: 2.7 },
  { pos: [pathXAtZ(-16) + 2.8, -1.5, -16.0], rot: [0, -0.2, 0.24], scale: [8, 14, 1], seed: 4.3 },
  { pos: [pathXAtZ(-27) - 1.2, -2.5, -27.0], rot: [0, 0.08, -0.12], scale: [12, 16, 1], seed: 5.9 },
  { pos: [pathXAtZ(-40) + 1.5, -3.5, -40.0], rot: [0, -0.12, 0.14], scale: [12, 16, 1], seed: 7.4 },
]

export default function GodRays({ lite = false }) {
  const matRefs = useRef([])
  const uniformsList = useMemo(
    () =>
      RAYS.map((r) => ({
        uTime: { value: 0 },
        uIntensity: { value: 0.22 },
        uSeed: { value: r.seed },
      })),
    [],
  )

  useFrame((state) => {
    const fade = 1 - THREE.MathUtils.smoothstep(scroll.progress, 0.28, 0.58)
    const intensity = (lite ? 0.14 : 0.24) * fade
    for (let i = 0; i < matRefs.current.length; i++) {
      const mat = matRefs.current[i]
      if (!mat) continue
      mat.uniforms.uTime.value = state.clock.elapsedTime
      mat.uniforms.uIntensity.value = intensity
    }
  })

  const activeRays = lite ? RAYS.slice(0, 3) : RAYS

  return (
    <group>
      {activeRays.map((r, i) => (
        <mesh key={i} position={r.pos} rotation={r.rot} scale={r.scale}>
          <planeGeometry args={[1, 1]} />
          <shaderMaterial
            ref={(el) => {
              matRefs.current[i] = el
            }}
            vertexShader={VERT}
            fragmentShader={FRAG}
            uniforms={uniformsList[i]}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </group>
  )
}
