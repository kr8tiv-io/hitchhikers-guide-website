export type PointerState = {
  x: number
  y: number
}

export const experience = {
  progress: 0,
  pointer: { x: 0, y: 0 } satisfies PointerState,
  pointerActive: false,
  reducedMotion: false,
  ready: false,
  videoLagging: false,
}

export function setProgress(value: number) {
  experience.progress = value
}

export function setPointer(x: number, y: number, active = true) {
  experience.pointer.x = x
  experience.pointer.y = y
  experience.pointerActive = active
}
