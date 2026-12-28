export type StationKind = 'slate' | 'drive' | 'monolith'

export type StationConfig = {
  id: string
  kind: StationKind
  url?: string
  kicker: string
  body: string
}

export const STATIONS: StationConfig[] = [
  {
    id: 'slate',
    kind: 'slate',
    url: '/models/hitchhiker-guide-slate.glb',
    kicker: "01 · DON'T PANIC",
    body: 'Visual-First Architecture',
  },
  {
    id: 'drive',
    kind: 'drive',
    // Drop a Tripo file at public/models/improbability-drive.glb and set the url to swap the placeholder.
    kicker: '02 · IMPROBABILITY DRIVE',
    body: 'Rigged 3D Assets',
  },
  {
    id: 'monolith',
    kind: 'monolith',
    // Drop a Tripo file at public/models/deep-thought-monolith.glb and set the url to swap the placeholder.
    kicker: '03 · THE ANSWER IS 42',
    body: 'Spec-Driven Grok Build',
  },
]
