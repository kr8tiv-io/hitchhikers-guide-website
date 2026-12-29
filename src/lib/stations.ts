export type StationKind = 'drive' | 'babel'

export type StationConfig = {
  id: string
  kind: StationKind
  url?: string
  title: string
  body: string
  fit?: number
  envMapIntensity?: number
  keyLight?: boolean
  restY?: number
  present?: [number, number, number]
  glow?: 'teal' | 'engine' | 'none'
}

export const STATIONS: StationConfig[] = [
  {
    id: 'drive',
    kind: 'drive',
    url: '/models/hitchhiker-improbability-drive.glb',
    title: 'Improbability Drive',
    body: '',
    fit: 1.42,
    envMapIntensity: 2.4,
    keyLight: true,
    restY: 0.22,
    present: [0.42, 0.18, 0.06],
  },
  {
    id: 'babel',
    kind: 'babel',
    url: '/models/hitchhiker-babel-fish.glb',
    title: 'Babel Fish',
    body: '',
    fit: 1.18,
    envMapIntensity: 1.3,
    restY: 0.3,
    present: [0.05, 0.32, 0],
  },
]
