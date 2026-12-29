export type StationKind = 'slate' | 'drive' | 'monolith' | 'babel' | 'artifact'

export type StationConfig = {
  id: string
  kind: StationKind
  url?: string
  kicker: string
  body: string
  fit?: number
  envMapIntensity?: number
  keyLight?: boolean
  restY?: number
  present?: [number, number, number]
}

export const STATIONS: StationConfig[] = [
  {
    id: 'slate',
    kind: 'slate',
    url: '/models/hitchhiker-guide-slate.glb',
    kicker: "01 · DON'T PANIC",
    body: 'Visual-First Architecture',
    fit: 1.12,
    envMapIntensity: 1.08,
    restY: 0.18,
    present: [0.06, 0.16, 0.03],
  },
  {
    id: 'drive',
    kind: 'drive',
    url: '/models/hitchhiker-improbability-drive.glb',
    kicker: '02 · IMPROBABILITY DRIVE',
    body: 'Rigged 3D Assets',
    fit: 1.28,
    envMapIntensity: 2.55,
    keyLight: true,
    restY: 0.22,
    present: [0.42, 0.18, 0.06],
  },
  {
    id: 'monolith',
    kind: 'monolith',
    url: '/models/hitchhiker-42-monolith.glb',
    kicker: '03 · THE ANSWER IS 42',
    body: 'Spec-Driven Grok Build',
    fit: 1.18,
    envMapIntensity: 1.2,
    restY: 0.2,
    present: [0.04, 0.28, 0],
  },
  {
    id: 'babel',
    kind: 'babel',
    url: '/models/hitchhiker-babel-fish.glb',
    kicker: '04 · BABEL FISH',
    body: 'Universal Translation',
    fit: 1.42,
    envMapIntensity: 1.25,
    restY: 0.3,
    present: [0.05, 0.32, 0],
  },
]

// Upcoming swappable slots, once the Tripo files land in public/models/:
// 05 Sub-Etha beacon, 06 DON'T PANIC emblem, 07 Heart of Gold.
// Add a StationConfig with a url and extend stationLayout() in ArtifactStations.tsx.
