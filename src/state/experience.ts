export type PointerState = {
  x: number
  y: number
}

export const experience = {
  progress: 0,
  pointer: { x: 0, y: 0 } satisfies PointerState,
  pointerActive: false,
  reducedMotion: false,
  motionOverride: null as boolean | null,
  ready: false,
  firstFrame: false,
  webglFailed: false,
  videoLagging: false,
  inspecting: false,
  hidden: false,
}

export function motionEnabled() {
  if (experience.motionOverride !== null) return experience.motionOverride
  return !experience.reducedMotion
}

export function setProgress(value: number) {
  experience.progress = value
}

export function setPointer(x: number, y: number, active = true) {
  experience.pointer.x = x
  experience.pointer.y = y
  experience.pointerActive = active
}

export function setFirstFrame(value: boolean) {
  experience.firstFrame = value
}
