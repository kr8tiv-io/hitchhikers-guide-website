#!/usr/bin/env node
import { spawnSync } from 'node:child_process'
import { mkdirSync, readdirSync, statSync } from 'node:fs'
import { basename, dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const gltfTransform = join(root, 'node_modules/.bin/gltf-transform')

const inputDir = resolve(process.argv[2] ?? 'artifacts/raw')
const outputDir = resolve(process.argv[3] ?? 'public/models')
const textureSize = process.argv[4] ?? '2048'

mkdirSync(outputDir, { recursive: true })

const files = readdirSync(inputDir).filter((name) => name.endsWith('.glb'))
if (files.length === 0) {
  console.error(`No .glb files found in ${inputDir}`)
  process.exit(1)
}

for (const file of files) {
  const input = join(inputDir, file)
  const output = join(outputDir, basename(file))
  const result = spawnSync(
    gltfTransform,
    [
      'optimize',
      input,
      output,
      '--compress',
      'meshopt',
      '--texture-compress',
      'webp',
      '--texture-size',
      textureSize,
      '--simplify',
      'false',
      '--palette',
      'false',
    ],
    { stdio: 'inherit' },
  )
  if (result.status !== 0) process.exit(result.status ?? 1)
  const sizeMb = statSync(output).size / (1024 * 1024)
  console.log(`${basename(output)} → ${sizeMb.toFixed(2)} MB`)
  if (sizeMb > 3.05) {
    console.warn(`Warning: ${basename(output)} is over the 3 MB web budget.`)
  }
}
