// PRNG deterministik (mulberry32): hasil "acak" tapi stabil antar render.
// Dipakai agar penempatan model tidak berubah saat React re-render dan
// tidak melanggar aturan purity React.
export function makeRandom(seed) {
  let t = seed
  return () => {
    t += 0x6d2b79f5
    let r = Math.imul(t ^ (t >>> 15), 1 | t)
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r)
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296
  }
}

// Ambil angka antara min..max dari PRNG
export function range(rand, min, max) {
  return min + rand() * (max - min)
}

// Ambil mesh + material pertama dari scene GLTF (model sudah di-join saat kompresi)
export function firstMesh(scene) {
  let mesh = null
  scene.traverse((obj) => {
    if (!mesh && obj.isMesh) mesh = obj
  })
  return {
    geometry: mesh.geometry,
    material: Array.isArray(mesh.material) ? mesh.material[0] : mesh.material,
  }
}
