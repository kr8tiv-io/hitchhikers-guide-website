import { Canvas } from '@react-three/fiber'
import { Suspense, useEffect, useMemo, useState } from 'react'
import { ACESFilmicToneMapping, SRGBColorSpace } from 'three'
import { ArtifactStations } from './ArtifactStations'
import { CameraFit } from './CameraFit'
import { CameraRig } from './CameraRig'
import { Droid } from './Droid'
import { Globe } from './Globe'
import { Lights } from './Lights'
import { OrbitalRing } from './OrbitalRing'
import { Starfield, WarpStreaks } from './Starfield'
import { StudioFloor } from './StudioFloor'
import { experience, setFirstFrame } from '../state/experience'
import { sceneFraming } from '../lib/layout'

function FirstFrame() {
  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      setFirstFrame(true)
      experience.ready = true
      window.dispatchEvent(new Event('hh-first-frame'))
    })
    return () => window.cancelAnimationFrame(id)
  }, [])
  return null
}

function Scene({ mobile }: { mobile: boolean }) {
  return (
    <>
      <Lights mobile={mobile} />
      <StudioFloor mobile={mobile} />
      <Starfield mobile={mobile} />
      <WarpStreaks mobile={mobile} />
      <Droid mobile={mobile} />
      <Globe mobile={mobile} />
      <ArtifactStations mobile={mobile} />
      <OrbitalRing mobile={mobile} />
      <CameraRig mobile={mobile} />
      <CameraFit mobile={mobile} />
      <FirstFrame />
    </>
  )
}

export function ExperienceCanvas({ mobile }: { mobile: boolean }) {
  const dpr = useMemo<[number, number]>(() => (mobile ? [1, 1.25] : [1, 1.5]), [mobile])
  const framing = sceneFraming()
  const cameraZ = framing === 'landscape' ? 3.42 : mobile ? 3.68 : 3.58
  const [paused, setPaused] = useState(() => document.hidden)

  useEffect(() => {
    const onVisibility = () => setPaused(document.hidden)
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [])

  return (
    <div className="stage-canvas">
      <Canvas
        dpr={dpr}
        shadows
        frameloop={paused ? 'never' : 'always'}
        camera={{ fov: framing === 'landscape' ? 32 : 34, position: [0, 0.26, cameraZ], near: 0.1, far: 60 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
          toneMapping: ACESFilmicToneMapping,
          outputColorSpace: SRGBColorSpace,
        }}
        onCreated={({ gl }) => {
          gl.toneMappingExposure = 1.02
          gl.setClearColor(0x000000, 0)
          const canvas = gl.domElement
          canvas.style.touchAction = 'pan-y pinch-zoom'
          const onLost = (event: Event) => {
            event.preventDefault()
            experience.webglFailed = true
            window.setTimeout(() => window.dispatchEvent(new Event('hh-webgl-retry')), 250)
          }
          canvas.addEventListener('webglcontextlost', onLost, false)
        }}
      >
        <Suspense fallback={null}>
          <Scene mobile={mobile} />
        </Suspense>
      </Canvas>
    </div>
  )
}
