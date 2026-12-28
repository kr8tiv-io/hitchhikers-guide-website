import { Canvas } from '@react-three/fiber'
import { Suspense, useMemo } from 'react'
import { ACESFilmicToneMapping, SRGBColorSpace } from 'three'
import { ArtifactStations } from './ArtifactStations'
import { Droid } from './Droid'
import { Globe } from './Globe'
import { Lights } from './Lights'
import { OrbitalRing } from './OrbitalRing'
import { Starfield, WarpStreaks } from './Starfield'

function Scene({ mobile }: { mobile: boolean }) {
  return (
    <>
      <Lights mobile={mobile} />
      <Starfield mobile={mobile} />
      <WarpStreaks mobile={mobile} />
      <Droid mobile={mobile} />
      <Globe mobile={mobile} />
      <ArtifactStations mobile={mobile} />
      <OrbitalRing mobile={mobile} />
    </>
  )
}

export function ExperienceCanvas({ mobile }: { mobile: boolean }) {
  const dpr = useMemo<[number, number]>(() => (mobile ? [1, 1.4] : [1, 1.75]), [mobile])

  return (
    <div className="stage-canvas">
      <Canvas
        dpr={dpr}
        shadows
        camera={{ fov: 35, position: [0, 0.18, mobile ? 5.55 : 4.15], near: 0.1, far: 60 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
          toneMapping: ACESFilmicToneMapping,
          outputColorSpace: SRGBColorSpace,
        }}
        onCreated={({ gl }) => {
          gl.toneMappingExposure = 1.08
          gl.setClearColor(0x000000, 0)
        }}
      >
        <Suspense fallback={null}>
          <Scene mobile={mobile} />
        </Suspense>
      </Canvas>
    </div>
  )
}
