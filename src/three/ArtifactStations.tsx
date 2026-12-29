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

function stationLayout(count: number, mobile: boolean): StationLayout[] {
  if (mobile) {
    const mobileFour: StationLayout[] = [
      { position: [0, 1.2, 0.22], scale: 0.32, side: 'below', reach: 0.52 },
      { position: [0.4, -0.52, 0.18], scale: 0.3, side: 'below', reach: 0.5 },
      { position: [-0.4, -0.52, 0.2], scale: 0.27, side: 'below', reach: 0.5 },
      { position: [0.58, 0.22, 0.14], scale: 0.22, side: 'below', reach: 0.4 },
    ]
    if (count <= 4) return mobileFour.slice(0, count)
  } else {
    const desktopFour: StationLayout[] = [
      { position: [-1.38, 0.94, 0.28], scale: 0.48, side: 'right', reach: 0.92 },
      { position: [1.36, 0.92, 0.22], scale: 0.54, side: 'left', reach: 1.12 },
      { position: [-1.36, -0.66, 0.3], scale: 0.5, side: 'right', reach: 0.92 },
      { position: [1.5, -0.56, 0.24], scale: 0.54, side: 'left', reach: 0.7 },
    ]
    if (count <= 4) return desktopFour.slice(0, count)
  }

  return Array.from({ length: count }, (_, index) => {
    const angle = -Math.PI * 0.72 + (index / Math.max(count - 1, 1)) * Math.PI * 1.44
    const radius = mobile ? 0.92 : 1.62
    return {
      position: [Math.sin(angle) * radius, Math.cos(angle) * (mobile ? 0.95 : 0.88), 0.22] as [number, number, number],
      scale: mobile ? 0.22 : 0.5,
      side: (mobile ? 'below' : Math.sin(angle) < 0 ? 'right' : 'left') as StationLayout['side'],
    }
  })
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
  const layout = stationLayout(STATIONS.length, mobile)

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
