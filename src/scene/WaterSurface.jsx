import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { scroll } from '../scroll'

const VERT = /* glsl */ `
  uniform float uTime;
  varying vec3 vWorldPos;
  varying float vWave;

  void main() {
    vec3 pos = position;
    float w1 = sin(pos.x * 0.35 + uTime * 1.05) * cos(pos.z * 0.28 + uTime * 0.8);
    float w2 = sin(pos.x * 0.9 - uTime * 1.4 + pos.z * 0.75) * 0.45;
    float wave = (w1 + w2) * 0.24;
    pos.y += wave;
    vWave = wave;

    vec4 world = modelMatrix * vec4(pos, 1.0);
    vWorldPos = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`

const FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;
  uniform float uFogDensity;
  uniform vec3 uFogColor;
  varying vec3 vWorldPos;
  varying float vWave;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p *= 2.04;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    // Jendela Snell mengikuti posisi kamera di X/Z agar permukaan selalu bercahaya saat menjelajah ke depan
    vec2 rel = vWorldPos.xz - vec2(cameraPosition.x, cameraPosition.z - 20.0);
    vec2 distorted = rel + vec2(vWave * 1.8, vWave * 1.4);
    float distToSun = length(distorted * vec2(0.042, 0.036));

    float windowMask = 1.0 - smoothstep(0.24, 0.85, distToSun);
    vec2 cloudUv = distorted * 0.09 + vec2(uTime * 0.02, -uTime * 0.015);
    float clouds = smoothstep(0.42, 0.78, fbm(cloudUv));

    vec3 deepWater = vec3(0.03, 0.34, 0.55);
    vec3 midWater = vec3(0.11, 0.62, 0.84);
    vec3 skyBlue = vec3(0.42, 0.82, 0.99);
    vec3 cloudWhite = vec3(0.95, 0.99, 1.0);

    vec3 skyCol = mix(skyBlue, cloudWhite, clouds * 0.82);
    float sunCore = exp(-distToSun * 6.5);
    float sunHalo = exp(-distToSun * 2.4) * 0.55;

    float ripple = fbm(vWorldPos.xz * 0.55 + vec2(uTime * 0.42, -uTime * 0.32));
    float crest = smoothstep(0.52, 0.78, ripple + vWave * 0.85);

    vec3 col = mix(deepWater, midWater, smoothstep(0.95, 0.25, distToSun));
    col = mix(col, skyCol, windowMask * 0.9);
    col += vec3(0.52, 0.92, 1.0) * crest * (0.24 + windowMask * 0.48);
    col += vec3(1.0, 0.97, 0.9) * (sunCore * 1.15 + sunHalo);

    float viewDist = length(vWorldPos - cameraPosition);
    float fogFactor = 1.0 - exp(-pow(viewDist * uFogDensity, 2.0));
    col = mix(col, uFogColor, clamp(fogFactor, 0.0, 1.0));

    gl_FragColor = vec4(col, uOpacity);
  }
`

export default function WaterSurface() {
  const matRef = useRef()
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uOpacity: { value: 1 },
      uFogDensity: { value: 0.032 },
      uFogColor: { value: new THREE.Color('#0c5e8e') },
    }),
    [],
  )

  useFrame((state) => {
    if (!matRef.current) return
    matRef.current.uniforms.uTime.value = state.clock.elapsedTime
    matRef.current.uniforms.uOpacity.value =
      1 - THREE.MathUtils.smoothstep(scroll.progress, 0.38, 0.72)
    if (state.scene.fog) {
      matRef.current.uniforms.uFogColor.value.copy(state.scene.fog.color)
      matRef.current.uniforms.uFogDensity.value = state.scene.fog.density
    }
  })

  return (
    <mesh position={[0, 4.4, -75]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[320, 340, 72, 72]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={VERT}
        fragmentShader={FRAG}
        uniforms={uniforms}
        side={THREE.DoubleSide}
        transparent
        depthWrite={false}
      />
    </mesh>
  )
}
