import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import useGLTF from './gltf'
import { scroll } from '../scroll'

const VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vDir;

  void main() {
    vUv = uv;
    vDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const FRAG = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec3 uFogColor;
  uniform float uOpacity;
  varying vec2 vUv;
  varying vec3 vDir;

  void main() {
    vec3 tex = texture2D(uMap, vUv).rgb;
    float horizonBlend = smoothstep(-0.18, 0.28, vDir.y);
    vec3 col = mix(uFogColor, mix(uFogColor, tex, 0.72), horizonBlend);
    gl_FragColor = vec4(col, uOpacity);
  }
`

export default function UnderwaterWorld() {
  const skyGltf = useGLTF('/models/underwater_skybox.glb')
  const skyRef = useRef()

  const { skyScene, skyMaterials } = useMemo(() => {
    const clone = skyGltf.scene.clone(true)
    const mats = []
    clone.traverse((obj) => {
      if (!obj.isMesh || !obj.material) return
      const mat = new THREE.ShaderMaterial({
        vertexShader: VERT,
        fragmentShader: FRAG,
        uniforms: {
          uMap: { value: obj.material.map || null },
          uFogColor: { value: new THREE.Color('#0c5e8e') },
          uOpacity: { value: 1 },
        },
        side: THREE.DoubleSide,
        transparent: true,
        depthWrite: false,
      })
      obj.material = mat
      obj.renderOrder = -20
      mats.push(mat)
    })
    return { skyScene: clone, skyMaterials: mats }
  }, [skyGltf.scene])

  useEffect(() => {
    return () => {
      skyMaterials.forEach((m) => m.dispose?.())
    }
  }, [skyMaterials])

  useFrame(({ camera, scene }) => {
    if (skyRef.current) {
      skyRef.current.position.set(camera.position.x, camera.position.y, camera.position.z)
    }
    const alpha = 1 - THREE.MathUtils.smoothstep(scroll.progress, 0.24, 0.58)
    skyMaterials.forEach((mat) => {
      mat.uniforms.uOpacity.value = alpha
      if (scene.fog) {
        mat.uniforms.uFogColor.value.copy(scene.fog.color)
      }
    })
    if (skyRef.current) {
      skyRef.current.visible = alpha > 0.01
    }
  })

  return (
    <group ref={skyRef} scale={0.22}>
      <primitive object={skyScene} />
    </group>
  )
}

useGLTF.preload('/models/underwater_skybox.glb')
