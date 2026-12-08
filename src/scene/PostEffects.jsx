import { useEffect, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Vector2 } from 'three'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'

// Efek bloom lembut untuk pantulan matahari di permukaan air dan bioluminesensi laut dalam
export default function PostEffects() {
  const { gl, scene, camera, size } = useThree()

  const { composer, bloomPass } = useMemo(() => {
    const comp = new EffectComposer(gl)
    comp.addPass(new RenderPass(scene, camera))
    const bloom = new UnrealBloomPass(
      new Vector2(size.width, size.height),
      0.24,
      0.55,
      0.88,
    )
    comp.addPass(bloom)
    comp.addPass(new OutputPass())
    return { composer: comp, bloomPass: bloom }
  }, [gl, scene, camera]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    composer.setPixelRatio(gl.getPixelRatio())
    composer.setSize(size.width, size.height)
    bloomPass.resolution.set(size.width, size.height)
  }, [composer, bloomPass, gl, size.width, size.height])

  useEffect(() => {
    return () => {
      composer.dispose()
    }
  }, [composer])

  useFrame(() => {
    composer.render()
  }, 1)

  return null
}
