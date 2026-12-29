/** Shared compact breakpoint. CSS and the scene must use the same query. */
export const COMPACT_MAX_WIDTH = 900
export const COMPACT_LANDSCAPE_MAX_HEIGHT = 540

export const COMPACT_QUERY = `(max-width: ${COMPACT_MAX_WIDTH}px), (max-height: ${COMPACT_LANDSCAPE_MAX_HEIGHT}px) and (orientation: landscape)`

export function isCompactViewport(
  width = typeof window === 'undefined' ? 1440 : window.innerWidth,
  height = typeof window === 'undefined' ? 900 : window.innerHeight,
) {
  if (width <= COMPACT_MAX_WIDTH) return true
  return height <= COMPACT_LANDSCAPE_MAX_HEIGHT && width > height
}

export function compactMedia() {
  return window.matchMedia(COMPACT_QUERY)
}

export type SceneFraming = 'desktop' | 'portrait' | 'landscape'

export function sceneFraming(
  width = typeof window === 'undefined' ? 1440 : window.innerWidth,
  height = typeof window === 'undefined' ? 900 : window.innerHeight,
): SceneFraming {
  if (width > height && height <= COMPACT_LANDSCAPE_MAX_HEIGHT) return 'landscape'
  if (width <= COMPACT_MAX_WIDTH) return 'portrait'
  return 'desktop'
}
