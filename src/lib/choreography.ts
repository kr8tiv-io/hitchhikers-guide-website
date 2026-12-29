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
}

export function sceneFromProgress(progress: number): SceneId {
  if (progress < 0.34) return 1
  if (progress < 0.52) return 2
  if (progress < 0.78) return 3
  return 4
}

export function droidStand(mobile: boolean) {
  const framing = typeof window === 'undefined' ? (mobile ? 'portrait' : 'desktop') : sceneFraming()
  if (framing === 'portrait') return { x: 0.04, y: -0.72, scale: 1.42, rotY: -0.06 }
  if (framing === 'landscape') return { x: 0.58, y: -0.78, scale: 1.68, rotY: -0.08 }
  return { x: 0.8, y: -0.62, scale: 2.18, rotY: -0.08 }
}

function holdPoint(mobile: boolean) {
  const framing = typeof window === 'undefined' ? (mobile ? 'portrait' : 'desktop') : sceneFraming()
  if (framing === 'portrait') return { x: 0.04, y: 0.58, z: 0.2 }
  if (framing === 'landscape') return { x: 0.54, y: 0.62, z: 0.2 }
  return { x: 0.76, y: 0.78, z: 0.22 }
}

export function sampleChoreography(progress: number, mobile: boolean): Choreography {
  const p = clamp(progress)
  const framing = typeof window === 'undefined' ? (mobile ? 'portrait' : 'desktop') : sceneFraming()
  const hold = holdPoint(mobile)
  const stand = droidStand(mobile)

  const reach = 1
  const grip = 1 - smoothstep(0.185, 0.22, p)
  const lift = smoothstep(0.05, 0.15, p)
  const droidRelease = smoothstep(0.185, 0.23, p)
  const dropU = range(p, 0.2, 0.36)
  const drop = dropU * dropU
  const aperture = 0
  const dropPlate = smoothstep(0.24, 0.3, p) * (1 - smoothstep(0.4, 0.46, p))
  const darkness = smoothstep(0.3, 0.42, p)
  const heroOpacity = 1 - smoothstep(0.26, 0.33, p)
  const heroShift = smoothstep(0.28, 0.36, p) * (1 - dropPlate)
  const heroMask = smoothstep(0.3, 0.38, p)
  const galleryOn = 1 - smoothstep(0.3, 0.38, p)
  const droidExit = smoothstep(0.3, 0.42, p)
  const stationOut = 1 - smoothstep(0.48, 0.53, p)
  const stationOpacity = [
    smoothstep(0.46, 0.52, p) * stationOut,
    smoothstep(0.5, 0.56, p) * stationOut * 0.92,
  ]
  const stationDepth = [1 - smoothstep(0.46, 0.54, p), 1 - smoothstep(0.5, 0.58, p)]
  const wormhole = smoothstep(0.52, 0.58, p) * (1 - smoothstep(0.74, 0.82, p))
  const finale = smoothstep(0.8, 0.9, p)
  const holdWeight = 1 - droidRelease

  const holdScale = framing === 'portrait' ? 0.42 : framing === 'landscape' ? 0.52 : 0.66
  const showcaseScale = mobile ? 0.72 : 0.94
  const diveScale = mobile ? 0.8 : 1.04
  const finaleScale = mobile ? 0.96 : 1.22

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
  const presentZ = hold.z + 0.08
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
    globeY = mobile ? 0.16 : 0.08
    globeZ = 0
  }

  const heroCamY = framing === 'portrait' ? 0.28 : 0.46
  const heroCamZ = framing === 'landscape' ? 3.35 : framing === 'portrait' ? 3.55 : 3.28
  let cameraY = heroCamY
  let cameraX = 0
  let cameraZ = heroCamZ
  let lookX = framing === 'portrait' ? hold.x * 0.18 : 0.2
  let lookY = framing === 'portrait' ? 0.34 : 0.58
  let lookZ = 0.12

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
    cameraY = mobile ? 0.42 : 0.38
    cameraX = 0
    cameraZ = framing === 'portrait' ? 4.35 : 3.85
    lookX = globeX
    lookY = globeY - 0.02
    lookZ = 0
  }

  const floorOpacity = galleryOn
  const starOpacity = darkness * (1 - finale * 0.12)
  const ringOpacity = finale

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
    globeOpacity: 1,
    ringOpacity,
    ringScale: lerp(0.98, 1.02, finale),
    starOpacity,
    warpOpacity: wormhole * 0.1,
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
  }
}
