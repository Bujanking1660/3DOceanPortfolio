// Peta zona penjelajahan maju dan target scroll untuk navigasi Jakob's Law
export const ZONES = [
  { id: 'hero', label: 'Top', name: 'Shallow Reef', target: 0, range: [0, 0.06], dist: [0, 20] },
  { id: 'about', label: 'About', name: 'Coral Garden', target: 0.144, range: [0.06, 0.25], dist: [20, 110] },
  { id: 'skills', label: 'Skills', name: 'Kelp Canyon', target: 0.361, range: [0.25, 0.49], dist: [110, 215] },
  { id: 'projects', label: 'Projects', name: 'Twilight Reef', target: 0.601, range: [0.49, 0.72], dist: [215, 315] },
  { id: 'experience', label: 'Experience', name: 'Deep Trench', target: 0.798, range: [0.72, 0.89], dist: [315, 385] },
  {
    id: 'contact',
    label: 'Contact',
    name: 'Sanctuary',
    target: 0.957,
    range: [0.89, 1.05],
    dist: [385, 420],
  },
]

export const NAV_ZONES = ZONES.filter((z) => z.id !== 'hero')

export const RANGES = Object.fromEntries(ZONES.map((zone) => [zone.id, zone.range]))

export function clamp01(value) {
  return Math.min(1, Math.max(0, value))
}

export function smoothstep(value, min, max) {
  const t = clamp01((value - min) / (max - min))
  return t * t * (3 - 2 * t)
}

export function sectionVisibility(progress, [from, to]) {
  const fade = 0.018
  const inT = smoothstep(progress, from, from + fade)
  const outT = 1 - smoothstep(progress, to - fade, to)
  return Math.min(inT, outT)
}

export function distanceAt(progress) {
  const p = clamp01(progress)
  for (const zone of ZONES) {
    const [from, to] = zone.range
    if (p <= to || zone === ZONES[ZONES.length - 1]) {
      const t = to === from ? 1 : clamp01((p - from) / (to - from))
      const [d0, d1] = zone.dist
      return d0 + (d1 - d0) * t
    }
  }
  return ZONES[ZONES.length - 1].dist[1]
}

export function activeZoneAt(progress) {
  const p = clamp01(progress)
  for (const zone of ZONES) {
    if (p <= zone.range[1]) return zone
  }
  return ZONES[ZONES.length - 1]
}
