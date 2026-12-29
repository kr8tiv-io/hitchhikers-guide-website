import { chromium } from 'playwright'
import { mkdirSync, rmSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import path from 'node:path'

const outDir = process.argv[2] || '/tmp/scroll-record'
const url = process.argv[3] || 'http://127.0.0.1:5173/'
const width = Number(process.argv[4] || 1440)
const height = Number(process.argv[5] || 900)
const steps = Number(process.argv[6] || 60)
const view = process.argv[7] || ''

mkdirSync(outDir, { recursive: true })
const frameDir = path.join(outDir, 'frames')
rmSync(frameDir, { recursive: true, force: true })
mkdirSync(frameDir, { recursive: true })

const browser = await chromium.launch({
  headless: true,
  args: ['--use-gl=angle', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'],
})
const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 })
page.setDefaultTimeout(60000)
const target = view ? `${url}${url.includes('?') ? '&' : '?'}view=${view}` : url
await page.goto(target, { waitUntil: 'networkidle' })
await page.waitForSelector('canvas', { timeout: 30000 })
await page.waitForFunction(() => !document.querySelector('.loader'), null, { timeout: 30000 })
await page.mouse.move(8, 8)

async function scrollToProgress(progress) {
  await page.evaluate((value) => {
    const track = document.querySelector('.scroll-track')
    const max = Math.max(1, track.offsetHeight - window.innerHeight)
    window.scrollTo(0, value * max)
  }, progress)
  await page.waitForFunction(
    (value) => Math.abs(Number(document.body.dataset.progress || '0') - value) < 0.012,
    progress,
    { timeout: 8000 },
  )
  await page.evaluate(
    () =>
      new Promise((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(resolve))
      }),
  )
  await page.waitForTimeout(120)
}

async function capturePass(name, values) {
  for (let i = 0; i < values.length; i += 1) {
    await scrollToProgress(values[i])
    const file = path.join(frameDir, `${name}-${String(i).padStart(3, '0')}.png`)
    await page.screenshot({ path: file })
  }
  const mp4 = path.join(outDir, `${name}.mp4`)
  const encode = spawnSync(
    'ffmpeg',
    [
      '-y',
      '-framerate',
      '12',
      '-i',
      path.join(frameDir, `${name}-%03d.png`),
      '-c:v',
      'libx264',
      '-pix_fmt',
      'yuv420p',
      '-crf',
      '18',
      mp4,
    ],
    { encoding: 'utf8' },
  )
  if (encode.status !== 0) {
    console.error(encode.stderr)
    process.exit(encode.status ?? 1)
  }
  return mp4
}

const forward = Array.from({ length: steps + 1 }, (_, i) => i / steps)
const reverse = [...forward].reverse()
const forwardMp4 = await capturePass(view ? `forward-${view}` : 'forward', forward)
const reverseMp4 = await capturePass(view ? `reverse-${view}` : 'reverse', reverse)
await browser.close()
console.log(JSON.stringify({ forwardMp4, reverseMp4 }, null, 2))
