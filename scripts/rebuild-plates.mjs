import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { chromium } from 'playwright'

const work = '/tmp/plates-v2'
fs.mkdirSync(work, { recursive: true })

const html = `<!doctype html>
<html><body style="margin:0;background:#000">
<canvas id="c" width="1920" height="1080"></canvas>
<script>
const canvas = document.getElementById('c')
const ctx = canvas.getContext('2d')

function noise(x, y) {
  const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453
  return n - Math.floor(n)
}

window.__hero = (t) => {
  const drift = Math.sin(t * Math.PI * 2) * 8
  const wall = ctx.createLinearGradient(0, 0, 0, 1080)
  wall.addColorStop(0, '#fbfbfc')
  wall.addColorStop(0.58, '#f4f5f7')
  wall.addColorStop(1, '#eceef1')
  ctx.fillStyle = wall
  ctx.fillRect(0, 0, 1920, 1080)

  const leftWash = ctx.createRadialGradient(260, 160, 30, 320, 240, 820)
  leftWash.addColorStop(0, 'rgba(255,255,255,0.72)')
  leftWash.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = leftWash
  ctx.fillRect(0, 0, 1200, 920)

  const strip = ctx.createLinearGradient(1688, 0, 1788, 0)
  strip.addColorStop(0, 'rgba(255,255,255,0)')
  strip.addColorStop(0.42, 'rgba(255,255,255,0.98)')
  strip.addColorStop(0.72, 'rgba(255,255,255,0.55)')
  strip.addColorStop(1, 'rgba(236,238,242,0)')
  ctx.fillStyle = strip
  ctx.fillRect(1660, 36, 180, 760)

  const slit = ctx.createLinearGradient(1768, 0, 1810, 0)
  slit.addColorStop(0, 'rgba(255,255,255,0)')
  slit.addColorStop(0.5, 'rgba(255,255,255,1)')
  slit.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = slit
  ctx.fillRect(1754, 48, 64, 740)

  const horizon = 742
  const floor = ctx.createLinearGradient(0, horizon, 0, 1080)
  floor.addColorStop(0, '#f1f2f4')
  floor.addColorStop(1, '#e6e8ec')
  ctx.fillStyle = floor
  ctx.fillRect(0, horizon, 1920, 338)

  ctx.strokeStyle = 'rgba(255,255,255,0.85)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(0, horizon)
  ctx.lineTo(1920, horizon)
  ctx.stroke()

  ctx.save()
  ctx.beginPath()
  ctx.rect(0, horizon, 1920, 338)
  ctx.clip()
  ctx.strokeStyle = 'rgba(186, 190, 198, 0.38)'
  ctx.lineWidth = 1
  for (let i = 1; i <= 10; i++) {
    const u = i / 10
    const y = horizon + Math.pow(u, 1.45) * 340
    ctx.globalAlpha = 0.16 + u * 0.28
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(1920, y)
    ctx.stroke()
  }
  const vanish = 1040 + drift
  for (let i = -18; i <= 18; i++) {
    ctx.globalAlpha = 0.2
    ctx.beginPath()
    ctx.moveTo(vanish + i * 12, horizon)
    ctx.lineTo(vanish + i * 92, 1100)
    ctx.stroke()
  }
  ctx.restore()

  const img = ctx.getImageData(0, 0, 1920, 1080)
  for (let i = 0; i < img.data.length; i += 16) {
    const n = (noise(i, t * 40) - 0.5) * 6
    img.data[i] = Math.max(0, Math.min(255, img.data[i] + n))
    img.data[i + 1] = Math.max(0, Math.min(255, img.data[i + 1] + n))
    img.data[i + 2] = Math.max(0, Math.min(255, img.data[i + 2] + n))
  }
  ctx.putImageData(img, 0, 0)
}

window.__drop = (t) => {
  window.__hero(t)
  const fade = ctx.createLinearGradient(0, 250, 0, 820)
  fade.addColorStop(0, 'rgba(5,7,12,0)')
  fade.addColorStop(0.28, 'rgba(5,7,12,0.22)')
  fade.addColorStop(0.62, 'rgba(5,7,12,0.78)')
  fade.addColorStop(1, '#05070c')
  ctx.fillStyle = fade
  ctx.fillRect(0, 240, 1920, 840)
  ctx.fillStyle = '#05070c'
  ctx.fillRect(0, 820, 1920, 260)
}

window.__vortex = (t) => {
  ctx.fillStyle = '#01030a'
  ctx.fillRect(0, 0, 1920, 1080)
  const haze = ctx.createRadialGradient(960, 560, 40, 960, 560, 820)
  haze.addColorStop(0, 'rgba(18, 70, 96, 0.28)')
  haze.addColorStop(1, 'rgba(1, 3, 10, 0)')
  ctx.fillStyle = haze
  ctx.fillRect(0, 0, 1920, 1080)
  const cx = 960
  const cy = 545
  ctx.save()
  ctx.translate(cx, cy)
  ctx.rotate(-0.22)
  ctx.scale(1.28, 0.58)

  for (let i = 0; i < 70; i++) {
    const radius = 90 + i * 14
    const spin = t * Math.PI * 2 * (0.4 + (i % 4) * 0.03)
    ctx.beginPath()
    ctx.ellipse(0, 0, radius, radius, spin, 0, Math.PI * 2)
    const hot = i % 3 === 0
    ctx.strokeStyle = hot ? 'rgba(186, 244, 255, 0.78)' : 'rgba(46, 198, 236, 0.32)'
    ctx.lineWidth = hot ? 3.6 : 1.6
    ctx.shadowColor = 'rgba(70, 220, 255, 0.95)'
    ctx.shadowBlur = hot ? 24 : 8
    ctx.stroke()
  }

  for (let i = 0; i < 240; i++) {
    const a = (i / 240) * Math.PI * 2 + t * Math.PI * 2.2
    const r = 140 + (i % 19) * 26
    ctx.beginPath()
    ctx.strokeStyle = i % 5 === 0 ? 'rgba(230, 250, 255, 0.8)' : 'rgba(64, 214, 245, 0.4)'
    ctx.lineWidth = 1.8
    ctx.shadowBlur = 10
    ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r)
    ctx.lineTo(Math.cos(a + 0.1) * (r + 26), Math.sin(a + 0.1) * (r + 26))
    ctx.stroke()
  }
  ctx.restore()

  const core = ctx.createRadialGradient(cx, cy + 30, 12, cx, cy + 24, 210)
  core.addColorStop(0, 'rgba(210, 248, 255, 0.7)')
  core.addColorStop(0.18, 'rgba(48, 190, 230, 0.28)')
  core.addColorStop(0.55, 'rgba(4, 10, 18, 0.15)')
  core.addColorStop(1, 'rgba(2, 4, 10, 0)')
  ctx.fillStyle = core
  ctx.beginPath()
  ctx.ellipse(cx, cy + 18, 220, 92, -0.22, 0, Math.PI * 2)
  ctx.fill()

  const well = ctx.createRadialGradient(cx, cy + 8, 20, cx, cy, 160)
  well.addColorStop(0, 'rgba(2, 6, 12, 0.55)')
  well.addColorStop(1, 'rgba(2, 6, 12, 0)')
  ctx.fillStyle = well
  ctx.beginPath()
  ctx.ellipse(cx, cy + 6, 150, 64, -0.22, 0, Math.PI * 2)
  ctx.fill()
}
window.__ready = true
</script></body></html>`

function encode(pattern, mp4, webm, fps) {
  const mp4r = spawnSync('ffmpeg', ['-y', '-framerate', String(fps), '-i', pattern, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-movflags', '+faststart', mp4], { stdio: 'inherit' })
  if (mp4r.status !== 0) throw new Error('mp4 failed')
  const webmr = spawnSync('ffmpeg', ['-y', '-framerate', String(fps), '-i', pattern, '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '30', '-row-mt', '1', webm], { stdio: 'inherit' })
  if (webmr.status !== 0) throw new Error('webm failed')
}

const browser = await chromium.launch({ headless: true })
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
await page.setContent(html)
await page.waitForFunction(() => window.__ready === true)

async function frames(kind, count, dir) {
  fs.mkdirSync(dir, { recursive: true })
  for (let i = 0; i < count; i++) {
    const t = i / count
    await page.evaluate(({ kind, t }) => window[kind](t), { kind, t })
    const buf = await page.locator('#c').screenshot({ type: 'png' })
    fs.writeFileSync(path.join(dir, `f${String(i).padStart(3, '0')}.png`), buf)
  }
}

const encodeAll = process.argv.includes('--encode')
if (!encodeAll) {
  await frames('__hero', 2, path.join(work, 'hero-preview'))
  await frames('__drop', 1, path.join(work, 'drop-preview'))
  await frames('__vortex', 2, path.join(work, 'vortex-preview'))
  await browser.close()
  console.log('preview frames ready')
} else {
  await frames('__hero', 48, path.join(work, 'hero'))
  await frames('__drop', 24, path.join(work, 'drop'))
  await frames('__vortex', 72, path.join(work, 'vortex'))
  await browser.close()
  encode(path.join(work, 'hero/f%03d.png'), '/workspace/public/video/gallery-hero-loop.mp4', '/workspace/public/video/gallery-hero-loop.webm', 24)
  encode(path.join(work, 'drop/f%03d.png'), '/workspace/public/video/drop-floor-loop.mp4', '/workspace/public/video/drop-floor-loop.webm', 24)
  encode(path.join(work, 'vortex/f%03d.png'), '/workspace/public/video/vortex-tunnel.mp4', '/workspace/public/video/vortex-tunnel.webm', 24)
  spawnSync('ffmpeg', ['-y', '-i', path.join(work, 'hero/f000.png'), '-vf', 'scale=1600:900', '-quality', '80', '/workspace/public/video/gallery-hero-poster.webp'], { stdio: 'inherit' })
  spawnSync('ffmpeg', ['-y', '-i', path.join(work, 'drop/f000.png'), '-vf', 'scale=1600:900', '-quality', '80', '/workspace/public/video/drop-floor-poster.webp'], { stdio: 'inherit' })
  spawnSync('ffmpeg', ['-y', '-i', path.join(work, 'vortex/f000.png'), '-vf', 'scale=1600:900', '-quality', '80', '/workspace/public/video/vortex-tunnel-poster.webp'], { stdio: 'inherit' })
  console.log('plates encoded')
}
