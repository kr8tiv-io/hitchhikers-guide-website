import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

const source = '/workspace/public/video/v2-03-wormhole-warp.mp4'
const work = '/tmp/vortex-clean'
const start = 2.52
const duration = 2.08
const fps = 24
const width = 1920
const height = 1080

fs.rmSync(work, { recursive: true, force: true })
fs.mkdirSync(path.join(work, 'src'), { recursive: true })
fs.mkdirSync(path.join(work, 'clean'), { recursive: true })

const extract = spawnSync(
  'ffmpeg',
  [
    '-y',
    '-ss',
    String(start),
    '-t',
    String(duration),
    '-i',
    source,
    '-vf',
    `fps=${fps},scale=${width}:${height}:flags=lanczos`,
    path.join(work, 'src', 'f%03d.png'),
  ],
  { stdio: 'inherit' },
)
if (extract.status !== 0) throw new Error('extract failed')

function pixel(data, width, channels, x, y) {
  const i = (y * width + x) * channels
  return [data[i], data[i + 1], data[i + 2]]
}

function isCyan(r, g, b) {
  return b > 70 && b > r + 22 && g > r + 8
}

function isGlobeTone(r, g, b) {
  if (isCyan(r, g, b)) return false
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const sat = max === 0 ? 0 : (max - min) / max
  const lum = (r + g + b) / 3
  return sat < 0.48 && lum > 16 && lum < 236
}

function fitGlobe(data, width, height, channels) {
  const cx0 = Math.round(width * 0.5)
  const cy0 = Math.round(height * 0.46)
  let best = null
  for (let cy = cy0 - 110; cy <= cy0 + 90; cy += 3) {
    for (let cx = cx0 - 110; cx <= cx0 + 110; cx += 3) {
      const radii = []
      for (let k = 0; k < 40; k += 1) {
        const angle = (k / 40) * Math.PI * 2
        let edge = 0
        let seenGlobe = false
        for (let t = 28; t < 340; t += 1) {
          const x = Math.round(cx + Math.cos(angle) * t)
          const y = Math.round(cy + Math.sin(angle) * t)
          if (x < 2 || y < 2 || x >= width - 2 || y >= height - 2) break
          const [r, g, b] = pixel(data, width, channels, x, y)
          if (isGlobeTone(r, g, b)) seenGlobe = true
          if (seenGlobe && (isCyan(r, g, b) || (r + g + b) / 3 < 14)) {
            edge = t
            break
          }
        }
        if (edge) radii.push(edge)
      }
      if (radii.length < 26) continue
      radii.sort((a, b) => a - b)
      const radius = radii[Math.floor(radii.length * 0.58)]
      const spread = radii[Math.floor(radii.length * 0.82)] - radii[Math.floor(radii.length * 0.18)]
      if (radius < 70 || radius > 280 || spread > 58) continue
      const [cr, cg, cb] = pixel(data, width, channels, cx, cy)
      if (!isGlobeTone(cr, cg, cb) && cr + cg + cb < 36) continue
      const score = radii.length * 4 - spread - Math.abs(radius - 168) * 0.12
      if (!best || score > best.score) best = { cx, cy, radius, hits: radii.length, spread, score }
    }
  }
  return best
}

function sample(data, width, height, channels, x, y) {
  const sx = Math.max(0, Math.min(width - 1.001, x))
  const sy = Math.max(0, Math.min(height - 1.001, y))
  const x0 = Math.floor(sx)
  const y0 = Math.floor(sy)
  const x1 = Math.min(width - 1, x0 + 1)
  const y1 = Math.min(height - 1, y0 + 1)
  const tx = sx - x0
  const ty = sy - y0
  const out = [0, 0, 0]
  for (let c = 0; c < 3; c += 1) {
    const i00 = (y0 * width + x0) * channels + c
    const i10 = (y0 * width + x1) * channels + c
    const i01 = (y1 * width + x0) * channels + c
    const i11 = (y1 * width + x1) * channels + c
    const a = data[i00] * (1 - tx) + data[i10] * tx
    const b = data[i01] * (1 - tx) + data[i11] * tx
    out[c] = a * (1 - ty) + b * ty
  }
  return out
}

function inpaint(data, width, height, channels, globe) {
  const out = Buffer.from(data)
  const radius = globe.radius + 16
  const feather = 26

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const dx = x - globe.cx
      const dy = y - globe.cy
      const dist = Math.hypot(dx, dy)
      if (dist > radius + feather) continue

      const angle = Math.atan2(dy, dx)
      let fill = null
      for (let step = 0; step < 56; step += 1) {
        const probe = radius + 10 + step * 3.2
        const spin = angle + 0.18 + step * 0.012
        const sx = globe.cx + Math.cos(spin) * probe
        const sy = globe.cy + Math.sin(spin) * probe * 0.92
        if (sx < 1 || sy < 1 || sx >= width - 1 || sy >= height - 1) break
        const candidate = sample(data, width, height, channels, sx, sy)
        if (isGlobeTone(candidate[0], candidate[1], candidate[2]) && Math.hypot(sx - globe.cx, sy - globe.cy) < radius + 8) {
          continue
        }
        const candidate2 = sample(
          data,
          width,
          height,
          channels,
          globe.cx + Math.cos(spin + 0.05) * (probe + 8),
          globe.cy + Math.sin(spin + 0.05) * (probe + 8) * 0.92,
        )
        fill = [
          (candidate[0] + candidate2[0]) * 0.5,
          (candidate[1] + candidate2[1]) * 0.5,
          (candidate[2] + candidate2[2]) * 0.5,
        ]
        break
      }
      if (!fill) {
        fill = sample(
          data,
          width,
          height,
          channels,
          globe.cx + Math.cos(angle) * (radius + 22),
          globe.cy + Math.sin(angle) * (radius + 22),
        )
      }

      const edge = dist < radius ? 1 : 1 - (dist - radius) / feather
      const i = (y * width + x) * channels
      for (let c = 0; c < 3; c += 1) {
        out[i + c] = Math.round(data[i + c] * (1 - edge) + fill[c] * edge)
      }
    }
  }

  const blurred = Buffer.from(out)
  const blurR = 4
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const dist = Math.hypot(x - globe.cx, y - globe.cy)
      if (dist > radius - 1) continue
      let r = 0
      let g = 0
      let b = 0
      let n = 0
      for (let oy = -blurR; oy <= blurR; oy += 1) {
        for (let ox = -blurR; ox <= blurR; ox += 1) {
          const sx = x + ox
          const sy = y + oy
          if (sx < 0 || sy < 0 || sx >= width || sy >= height) continue
          const i = (sy * width + sx) * channels
          r += out[i]
          g += out[i + 1]
          b += out[i + 2]
          n += 1
        }
      }
      const i = (y * width + x) * channels
      blurred[i] = Math.round(r / n)
      blurred[i + 1] = Math.round(g / n)
      blurred[i + 2] = Math.round(b / n)
    }
  }
  return blurred
}

const files = fs.readdirSync(path.join(work, 'src')).filter((name) => name.endsWith('.png')).sort()
let previous = null
for (const file of files) {
  const input = path.join(work, 'src', file)
  const { data, info } = await sharp(input).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  let fitted = fitGlobe(data, info.width, info.height, info.channels)
  if (fitted && previous) {
    const jump = Math.hypot(fitted.cx - previous.cx, fitted.cy - previous.cy) + Math.abs(fitted.radius - previous.radius)
    if (jump > 42) fitted = previous
  }
  fitted = fitted ?? previous
  if (!fitted) throw new Error(`no globe fit for ${file}`)
  previous = fitted
  const cleaned = inpaint(data, info.width, info.height, info.channels, fitted)
  await sharp(cleaned, { raw: { width: info.width, height: info.height, channels: 3 } })
    .png()
    .toFile(path.join(work, 'clean', file))
  console.log(file, fitted.cx, fitted.cy, fitted.radius.toFixed(1), fitted.hits, fitted.spread ?? '')
}

const previewOnly = process.argv.includes('--preview')
if (previewOnly) {
  fs.copyFileSync(path.join(work, 'clean', files[0]), '/tmp/vortex-clean-preview.png')
  fs.copyFileSync(path.join(work, 'clean', files[Math.floor(files.length / 2)]), '/tmp/vortex-clean-preview-b.png')
  fs.copyFileSync(path.join(work, 'src', files[0]), '/tmp/vortex-src-preview.png')
  console.log('preview ready', files.length)
  process.exit(0)
}

function encode(pattern, mp4, webm) {
  const mp4r = spawnSync(
    'ffmpeg',
    ['-y', '-framerate', String(fps), '-i', pattern, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '16', '-movflags', '+faststart', mp4],
    { stdio: 'inherit' },
  )
  if (mp4r.status !== 0) throw new Error('mp4 failed')
  const webmr = spawnSync(
    'ffmpeg',
    ['-y', '-framerate', String(fps), '-i', pattern, '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '26', '-row-mt', '1', webm],
    { stdio: 'inherit' },
  )
  if (webmr.status !== 0) throw new Error('webm failed')
}

encode(path.join(work, 'clean', 'f%03d.png'), '/workspace/public/video/vortex-tunnel.mp4', '/workspace/public/video/vortex-tunnel.webm')
spawnSync(
  'ffmpeg',
  ['-y', '-i', path.join(work, 'clean', files[0]), '-vf', 'scale=1600:900', '-quality', '82', '/workspace/public/video/vortex-tunnel-poster.webp'],
  { stdio: 'inherit' },
)
console.log('clean vortex plate encoded', files.length)
