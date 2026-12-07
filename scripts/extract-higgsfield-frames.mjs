#!/usr/bin/env node
/**
 * Converts Higgsfield AI exported .mp4 videos into scroll-scrubbed WebP frame sequences.
 * Usage:
 *   1. Place your Higgsfield videos in ./raw-videos/:
 *        raw-videos/hero.mp4
 *        raw-videos/scene2.mp4
 *        raw-videos/scene3.mp4
 *        raw-videos/reveal.mp4
 *   2. Ensure `ffmpeg` is installed on PATH.
 *   3. Run: node scripts/extract-higgsfield-frames.mjs
 */

import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, rmSync } from 'node:fs'
import { resolve } from 'node:path'

const SCENES = ['hero', 'scene2', 'scene3', 'reveal']
const TARGET_FRAMES = 48
const WIDTH = 1280

try {
  execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' })
} catch {
  console.error('Error: ffmpeg is not installed or not on PATH.')
  process.exit(1)
}

for (const scene of SCENES) {
  const inputVideo = resolve('raw-videos', `${scene}.mp4`)
  if (!existsSync(inputVideo)) {
    console.log(`Skipping ${scene}: ${inputVideo} not found.`)
    continue
  }

  const outDir = resolve('public', 'assets', 'frames', scene)
  if (existsSync(outDir)) {
    rmSync(outDir, { recursive: true, force: true })
  }
  mkdirSync(outDir, { recursive: true })

  // Probe duration so we always sample exactly TARGET_FRAMES evenly across the clip
  const probeOut = execFileSync(
    'ffprobe',
    [
      '-v',
      'error',
      '-show_entries',
      'format=duration',
      '-of',
      'default=noprint_wrappers=1:nokey=1',
      inputVideo,
    ],
    { encoding: 'utf-8' }
  ).trim()

  const duration = Math.max(parseFloat(probeOut) || 2, 0.5)
  const fps = (TARGET_FRAMES / duration).toFixed(4)

  console.log(`Extracting ${TARGET_FRAMES} WebP frames for ${scene} (${duration.toFixed(2)}s @ ${fps} fps)...`)
  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-i',
      inputVideo,
      '-vf',
      `fps=${fps},scale=${WIDTH}:-2:flags=lanczos`,
      '-frames:v',
      String(TARGET_FRAMES),
      '-c:v',
      'libwebp',
      '-quality',
      '84',
      resolve(outDir, 'frame_%03d.webp'),
    ],
    { stdio: 'inherit' }
  )
}

console.log('Done. Frame sequences updated in public/assets/frames/.')
