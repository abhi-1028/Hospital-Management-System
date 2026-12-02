import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

export function HeroMedicalScene() {
  const mountRef = useRef<HTMLDivElement>(null)
  const [webglReady, setWebglReady] = useState(true)

  useEffect(() => {
    const container = mountRef.current
    if (!container) return

    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
    } catch {
      setWebglReady(false)
      return
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setClearColor(0x000000, 0)
    container.innerHTML = ''
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100)
    camera.position.set(0, 0, 11.5)

    // Lighting tailored for sterile glass, teal & violet medical ambiance
    scene.add(new THREE.AmbientLight(0xe0f2fe, 0.85))
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.5)
    keyLight.position.set(4, 6, 8)
    scene.add(keyLight)

    const tealLight = new THREE.PointLight(0x14b8a6, 55, 35)
    tealLight.position.set(5, -3, 5)
    scene.add(tealLight)

    const violetLight = new THREE.PointLight(0x8b5cf6, 50, 35)
    violetLight.position.set(-5, 4, 5)
    scene.add(violetLight)

    const coralLight = new THREE.PointLight(0xf43f5e, 35, 30)
    coralLight.position.set(0, 5, -3)
    scene.add(coralLight)

    const root = new THREE.Group()
    scene.add(root)

    // 1. Sculpted Glass-Crystal Medical Cross
    const shape = new THREE.Shape()
    const a = 0.56
    const b = 1.65
    shape.moveTo(-a, b)
    shape.lineTo(a, b)
    shape.lineTo(a, a)
    shape.lineTo(b, a)
    shape.lineTo(b, -a)
    shape.lineTo(a, -a)
    shape.lineTo(a, -b)
    shape.lineTo(-a, -b)
    shape.lineTo(-a, -a)
    shape.lineTo(-b, -a)
    shape.lineTo(-b, a)
    shape.lineTo(-a, a)
    shape.closePath()

    const crossGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.58,
      bevelEnabled: true,
      bevelSegments: 5,
      bevelSize: 0.14,
      bevelThickness: 0.14,
    })
    crossGeo.center()
    const crossMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      metalness: 0.08,
      roughness: 0.14,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
      emissive: 0x0d9488,
      emissiveIntensity: 0.25,
    })
    const crossMesh = new THREE.Mesh(crossGeo, crossMat)
    root.add(crossMesh)

    // 2. Pulsing Cardiac Telemetry Rings
    const ringGeo1 = new THREE.TorusGeometry(2.65, 0.032, 14, 128)
    const ringMat1 = new THREE.MeshBasicMaterial({ color: 0x14b8a6, transparent: true, opacity: 0.65 })
    const ring1 = new THREE.Mesh(ringGeo1, ringMat1)
    ring1.rotation.x = Math.PI / 3.2
    root.add(ring1)

    const ringGeo2 = new THREE.TorusGeometry(3.25, 0.025, 14, 128)
    const ringMat2 = new THREE.MeshBasicMaterial({ color: 0x8b5cf6, transparent: true, opacity: 0.45 })
    const ring2 = new THREE.Mesh(ringGeo2, ringMat2)
    ring2.rotation.y = Math.PI / 3.5
    root.add(ring2)

    // 3. Double-Helix DNA Strand orbiting gently on the right flank
    const dnaGroup = new THREE.Group()
    dnaGroup.position.set(3.4, 0, -1.2)
    dnaGroup.rotation.z = 0.25
    const nodeGeo = new THREE.SphereGeometry(0.11, 14, 14)
    const matA = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.4, roughness: 0.25 })
    const matB = new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xe11d48, emissiveIntensity: 0.4, roughness: 0.25 })
    const rungMat = new THREE.MeshBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.45 })

    for (let i = -8; i <= 8; i++) {
      const y = i * 0.34
      const angle = i * 0.55
      const r = 0.65
      const x1 = Math.cos(angle) * r
      const z1 = Math.sin(angle) * r
      const x2 = Math.cos(angle + Math.PI) * r
      const z2 = Math.sin(angle + Math.PI) * r

      const s1 = new THREE.Mesh(nodeGeo, matA)
      s1.position.set(x1, y, z1)
      dnaGroup.add(s1)

      const s2 = new THREE.Mesh(nodeGeo, matB)
      s2.position.set(x2, y, z2)
      dnaGroup.add(s2)

      const rungGeo = new THREE.CylinderGeometry(0.022, 0.022, r * 2, 6)
      const rung = new THREE.Mesh(rungGeo, rungMat)
      rung.position.set(0, y, 0)
      rung.rotation.z = Math.PI / 2
      rung.rotation.y = -angle
      dnaGroup.add(rung)
    }
    root.add(dnaGroup)

    // 4. Floating Two-Tone Pharmaceutical Capsules
    const capsules: Array<{ mesh: THREE.Group; base: THREE.Vector3; speed: number; phase: number }> = []
    const createCapsule = (c1: number, c2: number, pos: [number, number, number], scale: number) => {
      const g = new THREE.Group()
      const capGeo = new THREE.CapsuleGeometry(0.24 * scale, 0.28 * scale, 10, 18)
      const topHalf = new THREE.Mesh(
        capGeo,
        new THREE.MeshPhysicalMaterial({ color: c1, roughness: 0.18, clearcoat: 1, metalness: 0.05 })
      )
      topHalf.position.y = 0.14 * scale
      const botHalf = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.235 * scale, 0.26 * scale, 10, 18),
        new THREE.MeshPhysicalMaterial({ color: c2, roughness: 0.22, clearcoat: 0.8 })
      )
      botHalf.position.y = -0.14 * scale
      g.add(topHalf, botHalf)
      g.position.set(...pos)
      root.add(g)
      capsules.push({ mesh: g, base: new THREE.Vector3(...pos), speed: 0.8 + Math.random() * 0.6, phase: Math.random() * Math.PI * 2 })
    }

    createCapsule(0x14b8a6, 0xffffff, [-3.3, 1.9, 0.6], 1.1)
    createCapsule(0xf43f5e, 0xfde047, [-2.9, -2.0, 1.1], 0.9)
    createCapsule(0x6366f1, 0x38bdf8, [2.7, -2.1, 1.4], 0.95)
    createCapsule(0x10b981, 0xffffff, [2.4, 2.3, 0.4], 0.85)

    // 5. Red Blood Cell & Molecular Particles
    const particleCount = 48
    const particleGeo = new THREE.TorusGeometry(0.09, 0.045, 8, 16)
    const particleMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.35, transparent: true, opacity: 0.72 })
    const cells: Array<{ mesh: THREE.Mesh; base: THREE.Vector3; phase: number }> = []
    for (let i = 0; i < particleCount; i++) {
      const m = new THREE.Mesh(particleGeo, particleMat)
      const base = new THREE.Vector3((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 7, (Math.random() - 0.5) * 5 - 1)
      m.position.copy(base)
      m.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0)
      scene.add(m)
      cells.push({ mesh: m, base, phase: Math.random() * Math.PI * 2 })
    }

    let pointerX = 0
    let pointerY = 0
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect()
      pointerX = ((e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 2
      pointerY = ((e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 2
    }
    window.addEventListener('pointermove', onPointerMove)

    const resize = () => {
      const w = container.clientWidth || 480
      const h = container.clientHeight || 420
      renderer.setSize(w, h)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }
    resize()
    window.addEventListener('resize', resize)

    let raf = 0
    const clock = new THREE.Clock()

    const animate = () => {
      const t = clock.getElapsedTime()
      if (!reduceMotion) {
        // Subtle cardiac lub-dub pulse on cross & inner ring
        const beat = Math.pow(Math.max(0, Math.sin(t * 2.4)), 6) * 0.08 + Math.pow(Math.max(0, Math.sin(t * 2.4 - 0.45)), 8) * 0.05
        crossMesh.scale.setScalar(1 + beat)
        crossMesh.rotation.y = Math.sin(t * 0.5) * 0.28 + pointerX * 0.25
        crossMesh.rotation.x = Math.cos(t * 0.4) * 0.14 - pointerY * 0.18

        ring1.rotation.z = t * 0.35
        ring1.scale.setScalar(1 + beat * 0.5)
        ring2.rotation.z = -t * 0.25
        ring2.rotation.x = Math.sin(t * 0.3) * 0.4 + 0.5

        dnaGroup.rotation.y = t * 0.7
        dnaGroup.position.y = Math.sin(t * 0.9) * 0.25

        for (const c of capsules) {
          c.mesh.position.y = c.base.y + Math.sin(t * c.speed + c.phase) * 0.28
          c.mesh.rotation.x = t * 0.55 + c.phase
          c.mesh.rotation.z = t * 0.4 + c.phase
        }

        for (const cell of cells) {
          cell.mesh.position.y = cell.base.y + Math.sin(t * 0.8 + cell.phase) * 0.2
          cell.mesh.rotation.x += 0.008
          cell.mesh.rotation.y += 0.01
        }
      }
      renderer.render(scene, camera)
      raf = requestAnimationFrame(animate)
    }
    animate()

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('resize', resize)
      renderer.dispose()
    }
  }, [])

  if (!webglReady) {
    return (
      <div className="relative h-[380px] w-full flex items-center justify-center rounded-3xl glass-panel">
        <div className="w-28 h-28 rounded-3xl bg-gradient-to-br from-teal-500 to-violet-600 flex items-center justify-center text-white text-5xl shadow-2xl animate-pulse">
          ✚
        </div>
      </div>
    )
  }

  return (
    <div className="relative w-full h-[380px] md:h-[440px]">
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" aria-hidden="true" />
    </div>
  )
}
