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
}

interface CakeStageCanvasProps {
  mode: CakeSceneMode
  className?: string
}

function createStudioEnvMap(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer)
  const envScene = new THREE.Scene()
  envScene.background = new THREE.Color('#120D0A')

  // Warm overhead softbox + two crisp vertical studio strip lights
  const stripMatWarm = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.8, 2.0, 1.25) })
  const stripMatSoft = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 1.6, 1.35) })
  const stripMatGold = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.45, 0.55) })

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
  const size = 512
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#999999'
  ctx.fillRect(0, 0, size, size)

  // Fine organic crumb pores
  for (let i = 0; i < 4200; i++) {
    const x = (Math.sin(i * 12.9898) * 43758.5453) % 1
    const y = (Math.sin(i * 78.233) * 19341.123) % 1
    const px = Math.abs(x) * size
    const py = Math.abs(y) * size
    const r = 0.7 + (i % 5) * 0.45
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
  const size = 512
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

    const normY = (y + height * 0.5) / height // 0 bottom .. 1 top
    const bottomDrop = (1 - normY) * Math.pow(Math.max(0, dripProfile), 1.45) * 0.52
    const newY = y - bottomDrop
    // Slight meniscus bulge at the bottom edge of each caramel drip
    const tipMask = Math.exp(-Math.pow((normY - 0.08) / 0.1, 2))
    const scaleR = 1 + tipMask * 0.012
    pos.setXYZ(i, x * scaleR, newY, z * scaleR)
  }
  geom.computeVertexNormals()
  return geom
}

export const CakeStageCanvas = forwardRef<CakeStageHandle, CakeStageCanvasProps>(
  function CakeStageCanvas({ mode, className = '' }, ref) {
    const mountRef = useRef<HTMLDivElement | null>(null)
    const progressRef = useRef(0)
    const renderTriggerRef = useRef<(() => void) | null>(null)

    useImperativeHandle(ref, () => ({
      setProgress(p: number) {
        const clamped = Math.max(0, Math.min(1, p))
        if (Math.abs(clamped - progressRef.current) > 0.0005) {
          progressRef.current = clamped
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
        alpha: false,
        powerPreference: 'high-performance',
      })
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
      renderer.setSize(width, height)
      renderer.toneMapping = THREE.ACESFilmicToneMapping
      renderer.toneMappingExposure = 1.18
      renderer.shadowMap.enabled = true
      renderer.shadowMap.type = THREE.PCFSoftShadowMap
      container.appendChild(renderer.domElement)

      const scene = new THREE.Scene()
      scene.background = new THREE.Color('#120D0A')
      scene.fog = new THREE.FogExp2('#120D0A', 0.085)

      const envTex = createStudioEnvMap(renderer)
      scene.environment = envTex

      const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40)

      // Studio lighting setup
      const ambient = new THREE.AmbientLight('#F6F0E4', 0.42)
      scene.add(ambient)

      const keyLight = new THREE.SpotLight('#FFE8C8', 58, 18, Math.PI / 4.2, 0.55, 1.4)
      keyLight.position.set(-3.2, 5.2, 3.8)
      keyLight.castShadow = true
      keyLight.shadow.mapSize.set(1024, 1024)
      keyLight.shadow.bias = -0.0005
      scene.add(keyLight)

      const rimLight = new THREE.PointLight('#D49B54', 36, 14, 1.5)
      rimLight.position.set(3.4, 2.4, -3.2)
      scene.add(rimLight)

      const fillLight = new THREE.DirectionalLight('#F6F0E4', 0.55)
      fillLight.position.set(3.0, 2.0, 4.0)
      scene.add(fillLight)

      const stageGroup = new THREE.Group()
      scene.add(stageGroup)

      const disposables: Array<{ dispose: () => void }> = [envTex]

      // Matte studio floor
      const floorGeo = new THREE.PlaneGeometry(24, 24)
      const floorMat = new THREE.MeshStandardMaterial({
        color: '#120D0A',
        roughness: 0.72,
        metalness: 0.08,
      })
      const floor = new THREE.Mesh(floorGeo, floorMat)
      floor.rotation.x = -Math.PI / 2
      floor.position.y = -1.05
      floor.receiveShadow = true
      scene.add(floor)
      disposables.push(floorGeo, floorMat)

      if (mode === 'hero') {
        // Dark Chocolate Mirror-Glaze Cake + Glossy Caramel Drip + Gold Leaf + Pedestal
        const cakeGeo = makeBeveledCylinderGeometry(1.18, 0.96, 0.09, 128)
        const ganacheMat = new THREE.MeshPhysicalMaterial({
          color: '#1f110b',
          roughness: 0.14,
          metalness: 0.04,
          clearcoat: 1.0,
          clearcoatRoughness: 0.05,
          reflectivity: 0.95,
        })
        const cake = new THREE.Mesh(cakeGeo, ganacheMat)
        cake.position.y = 0.06
        cake.castShadow = true
        cake.receiveShadow = true
        stageGroup.add(cake)
        disposables.push(cakeGeo, ganacheMat)

        // Caramel top crown disc + drip collar
        const topCaramelGeo = new THREE.CylinderGeometry(1.11, 1.18, 0.045, 128)
        const caramelMat = new THREE.MeshPhysicalMaterial({
          color: '#b8621c',
          roughness: 0.08,
          metalness: 0.02,
          clearcoat: 1.0,
          clearcoatRoughness: 0.03,
          ior: 1.52,
        })
        const topCaramel = new THREE.Mesh(topCaramelGeo, caramelMat)
        topCaramel.position.y = 0.53
        topCaramel.castShadow = true
        stageGroup.add(topCaramel)

        const dripGeo = makeCaramelDripGeometry(1.18, 0.42)
        const drip = new THREE.Mesh(dripGeo, caramelMat)
        drip.position.y = 0.34
        drip.castShadow = true
        stageGroup.add(drip)
        disposables.push(topCaramelGeo, dripGeo, caramelMat)

        // Delicate gold-leaf shards on cake crown
        const goldLeafGeo = new THREE.BoxGeometry(0.11, 0.015, 0.07)
        const goldMat = new THREE.MeshStandardMaterial({
          color: '#e0ae63',
          roughness: 0.22,
          metalness: 0.94,
        })
        const shardPositions: Array<[number, number, number, number]> = [
          [-0.22, 0.565, 0.18, 0.4],
          [0.18, 0.565, -0.14, 1.1],
          [0.05, 0.565, 0.32, 2.2],
          [-0.36, 0.565, -0.24, 0.8],
        ]
        shardPositions.forEach(([sx, sy, sz, rotY]) => {
          const shard = new THREE.Mesh(goldLeafGeo, goldMat)
          shard.position.set(sx, sy, sz)
          shard.rotation.y = rotY
          stageGroup.add(shard)
        })

        // Dark slate & brushed gold pedestal
        const standTopGeo = makeBeveledCylinderGeometry(1.42, 0.1, 0.02, 128)
        const slateMat = new THREE.MeshStandardMaterial({
          color: '#1b1816',
          roughness: 0.52,
          metalness: 0.15,
        })
        const standTop = new THREE.Mesh(standTopGeo, slateMat)
        standTop.position.y = -0.47
        standTop.castShadow = true
        standTop.receiveShadow = true
        stageGroup.add(standTop)

        const rimGeo = new THREE.TorusGeometry(1.41, 0.014, 24, 128)
        const rim = new THREE.Mesh(rimGeo, goldMat)
        rim.rotation.x = Math.PI / 2
        rim.position.y = -0.43
        stageGroup.add(rim)

        const stemGeo = new THREE.CylinderGeometry(0.26, 0.44, 0.55, 64)
        const stem = new THREE.Mesh(stemGeo, slateMat)
        stem.position.y = -0.78
        stem.castShadow = true
        stageGroup.add(stem)
        disposables.push(goldLeafGeo, goldMat, standTopGeo, slateMat, rimGeo, stemGeo)
      } else if (mode === 'scene2') {
        // Macro 5-Layer Celebration Cake Slice Cross-Section
        const spongeBump = createSpongeBumpTexture()
        disposables.push(spongeBump)

        const layerSpecs: Array<{
          h: number
          color: string
          roughness: number
          clearcoat?: number
          bump?: THREE.Texture
        }> = [
          { h: 0.14, color: '#1b0f0a', roughness: 0.1, clearcoat: 1.0 },     // Top Dark Chocolate Glaze
          { h: 0.18, color: '#efe4d4', roughness: 0.55 },                      // Whipped Vanilla Cream
          { h: 0.28, color: '#bc7b38', roughness: 0.88, bump: spongeBump },    // Honey Sponge
          { h: 0.12, color: '#422414', roughness: 0.42 },                      // Roasted Nut Crunch
          { h: 0.28, color: '#b47232', roughness: 0.88, bump: spongeBump },    // Honey Sponge
          { h: 0.16, color: '#21120c', roughness: 0.25, clearcoat: 0.65 },     // Rich Fudge Base
        ]

        const radius = 1.65
        const totalH = layerSpecs.reduce((s, l) => s + l.h, 0)
        let cursorY = totalH * 0.5

        layerSpecs.forEach((spec, idx) => {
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

          // Add inner cut faces for the slice wedge so macro layers look crisp & solid
          if (idx === 0 || true) {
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
          }

          cursorY -= spec.h
        })

        // Outer chocolate glaze shell along the curved exterior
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
        // Sculpted Two-Tier Cocoa Buttercream Celebration Cake + Gold Bands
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
          slateMat
        )
      } else {
        // Section 4 Reveal: Pure floating-point WebGL smooth radial studio halo (zero 8-bit banding!)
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
              vec3 bg = vec3(0.0706, 0.0510, 0.0392);
              vec3 gold = vec3(0.8314, 0.6078, 0.3294);
              vec3 col = bg + gold * bloom * 0.48;
              // Micro triangular dither eliminates 8-bit gradient banding completely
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

      const renderFrame = () => {
        const p = progressRef.current
        const ease = 0.5 - 0.5 * Math.cos(Math.PI * p)

        if (mode === 'hero') {
          camera.position.set(
            (ease - 0.5) * 0.45,
            1.42 - ease * 0.36,
            4.55 - ease * 0.72
          )
          camera.lookAt(0, 0.05, 0)
          stageGroup.rotation.y = -0.35 + ease * 0.65
          keyLight.position.set(-3.2 + ease * 2.0, 5.2, 3.8)
        } else if (mode === 'scene2') {
          // Crisp macro view showcasing the 5 sponge/ganache/cream layers
          camera.position.set(
            1.65 - ease * 0.65,
            0.35 - ease * 0.18,
            2.35 - ease * 0.35
          )
          camera.lookAt(0.15, -0.02, 0.15)
          stageGroup.rotation.y = 0.52 + ease * 0.38
          keyLight.position.set(2.5 - ease * 2.2, 3.2, 3.6)
        } else if (mode === 'scene3') {
          camera.position.set(
            -1.05 + ease * 0.55,
            0.78 + ease * 0.42,
            4.65 - ease * 0.65
          )
          camera.lookAt(-0.18, 0.08, 0)
          stageGroup.rotation.y = 0.35 - ease * 0.55
          keyLight.position.set(-2.6 + ease * 2.4, 5.0, 3.4)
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
    }, [mode])

    return (
      <div
        ref={mountRef}
        aria-hidden="true"
        className={`h-full w-full ${className}`}
      />
    )
  }
)
