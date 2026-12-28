import { STATIONS } from '../lib/stations'
import { ArtifactStation } from './ArtifactStation'

export function ArtifactStations({ mobile }: { mobile: boolean }) {
  const layout: Array<{
    position: [number, number, number]
    scale: number
    side: 'left' | 'right' | 'below'
  }> = mobile
    ? [
        { position: [0, 1.16, 0.22], scale: 0.28, side: 'below' },
        { position: [0.4, -0.5, 0.18], scale: 0.32, side: 'below' },
        { position: [-0.4, -0.5, 0.2], scale: 0.28, side: 'below' },
      ]
    : [
        { position: [-1.52, 0.88, 0.28], scale: 0.56, side: 'right' },
        { position: [1.46, 0.22, 0.22], scale: 0.66, side: 'below' },
        { position: [-1.46, -0.52, 0.3], scale: 0.58, side: 'right' },
      ]

  return (
    <group>
      {STATIONS.map((station, index) => (
        <ArtifactStation
          key={station.id}
          station={station}
          index={index}
          mobile={mobile}
          position={layout[index].position}
          scale={layout[index].scale}
          calloutSide={layout[index].side}
        />
      ))}
    </group>
  )
}
