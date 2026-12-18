import { useEffect, useRef, useState, type PointerEvent } from 'react'
import * as THREE from 'three'

type Props = {
  title?: string
  onExit: () => void
  onObservatory: () => void
  onLookChange: (next: { yaw: number; pitch: number }) => void
}

export function AstralRealm({ title = 'THE GOLDEN QUIET', onExit, onObservatory, onLookChange }: Props) {
  const host = useRef<HTMLDivElement>(null)
  const [keptLight, setKeptLight] = useState(false)
  const look = useRef({ yaw: 0, pitch: 0 })
  const drag = useRef<{ id: number; x: number; y: number } | null>(null)

  useEffect(() => {
    const el = host.current
    if (!el) return
    const scene = new THREE.Scene()
    scene.background = new THREE.Color('#080914')
    scene.fog = new THREE.FogExp2('#100d19', 0.0018)
    const camera = new THREE.PerspectiveCamera(58, 1, 0.1, 1200)
    camera.position.set(0, 5, 22)
    const renderer = new THREE.WebGLRenderer({ antialias: window.innerWidth > 700, alpha: false })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6))
    renderer.setSize(el.clientWidth, el.clientHeight)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.38
    renderer.outputColorSpace = THREE.SRGBColorSpace
    el.appendChild(renderer.domElement)

    scene.add(new THREE.HemisphereLight('#ffe8bd', '#21162b', 1.35))
    const key = new THREE.PointLight('#ffd58b', 95, 180, 1.55)
    key.position.set(0, 15, 4)
    scene.add(key)
    const rim = new THREE.PointLight('#b9a4ff', 55, 150, 1.8)
    rim.position.set(-28, 9, -28)
    scene.add(rim)
    const warm = new THREE.PointLight('#ffbd62', 65, 140, 1.7)
    warm.position.set(28, 7, -40)
    scene.add(warm)

    const world = new THREE.Group()
    scene.add(world)

    // A luminous horizon and a vast, reflective celestial floor.
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(230, 96),
      new THREE.MeshStandardMaterial({ color: '#21182a', metalness: 0.72, roughness: 0.24, emissive: '#38233b', emissiveIntensity: 0.32 }),
    )
    floor.rotation.x = -Math.PI / 2
    floor.position.y = -2.2
    world.add(floor)
    const horizon = new THREE.Mesh(
      new THREE.TorusGeometry(52, 0.18, 8, 180),
      new THREE.MeshBasicMaterial({ color: '#ffd995', transparent: true, opacity: 0.9 }),
    )
    horizon.rotation.x = Math.PI / 2
    horizon.position.set(0, -1.9, -92)
    world.add(horizon)

    // Grand celestial arches: an unmistakably different, palace-like world.
    for (let i = 0; i < 5; i++) {
      const radius = 8 + i * 4.2
      const arch = new THREE.Mesh(
        new THREE.TorusGeometry(radius, 0.16 + (i % 2) * 0.035, 12, 100, Math.PI),
        new THREE.MeshStandardMaterial({ color: '#d8b77d', metalness: 0.88, roughness: 0.22, emissive: '#9d6732', emissiveIntensity: 0.72 }),
      )
      arch.position.set((i - 2) * 12, 2 + (i % 2) * 1.8, -42 - i * 7)
      arch.rotation.y = (i - 2) * 0.12
      world.add(arch)
      const plinth = new THREE.Mesh(
        new THREE.CylinderGeometry(1.15, 1.65, 1.4, 8),
        new THREE.MeshStandardMaterial({ color: '#6f503d', metalness: 0.76, roughness: 0.28, emissive: '#57331e', emissiveIntensity: 0.25 }),
      )
      plinth.position.set((i - 2) * 12, -1.45, -42 - i * 7)
      world.add(plinth)
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 16), new THREE.MeshBasicMaterial({ color: '#ffe6ad' }))
      orb.position.set((i - 2) * 12, 4.5 + (i % 2) * 1.8, -42 - i * 7)
      world.add(orb)
    }

    // Floating golden islands and light columns.
    for (let i = 0; i < 13; i++) {
      const angle = i * 2.399
      const radius = 13 + (i % 4) * 7
      const x = Math.cos(angle) * radius
      const z = -22 - (i % 5) * 12
      const island = new THREE.Mesh(
        new THREE.CylinderGeometry(1.8 + (i % 3) * 0.5, 2.5 + (i % 3) * 0.5, 0.65, 7),
        new THREE.MeshStandardMaterial({ color: '#49354a', metalness: 0.65, roughness: 0.32, emissive: '#5e3b42', emissiveIntensity: 0.28 }),
      )
      island.position.set(x, -0.4 + (i % 3) * 1.4, z)
      world.add(island)
      const beam = new THREE.Mesh(
        new THREE.CylinderGeometry(0.035, 0.22, 7 + (i % 4) * 2, 12, 1, true),
        new THREE.MeshBasicMaterial({ color: '#ffd58a', transparent: true, opacity: 0.22, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }),
      )
      beam.position.set(x, island.position.y + 4, z)
      world.add(beam)
      const light = new THREE.PointLight('#ffc978', 5, 18, 1.8)
      light.position.set(x, island.position.y + 2, z)
      world.add(light)
    }

    // A huge pearl-like moon framed by a soft gold halo.
    const moon = new THREE.Mesh(
      new THREE.SphereGeometry(8, 48, 32),
      new THREE.MeshStandardMaterial({ color: '#f2dfc3', roughness: 0.82, metalness: 0.05, emissive: '#b58a62', emissiveIntensity: 0.22 }),
    )
    moon.position.set(0, 17, -105)
    world.add(moon)
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(12, 0.22, 12, 120),
      new THREE.MeshBasicMaterial({ color: '#f5d69b', transparent: true, opacity: 0.75 }),
    )
    halo.position.copy(moon.position)
    world.add(halo)
    const halo2 = new THREE.Mesh(
      new THREE.TorusGeometry(15, 0.055, 8, 120),
      new THREE.MeshBasicMaterial({ color: '#c9a7ff', transparent: true, opacity: 0.42 }),
    )
    halo2.position.copy(moon.position)
    world.add(halo2)

    // Dense but delicate stars, with warm gold and pearl-white variation.
    const count = 2600
    const positions = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)
    const gold = new THREE.Color('#ffd99a')
    const pearl = new THREE.Color('#fff0d8')
    const lilac = new THREE.Color('#c9bded')
    for (let i = 0; i < count; i++) {
      const radius = 90 + Math.random() * 260
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(Math.random() * 0.94)
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta)
      positions[i * 3 + 1] = radius * Math.cos(phi) + 18
      positions[i * 3 + 2] = -radius * Math.sin(phi) * Math.sin(theta) - 55
      const c = i % 5 === 0 ? lilac : i % 3 === 0 ? gold : pearl
      colors[i * 3] = c.r
      colors[i * 3 + 1] = c.g
      colors[i * 3 + 2] = c.b
    }
    const starsGeo = new THREE.BufferGeometry()
    starsGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    starsGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    const stars = new THREE.Points(starsGeo, new THREE.PointsMaterial({ size: 1.15, vertexColors: true, transparent: true, opacity: 0.92, depthWrite: false, sizeAttenuation: true }))
    world.add(stars)

    // A few slow drifting luminous particles close to the viewer.
    const dustCount = 180
    const dustPositions = new Float32Array(dustCount * 3)
    for (let i = 0; i < dustCount; i++) {
      dustPositions[i * 3] = (Math.random() - 0.5) * 90
      dustPositions[i * 3 + 1] = Math.random() * 25 - 2
      dustPositions[i * 3 + 2] = -Math.random() * 100
    }
    const dustGeo = new THREE.BufferGeometry()
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3))
    const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: '#ffd99a', size: 2.2, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false }))
    world.add(dust)

    const resize = () => {
      if (!el.clientWidth || !el.clientHeight) return
      camera.aspect = el.clientWidth / el.clientHeight
      camera.updateProjectionMatrix()
      renderer.setSize(el.clientWidth, el.clientHeight)
    }
    const observer = new ResizeObserver(resize)
    observer.observe(el)
    let raf = 0
    const clock = new THREE.Clock()
    const animate = () => {
      raf = requestAnimationFrame(animate)
      const t = clock.getElapsedTime()
      world.rotation.y += 0.00035
      stars.rotation.y -= 0.00008
      dust.position.y = Math.sin(t * 0.22) * 0.45
      camera.rotation.y = THREE.MathUtils.damp(camera.rotation.y, look.current.yaw, 3.5, 1 / 60)
      camera.rotation.x = THREE.MathUtils.damp(camera.rotation.x, look.current.pitch, 3.5, 1 / 60)
      renderer.render(scene, camera)
    }
    animate()
    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
      scene.traverse(obj => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
          obj.geometry.dispose()
          const material = obj.material
          ;(Array.isArray(material) ? material : [material]).forEach(item => item.dispose())
        }
      })
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [])

  function pointerDown(event: PointerEvent<HTMLDivElement>) {
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY }
    event.currentTarget.setPointerCapture(event.pointerId)
  }
  function pointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const p = drag.current
    if (!p || p.id !== event.pointerId) return
    const dx = event.clientX - p.x
    const dy = event.clientY - p.y
    drag.current = { ...p, x: event.clientX, y: event.clientY }
    look.current = { yaw: THREE.MathUtils.clamp(look.current.yaw - dx * 0.003, -1.1, 1.1), pitch: THREE.MathUtils.clamp(look.current.pitch + dy * 0.002, -0.35, 0.35) }
    onLookChange(look.current)
  }
  function pointerEnd() { drag.current = null }

  return (
    <section className="absolute inset-0 z-40 overflow-hidden bg-[#080914]" aria-label="The Golden Quiet alternate universe">
      <div ref={host} className="absolute inset-0 touch-none" onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerEnd} onPointerCancel={pointerEnd} />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_48%,transparent_25%,#08091422_72%,#0809149c_100%)]" />
      <header className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between px-5 pt-6 sm:px-10 sm:pt-9">
        <div className="rounded-full border border-[#e8c98f]/30 bg-[#100e18]/45 px-5 py-3 backdrop-blur-md">
          <p className="text-[10px] tracking-[.34em] text-[#e9c98d]">A PLACE BETWEEN STARS</p>
          <h2 className="mt-1 font-display text-xl text-[#fff0d7] sm:text-2xl">{title}</h2>
        </div>
        <button type="button" onClick={onExit} className="pointer-events-auto rounded-full border border-[#e8c98f]/45 bg-[#17131c]/75 px-5 py-3 text-xs tracking-[.16em] text-[#f4e5cc] backdrop-blur-md hover:bg-[#302333]">BACK TO THE OBSERVATORY</button>
      </header>
      <footer className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center gap-3 px-5 pb-7 text-center">
        <p className="text-[10px] tracking-[.28em] text-[#e9c98d]">A LITTLE PLACE I MADE WHILE THINKING OF YOU</p>
        <p className="max-w-xl text-sm leading-relaxed text-[#fff2df] drop-shadow-lg sm:text-base">You do not have to find the right words here. I just wanted you to have a quiet corner of the universe where you can feel how much you matter to me.</p>
        <div className="pointer-events-auto flex flex-wrap justify-center gap-2">
          <button onClick={() => setKeptLight(value => !value)} className="rounded-full border border-[#e8c98f]/65 bg-[#d4ad72]/20 px-5 py-3 text-xs tracking-[.13em] text-[#fff0d5] backdrop-blur-md hover:bg-[#d4ad72]/35">{keptLight ? "YOUR LITTLE LIGHT IS HERE ✦" : "LEAVE A LITTLE LIGHT HERE ✦"}</button>
          <button onClick={onObservatory} className="rounded-full border border-[#e8c98f]/55 bg-[#d4ad72]/10 px-5 py-3 text-xs tracking-[.13em] text-[#f7e7c9] backdrop-blur-md hover:bg-[#d4ad72]/25">EXPLORE THE STARS ↗</button>
        </div>
        {keptLight && <p className="max-w-md text-xs text-[#f4d9a7] motion-safe:animate-[arrive_.7s_both]">Then let this be your little reminder: you are thought of, even from far away.</p>}
        <p className="text-[10px] text-[#b9a98f]">Drag to look around · Stay as long as you like</p>
      </footer>
    </section>
  )
}
