#!/usr/bin/env node
/**
 * Zero-allocation 3D patisserie cake frame renderer (PPM P6) for Krish Bakery.
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const W = 480
const H = 270
const FRAMES = 48
const OUT_ROOT = resolve('scripts', '.cake_ppm')

const clamp = (x, a, b) => (x < a ? a : x > b ? b : x)
const mix = (a, b, t) => a + (b - a) * t
const smoothstep = (e0, e1, x) => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1)
  return t * t * (3 - 2 * t)
}

function hash2(x, y) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123
  return s - Math.floor(s)
}

function noise2(x, y) {
  const ix = Math.floor(x)
  const iy = Math.floor(y)
  const fx = x - ix
  const fy = y - iy
  const ux = fx * fx * (3 - 2 * fx)
  const uy = fy * fy * (3 - 2 * fy)
  const a = hash2(ix, iy)
  const b = hash2(ix + 1, iy)
  const c = hash2(ix, iy + 1)
  const d = hash2(ix + 1, iy + 1)
  return mix(mix(a, b, ux), mix(c, d, ux), uy)
}

function sdRoundedCyl(px, py, pz, r, hh, bevel) {
  const dr = Math.sqrt(px * px + pz * pz) - (r - bevel)
  const dy = Math.abs(py) - (hh - bevel)
  const ox = dr > 0 ? dr : 0
  const oy = dy > 0 ? dy : 0
  return (dr > dy ? (dr < 0 ? dr : 0) : (dy < 0 ? dy : 0)) + Math.sqrt(ox * ox + oy * oy) - bevel
}

function sdBox(px, py, pz, bx, by, bz, r) {
  const dx = Math.abs(px) - bx + r
  const dy = Math.abs(py) - by + r
  const dz = Math.abs(pz) - bz + r
  const ox = dx > 0 ? dx : 0
  const oy = dy > 0 ? dy : 0
  const oz = dz > 0 ? dz : 0
  const m = dx > dy ? (dx > dz ? dx : dz) : (dy > dz ? dy : dz)
  return (m < 0 ? m : 0) + Math.sqrt(ox * ox + oy * oy + oz * oz) - r
}

let gMat = 0
let gX = 0
let gY = 0
let gZ = 0

function mapHero(px, py, pz, rot) {
  const c = Math.cos(rot)
  const s = Math.sin(rot)
  const x = px * c - pz * s
  const z = px * s + pz * c

  const ang = Math.atan2(z, x)
  const dripWave =
    0.5 +
    0.5 * Math.sin(ang * 5.0 + 0.4) * 0.65 +
    0.35 * Math.cos(ang * 9.0 - 1.1)
  const dripBottom = 0.04 - 0.34 * Math.pow(clamp(dripWave, 0, 1), 1.6)

  const cakeDist = sdRoundedCyl(x, py - 0.05, z, 1.02, 0.44, 0.085)
  const glazeBump = py > dripBottom ? smoothstep(dripBottom, dripBottom + 0.045, py) * 0.016 : 0
  let d = cakeDist - glazeBump
  let mat = glazeBump > 0.005 ? 2 : 1

  const standTop = sdRoundedCyl(x, py + 0.45, z, 1.24, 0.055, 0.018)
  const standStem = sdRoundedCyl(x, py + 0.78, z, 0.28, 0.32, 0.02)
  const standDist = standTop < standStem ? standTop : standStem
  if (standDist < d) {
    d = standDist
    mat = Math.abs(py + 0.415) < 0.015 ? 3 : 4
  }

  const floorDist = py + 1.08
  if (floorDist < d) {
    d = floorDist
    mat = 0
  }

  gMat = mat; gX = x; gY = py; gZ = z
  return d
}

function mapScene2(px, py, pz, t) {
  const wave = Math.sin(px * 0.9 + t * 0.7) * 0.14 + Math.cos(pz * 1.1) * 0.08
  const by = py - wave * 0.35
  const block = sdBox(px, by, pz, 1.85, 0.62, 1.05, 0.09)
  const isSpongeBand = (by > -0.05 && by < 0.16) || (by > -0.38 && by < -0.18)
  const micro = isSpongeBand ? (noise2(px * 24, by * 28) - 0.5) * 0.014 : 0
  const d = block + micro
  const floor = py + 0.85

  if (floor < d) {
    gMat = 0; gX = px; gY = by; gZ = pz
    return floor
  }
  gMat = 1; gX = px; gY = by; gZ = pz
  return d
}

function mapScene3(px, py, pz, rot) {
  const c = Math.cos(rot)
  const s = Math.sin(rot)
  const x = px * c - pz * s
  const z = px * s + pz * c

  const ridge = Math.sin(py * 78.0) * 0.0035
  const tier1 = sdRoundedCyl(x, py + 0.14, z, 1.12 + ridge, 0.34, 0.05)
  const tier2 = sdRoundedCyl(x, py - 0.44, z, 0.74 + ridge, 0.28, 0.045)
  const stand = sdRoundedCyl(x, py + 0.54, z, 1.32, 0.05, 0.018)
  const floor = py + 0.92

  let d = tier1
  let mat = Math.abs(py - 0.16) < 0.022 ? 3 : 1
  if (tier2 < d) {
    d = tier2
    mat = Math.abs(py - 0.69) < 0.016 ? 3 : 2
  }
  if (stand < d) {
    d = stand
    mat = 4
  }
  if (floor < d) {
    d = floor
    mat = 0
  }
  gMat = mat; gX = x; gY = py; gZ = z
  return d
}

const outRGB = [0, 0, 0]

function shadeScene(mode, u, v, t) {
  const ease = 0.5 - 0.5 * Math.cos(Math.PI * t)

  let cx, cy, cz, lx, ly, lz, param, mapFn
  if (mode === 'hero') {
    cx = 0.18 * Math.sin(t * Math.PI); cy = mix(0.62, 0.46, ease); cz = mix(3.35, 2.88, ease)
    lx = 0; ly = -0.02; lz = 0
    param = (t - 0.5) * 0.42
    mapFn = mapHero
  } else if (mode === 'scene2') {
    cx = mix(-0.42, 0.36, ease); cy = mix(0.24, 0.14, ease); cz = mix(2.25, 1.92, ease)
    lx = mix(-0.1, 0.1, ease); ly = 0; lz = 0
    param = t
    mapFn = mapScene2
  } else {
    cx = mix(-0.35, 0.25, ease); cy = mix(0.32, 0.48, ease); cz = mix(3.45, 3.05, ease)
    lx = 0; ly = 0.08; lz = 0
    param = (t - 0.5) * 0.36
    mapFn = mapScene3
  }

  const fx = lx - cx, fy = ly - cy, fz = lz - cz
  const fl = Math.sqrt(fx * fx + fy * fy + fz * fz)
  const fwdx = fx / fl, fwdy = fy / fl, fwdz = fz / fl

  const rl = Math.sqrt(fwdz * fwdz + fwdx * fwdx) || 1
  const rx = -fwdz / rl, rz = fwdx / rl
  const ux = -fwdz * 0 + (0 * fwdx - rz * fwdy) // simplify: right = [rx, 0, rz]
  const upx = -rz * fwdy
  const upy = rz * fwdx - rx * fwdz
  const upz = rx * fwdy

  const fov = 1.65
  const rdx0 = rx * u + upx * v + fwdx * fov
  const rdy0 = upy * v + fwdy * fov
  const rdz0 = rz * u + upz * v + fwdz * fov
  const rdl = Math.sqrt(rdx0 * rdx0 + rdy0 * rdy0 + rdz0 * rdz0)
  const rdx = rdx0 / rdl, rdy = rdy0 / rdl, rdz = rdz0 / rdl

  const bgDist = Math.sqrt(u * u * 0.52 + (v + 0.04) * (v + 0.04))
  const bgGlow = Math.exp(-bgDist * bgDist * 2.8) * (0.28 + 0.14 * ease)
  let r = 18 + bgGlow * 175
  let g = 13 + bgGlow * 116
  let b = 10 + bgGlow * 54

  let dist = 0
  let hit = false
  let hx = 0, hy = 0, hz = 0
  for (let i = 0; i < 30; i++) {
    hx = cx + rdx * dist
    hy = cy + rdy * dist
    hz = cz + rdz * dist
    const d = mapFn(hx, hy, hz, param)
    if (d < 0.0045) {
      hit = true
      break
    }
    dist += d
    if (dist > 8.0) break
  }

  if (hit) {
    const hitMat = gMat
    const localX = gX
    const localY = gY
    const e = 0.0035
    const d0 = mapFn(hx, hy, hz, param)
    const nx0 = mapFn(hx + e, hy, hz, param) - d0
    const ny0 = mapFn(hx, hy + e, hz, param) - d0
    const nz0 = mapFn(hx, hy, hz + e, param) - d0
    const nl = Math.sqrt(nx0 * nx0 + ny0 * ny0 + nz0 * nz0) || 1
    const nx = nx0 / nl, ny = ny0 / nl, nz = nz0 / nl

    const vx = -rdx, vy = -rdy, vz = -rdz
    const l1x = -0.525, l1y = 0.747, l1z = 0.424
    const l2x = 0.680, l2y = 0.360, l2z = -0.640

    const diff1 = Math.max(0, nx * l1x + ny * l1y + nz * l1z)
    const diff2 = Math.max(0, nx * l2x + ny * l2y + nz * l2z)
    const ndv = Math.max(0, nx * vx + ny * vy + nz * vz)
    const fresnel = Math.pow(1 - ndv, 3.2)

    const h1x = l1x + vx, h1y = l1y + vy, h1z = l1z + vz
    const h1l = Math.sqrt(h1x * h1x + h1y * h1y + h1z * h1z) || 1
    const specBase = Math.max(0, (nx * h1x + ny * h1y + nz * h1z) / h1l)

    const h2x = l2x + vx, h2y = l2y + vy, h2z = l2z + vz
    const h2l = Math.sqrt(h2x * h2x + h2y * h2y + h2z * h2z) || 1
    const rimSpecBase = Math.max(0, (nx * h2x + ny * h2y + nz * h2z) / h2l)

    let br = 20, bg = 14, bb = 11
    let shininess = 48
    let specStrength = 0.7

    if (hitMat === 0) {
      const falloff = Math.exp(-(hx * hx + hz * hz) * 0.28)
      br = 16 * falloff; bg = 11 * falloff; bb = 8 * falloff
      shininess = 28; specStrength = 0.25 * falloff
    } else if (mode === 'hero') {
      if (hitMat === 1) { br = 28; bg = 16; bb = 11; shininess = 110; specStrength = 1.15 }
      else if (hitMat === 2) { br = 168; bg = 98; bb = 36; shininess = 140; specStrength = 1.35 }
      else if (hitMat === 3) { br = 212; bg = 155; bb = 84; shininess = 90; specStrength = 1.4 }
      else { br = 24; bg = 21; bb = 19; shininess = 32; specStrength = 0.35 }
    } else if (mode === 'scene2') {
      const sy = localY
      const grain = noise2(localX * 22, sy * 22)
      if (sy > 0.34) { br = 24; bg = 14; bb = 10; shininess = 130; specStrength = 1.3 }
      else if (sy > 0.16) { br = 226 - grain * 16; bg = 206 - grain * 15; bb = 178 - grain * 14; shininess = 26; specStrength = 0.25 }
      else if (sy > -0.05) { br = 166 - grain * 34; bg = 108 - grain * 26; bb = 48 - grain * 14; shininess = 14; specStrength = 0.12 }
      else if (sy > -0.18) { br = 74 - grain * 22; bg = 43 - grain * 14; bb = 24 - grain * 8; shininess = 40; specStrength = 0.45 }
      else if (sy > -0.38) { br = 158 - grain * 32; bg = 102 - grain * 24; bb = 44 - grain * 12; shininess = 14; specStrength = 0.12 }
      else { br = 30; bg = 17; bb = 12; shininess = 90; specStrength = 0.9 }
    } else {
      if (hitMat === 3) { br = 218; bg = 164; bb = 92; shininess = 110; specStrength = 1.45 }
      else if (hitMat === 1 || hitMat === 2) {
        const gNoise = noise2(localX * 16, localY * 16)
        if (hitMat === 1) { br = 42 - gNoise * 8; bg = 26 - gNoise * 5; bb = 18 - gNoise * 4 }
        else { br = 64 - gNoise * 10; bg = 42 - gNoise * 7; bb = 29 - gNoise * 5 }
        shininess = 28; specStrength = 0.32
      } else { br = 24; bg = 20; bb = 18; shininess = 30; specStrength = 0.35 }
    }

    const spec1 = Math.pow(specBase, shininess) * specStrength
    const spec2 = Math.pow(rimSpecBase, shininess * 0.7) * specStrength * 0.65

    const shadeR = br * (0.28 + diff1 * 1.15 + diff2 * 0.42) + spec1 * 246 + spec2 * 224 + fresnel * 115
    const shadeG = bg * (0.26 + diff1 * 1.05 + diff2 * 0.34) + spec1 * 220 + spec2 * 168 + fresnel * 78
    const shadeB = bb * (0.24 + diff1 * 0.92 + diff2 * 0.25) + spec1 * 188 + spec2 * 96 + fresnel * 40

    const fog = smoothstep(3.2, 8.2, dist)
    r = mix(shadeR, r, fog)
    g = mix(shadeG, g, fog)
    b = mix(shadeB, b, fog)
  }

  const vig = 1 - 0.32 * Math.pow(Math.sqrt(u * u * 0.384 + v * v * 0.846), 1.8)
  outRGB[0] = clamp(Math.round(r * vig), 0, 255)
  outRGB[1] = clamp(Math.round(g * vig), 0, 255)
  outRGB[2] = clamp(Math.round(b * vig), 0, 255)
}

function renderScene(mode) {
  const dir = resolve(OUT_ROOT, mode)
  mkdirSync(dir, { recursive: true })
  const header = Buffer.from(`P6\n${W} ${H}\n255\n`, 'ascii')
  const pixels = Buffer.allocUnsafe(W * H * 3)
  const aspect = W / H

  for (let f = 0; f < FRAMES; f++) {
    const t = f / (FRAMES - 1)
    let ptr = 0
    for (let y = 0; y < H; y++) {
      const v = -(y / (H - 1) - 0.5) * 2.0
      for (let x = 0; x < W; x++) {
        const u = ((x / (W - 1) - 0.5) * 2.0) * aspect
        shadeScene(mode, u, v, t)
        pixels[ptr++] = outRGB[0]
        pixels[ptr++] = outRGB[1]
        pixels[ptr++] = outRGB[2]
      }
    }
    writeFileSync(resolve(dir, `frame_${String(f + 1).padStart(3, '0')}.ppm`), Buffer.concat([header, pixels]))
  }
  console.log(`Raymarched ${FRAMES} PPM frames -> ${dir}`)
}

renderScene('hero')
renderScene('scene2')
renderScene('scene3')
