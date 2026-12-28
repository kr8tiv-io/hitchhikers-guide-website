import { clamp, lerp, range, smoothstep } from './math'

export type SceneId = 1 | 2 | 3 | 4

export type Choreography = {
  progress: number
  scene: SceneId
  darkness: number
  heroOpacity: number
  stationOpacity: [number, number, number]
  wormhole: number
  finale: number
  droidOpacity: number
  droidRelease: number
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
}

export function sceneFromProgress(progress: number): SceneId {
  if (progress < 0.25) return 1
  if (progress < 0.58) return 2
  if (progress < 0.78) return 3
  return 4
}

export function sampleChoreography(progress: number, mobile: boolean): Choreography {
  const p = clamp(progress)
  const darkness = smoothstep(0.18, 0.34, p)
  const heroOpacity = 1 - smoothstep(0.16, 0.26, p)
  const stationOut = 1 - smoothstep(0.56, 0.64, p)
  const stationOpacity: [number, number, number] = [
    smoothstep(0.28, 0.34, p) * stationOut,
    smoothstep(0.32, 0.38, p) * stationOut,
    smoothstep(0.35, 0.4, p) * stationOut,
  ]
  const wormhole = smoothstep(0.56, 0.62, p) * (1 - smoothstep(0.74, 0.82, p))
  const finale = smoothstep(0.78, 0.88, p)
  const droidRelease = smoothstep(0.14, 0.28, p)
  const droidOpacity = 1 - smoothstep(0.26, 0.36, p)

  const holdScale = mobile ? 0.22 : 0.36
  const showcaseScale = mobile ? 0.66 : 1.28
  const diveScale = mobile ? 0.4 : 0.86
  const finaleScale = mobile ? 0.7 : 1.18

  let globeScale = holdScale
  if (p < 0.25) {
    globeScale = lerp(holdScale, holdScale * 1.06, range(p, 0.14, 0.25))
  } else if (p < 0.58) {
    globeScale = lerp(holdScale * 1.06, showcaseScale, smoothstep(0.25, 0.52, p))
  } else if (p < 0.78) {
    const dive = range(p, 0.58, 0.7)
    const emerge = range(p, 0.7, 0.78)
    globeScale = dive < 1 ? lerp(showcaseScale, diveScale, smoothstep(0, 1, dive)) : lerp(diveScale, finaleScale, smoothstep(0, 1, emerge))
  } else {
    globeScale = lerp(finaleScale, finaleScale * 0.96, range(p, 0.88, 1))
  }

  const heroX = mobile ? 0.04 : 1.08
  const heroY = mobile ? 0.18 : -0.18
  let globeX = heroX
  let globeY = heroY
  let globeZ = 0.2
  if (p >= 0.18) {
    const drop = smoothstep(0.18, 0.5, p)
    globeX = lerp(heroX, 0, drop)
    globeY = lerp(heroY, mobile ? 0.22 : 0.02, drop)
    globeZ = lerp(0.2, 0, drop)
  }
  if (p >= 0.58 && p < 0.78) {
    const dive = smoothstep(0.58, 0.7, p)
    const emerge = smoothstep(0.7, 0.78, p)
    globeZ = lerp(0, -1.35, dive) + emerge * 1.35
    globeY = lerp(globeY, 0.04, dive)
  }
  if (p >= 0.78) {
    globeX = 0
    globeY = mobile ? 0.78 : 0.56
    globeZ = 0
  }

  const globeOpacity = 1 - wormhole
  const ringOpacity = finale
  const starOpacity = darkness
  const warpOpacity = wormhole

  return {
    progress: p,
    scene: sceneFromProgress(p),
    darkness,
    heroOpacity,
    stationOpacity,
    wormhole,
    finale,
    droidOpacity,
    droidRelease,
    globeScale,
    globeX,
    globeY,
    globeZ,
    globeSpin: p * Math.PI * 4.2,
    globeOpacity,
    ringOpacity,
    ringScale: lerp(0.72, 1, finale),
    starOpacity,
    warpOpacity,
    cameraZ: lerp(mobile ? 5.55 : 4.15, mobile ? 6.15 : 4.35, darkness),
    cameraY: lerp(0.18, 0.08, darkness),
  }
}
