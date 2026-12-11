import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
} from 'react'
import * as THREE from 'three'

export type CakeSceneMode = 'hero' | 'scene2' | 'scene3' | 'reveal'

export interface CakeStageHandle {
  setProgress: (progress: number) => void
  setEntrance?: (entrance: number) => void
}

interface CakeStageCanvasProps {
  mode: CakeSceneMode
  transparent?: boolean
  className?: string
}

function createStudioEnvMap(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer)
  const envScene = new THREE.Scene()
  envScene.background = new THREE.Color('#1A0B1E')

  const stripMatWarm = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 1.95, 1.15) })
  const stripMatSoft = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.0, 1.35, 1.85) })
  const stripMatGold = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.5, 1.6, 0.65) })

  const topBox = new THREE.Mesh(new THREE.PlaneGeometry(8, 5), stripMatWarm)
  topBox.position.set(0, 6, 1)
  topBox.rotation.x = Math.PI / 2
  envScene.add(topBox)

  const leftStrip = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 8), stripMatSoft)
  leftStrip.position.set(-5.5, 2.2, 3)
  leftStrip.lookAt(0, 0, 0)
  envScene.add(leftStrip)

  const rightStrip = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 8), stripMatGold)
  rightStrip.position.set(5.5, 2.0, -2.5)
  rightStrip.lookAt(0, 0, 0)
  envScene.add(rightStrip)

  const rt = pmrem.fromScene(envScene, 0.04)
  pmrem.dispose()
  stripMatWarm.dispose()
  stripMatSoft.dispose()
  stripMatGold.dispose()
  return rt.texture
}

function createSpongeBumpTexture(): THREE.CanvasTexture {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#999999'
  ctx.fillRect(0, 0, size, size)

  for (let i = 0; i < 1600; i++) {
    const x = (Math.sin(i * 12.9898) * 43758.5453) % 1
    const y = (Math.sin(i * 78.233) * 19341.123) % 1
    const px = Math.abs(x) * size
    const py = Math.abs(y) * size
    const r = 0.6 + (i % 4) * 0.4
    const dark = i % 3 === 0
    ctx.fillStyle = dark ? 'rgba(30,30,30,0.55)' : 'rgba(225,225,225,0.28)'
    ctx.beginPath()
    ctx.arc(px, py, r, 0, Math.PI * 2)
    ctx.fill()
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(3, 1.5)
  return tex
}

function createButtercreamTexture(): THREE.CanvasTexture {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#808080'
  ctx.fillRect(0, 0, size, size)

  for (let y = 0; y < size; y++) {
    const wave = Math.sin(y * 0.22) * 32 + Math.sin(y * 0.55) * 12
    const v = Math.max(0, Math.min(255, Math.round(128 + wave)))
    ctx.fillStyle = `rgb(${v},${v},${v})`
    ctx.fillRect(0, y, size, 1)
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(2, 2)
  return tex
}

function makeBeveledCylinderGeometry(
  radius: number,
  height: number,
  bevel: number,
  radialSegments = 128
): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = []
  const hh = height * 0.5
  pts.push(new THREE.Vector2(0, -hh))
  pts.push(new THREE.Vector2(Math.max(0.01, radius - bevel), -hh))

  const steps = 10
  for (let i = 0; i <= steps; i++) {
    const a = -Math.PI / 2 + (i / steps) * (Math.PI / 2)
    pts.push(
      new THREE.Vector2(
        radius - bevel + Math.cos(a) * bevel,
        -hh + bevel + Math.sin(a) * bevel
      )
    )
  }
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * (Math.PI / 2)
    pts.push(
      new THREE.Vector2(
        radius - bevel + Math.cos(a) * bevel,
        hh - bevel + Math.sin(a) * bevel
      )
    )
  }
  pts.push(new THREE.Vector2(0, hh))
  return new THREE.LatheGeometry(pts, radialSegments)
}

function makeCaramelDripGeometry(radius: number, height: number): THREE.BufferGeometry {
  const radial = 160
  const rings = 28
  const geom = new THREE.CylinderGeometry(radius + 0.014, radius + 0.014, height, radial, rings, true)
  const pos = geom.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const y = pos.getY(i)
    const z = pos.getZ(i)
    const ang = Math.atan2(z, x)

    const dripProfile =
      0.52 +
      0.34 * Math.sin(ang * 5.0 + 0.4) +
      0.22 * Math.cos(ang * 8.0 - 1.1) +
      0.14 * Math.sin(ang * 13.0 + 0.8)

    const normY = (y + height * 0.5) / height
    const bottomDrop = (1 - normY) * Math.pow(Math.max(0, dripProfile), 1.45) * 0.42
    const newY = y - bottomDrop
    const tipMask = Math.exp(-Math.pow((normY - 0.08) / 0.1, 2))
    const scaleR = 1 + tipMask * 0.012
    pos.setXYZ(i, x * scaleR, newY, z * scaleR)
  }
  geom.computeVertexNormals()
  return geom
}

export const CakeStageCanvas = forwardRef<CakeStageHandle, CakeStageCanvasProps>(
  function CakeStageCanvas({ mode, transparent = false, className = '' }, ref) {
    const mountRef = useRef<HTMLDivElement | null>(null)
    const progressRef = useRef(0)
    const entranceRef = useRef(1)
    const renderTriggerRef = useRef<(() => void) | null>(null)

    useImperativeHandle(ref, () => ({
      setProgress(p: number) {
        const clamped = Math.max(0, Math.min(1, p))
        if (Math.abs(clamped - progressRef.current) > 0.0004) {
          progressRef.current = clamped
          renderTriggerRef.current?.()
        }
      },
      setEntrance(e: number) {
        const clamped = Math.max(0, Math.min(1, e))
        if (Math.abs(clamped - entranceRef.current) > 0.0004) {
          entranceRef.current = clamped
          renderTriggerRef.current?.()
        }
      },
    }))

    useEffect(() => {
      const container = mountRef.current
      if (!container) return

      const width = container.clientWidth || window.innerWidth
      const height = Math.max(container.clientHeight || window.innerHeight, 1)

      const renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: transparent,
        powerPreference: 'high-performance',
      })
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
      renderer.setSize(width, height)
      renderer.toneMapping = THREE.ACESFilmicToneMapping
      renderer.toneMappingExposure = 1.15
      renderer.shadowMap.enabled = true
      renderer.shadowMap.type = THREE.PCFSoftShadowMap
      if (transparent) {
        renderer.setClearColor(0x000000, 0)
      }
      container.appendChild(renderer.domElement)

      const scene = new THREE.Scene()
      if (!transparent) {
        scene.background = new THREE.Color('#1A0B1E')
        scene.fog = new THREE.FogExp2('#1A0B1E', 0.085)
      }

      const envTex = createStudioEnvMap(renderer)
      scene.environment = envTex

      const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40)

      const ambient = new THREE.AmbientLight('#FDF8F2', mode === 'hero' ? 0.78 : 0.95)
      scene.add(ambient)

      const keyLight = new THREE.SpotLight('#FFE8C8', 72, 22, Math.PI / 3.6, 0.55, 1.25)
      keyLight.position.set(-2.6, 5.6, 4.4)
      keyLight.castShadow = true
      keyLight.shadow.mapSize.set(1024, 1024)
      keyLight.shadow.bias = -0.0005
      scene.add(keyLight)

      const rimLight = new THREE.PointLight('#D956C2', 36, 16, 1.4)
      rimLight.position.set(3.4, 2.4, -3.2)
      scene.add(rimLight)

      const fillLight = new THREE.DirectionalLight('#F2B857', 0.85)
      fillLight.position.set(3.0, 2.6, 4.4)
      scene.add(fillLight)

      const stageGroup = new THREE.Group()
      scene.add(stageGroup)

      const disposables: Array<{ dispose: () => void }> = [envTex]

      // Hero-specific articulated refs
      let heroBoxRoot: THREE.Group | null = null
      let heroLidPivot: THREE.Group | null = null
      let heroCakeGroup: THREE.Group | null = null
      let heroCakeSpot: THREE.PointLight | null = null

      if (!transparent) {
        const floorGeo = new THREE.PlaneGeometry(24, 24)
        const floorMat = new THREE.MeshStandardMaterial({
          color: '#1A0B1E',
          roughness: 0.72,
          metalness: 0.08,
        })
        const floor = new THREE.Mesh(floorGeo, floorMat)
        floor.rotation.x = -Math.PI / 2
        floor.position.y = -1.05
        floor.receiveShadow = true
        scene.add(floor)
        disposables.push(floorGeo, floorMat)
      }

      if (mode === 'hero') {
        heroBoxRoot = new THREE.Group()
        stageGroup.add(heroBoxRoot)

        const loader = new THREE.TextureLoader()
        const maxAniso = renderer.capabilities.getMaxAnisotropy()

        const lidTex = loader.load('./assets/krish-lid-texture.jpg', () => {
          renderTriggerRef.current?.()
        })
        lidTex.colorSpace = THREE.SRGBColorSpace
        lidTex.anisotropy = Math.min(8, maxAniso)

        const sideTex = loader.load('./assets/krish-side-texture.jpg', () => {
          renderTriggerRef.current?.()
        })
        sideTex.colorSpace = THREE.SRGBColorSpace
        sideTex.anisotropy = Math.min(8, maxAniso)
        disposables.push(lidTex, sideTex)

        const boxW = 2.08
        const boxD = 2.08
        const boxH = 0.84

        const outerWallMat = new THREE.MeshStandardMaterial({
          map: sideTex,
          roughness: 0.42,
          metalness: 0.05,
        })
        const goldPaperMat = new THREE.MeshStandardMaterial({
          color: '#eab048',
          roughness: 0.44,
          metalness: 0.06,
        })
        const innerBoxMat = new THREE.MeshStandardMaterial({
          color: '#f2e6d0',
          roughness: 0.72,
          side: THREE.DoubleSide,
        })
        disposables.push(outerWallMat, goldPaperMat, innerBoxMat)

        // Box floor + inner dark cake pad
        const bottomGeo = new THREE.BoxGeometry(boxW, 0.04, boxD)
        const bottomMesh = new THREE.Mesh(bottomGeo, goldPaperMat)
        bottomMesh.position.y = -boxH * 0.5 + 0.02
        bottomMesh.castShadow = true
        bottomMesh.receiveShadow = true
        heroBoxRoot.add(bottomMesh)

        const padGeo = new THREE.CylinderGeometry(0.92, 0.94, 0.04, 64)
        const padMat = new THREE.MeshStandardMaterial({
          color: '#1b1410',
          roughness: 0.48,
          metalness: 0.2,
        })
        const padMesh = new THREE.Mesh(padGeo, padMat)
        padMesh.position.y = -boxH * 0.5 + 0.06
        padMesh.receiveShadow = true
        heroBoxRoot.add(padMesh)
        disposables.push(bottomGeo, padGeo, padMat)

        // 4 outer box walls (front, back, left, right) + inner cream lining
        const wallGeoZ = new THREE.PlaneGeometry(boxW, boxH)
        const wallGeoX = new THREE.PlaneGeometry(boxD, boxH)

        const frontWall = new THREE.Mesh(wallGeoZ, outerWallMat)
        frontWall.position.set(0, 0, boxD * 0.5)
        frontWall.castShadow = true
        heroBoxRoot.add(frontWall)

        const backWall = new THREE.Mesh(wallGeoZ, outerWallMat)
        backWall.position.set(0, 0, -boxD * 0.5)
        backWall.rotation.y = Math.PI
        heroBoxRoot.add(backWall)

        const leftWall = new THREE.Mesh(wallGeoX, outerWallMat)
        leftWall.position.set(-boxW * 0.5, 0, 0)
        leftWall.rotation.y = -Math.PI / 2
        leftWall.castShadow = true
        heroBoxRoot.add(leftWall)

        const rightWall = new THREE.Mesh(wallGeoX, outerWallMat)
        rightWall.position.set(boxW * 0.5, 0, 0)
        rightWall.rotation.y = Math.PI / 2
        rightWall.castShadow = true
        heroBoxRoot.add(rightWall)

        // Inner box walls so when lid opens, interior looks like thick clean bakery board
        const innerFront = new THREE.Mesh(wallGeoZ, innerBoxMat)
        innerFront.position.set(0, 0, boxD * 0.5 - 0.015)
        innerFront.rotation.y = Math.PI
        const innerBack = new THREE.Mesh(wallGeoZ, innerBoxMat)
        innerBack.position.set(0, 0, -boxD * 0.5 + 0.015)
        const innerLeft = new THREE.Mesh(wallGeoX, innerBoxMat)
        innerLeft.position.set(-boxW * 0.5 + 0.015, 0, 0)
        innerLeft.rotation.y = Math.PI / 2
        const innerRight = new THREE.Mesh(wallGeoX, innerBoxMat)
        innerRight.position.set(boxW * 0.5 - 0.015, 0, 0)
        innerRight.rotation.y = -Math.PI / 2
        heroBoxRoot.add(innerFront, innerBack, innerLeft, innerRight)
        disposables.push(wallGeoZ, wallGeoX)

        // Hinged Top Lid pivoted along back edge (z = -boxD/2, y = +boxH/2)
        heroLidPivot = new THREE.Group()
        heroLidPivot.position.set(0, boxH * 0.5, -boxD * 0.5)
        heroBoxRoot.add(heroLidPivot)

        const lidW = boxW + 0.05
        const lidD = boxD + 0.05
        const skirtH = 0.16

        const lidTopMat = new THREE.MeshStandardMaterial({
          map: lidTex,
          roughness: 0.34,
          metalness: 0.04,
        })
        const lidTopGeo = new THREE.PlaneGeometry(lidW, lidD)
        const lidTop = new THREE.Mesh(lidTopGeo, lidTopMat)
        lidTop.rotation.x = -Math.PI / 2
        lidTop.position.set(0, 0.01, lidD * 0.5 - 0.025)
        lidTop.castShadow = true
        heroLidPivot.add(lidTop)

        // Clean ivory underside of lid visible as it opens
        const lidInnerGeo = new THREE.PlaneGeometry(lidW - 0.02, lidD - 0.02)
        const lidInner = new THREE.Mesh(lidInnerGeo, innerBoxMat)
        lidInner.rotation.x = Math.PI / 2
        lidInner.position.set(0, 0.005, lidD * 0.5 - 0.025)
        heroLidPivot.add(lidInner)

        // Overhanging golden lid skirts around front, left, right
        const skirtGeoZ = new THREE.PlaneGeometry(lidW, skirtH)
        const skirtGeoX = new THREE.PlaneGeometry(lidD, skirtH)
        const skirtFront = new THREE.Mesh(skirtGeoZ, goldPaperMat)
        skirtFront.position.set(0, -skirtH * 0.5 + 0.01, lidD - 0.025)
        const skirtLeft = new THREE.Mesh(skirtGeoX, goldPaperMat)
        skirtLeft.position.set(-lidW * 0.5, -skirtH * 0.5 + 0.01, lidD * 0.5 - 0.025)
        skirtLeft.rotation.y = -Math.PI / 2
        const skirtRight = new THREE.Mesh(skirtGeoX, goldPaperMat)
        skirtRight.position.set(lidW * 0.5, -skirtH * 0.5 + 0.01, lidD * 0.5 - 0.025)
        skirtRight.rotation.y = Math.PI / 2
        heroLidPivot.add(skirtFront, skirtLeft, skirtRight)
        disposables.push(lidTopMat, lidTopGeo, lidInnerGeo, skirtGeoZ, skirtGeoX)

        // Chocolate Truffle & Caramel-Drip Cake nestled inside the box
        heroCakeGroup = new THREE.Group()
        heroCakeGroup.position.set(0, -0.08, 0)
        heroBoxRoot.add(heroCakeGroup)

        const cakeGeo = makeBeveledCylinderGeometry(0.76, 0.56, 0.07, 96)
        const ganacheMat = new THREE.MeshPhysicalMaterial({
          color: '#22120c',
          roughness: 0.14,
          metalness: 0.04,
          clearcoat: 1.0,
          clearcoatRoughness: 0.05,
        })
        const cakeMesh = new THREE.Mesh(cakeGeo, ganacheMat)
        cakeMesh.castShadow = true
        cakeMesh.receiveShadow = true
        heroCakeGroup.add(cakeMesh)

        const topDiscGeo = new THREE.CylinderGeometry(0.71, 0.76, 0.035, 96)
        const caramelMat = new THREE.MeshPhysicalMaterial({
          color: '#c26b20',
          roughness: 0.08,
          metalness: 0.02,
          clearcoat: 1.0,
          clearcoatRoughness: 0.03,
        })
        const topDisc = new THREE.Mesh(topDiscGeo, caramelMat)
        topDisc.position.y = 0.275
        heroCakeGroup.add(topDisc)

        const dripGeo = makeCaramelDripGeometry(0.76, 0.26)
        const dripMesh = new THREE.Mesh(dripGeo, caramelMat)
        dripMesh.position.y = 0.16
        heroCakeGroup.add(dripMesh)

        // Whipped cream & gold truffle spheres crowning the revealed cake
        const creamGeo = new THREE.SphereGeometry(0.085, 24, 24)
        const creamMat = new THREE.MeshStandardMaterial({
          color: '#f4ead9',
          roughness: 0.45,
        })
        const goldBallGeo = new THREE.SphereGeometry(0.055, 20, 20)
        const goldMat = new THREE.MeshStandardMaterial({
          color: '#e5b262',
          roughness: 0.2,
          metalness: 0.94,
        })
        const berryGeo = new THREE.SphereGeometry(0.048, 18, 18)
        const berryMat = new THREE.MeshPhysicalMaterial({
          color: '#b81d2a',
          roughness: 0.14,
          clearcoat: 1.0,
        })
        const pineGeo = new THREE.ConeGeometry(0.036, 0.14, 6)
        const pineMat = new THREE.MeshStandardMaterial({
          color: '#1e522d',
          roughness: 0.55,
        })
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2
          const cMesh = new THREE.Mesh(creamGeo, creamMat)
          cMesh.position.set(Math.cos(a) * 0.46, 0.32, Math.sin(a) * 0.46)
          heroCakeGroup.add(cMesh)

          const gMesh = new THREE.Mesh(goldBallGeo, goldMat)
          gMesh.position.set(Math.cos(a + 0.52) * 0.34, 0.31, Math.sin(a + 0.52) * 0.34)
          heroCakeGroup.add(gMesh)

          // Festive cranberry/holly berries & pine sprig leaves
          const bMesh = new THREE.Mesh(berryGeo, berryMat)
          bMesh.position.set(Math.cos(a + 0.26) * 0.52, 0.31, Math.sin(a + 0.26) * 0.52)
          heroCakeGroup.add(bMesh)

          const pMesh = new THREE.Mesh(pineGeo, pineMat)
          pMesh.position.set(Math.cos(a + 0.22) * 0.46, 0.3, Math.sin(a + 0.22) * 0.46)
          pMesh.rotation.z = Math.PI / 2.3
          pMesh.rotation.y = -a
          heroCakeGroup.add(pMesh)
        }
        const centerTruffle = new THREE.Mesh(new THREE.SphereGeometry(0.11, 24, 24), ganacheMat)
        centerTruffle.position.set(0, 0.33, 0)
        heroCakeGroup.add(centerTruffle)

        // Minimalist golden Christmas & New Year star topper
        const starGeo = new THREE.OctahedronGeometry(0.11, 0)
        const starMesh = new THREE.Mesh(starGeo, goldMat)
        starMesh.position.set(0, 0.48, 0)
        starMesh.scale.set(1, 1.35, 0.45)
        heroCakeGroup.add(starMesh)

        // Dedicated warm spotlight that illuminates the cake as the box opens
        heroCakeSpot = new THREE.PointLight('#ffdca8', 0, 6, 1.4)
        heroCakeSpot.position.set(0, 1.35, 0.6)
        heroBoxRoot.add(heroCakeSpot)

        disposables.push(
          cakeGeo,
          ganacheMat,
          topDiscGeo,
          caramelMat,
          dripGeo,
          creamGeo,
          creamMat,
          goldBallGeo,
          goldMat,
          berryGeo,
          berryMat,
          pineGeo,
          pineMat,
          starGeo,
          centerTruffle.geometry
        )
      } else if (mode === 'scene2') {
        const spongeBump = createSpongeBumpTexture()
        disposables.push(spongeBump)

        const layerSpecs: Array<{
          h: number
          color: string
          roughness: number
          clearcoat?: number
          bump?: THREE.Texture
        }> = [
          { h: 0.14, color: '#1b0f0a', roughness: 0.1, clearcoat: 1.0 },
          { h: 0.18, color: '#efe4d4', roughness: 0.55 },
          { h: 0.28, color: '#bc7b38', roughness: 0.88, bump: spongeBump },
          { h: 0.12, color: '#422414', roughness: 0.42 },
          { h: 0.28, color: '#b47232', roughness: 0.88, bump: spongeBump },
          { h: 0.16, color: '#21120c', roughness: 0.25, clearcoat: 0.65 },
        ]

        const radius = 1.65
        const totalH = layerSpecs.reduce((s, l) => s + l.h, 0)
        let cursorY = totalH * 0.5

        layerSpecs.forEach((spec) => {
          const geo = new THREE.CylinderGeometry(
            radius,
            radius,
            spec.h,
            96,
            1,
            false,
            -Math.PI * 0.22,
            Math.PI * 1.48
          )
          const mat = new THREE.MeshPhysicalMaterial({
            color: spec.color,
            roughness: spec.roughness,
            metalness: 0.02,
            clearcoat: spec.clearcoat ?? 0,
            clearcoatRoughness: 0.06,
            bumpMap: spec.bump ?? null,
            bumpScale: spec.bump ? 0.028 : 0,
          })
          const mesh = new THREE.Mesh(geo, mat)
          mesh.position.y = cursorY - spec.h * 0.5
          mesh.castShadow = true
          mesh.receiveShadow = true
          stageGroup.add(mesh)
          disposables.push(geo, mat)

          const cutPlaneGeo = new THREE.PlaneGeometry(radius, spec.h)
          const cutFace1 = new THREE.Mesh(cutPlaneGeo, mat)
          cutFace1.position.set(
            Math.sin(-Math.PI * 0.22) * radius * 0.5,
            mesh.position.y,
            Math.cos(-Math.PI * 0.22) * radius * 0.5
          )
          cutFace1.rotation.y = -Math.PI * 0.22 - Math.PI / 2
          stageGroup.add(cutFace1)

          const cutFace2 = new THREE.Mesh(cutPlaneGeo, mat)
          const endAngle = -Math.PI * 0.22 + Math.PI * 1.48
          cutFace2.position.set(
            Math.sin(endAngle) * radius * 0.5,
            mesh.position.y,
            Math.cos(endAngle) * radius * 0.5
          )
          cutFace2.rotation.y = endAngle + Math.PI / 2
          stageGroup.add(cutFace2)
          disposables.push(cutPlaneGeo)

          cursorY -= spec.h
        })

        const shellGeo = new THREE.CylinderGeometry(
          radius + 0.012,
          radius + 0.012,
          totalH,
          96,
          1,
          true,
          -Math.PI * 0.215,
          Math.PI * 1.47
        )
        const shellMat = new THREE.MeshPhysicalMaterial({
          color: '#1b0f0a',
          roughness: 0.14,
          clearcoat: 1.0,
          clearcoatRoughness: 0.05,
          side: THREE.DoubleSide,
        })
        const shell = new THREE.Mesh(shellGeo, shellMat)
        stageGroup.add(shell)
        disposables.push(shellGeo, shellMat)
      } else if (mode === 'scene3') {
        const butterBump = createButtercreamTexture()
        disposables.push(butterBump)

        const cocoaMat = new THREE.MeshStandardMaterial({
          color: '#2d1c14',
          roughness: 0.62,
          metalness: 0.03,
          bumpMap: butterBump,
          bumpScale: 0.016,
        })
        const warmCreamMat = new THREE.MeshStandardMaterial({
          color: '#462c1e',
          roughness: 0.58,
          metalness: 0.03,
          bumpMap: butterBump,
          bumpScale: 0.014,
        })
        const goldMat = new THREE.MeshStandardMaterial({
          color: '#d9a156',
          roughness: 0.2,
          metalness: 0.94,
        })

        const tier1Geo = makeBeveledCylinderGeometry(1.36, 0.78, 0.055, 128)
        const tier1 = new THREE.Mesh(tier1Geo, cocoaMat)
        tier1.position.y = -0.18
        tier1.castShadow = true
        tier1.receiveShadow = true
        stageGroup.add(tier1)

        const tier2Geo = makeBeveledCylinderGeometry(0.92, 0.66, 0.05, 128)
        const tier2 = new THREE.Mesh(tier2Geo, warmCreamMat)
        tier2.position.y = 0.52
        tier2.castShadow = true
        tier2.receiveShadow = true
        stageGroup.add(tier2)

        const band1Geo = new THREE.TorusGeometry(1.355, 0.016, 24, 128)
        const band1 = new THREE.Mesh(band1Geo, goldMat)
        band1.rotation.x = Math.PI / 2
        band1.position.y = -0.53
        stageGroup.add(band1)

        const band2Geo = new THREE.TorusGeometry(0.915, 0.015, 24, 128)
        const band2 = new THREE.Mesh(band2Geo, goldMat)
        band2.rotation.x = Math.PI / 2
        band2.position.y = 0.21
        stageGroup.add(band2)

        const band3Geo = new THREE.TorusGeometry(0.88, 0.012, 24, 128)
        const band3 = new THREE.Mesh(band3Geo, goldMat)
        band3.rotation.x = Math.PI / 2
        band3.position.y = 0.84
        stageGroup.add(band3)

        const standGeo = makeBeveledCylinderGeometry(1.56, 0.1, 0.02, 128)
        const slateMat = new THREE.MeshStandardMaterial({
          color: '#1b1816',
          roughness: 0.5,
          metalness: 0.15,
        })
        const stand = new THREE.Mesh(standGeo, slateMat)
        stand.position.y = -0.62
        stand.receiveShadow = true
        stageGroup.add(stand)

        // Festive Christmas & New Year garnish ring on tier 1 & gold starburst crown on tier 2
        const festBerryGeo = new THREE.SphereGeometry(0.045, 16, 16)
        const festBerryMat = new THREE.MeshPhysicalMaterial({
          color: '#b81d2a',
          roughness: 0.14,
          clearcoat: 1.0,
        })
        const festPineGeo = new THREE.ConeGeometry(0.04, 0.15, 6)
        const festPineMat = new THREE.MeshStandardMaterial({
          color: '#1e522d',
          roughness: 0.55,
        })
        for (let i = 0; i < 10; i++) {
          const ang = (i / 10) * Math.PI * 2
          const fb = new THREE.Mesh(festBerryGeo, festBerryMat)
          fb.position.set(Math.cos(ang) * 1.15, 0.24, Math.sin(ang) * 1.15)
          stageGroup.add(fb)

          const fp = new THREE.Mesh(festPineGeo, festPineMat)
          fp.position.set(Math.cos(ang + 0.14) * 1.13, 0.23, Math.sin(ang + 0.14) * 1.13)
          fp.rotation.z = Math.PI / 2.2
          fp.rotation.y = -ang
          stageGroup.add(fp)
        }
        const crownStarGeo = new THREE.OctahedronGeometry(0.15, 0)
        const crownStar = new THREE.Mesh(crownStarGeo, goldMat)
        crownStar.position.set(0, 1.02, 0)
        crownStar.scale.set(1, 1.4, 0.4)
        stageGroup.add(crownStar)
        const stemCrownGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.22, 16)
        const stemCrown = new THREE.Mesh(stemCrownGeo, goldMat)
        stemCrown.position.set(0, 0.9, 0)
        stageGroup.add(stemCrown)

        disposables.push(
          cocoaMat,
          warmCreamMat,
          goldMat,
          tier1Geo,
          tier2Geo,
          band1Geo,
          band2Geo,
          band3Geo,
          standGeo,
          slateMat,
          festBerryGeo,
          festBerryMat,
          festPineGeo,
          festPineMat,
          crownStarGeo,
          stemCrownGeo
        )
      } else {
        const haloGeo = new THREE.PlaneGeometry(16, 10)
        const haloMat = new THREE.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          uniforms: {
            uGlow: { value: 0.45 },
          },
          vertexShader: `
            varying vec2 vUv;
            void main() {
              vUv = uv;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `,
          fragmentShader: `
            uniform float uGlow;
            varying vec2 vUv;
            float hash(vec2 p) {
              return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
            }
            void main() {
              vec2 d = (vUv - vec2(0.5, 0.52)) * vec2(1.45, 1.0);
              float r = length(d);
              float bloom = exp(-r * r * 5.2) * uGlow;
              vec3 bg = vec3(0.1020, 0.0431, 0.1176);
              vec3 magenta = vec3(0.7600, 0.2500, 0.6800);
              vec3 gold = vec3(0.9490, 0.7216, 0.3412);
              vec3 col = bg + mix(magenta, gold, 0.62) * bloom * 0.48;
              float dither = (hash(gl_FragCoord.xy) - 0.5) / 255.0;
              gl_FragColor = vec4(col + dither, 1.0);
            }
          `,
        })
        const halo = new THREE.Mesh(haloGeo, haloMat)
        halo.position.set(0, 0.1, -2.5)
        stageGroup.add(halo)
        disposables.push(haloGeo, haloMat)
      }

      const clamp01 = (v: number) => Math.max(0, Math.min(1, v))
      const smooth = (e0: number, e1: number, x: number) => {
        const t = clamp01((x - e0) / (e1 - e0))
        return t * t * (3 - 2 * t)
      }

      const renderFrame = () => {
        const p = progressRef.current
        const ent = entranceRef.current
        const ease = 0.5 - 0.5 * Math.cos(Math.PI * p)
        const cw = container.clientWidth || window.innerWidth
        const ch = Math.max(container.clientHeight || window.innerHeight, 1)
        const aspect = cw / ch
        const isMob = cw < 768

        if (mode === 'hero' && heroBoxRoot && heroLidPivot && heroCakeGroup) {
          // 1. Box starts visibly near top of frame on site open and glides smoothly down onto petals
          const dropY = (1 - ent) * 0.85 + (1 - smooth(0.0, 0.35, p)) * 0.42 - smooth(0.0, 0.35, p) * 0.16
          const boxScale = isMob ? Math.max(0.58, Math.min(0.88, aspect * 1.15)) : 1.0
          heroBoxRoot.scale.setScalar(boxScale)
          heroBoxRoot.position.y = dropY + (isMob ? 0.3 : 0)
          heroBoxRoot.rotation.y = -0.44 + ease * 0.24
          // Steep downward pitch toward viewer (~80% face-on view of lid, easing slightly as lid opens)
          heroBoxRoot.rotation.x = 0.48 - smooth(0.22, 0.78, p) * 0.2

          // 2. Lid hinges open smoothly backward/upward as you scroll (0.16 -> 0.78)
          const openProg = smooth(0.16, 0.78, p)
          heroLidPivot.rotation.x = -openProg * Math.PI * 0.62

          // 3. Chocolate & caramel cake inside rises up into the warm spotlight
          const cakeRise = smooth(0.36, 0.92, p)
          heroCakeGroup.position.y = -0.08 + cakeRise * 0.38
          heroCakeGroup.rotation.y = cakeRise * 0.45
          if (heroCakeSpot) {
            heroCakeSpot.intensity = openProg * 28
          }

          const heroCamZ = (5.25 - ease * 0.85) + (isMob ? (1 - Math.min(1, aspect)) * 1.1 : 0)
          camera.position.set(0, 2.85 - ease * 0.4, heroCamZ)
          camera.lookAt(0, 0.02 + cakeRise * 0.12, 0)
        } else if (mode === 'scene2') {
          const mobScale = isMob ? Math.max(0.46, Math.min(0.64, aspect * 0.95)) : 1.0
          stageGroup.scale.setScalar(mobScale)
          stageGroup.position.set(isMob ? 0 : 0.72, isMob ? 0.56 : 0.05, 0)
          const zBack = isMob ? (1 - Math.min(1, aspect)) * 1.25 : 0
          camera.position.set(
            (isMob ? 0.2 : 0.45) - ease * 0.35,
            (isMob ? 1.05 : 0.95) - ease * 0.18,
            4.15 - ease * 0.45 + zBack
          )
          camera.lookAt(isMob ? 0 : 0.45, isMob ? 0.18 : 0.0, 0)
          stageGroup.rotation.y = 0.65 + ease * 0.45
          keyLight.position.set(2.5 - ease * 1.8, 4.0, 4.2)
        } else if (mode === 'scene3') {
          const mobScale = isMob ? Math.max(0.46, Math.min(0.64, aspect * 0.95)) : 1.0
          stageGroup.scale.setScalar(mobScale)
          stageGroup.position.set(isMob ? 0 : -0.68, isMob ? 0.54 : -0.04, 0)
          const zBack = isMob ? (1 - Math.min(1, aspect)) * 1.35 : 0
          camera.position.set(
            (isMob ? -0.1 : -0.35) + ease * 0.35,
            (isMob ? 1.02 : 0.92) + ease * 0.28,
            4.55 - ease * 0.55 + zBack
          )
          camera.lookAt(isMob ? 0 : -0.4, isMob ? 0.2 : 0.06, 0)
          stageGroup.rotation.y = 0.35 - ease * 0.55
          keyLight.position.set(-2.6 + ease * 2.2, 5.0, 4.0)
        } else {
          camera.position.set(0, 0, 5)
          camera.lookAt(0, 0, 0)
          const haloMesh = stageGroup.children[0] as THREE.Mesh | undefined
          if (haloMesh && haloMesh.material instanceof THREE.ShaderMaterial) {
            haloMesh.material.uniforms.uGlow.value = 0.32 + ease * 0.42
          }
        }

        renderer.render(scene, camera)
      }

      renderTriggerRef.current = renderFrame
      renderFrame()

      const onResize = () => {
        const w = container.clientWidth || window.innerWidth
        const h = Math.max(container.clientHeight || window.innerHeight, 1)
        camera.aspect = w / h
        camera.updateProjectionMatrix()
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
        renderer.setSize(w, h)
        renderFrame()
      }

      const observer = new ResizeObserver(onResize)
      observer.observe(container)

      return () => {
        renderTriggerRef.current = null
        observer.disconnect()
        disposables.forEach((d) => d.dispose())
        renderer.dispose()
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement)
        }
      }
    }, [mode, transparent])

    return (
      <div
        ref={mountRef}
        aria-hidden="true"
        className={`h-full w-full ${className}`}
      />
    )
  }
)
