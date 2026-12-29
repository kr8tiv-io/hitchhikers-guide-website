import { useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { ARTIFACT_LAZY_PROGRESS } from '../lib/assets'
import { STATIONS } from '../lib/stations'
import { experience } from '../state/experience'
import { ArtifactStation } from './ArtifactStation'

type StationLayout = {
  position: [number, number, number]
  scale: number
  side: 'left' | 'right' | 'below' | 'above'
  reach?: number
}

function stationLayout(mobile: boolean): StationLayout[] {
  if (mobile) {
    return [
      { position: [0.02, 0.08, 0.2], scale: 0.42, side: 'below', reach: 0.5 },
      { position: [0.72, 0.62, 0.28], scale: 0.22, side: 'below', reach: 0.36 },
    ]
  }
  return [
    { position: [-1.18, 0.04, 0.16], scale: 0.62, side: 'below', reach: 0.54 },
    { position: [1.16, 0.34, 0.22], scale: 0.36, side: 'below', reach: 0.42 },
  ]
}

function ArtifactPreload() {
  const started = useRef(false)

  useFrame(() => {
    if (started.current || experience.progress < ARTIFACT_LAZY_PROGRESS) return
    started.current = true
    for (const station of STATIONS) {
      if (station.url) useGLTF.preload(station.url)
    }
  })

  return null
}

export function ArtifactStations({ mobile }: { mobile: boolean }) {
  const layout = stationLayout(mobile)

  return (
    <group>
      <ArtifactPreload />
      {STATIONS.map((station, index) => (
        <ArtifactStation
          key={station.id}
          station={station}
          index={index}
          mobile={mobile}
          position={layout[index].position}
          scale={layout[index].scale}
          calloutSide={layout[index].side}
          calloutReach={layout[index].reach}
        />
      ))}
    </group>
  )
}
