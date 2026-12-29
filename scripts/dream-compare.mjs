import { spawnSync } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import path from 'node:path'

const outDir = process.argv[2] || '/tmp/dream-compare'
mkdirSync(outDir, { recursive: true })

const pairs = [
  ['hero', '/tmp/contact-v4/t0000.png', '/tmp/refs/hero-splash.png'],
  ['pickup', '/tmp/contact-v4/t0160.png', '/tmp/refs/hero-splash-b.png'],
  ['drop', '/tmp/contact-v3/t0280.png', '/tmp/refs/proto-drop.png'],
  ['vortex', '/tmp/contact-v3/t0620.png', '/tmp/refs/vortex.png'],
  ['ending', '/tmp/contact-v3/t1000.png', '/tmp/refs/globe-footer.png'],
]

for (const [name, site, ref] of pairs) {
  const dest = path.join(outDir, `${name}.png`)
  const result = spawnSync(
    'ffmpeg',
    [
      '-y',
      '-v',
      'error',
      '-i',
      ref,
      '-i',
      site,
      '-filter_complex',
      '[0:v]scale=720:450:force_original_aspect_ratio=decrease,pad=720:450:(ow-iw)/2:(oh-ih)/2,setsar=1[ref];[1:v]scale=720:450:force_original_aspect_ratio=decrease,pad=720:450:(ow-iw)/2:(oh-ih)/2,setsar=1[site];[ref][site]hstack=inputs=2',
      dest,
    ],
    { encoding: 'utf8' },
  )
  if (result.status !== 0) {
    console.error(name, result.stderr)
    process.exit(result.status ?? 1)
  }
  console.log(dest)
}
