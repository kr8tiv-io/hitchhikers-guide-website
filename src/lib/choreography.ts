import { sceneFraming } from './layout'
import { clamp, lerp, range, smoothstep } from './math'

export type SceneId = 1 | 2 | 3 | 4

export type Choreography = {
  progress: number
  scene: SceneId
  darkness: number
  heroOpacity: number
  heroShift: number
  heroMask: number
  galleryOn: number
  dropPlate: number
  stationOpacity: number[]
  stationDepth: number[]
  wormhole: number
  finale: number
  droidOpacity: number
  droidRelease: number
  droidExit: number
  reach: number
  grip: number
  lift: number
  aperture: number
  globeScale: number
  globeX: number
  globeY: number
  globeZ: number
  globeSpin: number
  globeOpacity: number
  ringOpacity: number
  ringScale: number
  starOpacity: number
  warpOpacity: number
  cameraZ: number
  cameraY: number
  cameraX: number
  lookX: number
  lookY: number
  lookZ: number
  floorOpacity: number
  floorY: number
  holdWeight: number
  dropU: number
  droidVisible: number
  breath: number
  ringSpin: number
  starSpin: number
  warpSpin: number
  plateLocal: number
}

export function sceneFromProgress(progress: number): SceneId {
  if (progress < 0.34) return 1
  if (progress < 0.52) return 2
  if (progress < 0.78) return 3
  return 4
}

export function droidStand(mobile: boolean) {
  const framing = typeof window === 'undefined' ? (mobile ? 'portrait' : 'desktop') : sceneFraming()
  if (framing === 'portrait') return { x: 0.02, y: -1.02, scale: 1.86, rotY: -0.04 }
  if (framing === 'landscape') return { x: 0.62, y: -1.12, scale: 2.22, rotY: -0.05 }
  return { x: 0.82, y: -1.22, scale: 2.68, rotY: -0.05 }
}

function holdPoint(mobile: boolean) {
  const framing = typeof window === 'undefined' ? (mobile ? 'portrait' : 'desktop') : sceneFraming()
  if (framing === 'portrait') return { x: 0.0, y: 0.16, z: 0.46 }
  if (framing === 'landscape') return { x: 0.48, y: 0.22, z: 0.5 }
  return { x: 0.66, y: 0.24, z: 0.52 }
}

export function sampleChoreography(progress: number, mobile: boolean): Choreography {
  const p = clamp(progress)
  const framing = typeof window === 'undefined' ? (mobile ? 'portrait' : 'desktop') : sceneFraming()
  const hold = holdPoint(mobile)
  const stand = droidStand(mobile)

  const reach = 1
  const grip = 1 - smoothstep(0.198, 0.232, p)
  const lift = smoothstep(0.05, 0.15, p)
  const droidRelease = smoothstep(0.198, 0.236, p)
  const dropU = range(p, 0.2, 0.36)
  const drop = dropU * dropU
  const aperture = 0
  const dropPlate = 0
  const darkness = smoothstep(0.4, 0.52, p)
  const heroOpacity = 1 - smoothstep(0.26, 0.34, p)
  const heroShift = smoothstep(0.28, 0.38, p)
  const heroMask = smoothstep(0.32, 0.42, p)
  const galleryOn = 1 - smoothstep(0.38, 0.48, p)
  const droidExit = smoothstep(0.28, 0.4, p)
  const stationOut = 1 - smoothstep(0.5, 0.545, p)
  const stationOpacity = [
    smoothstep(0.43, 0.48, p) * stationOut,
    smoothstep(0.45, 0.5, p) * stationOut * 0.92,
  ]
  const stationDepth = [1 - smoothstep(0.43, 0.5, p), 1 - smoothstep(0.45, 0.52, p)]
  const wormhole = smoothstep(0.54, 0.6, p) * (1 - smoothstep(0.76, 0.84, p))
  const finale = smoothstep(0.82, 0.92, p)
  const holdWeight = 1 - droidRelease

  const holdScale = framing === 'portrait' ? 0.5 : framing === 'landscape' ? 0.62 : 0.78
  const showcaseScale = mobile ? 0.72 : 0.94
  const diveScale = mobile ? 0.8 : 1.04
  const finaleScale = mobile ? 1.02 : 1.28

  let globeScale = holdScale
  if (p < 0.16) globeScale = lerp(holdScale, holdScale * 1.02, lift)
  else if (p < 0.2) globeScale = holdScale * 1.02
  else if (p < 0.32) globeScale = lerp(holdScale * 1.02, holdScale * 1.12, smoothstep(0.2, 0.32, p))
  else if (p < 0.52) globeScale = lerp(holdScale * 1.12, showcaseScale, smoothstep(0.32, 0.48, p))
  else if (p < 0.8) {
    const dive = range(p, 0.52, 0.68)
    const emerge = range(p, 0.68, 0.8)
    globeScale =
      dive < 1 ? lerp(showcaseScale, diveScale, smoothstep(0, 1, dive)) : lerp(diveScale, finaleScale, smoothstep(0, 1, emerge))
  } else {
    globeScale = lerp(finaleScale, finaleScale * 0.98, range(p, 0.9, 1))
  }

  const chestY = hold.y
  const liftY = chestY + (mobile ? 0.015 : 0.02)
  const presentX = framing === 'portrait' ? hold.x : hold.x - (framing === 'landscape' ? 0.1 : 0.12)
  const presentZ = hold.z + 0.16
  const releaseY = liftY
  const dropDistance = mobile ? 1.64 : 1.78

  let globeX = lerp(hold.x, presentX, lift)
  let globeY = lerp(chestY, liftY, lift)
  let globeZ = lerp(hold.z, presentZ, lift)

  if (p >= 0.2 && p < 0.36) {
    globeX = presentX
    globeY = releaseY - dropDistance * drop
    globeZ = lerp(presentZ, 0.28, smoothstep(0.2, 0.36, p))
  } else if (p >= 0.36 && p < 0.52) {
    const settle = smoothstep(0.36, 0.5, p)
    globeX = lerp(presentX, 0, settle)
    globeY = lerp(releaseY - dropDistance, mobile ? 0.08 : 0.02, settle)
    globeZ = lerp(0.28, 0, settle)
  } else if (p >= 0.52 && p < 0.8) {
    const dive = smoothstep(0.52, 0.68, p)
    const emerge = smoothstep(0.68, 0.8, p)
    globeX = 0
    globeY = lerp(mobile ? 0.08 : 0.02, 0.04, dive)
    globeZ = lerp(0, -0.38, dive) + emerge * 0.38
  } else if (p >= 0.8) {
    globeX = 0
    globeY = mobile ? 0.18 : 0.12
    globeZ = 0
  }

  const heroCamY = framing === 'portrait' ? 0.22 : 0.26
  const heroCamZ = framing === 'landscape' ? 3.46 : framing === 'portrait' ? 3.58 : 3.42
  let cameraY = heroCamY
  let cameraX = 0
  let cameraZ = heroCamZ
  let lookX = framing === 'portrait' ? hold.x * 0.12 : 0.18
  let lookY = framing === 'portrait' ? 0.22 : 0.24
  let lookZ = 0.2

  if (p >= 0.2 && p < 0.42) {
    const follow = smoothstep(0.23, 0.32, p)
    cameraY = lerp(heroCamY, globeY + 0.18, follow)
    lookX = lerp(lookX, presentX * 0.92, follow)
    lookY = lerp(lookY, globeY - 0.02, follow)
    lookZ = lerp(lookZ, globeZ, follow)
    cameraZ = lerp(heroCamZ, heroCamZ + 0.18, follow)
  } else if (p >= 0.42 && p < 0.52) {
    const rise = smoothstep(0.42, 0.5, p)
    const dropCamY = releaseY - dropDistance + 0.42
    const dropLookY = releaseY - dropDistance + 0.08
    cameraY = lerp(dropCamY, 0.08, rise)
    cameraX = lerp(0, framing === 'portrait' ? 0 : 0.08, rise)
    cameraZ = lerp(heroCamZ + 0.18, framing === 'portrait' ? 4.7 : 4.62, rise)
    lookX = lerp(presentX * 0.92, 0, rise)
    lookY = lerp(dropLookY, 0.04, rise)
    lookZ = 0
  } else if (p >= 0.52 && p < 0.8) {
    cameraY = 0.04
    cameraX = 0
    cameraZ = lerp(framing === 'portrait' ? 4.7 : 4.62, 3.05, wormhole)
    lookX = 0
    lookY = 0.02
    lookZ = globeZ
  } else if (p >= 0.8) {
    cameraY = mobile ? 0.36 : 0.32
    cameraX = 0
    cameraZ = framing === 'portrait' ? 4.05 : 3.52
    lookX = globeX
    lookY = globeY - 0.04
    lookZ = 0
  }

  const floorOpacity = galleryOn
  const starOpacity = darkness * (1 - wormhole) * (1 - finale * 0.12)
  const ringOpacity = finale
  const hideGlobe = smoothstep(0.545, 0.575, p) * (1 - smoothstep(0.78, 0.815, p))
  const globeOpacity = 1 - hideGlobe
  const droidVisible = 1 - smoothstep(0.38, 0.42, p)
  const breath = Math.sin(p * Math.PI * 6) * 0.012
  const ringSpin = p * Math.PI * 1.6 + finale * 0.55
  const starSpin = p * 0.42
  const warpSpin = p * 2.4
  const plateLocal = range(p, 0, 0.48)

  return {
    progress: p,
    scene: sceneFromProgress(p),
    darkness,
    heroOpacity,
    heroShift,
    heroMask,
    galleryOn,
    dropPlate,
    stationOpacity,
    stationDepth,
    wormhole,
    finale,
    droidOpacity: 1,
    droidRelease,
    droidExit,
    reach,
    grip,
    lift,
    aperture,
    globeScale,
    globeX,
    globeY,
    globeZ,
    globeSpin: p * Math.PI * 2.2 + smoothstep(0.78, 0.9, p) * 1.15,
    globeOpacity,
    ringOpacity,
    ringScale: lerp(0.98, 1.02, finale),
    starOpacity,
    warpOpacity: 0,
    cameraZ,
    cameraY,
    cameraX,
    lookX,
    lookY,
    lookZ,
    floorOpacity,
    floorY: stand.y,
    holdWeight,
    dropU,
    droidVisible,
    breath,
    ringSpin,
    starSpin,
    warpSpin,
    plateLocal,
  }
}
