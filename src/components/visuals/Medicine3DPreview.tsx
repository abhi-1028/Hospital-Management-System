import { useEffect, useRef } from 'react'
import * as THREE from 'three'

interface Medicine3DPreviewProps {
  form: string
  category: string
  name: string
  moleculeHint?: string
}

const CATEGORY_COLORS: Record<string, [number, number]> = {
  Antibiotic: [0x0ea5e9, 0xf8fafc],
  Analgesic: [0xf43f5e, 0xfde047],
  Cardiac: [0xef4444, 0xffffff],
  Antidiabetic: [0x8b5cf6, 0x38bdf8],
  Antacid: [0x14b8a6, 0xf8fafc],
  Respiratory: [0x10b981, 0xa7f3d0],
  Neurological: [0x6366f1, 0xf472b6],
  'IV Fluid': [0x38bdf8, 0xe0f2fe],
}

export function Medicine3DPreview({ form, category, name, moleculeHint }: Medicine3DPreviewProps) {
  const hostRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    } catch {
      return
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setClearColor(0x000000, 0)
    host.innerHTML = ''
    host.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 50)
    camera.position.set(0, 0.2, 5.4)

    scene.add(new THREE.AmbientLight(0xffffff, 0.9))
    const key = new THREE.DirectionalLight(0xffffff, 1.5)
    key.position.set(3, 5, 5)
    scene.add(key)
    const rim = new THREE.PointLight(0x14b8a6, 25, 20)
    rim.position.set(-4, -2, 3)
    scene.add(rim)

    const [colA, colB] = CATEGORY_COLORS[category] || [0x14b8a6, 0xffffff]
    const group = new THREE.Group()
    scene.add(group)

    const matA = new THREE.MeshPhysicalMaterial({ color: colA, roughness: 0.16, clearcoat: 1, metalness: 0.05 })
    const matB = new THREE.MeshPhysicalMaterial({ color: colB, roughness: 0.2, clearcoat: 0.9 })

    if (form === 'Tablet') {
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 0.38, 40), matA)
      disc.rotation.x = Math.PI / 2.6
      const score = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.07, 0.41), matB)
      score.rotation.x = Math.PI / 2.6
      group.add(disc, score)
    } else if (form === 'Injection' || form === 'IV Fluid') {
      const body = new THREE.Mesh(
        new THREE.CylinderGeometry(0.68, 0.68, 1.9, 32),
        new THREE.MeshPhysicalMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.55, roughness: 0.08, clearcoat: 1 })
      )
      const liquid = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 1.25, 28), matA)
      liquid.position.y = -0.22
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.35, 24), matB)
      cap.position.y = 1.1
      group.add(body, liquid, cap)
    } else if (form === 'Inhaler') {
      const boot = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.65, 0.72), matA)
      const nozzle = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.55, 0.72), matB)
      nozzle.position.set(0.45, -0.55, 0)
      const canister = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 1.4, 24), new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.8, roughness: 0.2 }))
      canister.position.y = 0.55
      group.add(boot, nozzle, canister)
    } else {
      // Capsule / default
      const top = new THREE.Mesh(new THREE.CapsuleGeometry(0.58, 0.72, 12, 24), matA)
      top.position.y = 0.38
      const bot = new THREE.Mesh(new THREE.CapsuleGeometry(0.56, 0.68, 12, 24), matB)
      bot.position.y = -0.38
      group.add(top, bot)
    }

    // Orbiting molecular bond lattice
    const orbitGroup = new THREE.Group()
    const atomGeo = new THREE.SphereGeometry(0.11, 14, 14)
    const atomMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.5 })
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2
      const atom = new THREE.Mesh(atomGeo, atomMat)
      atom.position.set(Math.cos(ang) * 1.7, Math.sin(ang * 2) * 0.45, Math.sin(ang) * 1.7)
      orbitGroup.add(atom)
    }
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.7, 0.015, 8, 64),
      new THREE.MeshBasicMaterial({ color: 0x14b8a6, transparent: true, opacity: 0.45 })
    )
    ring.rotation.x = Math.PI / 2.4
    orbitGroup.add(ring)
    scene.add(orbitGroup)

    const resize = () => {
      const w = host.clientWidth || 240
      const h = host.clientHeight || 220
      renderer.setSize(w, h)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }
    resize()

    let raf = 0
    const clock = new THREE.Clock()
    const animate = () => {
      const t = clock.getElapsedTime()
      group.rotation.y = t * 0.9
      group.rotation.z = Math.sin(t * 0.7) * 0.25 + 0.35
      orbitGroup.rotation.y = -t * 0.6
      orbitGroup.rotation.x = Math.sin(t * 0.5) * 0.25
      renderer.render(scene, camera)
      raf = requestAnimationFrame(animate)
    }
    animate()

    return () => {
      cancelAnimationFrame(raf)
      renderer.dispose()
    }
  }, [form, category, name])

  return (
    <div className="relative rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-teal-950 border border-teal-500/25 p-3 overflow-hidden">
      <div ref={hostRef} className="w-full h-[180px]" />
      <div className="mt-1 flex items-center justify-between text-xs text-slate-300">
        <span className="font-semibold truncate">{name}</span>
        {moleculeHint && (
          <span className="font-mono text-[11px] px-2 py-0.5 rounded-full bg-teal-500/15 text-teal-300 border border-teal-500/30">
            {moleculeHint}
          </span>
        )}
      </div>
    </div>
  )
}
