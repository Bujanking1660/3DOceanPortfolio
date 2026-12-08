// Konstanta dunia 3D untuk penjelajahan berliku ke kanan-kiri sepanjang terumbu laut
export const FORWARD_TRAVEL = 104 // total jarak maju sepanjang sumbu -Z
export const START_Z = 6 // posisi Z awal kamera
export const DESCENT_Y = 8.0 // penurunan elevasi landai ke palung dalam

export const MAX_DISTANCE = 420

// Kurva S-bend kanan-kiri berdasarkan Z (dipakai bersama oleh kamera, pasir, batu, kelp, ikan, & konten 3D)
export function pathXAtZ(z) {
  const t = Math.min(1, Math.max(0, (START_Z - z) / FORWARD_TRAVEL))
  return Math.sin(t * Math.PI * 3.2) * 5.2
}

// Turunan dX/dZ untuk menentukan arah hadap kamera mengikuti belokan ngarai
export function pathSlopeAtZ(z) {
  const t = Math.min(1, Math.max(0, (START_Z - z) / FORWARD_TRAVEL))
  const dxdt = Math.cos(t * Math.PI * 3.2) * Math.PI * 3.2 * 5.2
  return dxdt / -FORWARD_TRAVEL
}

export function cameraPathAt(progress) {
  const p = Math.min(1, Math.max(0, progress))
  const z = START_Z - p * FORWARD_TRAVEL
  const x = pathXAtZ(z)
  const y = -p * DESCENT_Y
  return [x, y, z]
}

export function floorYAtZ(z) {
  const t = Math.min(1, Math.max(0, (START_Z - z) / FORWARD_TRAVEL))
  return -4.3 - t * DESCENT_Y
}

// Ketinggian pasir dasar laut persis di titik (x, z) — dipakai Seabed, Batu, Karang, dan Kelp agar menancap sempurna
export function sandHeightAt(x, z) {
  const dx = x - pathXAtZ(z)
  const canyonWalls = Math.min(2.8, dx * dx * 0.015)
  const dune =
    Math.sin(x * 0.16) * Math.cos(z * 0.14) * 0.35 +
    Math.sin(x * 0.42 + z * 0.28) * 0.12
  return floorYAtZ(z) + canyonWalls + dune
}
