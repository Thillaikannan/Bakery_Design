import * as THREE from 'three'
import type { BakeryProduct } from '../config/products'

const CACHE = new Map<string, string>()

let sharedRenderer: THREE.WebGLRenderer | null = null
let sharedEnv: THREE.Texture | null = null
let sharedBumpLight: THREE.CanvasTexture | null = null
let sharedBumpDark: THREE.CanvasTexture | null = null

function getStudioRenderer(): {
  renderer: THREE.WebGLRenderer
  env: THREE.Texture
} {
  if (!sharedRenderer) {
    sharedRenderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    })
    sharedRenderer.setSize(420, 280, false)
    sharedRenderer.setPixelRatio(1)
    sharedRenderer.toneMapping = THREE.ACESFilmicToneMapping
    sharedRenderer.toneMappingExposure = 1.24
    sharedRenderer.shadowMap.enabled = false

    const pmrem = new THREE.PMREMGenerator(sharedRenderer)
    const envScene = new THREE.Scene()
    envScene.background = new THREE.Color('#1A0B1E')

    const topMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 1.9, 1.2) })
    const sideMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.8, 1.4, 1.0) })
    const topBox = new THREE.Mesh(new THREE.PlaneGeometry(7, 5), topMat)
    topBox.position.set(0, 5, 1)
    topBox.rotation.x = Math.PI / 2
    envScene.add(topBox)

    const sideBox = new THREE.Mesh(new THREE.PlaneGeometry(2, 7), sideMat)
    sideBox.position.set(-4.5, 2, 3)
    sideBox.lookAt(0, 0, 0)
    envScene.add(sideBox)

    const rt = pmrem.fromScene(envScene, 0.04)
    sharedEnv = rt.texture
    pmrem.dispose()
    topMat.dispose()
    sideMat.dispose()
  }
  return { renderer: sharedRenderer, env: sharedEnv! }
}

function getCrumbBump(dark = false): THREE.CanvasTexture {
  if (dark && sharedBumpDark) return sharedBumpDark
  if (!dark && sharedBumpLight) return sharedBumpLight

  const size = 128
  const c = document.createElement('canvas')
  c.width = size
  c.height = size
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#808080'
  ctx.fillRect(0, 0, size, size)
  for (let i = 0; i < 650; i++) {
    const x = Math.abs((Math.sin(i * 12.98) * 43758.5) % 1) * size
    const y = Math.abs((Math.sin(i * 78.23) * 19341.1) % 1) * size
    const r = 0.5 + (i % 4) * 0.35
    ctx.fillStyle =
      i % 2 === 0
        ? dark
          ? 'rgba(20,20,20,0.55)'
          : 'rgba(40,40,40,0.4)'
        : 'rgba(220,220,220,0.35)'
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
  }
  const tex = new THREE.CanvasTexture(c)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  if (dark) sharedBumpDark = tex
  else sharedBumpLight = tex
  return tex
}

function addPlate(
  group: THREE.Group,
  disposables: Array<{ dispose: () => void }>,
  radius = 1.42
): void {
  const plateGeo = new THREE.CylinderGeometry(radius, radius * 0.86, 0.08, 72)
  const plateMat = new THREE.MeshStandardMaterial({
    color: '#1b1613',
    roughness: 0.48,
    metalness: 0.14,
  })
  const plate = new THREE.Mesh(plateGeo, plateMat)
  plate.position.y = -0.34
  plate.receiveShadow = true
  plate.castShadow = true
  group.add(plate)

  const rimGeo = new THREE.TorusGeometry(radius - 0.02, 0.014, 16, 72)
  const rimMat = new THREE.MeshStandardMaterial({
    color: '#d49b54',
    roughness: 0.25,
    metalness: 0.88,
  })
  const rim = new THREE.Mesh(rimGeo, rimMat)
  rim.rotation.x = Math.PI / 2
  rim.position.y = -0.3
  group.add(rim)
  disposables.push(plateGeo, plateMat, rimGeo, rimMat)
}

function buildProductScene(
  product: BakeryProduct,
  scene: THREE.Scene,
  camera: THREE.PerspectiveCamera,
  disposables: Array<{ dispose: () => void }>
): void {
  const group = new THREE.Group()
  scene.add(group)

  const id = product.id
  const bump = getCrumbBump(false)

  // Matte espresso tabletop
  const floorGeo = new THREE.PlaneGeometry(14, 14)
  const floorMat = new THREE.MeshStandardMaterial({
    color: '#16091A',
    roughness: 0.78,
    metalness: 0.05,
  })
  const floor = new THREE.Mesh(floorGeo, floorMat)
  floor.rotation.x = -Math.PI / 2
  floor.position.y = -0.42
  floor.receiveShadow = true
  scene.add(floor)
  disposables.push(floorGeo, floorMat)

  if (product.category === 'holiday') {
    addPlate(group, disposables, 1.38)
    if (id === 'holiday-plum-cake' || id === 'holiday-new-year-cake') {
      const isNY = id === 'holiday-new-year-cake'
      const bodyMat = new THREE.MeshPhysicalMaterial({
        color: isNY ? '#f2e4ce' : '#3a1f12',
        roughness: isNY ? 0.35 : 0.65,
        clearcoat: isNY ? 0.55 : 0.08,
        bumpMap: bump,
        bumpScale: isNY ? 0.01 : 0.025,
      })
      const cake = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.68, 64), bodyMat)
      cake.position.y = 0.04
      group.add(cake)
      const garnishMat = new THREE.MeshStandardMaterial({
        color: isNY ? '#e8b658' : '#b81d2a',
        roughness: 0.25,
        metalness: isNY ? 0.92 : 0.08,
      })
      const nutMat = new THREE.MeshStandardMaterial({ color: '#d8a66c', roughness: 0.5 })
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2
        const g = new THREE.Mesh(new THREE.SphereGeometry(0.065, 14, 14), garnishMat)
        g.position.set(Math.cos(a) * 0.58, 0.41, Math.sin(a) * 0.58)
        group.add(g)
        const n = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 12), nutMat)
        n.position.set(Math.cos(a + 0.35) * 0.35, 0.4, Math.sin(a + 0.35) * 0.35)
        group.add(n)
        disposables.push(g.geometry, n.geometry)
      }
      if (isNY) {
        const starGeo = new THREE.OctahedronGeometry(0.14, 0)
        const star = new THREE.Mesh(starGeo, garnishMat)
        star.position.set(0, 0.54, 0)
        star.scale.set(1, 1.35, 0.4)
        group.add(star)
        disposables.push(starGeo)
      }
      disposables.push(bodyMat, cake.geometry, garnishMat, nutMat)
      camera.position.set(0.25, 1.35, 3.1)
      camera.lookAt(0, 0.1, 0)
    } else if (id === 'holiday-yule-log') {
      const logGeo = new THREE.CylinderGeometry(0.45, 0.45, 1.48, 48)
      logGeo.rotateZ(Math.PI / 2)
      const logMat = new THREE.MeshPhysicalMaterial({
        color: '#23120b',
        roughness: 0.25,
        clearcoat: 0.8,
        bumpMap: bump,
        bumpScale: 0.02,
      })
      const log = new THREE.Mesh(logGeo, logMat)
      log.position.y = 0.05
      const berryMat = new THREE.MeshPhysicalMaterial({ color: '#b81d2a', roughness: 0.15, clearcoat: 1 })
      const leafMat = new THREE.MeshStandardMaterial({ color: '#1e522d', roughness: 0.55 })
      const b1 = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 16), berryMat)
      b1.position.set(-0.1, 0.52, 0.08)
      const b2 = b1.clone()
      b2.position.set(0.05, 0.51, -0.05)
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.2, 6), leafMat)
      leaf.position.set(0.18, 0.49, 0.05)
      leaf.rotation.z = Math.PI / 2.2
      group.add(log, b1, b2, leaf)
      disposables.push(logGeo, logMat, berryMat, leafMat, b1.geometry, leaf.geometry)
      camera.position.set(0.3, 1.25, 3.0)
      camera.lookAt(0, 0.08, 0)
    } else if (id === 'holiday-gift-hamper') {
      const boxGeo = new THREE.BoxGeometry(1.3, 0.58, 1.0)
      const boxMat = new THREE.MeshStandardMaterial({ color: '#eab048', roughness: 0.4 })
      const lidGeo = new THREE.BoxGeometry(1.34, 0.16, 1.04)
      const lidMat = new THREE.MeshStandardMaterial({ color: '#b83ea8', roughness: 0.35 })
      const box = new THREE.Mesh(boxGeo, boxMat)
      box.position.y = -0.02
      const lid = new THREE.Mesh(lidGeo, lidMat)
      lid.position.y = 0.32
      const ribGeo = new THREE.BoxGeometry(1.36, 0.72, 0.14)
      const ribMat = new THREE.MeshStandardMaterial({ color: '#f2b857', roughness: 0.2, metalness: 0.85 })
      const rib = new THREE.Mesh(ribGeo, ribMat)
      rib.position.y = 0.05
      group.add(box, lid, rib)
      group.rotation.y = 0.45
      disposables.push(boxGeo, boxMat, lidGeo, lidMat, ribGeo, ribMat)
      camera.position.set(0.25, 1.32, 3.05)
      camera.lookAt(0, 0.05, 0)
    } else if (id === 'holiday-spiced-apple') {
      const mugGeo = new THREE.CylinderGeometry(0.52, 0.4, 0.82, 48)
      const mugMat = new THREE.MeshStandardMaterial({ color: '#7a1924', roughness: 0.28 })
      const mug = new THREE.Mesh(mugGeo, mugMat)
      mug.position.y = 0.12
      const liqGeo = new THREE.CylinderGeometry(0.47, 0.47, 0.05, 48)
      const liqMat = new THREE.MeshPhysicalMaterial({ color: '#b53a28', roughness: 0.12, clearcoat: 0.9 })
      const liq = new THREE.Mesh(liqGeo, liqMat)
      liq.position.y = 0.51
      const stickGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.45, 12)
      const stickMat = new THREE.MeshStandardMaterial({ color: '#7d4420', roughness: 0.7 })
      const stick = new THREE.Mesh(stickGeo, stickMat)
      stick.position.set(0.15, 0.58, 0)
      stick.rotation.z = -0.45
      group.add(mug, liq, stick)
      disposables.push(mugGeo, mugMat, liqGeo, liqMat, stickGeo, stickMat)
      camera.position.set(0.15, 1.32, 2.85)
      camera.lookAt(0, 0.14, 0)
    } else {
      // Gingerbread cookies
      const gMat = new THREE.MeshStandardMaterial({ color: '#a86028', roughness: 0.7, bumpMap: bump, bumpScale: 0.025 })
      const starGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.1, 5)
      ;[
        [-0.38, -0.22, 0.15],
        [0.36, -0.22, -0.12],
        [0.0, -0.08, 0.0],
      ].forEach(([ox, oy, oz], idx) => {
        const c = new THREE.Mesh(starGeo, gMat)
        c.position.set(ox, oy, oz)
        c.rotation.y = idx * 0.6
        group.add(c)
      })
      disposables.push(gMat, starGeo)
      camera.position.set(0.2, 1.38, 2.95)
      camera.lookAt(0, 0.02, 0)
    }
  } else if (product.category === 'cakes') {
    addPlate(group, disposables, 1.35)
    if (id.startsWith('pastry-')) {
      // Triangular layered pastry slice
      const shape = new THREE.Shape()
      shape.moveTo(-0.7, -0.55)
      shape.lineTo(0.85, 0)
      shape.lineTo(-0.7, 0.55)
      shape.closePath()

      const isRed = id.includes('red-velvet')
      const layerColors = isRed
        ? ['#f5efe6', '#8f1e24', '#f5efe6', '#8f1e24', '#f5efe6']
        : ['#1d100a', '#f2e8da', '#2d1a11', '#f2e8da', '#2d1a11']
      const layerHeights = [0.09, 0.22, 0.12, 0.22, 0.2]

      let yCursor = -0.28
      layerColors.forEach((col, i) => {
        const h = layerHeights[i]
        const geo = new THREE.ExtrudeGeometry(shape, {
          depth: h,
          bevelEnabled: true,
          bevelThickness: 0.015,
          bevelSize: 0.015,
          bevelSegments: 3,
        })
        geo.rotateX(-Math.PI / 2)
        const mat = new THREE.MeshPhysicalMaterial({
          color: col,
          roughness: i === 0 && !isRed ? 0.14 : 0.72,
          clearcoat: i === 0 && !isRed ? 1.0 : 0,
          bumpMap: i % 2 === 1 ? bump : null,
          bumpScale: 0.02,
        })
        const mesh = new THREE.Mesh(geo, mat)
        mesh.position.set(0, yCursor, 0)
        mesh.castShadow = true
        group.add(mesh)
        disposables.push(geo, mat)
        yCursor += h
      })

      // Cherry / garnish on top
      const berryGeo = new THREE.SphereGeometry(0.11, 24, 24)
      const berryMat = new THREE.MeshPhysicalMaterial({
        color: isRed ? '#a8222a' : '#731018',
        roughness: 0.12,
        clearcoat: 1.0,
      })
      const berry = new THREE.Mesh(berryGeo, berryMat)
      berry.position.set(-0.32, yCursor + 0.08, 0)
      group.add(berry)
      disposables.push(berryGeo, berryMat)

      group.rotation.y = 0.55
      camera.position.set(0, 1.35, 3.05)
      camera.lookAt(0, 0.15, 0)
    } else if (id === 'cake-tiered') {
      const m1 = new THREE.MeshStandardMaterial({
        color: '#342016',
        roughness: 0.55,
        bumpMap: bump,
        bumpScale: 0.01,
      })
      const m2 = new THREE.MeshStandardMaterial({
        color: '#4a2e20',
        roughness: 0.52,
      })
      const gMat = new THREE.MeshStandardMaterial({
        color: '#d9a156',
        roughness: 0.22,
        metalness: 0.92,
      })
      const t1 = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 0.55, 64), m1)
      t1.position.y = -0.02
      t1.castShadow = true
      const t2 = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.48, 64), m2)
      t2.position.y = 0.5
      t2.castShadow = true
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.705, 0.016, 16, 64), gMat)
      band.rotation.x = Math.PI / 2
      band.position.y = 0.27
      group.add(t1, t2, band)
      disposables.push(m1, m2, gMat, t1.geometry, t2.geometry, band.geometry)
      camera.position.set(0.2, 1.25, 3.45)
      camera.lookAt(0, 0.22, 0)
    } else {
      // Whole glazed cake (truffle, butterscotch, pineapple)
      const bodyCol =
        id === 'cake-truffle'
          ? '#1e100a'
          : id === 'cake-butterscotch'
          ? '#c47a32'
          : '#f2e5cb'
      const topCol =
        id === 'cake-truffle'
          ? '#150b07'
          : id === 'cake-butterscotch'
          ? '#d68c3e'
          : '#e2b64b'
      const bodyMat = new THREE.MeshPhysicalMaterial({
        color: bodyCol,
        roughness: id === 'cake-truffle' ? 0.14 : 0.38,
        clearcoat: id === 'cake-truffle' ? 1.0 : 0.45,
        clearcoatRoughness: 0.06,
      })
      const topMat = new THREE.MeshPhysicalMaterial({
        color: topCol,
        roughness: 0.12,
        clearcoat: 0.9,
      })
      const cake = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.02, 0.68, 72), bodyMat)
      cake.position.y = 0.05
      cake.castShadow = true
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(1.03, 1.03, 0.08, 72), topMat)
      cap.position.y = 0.38
      group.add(cake, cap)
      disposables.push(bodyMat, topMat, cake.geometry, cap.geometry)

      // Gold / nut / fruit crown accents
      const decMat = new THREE.MeshStandardMaterial({
        color: id === 'cake-pineapple' ? '#d43c32' : '#dfa95c',
        roughness: 0.25,
        metalness: id === 'cake-pineapple' ? 0.1 : 0.85,
      })
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2
        const dec = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 16), decMat)
        dec.position.set(Math.cos(a) * 0.58, 0.46, Math.sin(a) * 0.58)
        group.add(dec)
        disposables.push(dec.geometry)
      }
      disposables.push(decMat)
      camera.position.set(0.35, 1.35, 3.2)
      camera.lookAt(0, 0.12, 0)
    }
  } else if (product.category === 'puffs') {
    addPlate(group, disposables, 1.35)
    const puffMat = new THREE.MeshStandardMaterial({
      color: id.includes('paneer')
        ? '#c77c32'
        : id.includes('cheese')
        ? '#d49a42'
        : '#ba7836',
      roughness: 0.52,
      bumpMap: bump,
      bumpScale: 0.025,
    })
    const flakeMat = new THREE.MeshStandardMaterial({
      color: '#dfa660',
      roughness: 0.45,
    })

    if (id === 'savoury-samosa') {
      // 4 crisp baked triangular samosas
      const coneGeo = new THREE.ConeGeometry(0.34, 0.52, 3)
      const offsets: Array<[number, number, number]> = [
        [-0.45, -0.04, 0.25],
        [0.42, -0.04, 0.2],
        [-0.1, -0.04, -0.45],
        [0.12, 0.24, -0.05],
      ]
      offsets.forEach(([ox, oy, oz], idx) => {
        const s = new THREE.Mesh(coneGeo, puffMat)
        s.position.set(ox, oy, oz)
        s.rotation.set(0.25, idx * 1.1, 0.15)
        s.castShadow = true
        group.add(s)
      })
      disposables.push(coneGeo, puffMat, flakeMat)
    } else {
      // Flaky layered golden puff pastry parcel
      const puffGeo = new THREE.BoxGeometry(1.38, 0.46, 0.92, 16, 8, 12)
      const pos = puffGeo.attributes.position
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i)
        const y = pos.getY(i)
        const z = pos.getZ(i)
        const dome = Math.cos((x / 0.72) * 1.15) * Math.cos((z / 0.5) * 1.15)
        const layerWave = Math.sin(y * 38) * 0.018
        const puffY = y > 0 ? y + dome * 0.16 : y
        pos.setXYZ(i, x + layerWave, puffY, z + layerWave)
      }
      puffGeo.computeVertexNormals()
      const puff = new THREE.Mesh(puffGeo, puffMat)
      puff.position.y = 0.0
      puff.rotation.y = 0.35
      puff.castShadow = true
      group.add(puff)

      // Garnish seeds / herb / pepper specs on puff crown
      const garnishMat = new THREE.MeshStandardMaterial({
        color: id.includes('egg') ? '#261e1a' : id.includes('mushroom') ? '#445c32' : '#f2dfc0',
        roughness: 0.6,
      })
      const seedGeo = new THREE.SphereGeometry(0.025, 8, 8)
      for (let i = 0; i < 14; i++) {
        const seed = new THREE.Mesh(seedGeo, garnishMat)
        seed.position.set(
          Math.sin(i * 2.1) * 0.42,
          0.35 - Math.abs(Math.sin(i)) * 0.04,
          Math.cos(i * 1.7) * 0.25
        )
        group.add(seed)
      }
      disposables.push(puffGeo, puffMat, flakeMat, garnishMat, seedGeo)
    }
    camera.position.set(0.25, 1.32, 2.95)
    camera.lookAt(0, 0.02, 0)
  } else if (product.category === 'beverages') {
    if (id === 'bev-masala-tea') {
      addPlate(group, disposables, 1.05)
      const cupGeo = new THREE.CylinderGeometry(0.56, 0.4, 0.72, 48)
      const cupMat = new THREE.MeshStandardMaterial({
        color: '#f2eadc',
        roughness: 0.22,
      })
      const cup = new THREE.Mesh(cupGeo, cupMat)
      cup.position.y = 0.08
      cup.castShadow = true
      const chaiGeo = new THREE.CylinderGeometry(0.51, 0.51, 0.05, 48)
      const chaiMat = new THREE.MeshPhysicalMaterial({
        color: '#b8763e',
        roughness: 0.14,
        clearcoat: 0.9,
      })
      const chai = new THREE.Mesh(chaiGeo, chaiMat)
      chai.position.y = 0.42
      const handleGeo = new THREE.TorusGeometry(0.22, 0.045, 16, 32, Math.PI)
      const handle = new THREE.Mesh(handleGeo, cupMat)
      handle.rotation.z = -Math.PI / 2
      handle.position.set(0.52, 0.12, 0)
      group.add(cup, chai, handle)
      disposables.push(cupGeo, cupMat, chaiGeo, chaiMat, handleGeo)
      camera.position.set(0.1, 1.3, 2.8)
      camera.lookAt(0, 0.08, 0)
    } else if (id === 'bev-filter-coffee') {
      // South Indian brass dabarah & tumbler
      const brassMat = new THREE.MeshStandardMaterial({
        color: '#cfa052',
        roughness: 0.24,
        metalness: 0.92,
      })
      const dabarahGeo = new THREE.CylinderGeometry(0.72, 0.56, 0.36, 56)
      const dabarah = new THREE.Mesh(dabarahGeo, brassMat)
      dabarah.position.y = -0.2
      dabarah.castShadow = true
      const tumblerGeo = new THREE.CylinderGeometry(0.46, 0.38, 0.78, 56)
      const tumbler = new THREE.Mesh(tumblerGeo, brassMat)
      tumbler.position.y = 0.2
      tumbler.castShadow = true
      const foamGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.06, 48)
      const foamMat = new THREE.MeshStandardMaterial({ color: '#e6ccb2', roughness: 0.65 })
      const foam = new THREE.Mesh(foamGeo, foamMat)
      foam.position.y = 0.57
      group.add(dabarah, tumbler, foam)
      disposables.push(brassMat, dabarahGeo, tumblerGeo, foamGeo, foamMat)
      camera.position.set(0.2, 1.25, 2.85)
      camera.lookAt(0, 0.15, 0)
    } else {
      // Tall chilled glass (cold coffee, lemon mint, watermelon, pomegranate)
      const drinkCol =
        id === 'bev-cold-coffee'
          ? '#6f4226'
          : id === 'bev-lemon-mint'
          ? '#b8cf5b'
          : id === 'bev-watermelon'
          ? '#d64549'
          : '#7d1526'
      const liqGeo = new THREE.CylinderGeometry(0.44, 0.34, 1.1, 48)
      const liqMat = new THREE.MeshPhysicalMaterial({
        color: drinkCol,
        roughness: 0.08,
        clearcoat: 1.0,
        ior: 1.36,
      })
      const liq = new THREE.Mesh(liqGeo, liqMat)
      liq.position.y = 0.22
      liq.castShadow = true

      const glassGeo = new THREE.CylinderGeometry(0.48, 0.37, 1.28, 48, 1, true)
      const glassMat = new THREE.MeshPhysicalMaterial({
        color: '#ffffff',
        transparent: true,
        opacity: 0.22,
        roughness: 0.05,
        clearcoat: 1.0,
        side: THREE.DoubleSide,
      })
      const glass = new THREE.Mesh(glassGeo, glassMat)
      glass.position.y = 0.26

      const foamGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.1, 48)
      const foamMat = new THREE.MeshStandardMaterial({
        color: id === 'bev-cold-coffee' ? '#f5eadc' : drinkCol,
        roughness: 0.5,
      })
      const foam = new THREE.Mesh(foamGeo, foamMat)
      foam.position.y = 0.78
      group.add(liq, glass, foam)
      disposables.push(liqGeo, liqMat, glassGeo, glassMat, foamGeo, foamMat)
      camera.position.set(0.15, 1.15, 3.0)
      camera.lookAt(0, 0.25, 0)
    }
  } else if (product.category === 'breads') {
    addPlate(group, disposables, 1.4)
    const crustMat = new THREE.MeshStandardMaterial({
      color: id === 'bread-wheat' ? '#7a4b25' : '#c6833c',
      roughness: 0.62,
      bumpMap: bump,
      bumpScale: 0.022,
    })

    if (id.startsWith('bread-')) {
      const loafGeo = new THREE.BoxGeometry(1.5, 0.72, 0.85, 12, 8, 8)
      const pos = loafGeo.attributes.position
      for (let i = 0; i < pos.count; i++) {
        const y = pos.getY(i)
        const z = pos.getZ(i)
        if (y > 0) {
          const arch = Math.cos((z / 0.44) * 1.1) * 0.16
          pos.setY(i, y + arch)
        }
      }
      loafGeo.computeVertexNormals()
      const loaf = new THREE.Mesh(loafGeo, crustMat)
      loaf.position.y = 0.1
      loaf.rotation.y = 0.38
      loaf.castShadow = true
      group.add(loaf)
      disposables.push(loafGeo, crustMat)
    } else {
      // Soft golden buns (2 buns, 6 garlic rolls, or cinnamon swirl)
      const count = id === 'bun-garlic-rolls' ? 6 : id === 'bun-cinnamon' ? 1 : 2
      const bunGeo = new THREE.SphereGeometry(count === 1 ? 0.62 : 0.4, 32, 24)
      bunGeo.scale(1, 0.65, 1)
      for (let i = 0; i < count; i++) {
        const bun = new THREE.Mesh(bunGeo, crustMat)
        if (count === 1) {
          bun.position.set(0, 0.0, 0)
        } else if (count === 2) {
          bun.position.set(i === 0 ? -0.45 : 0.45, -0.02, i === 0 ? 0.15 : -0.15)
        } else {
          const a = (i / 6) * Math.PI * 2
          bun.position.set(Math.cos(a) * 0.56, -0.04, Math.sin(a) * 0.56)
        }
        bun.castShadow = true
        group.add(bun)
      }
      if (id === 'bun-cream' || id === 'bun-butter-jam') {
        const fillMat = new THREE.MeshStandardMaterial({
          color: id === 'bun-cream' ? '#f7f0e6' : '#a8222a',
          roughness: 0.45,
        })
        const fillGeo = new THREE.TorusGeometry(0.32, 0.07, 12, 32)
        const f1 = new THREE.Mesh(fillGeo, fillMat)
        f1.rotation.x = Math.PI / 2
        f1.position.set(-0.45, 0.0, 0.15)
        const f2 = f1.clone()
        f2.position.set(0.45, 0.0, -0.15)
        group.add(f1, f2)
        disposables.push(fillMat, fillGeo)
      }
      disposables.push(bunGeo, crustMat)
    }
    camera.position.set(0.2, 1.35, 3.1)
    camera.lookAt(0, 0.05, 0)
  } else if (product.category === 'snacks') {
    addPlate(group, disposables, 1.4)
    if (id === 'snack-murukku') {
      const mMat = new THREE.MeshStandardMaterial({
        color: '#d4963f',
        roughness: 0.52,
        bumpMap: bump,
        bumpScale: 0.02,
      })
      for (let k = 0; k < 3; k++) {
        for (let r = 0; r < 3; r++) {
          const ringGeo = new THREE.TorusGeometry(0.18 + r * 0.12, 0.048, 14, 36)
          const ring = new THREE.Mesh(ringGeo, mMat)
          ring.rotation.x = Math.PI / 2
          ring.position.set((k - 1) * 0.42, -0.22 + (k === 1 ? 0.18 : 0), (k % 2) * 0.25 - 0.1)
          ring.castShadow = true
          group.add(ring)
          disposables.push(ringGeo)
        }
      }
      disposables.push(mMat)
    } else {
      // Ceramic snack bowl filled with crispy chips / mixture / cashews
      const bowlGeo = new THREE.CylinderGeometry(1.02, 0.62, 0.48, 56, 1, true)
      const bowlMat = new THREE.MeshStandardMaterial({
        color: '#221b17',
        roughness: 0.42,
        side: THREE.DoubleSide,
      })
      const bowl = new THREE.Mesh(bowlGeo, bowlMat)
      bowl.position.y = -0.02
      bowl.castShadow = true
      group.add(bowl)

      const pieceColor = id.includes('banana')
        ? '#e5b842'
        : id.includes('potato')
        ? '#d18a3b'
        : id.includes('cashew')
        ? '#d8a66c'
        : '#c98836'
      const pieceMat = new THREE.MeshStandardMaterial({
        color: pieceColor,
        roughness: 0.5,
        bumpMap: bump,
        bumpScale: 0.015,
      })
      const pieceGeo = id.includes('chips')
        ? new THREE.CylinderGeometry(0.24, 0.24, 0.025, 24)
        : new THREE.SphereGeometry(0.08, 10, 10)

      for (let i = 0; i < 34; i++) {
        const a = i * 2.39996
        const rad = Math.sqrt(i / 34) * 0.78
        const p = new THREE.Mesh(pieceGeo, pieceMat)
        p.position.set(
          Math.cos(a) * rad,
          0.12 + (1 - rad) * 0.18 + (i % 3) * 0.03,
          Math.sin(a) * rad
        )
        p.rotation.set(i * 0.6, i * 1.1, i * 0.4)
        p.castShadow = true
        group.add(p)
      }
      disposables.push(bowlGeo, bowlMat, pieceMat, pieceGeo)
    }
    camera.position.set(0.1, 1.48, 2.95)
    camera.lookAt(0, 0.05, 0)
  } else {
    // Sweets & Cookies
    addPlate(group, disposables, 1.35)
    if (id === 'sweet-kaju-katli') {
      const shape = new THREE.Shape()
      shape.moveTo(0, -0.34)
      shape.lineTo(0.26, 0)
      shape.lineTo(0, 0.34)
      shape.lineTo(-0.26, 0)
      shape.closePath()
      const kGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01 })
      kGeo.rotateX(-Math.PI / 2)
      const kMat = new THREE.MeshStandardMaterial({ color: '#ede4d5', roughness: 0.36 })
      const silverMat = new THREE.MeshStandardMaterial({ color: '#e6e8ec', roughness: 0.08, metalness: 0.96 })
      const sGeo = new THREE.PlaneGeometry(0.28, 0.34)
      sGeo.rotateX(-Math.PI / 2)
      const offsets: Array<[number, number, number]> = [
        [-0.4, -0.22, 0.15],
        [0.36, -0.22, -0.15],
        [-0.02, -0.1, 0.0],
      ]
      offsets.forEach(([ox, oy, oz], idx) => {
        const k = new THREE.Mesh(kGeo, kMat)
        k.position.set(ox, oy, oz)
        k.rotation.y = idx * 0.35
        k.castShadow = true
        const foil = new THREE.Mesh(sGeo, silverMat)
        foil.position.set(ox, oy + 0.135, oz)
        foil.rotation.y = idx * 0.35
        group.add(k, foil)
      })
      disposables.push(kGeo, kMat, silverMat, sGeo)
    } else if (id === 'sweet-mysore-pak') {
      const mGeo = new THREE.BoxGeometry(0.55, 0.28, 0.42)
      const mMat = new THREE.MeshStandardMaterial({ color: '#d69938', roughness: 0.65, bumpMap: bump, bumpScale: 0.022 })
      ;[
        [-0.38, -0.14, 0.2],
        [0.34, -0.14, -0.15],
        [0.0, 0.14, 0.0],
      ].forEach(([ox, oy, oz], idx) => {
        const b = new THREE.Mesh(mGeo, mMat)
        b.position.set(ox, oy, oz)
        b.rotation.y = idx * 0.45
        b.castShadow = true
        group.add(b)
      })
      disposables.push(mGeo, mMat)
    } else {
      // Cookies, biscuits, macaroons, rusk
      const cMat = new THREE.MeshStandardMaterial({
        color: id.includes('macaroons') ? '#dfbe88' : id.includes('rusk') ? '#be7b38' : '#c68d4c',
        roughness: 0.68,
        bumpMap: bump,
        bumpScale: 0.025,
      })
      const cGeo =
        id === 'cookie-rusk'
          ? new THREE.BoxGeometry(0.75, 0.16, 0.42)
          : id === 'cookie-salt-biscuits'
          ? new THREE.BoxGeometry(0.52, 0.1, 0.52)
          : new THREE.CylinderGeometry(0.38, 0.4, 0.16, 32)
      ;[
        [-0.38, -0.2, 0.18],
        [0.36, -0.2, -0.1],
        [-0.02, -0.04, 0.02],
        [0.06, 0.12, -0.04],
      ].forEach(([ox, oy, oz], idx) => {
        const c = new THREE.Mesh(cGeo, cMat)
        c.position.set(ox, oy, oz)
        c.rotation.set(0.06, idx * 0.7, 0.04)
        c.castShadow = true
        group.add(c)
      })
      disposables.push(cGeo, cMat)
    }
    camera.position.set(0.2, 1.38, 2.95)
    camera.lookAt(0, 0.02, 0)
  }
}

export function renderProductThumbnail(product: BakeryProduct): string {
  if (product.image) return product.image
  const cached = CACHE.get(product.id)
  if (cached) return cached

  const { renderer, env } = getStudioRenderer()
  const scene = new THREE.Scene()
  scene.background = new THREE.Color('#1A0B1E')
  scene.environment = env

  const camera = new THREE.PerspectiveCamera(34, 420 / 280, 0.1, 30)

  const ambient = new THREE.AmbientLight('#FDF8F2', 0.6)
  const key = new THREE.SpotLight('#FFE6C4', 52, 16, Math.PI / 4, 0.55, 1.3)
  key.position.set(-2.5, 4.5, 3.5)
  const rim = new THREE.PointLight('#F2B857', 28, 12, 1.4)
  rim.position.set(2.8, 2.2, -2.6)
  scene.add(ambient, key, rim)

  const disposables: Array<{ dispose: () => void }> = []
  buildProductScene(product, scene, camera, disposables)

  renderer.render(scene, camera)
  const dataUrl = renderer.domElement.toDataURL('image/jpeg', 0.85)

  disposables.forEach((d) => d.dispose())
  CACHE.set(product.id, dataUrl)
  return dataUrl
}

export function getCachedProductThumbnail(id: string): string | null {
  return CACHE.get(id) ?? null
}
