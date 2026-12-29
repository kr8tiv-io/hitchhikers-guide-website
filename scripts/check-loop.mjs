import { spawnSync } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import path from 'node:path'

const file = process.argv[2]
const outDir = process.argv[3] || '/tmp/loop-check'
if (!file) {
  console.error('usage: node scripts/check-loop.mjs <video> [outdir]')
  process.exit(1)
}

mkdirSync(outDir, { recursive: true })
const first = path.join(outDir, 'first.png')
const last = path.join(outDir, 'last.png')

function extract(at, dest) {
  const args =
    at === 'first'
      ? ['-y', '-v', 'error', '-i', file, '-frames:v', '1', dest]
      : ['-y', '-v', 'error', '-sseof', '-0.05', '-i', file, '-frames:v', '1', dest]
  const result = spawnSync('ffmpeg', args, { encoding: 'utf8' })
  if (result.status !== 0) {
    console.error(result.stderr)
    process.exit(result.status ?? 1)
  }
}

extract('first', first)
extract('last', last)
const diff = spawnSync('ffmpeg', ['-i', first, '-i', last, '-filter_complex', 'psnr', '-f', 'null', '-'], {
  encoding: 'utf8',
})
const line = (diff.stderr || '').split('\n').find((entry) => entry.includes('PSNR')) || ''
console.log(JSON.stringify({ file, first, last, psnr: line.trim() }, null, 2))
