import { chromium } from 'playwright'
import { mkdirSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import path from 'node:path'

const outDir = process.argv[2] || '/tmp/contact-sheet'
const url = process.argv[3] || 'http://127.0.0.1:5173/'
const width = Number(process.argv[4] || 1440)
const height = Number(process.argv[5] || 900)
const stops = (
  process.argv[6] ||
  '0,0.04,0.08,0.12,0.16,0.185,0.20,0.22,0.24,0.28,0.32,0.34,0.36,0.40,0.42,0.46,0.50,0.52,0.54,0.58,0.62,0.68,0.72,0.76,0.80,0.84,0.88,0.92,0.96,1'
)
  .split(',')
  .map(Number)

mkdirSync(outDir, { recursive: true })

const browser = await chromium.launch({
  headless: true,
  args: ['--use-gl=angle', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'],
})
const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 })
page.setDefaultTimeout(60000)
const errors = []
page.on('pageerror', (error) => errors.push(String(error)))
page.on('console', (msg) => {
  if (msg.type() === 'error') errors.push(msg.text())
})

await page.goto(url, { waitUntil: 'networkidle' })
await page.waitForSelector('canvas', { timeout: 30000 })
await page.waitForFunction(() => !document.querySelector('.loader'), null, { timeout: 30000 })
await page.waitForFunction(() => document.body.dataset.progress !== undefined, null, { timeout: 30000 })
await page.mouse.move(8, 8)
await page.waitForTimeout(400)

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
  await page.waitForTimeout(180)
}

const frames = []
for (const stop of stops) {
  await scrollToProgress(stop)
  const name = `t${String(Math.round(stop * 1000)).padStart(4, '0')}.png`
  const file = path.join(outDir, name)
  await page.screenshot({ path: file })
  const debug = await page.evaluate(() => ({
    progress: document.body.dataset.progress,
    hold: window.__holdDebug ?? null,
  }))
  writeFileSync(`${file}.json`, JSON.stringify(debug, null, 2))
  frames.push(file)
  console.log(name, debug.progress)
}

await scrollToProgress(0.28)
const forward = path.join(outDir, 'match-forward-028.png')
await page.screenshot({ path: forward })
await scrollToProgress(0.62)
await scrollToProgress(0.28)
const reverse = path.join(outDir, 'match-reverse-028.png')
await page.screenshot({ path: reverse })

await browser.close()

const cols = 5
const rows = Math.ceil(frames.length / cols)
const sheet = path.join(outDir, 'contact-sheet.png')
const tile = spawnSync(
  'ffmpeg',
  [
    '-y',
    ...frames.flatMap((file) => ['-i', file]),
    '-filter_complex',
    `${frames.map((_, i) => `[${i}:v]scale=288:180,drawtext=text='t=${stops[i]}':x=8:y=8:fontsize=16:fontcolor=white:borderw=2:bordercolor=black[v${i}]`).join(';')};${frames
      .map((_, i) => `[v${i}]`)
      .join('')}xstack=inputs=${frames.length}:layout=${frames
      .map((_, i) => `${(i % cols) * 288}_${Math.floor(i / cols) * 180}`)
      .join('|')}:fill=black[out]`,
    '-map',
    '[out]',
    sheet,
  ],
  { encoding: 'utf8' },
)
if (tile.status !== 0) {
  console.error(tile.stderr)
  process.exit(tile.status ?? 1)
}

const diff = spawnSync(
  'ffmpeg',
  ['-i', forward, '-i', reverse, '-filter_complex', 'psnr', '-f', 'null', '-'],
  { encoding: 'utf8' },
)
console.log(JSON.stringify({ sheet, rows, cols, errors, psnr: diff.stderr.split('\n').filter((line) => line.includes('PSNR')).join(' ') }, null, 2))
