export function clamp(value: number, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value))
}

export function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t
}

export function smoothstep(edge0: number, edge1: number, x: number) {
  const t = clamp((x - edge0) / (edge1 - edge0))
  return t * t * (3 - 2 * t)
}

export function range(progress: number, start: number, end: number) {
  return clamp((progress - start) / (end - start))
}

export function mixColor(a: string, b: string, t: number) {
  const parse = (hex: string) => {
    const n = hex.replace('#', '')
    return [
      Number.parseInt(n.slice(0, 2), 16),
      Number.parseInt(n.slice(2, 4), 16),
      Number.parseInt(n.slice(4, 6), 16),
    ] as const
  }
  const ca = parse(a)
  const cb = parse(b)
  const m = ca.map((channel, i) => Math.round(lerp(channel, cb[i], t)))
  return `rgb(${m[0]} ${m[1]} ${m[2]})`
}
