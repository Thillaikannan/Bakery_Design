import { useEffect, useRef } from 'react'
import * as THREE from 'three'

interface AtmosphereStageProps {
  scrollProgressRef: React.MutableRefObject<number>
  scrollVelocityRef: React.MutableRefObject<number>
}

export function AtmosphereStage({
  scrollProgressRef,
  scrollVelocityRef,
}: AtmosphereStageProps) {
  const mountRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const container = mountRef.current
    if (!container) return

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(
      45,
      window.innerWidth / Math.max(window.innerHeight, 1),
      0.1,
      50
    )
    camera.position.set(0, 0, 8)

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75))
    renderer.setSize(window.innerWidth, window.innerHeight)
    renderer.setClearColor(0x000000, 0)
    container.appendChild(renderer.domElement)

    // Microscopic floating amber/ivory particulate dust suspended in studio light
    const isMobile = window.innerWidth < 768
    const count = isMobile ? 55 : 110
    const positions = new Float32Array(count * 3)
    const scales = new Float32Array(count)
    const phases = new Float32Array(count)

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 14
      positions[i * 3 + 1] = (Math.random() - 0.5) * 10
      positions[i * 3 + 2] = (Math.random() - 0.5) * 6 - 1
      scales[i] = 0.4 + Math.random() * 1.4
      phases[i] = Math.random() * Math.PI * 2
    }

    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geometry.setAttribute('aScale', new THREE.BufferAttribute(scales, 1))
    geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1))

    const uniforms = {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uVelocity: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 1.75) },
      uColorA: { value: new THREE.Color('#F2B857') },
      uColorB: { value: new THREE.Color('#FDF8F2') },
    }

    const material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms,
      vertexShader: `
        attribute float aScale;
        attribute float aPhase;
        uniform float uTime;
        uniform float uScroll;
        uniform float uVelocity;
        uniform float uPixelRatio;
        varying float vAlpha;
        varying float vMix;

        void main() {
          vec3 pos = position;
          float drift = uTime * 0.16 + aPhase;
          float isSnow = step(0.45, fract(aPhase * 0.713));
          float dir = mix(1.0, -1.0, isSnow);
          pos.y = mod(position.y + dir * (uTime * 0.16) + uScroll * 8.0 + 5.0, 10.0) - 5.0;
          pos.x += sin(drift * 0.85) * 0.22;
          pos.z += cos(drift * 0.65) * 0.15;

          vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
          gl_Position = projectionMatrix * mvPosition;

          float baseSize = (18.0 * aScale + abs(uVelocity) * 2.5) * uPixelRatio;
          gl_PointSize = clamp(baseSize * (1.0 / -mvPosition.z), 1.5, 20.0);

          float edgeFade = smoothstep(-5.0, -3.2, pos.y) * (1.0 - smoothstep(3.2, 5.0, pos.y));
          vAlpha = edgeFade * (0.22 + 0.18 * sin(drift * 1.4));
          vMix = isSnow;
        }
      `,
      fragmentShader: `
        uniform vec3 uColorA;
        uniform vec3 uColorB;
        varying float vAlpha;
        varying float vMix;

        void main() {
          float dist = length(gl_PointCoord - vec2(0.5));
          if (dist > 0.5) discard;
          float soft = pow(1.0 - dist * 2.0, 2.1);
          vec3 col = mix(uColorA, uColorB, vMix * 0.75);
          gl_FragColor = vec4(col, soft * vAlpha);
        }
      `,
    })

    const points = new THREE.Points(geometry, material)
    scene.add(points)

    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 }
    const onPointerMove = (e: PointerEvent) => {
      pointer.targetX = (e.clientX / window.innerWidth - 0.5) * 0.45
      pointer.targetY = -(e.clientY / window.innerHeight - 0.5) * 0.3
    }
    window.addEventListener('pointermove', onPointerMove, { passive: true })

    const onResize = () => {
      const w = window.innerWidth
      const h = Math.max(window.innerHeight, 1)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
      const pr = Math.min(window.devicePixelRatio || 1, 1.75)
      renderer.setPixelRatio(pr)
      uniforms.uPixelRatio.value = pr
    }
    window.addEventListener('resize', onResize)

    let rafId = 0
    const clock = new THREE.Clock()

    const animate = () => {
      rafId = window.requestAnimationFrame(animate)
      const elapsed = prefersReducedMotion ? 0 : clock.getElapsedTime()

      pointer.x += (pointer.targetX - pointer.x) * 0.04
      pointer.y += (pointer.targetY - pointer.y) * 0.04

      camera.position.x = pointer.x
      camera.position.y = pointer.y
      camera.lookAt(0, 0, 0)

      uniforms.uTime.value = elapsed
      uniforms.uScroll.value = scrollProgressRef.current
      uniforms.uVelocity.value +=
        (scrollVelocityRef.current - uniforms.uVelocity.value) * 0.1

      renderer.render(scene, camera)
    }

    animate()

    return () => {
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('resize', onResize)
      geometry.dispose()
      material.dispose()
      renderer.dispose()
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [scrollProgressRef, scrollVelocityRef])

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-15 opacity-85"
    />
  )
}
