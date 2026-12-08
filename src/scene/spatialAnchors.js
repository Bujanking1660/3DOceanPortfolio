import { floorYAtZ, pathXAtZ } from './constants'

// Jangkar 3D diletakkan sepanjang belokan kanan-kiri ngarai (-Z)
// menghadap datangnya kamera dari tikungan.
export const ZONE_ANCHORS = [
  { id: 'about', z: -17.5, offsetX: -0.35, extraRotY: 0.08, phase: 0.4 },
  { id: 'skills', z: -40.0, offsetX: 0.35, extraRotY: -0.08, phase: 1.7 },
  { id: 'projects', z: -65.0, offsetX: 0, extraRotY: 0, phase: 2.9 },
  { id: 'experience', z: -85.5, offsetX: -0.3, extraRotY: 0.07, phase: 4.1 },
  { id: 'contact', z: -102.0, offsetX: 0, extraRotY: 0, phase: 5.3 },
].map((a) => {
  const x = pathXAtZ(a.z) + a.offsetX
  const y = floorYAtZ(a.z) + 4.35
  const camZ = a.z + 9.0
  const camX = pathXAtZ(camZ)
  const rotY = Math.atan2(camX - x, camZ - a.z) + a.extraRotY
  return { ...a, x, y, rotY }
})

export const spatialState = {
  fovPx: 965,
  items: Object.fromEntries(
    ZONE_ANCHORS.map((a) => [a.id, { opacity: 0, matrix: '' }]),
  ),
}
