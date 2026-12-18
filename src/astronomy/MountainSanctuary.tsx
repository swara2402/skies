import { useEffect, useRef, useState, type PointerEvent } from 'react'
import * as THREE from 'three'

type Props = { onReturn: () => void }

/**
 * A separate world reached only after parking at the final mountain overlook.
 * The scene is intentionally self-contained so the driving world remains paused
 * and can be resumed exactly where the journey ended.
 */
export function MountainSanctuary({ onReturn }: Props) {
  const host = useRef<HTMLDivElement>(null)
  const drag = useRef<{ id: number; x: number; y: number } | null>(null)
  const look = useRef({ yaw: 0, pitch: 0 })
  const move = useRef({ forward: false, backward: false, left: false, right: false })
  const keepsakeLight = useRef<THREE.PointLight | null>(null)
  const cameraDestination = useRef<{ x: number; y: number; z: number; yaw: number; pitch: number } | null>(null)
  const constellationLayer = useRef<THREE.Group | null>(null)
  const telescopeZoom = useRef(false)
  const cameraMode = useRef<'first' | 'third'>('first')
  const moment = useRef<'walk' | 'sit' | 'stargaze'>('walk')
  const [viewMode, setViewMode] = useState<'first' | 'third'>('first')
  const [sharedMoment, setSharedMoment] = useState<'walk' | 'sit' | 'stargaze'>('walk')
  const [keptLight, setKeptLight] = useState(false)
  const [showWords, setShowWords] = useState(false)
  const [revealed, setRevealed] = useState(false)
  const [nearbySpot, setNearbySpot] = useState<string | null>(null)
  const [discoveryMessage, setDiscoveryMessage] = useState('')
  const [exiting, setExiting] = useState(false)
  const [showConstellations, setShowConstellations] = useState(false)

  useEffect(() => {
    const timer = window.setTimeout(() => setRevealed(true), 1800)
    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => {
    const el = host.current
    if (!el) return

    const scene = new THREE.Scene()
    scene.background = new THREE.Color('#07101e')
    scene.fog = new THREE.FogExp2('#101a2b', 0.0019)
    const camera = new THREE.PerspectiveCamera(58, 1, 0.1, 1400)
    camera.position.set(0, 7, 46)
    const explorerPosition = new THREE.Vector3(0, 7, 46)
    const renderer = new THREE.WebGLRenderer({ antialias: window.innerWidth > 700, powerPreference: 'high-performance' })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, window.innerWidth < 700 ? 1.25 : 1.6))
    renderer.setSize(el.clientWidth, el.clientHeight)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.28
    renderer.outputColorSpace = THREE.SRGBColorSpace
    el.appendChild(renderer.domElement)

    scene.add(new THREE.HemisphereLight('#b9d2f4', '#101521', 1.15))
    const moonLight = new THREE.DirectionalLight('#d8e4ff', 1.35)
    moonLight.position.set(-70, 100, 35)
    scene.add(moonLight)
    const horizonGlow = new THREE.PointLight('#d8b887', 95, 260, 1.7)
    horizonGlow.position.set(0, 18, -145)
    scene.add(horizonGlow)

    const world = new THREE.Group()
    scene.add(world)

    // Lightweight procedural character rigs: articulated arms and legs allow
    // walking, seated and reclining poses without external animation assets.
    type CharacterRig = { root: THREE.Group; torso: THREE.Mesh; head: THREE.Mesh; leftArm: THREE.Group; rightArm: THREE.Group; leftLeg: THREE.Group; rightLeg: THREE.Group }
    const makeCharacter = (coat: string, hair: string): CharacterRig => {
      const root = new THREE.Group()
      const coatMat = new THREE.MeshStandardMaterial({ color: coat, roughness: 0.82 })
      const skinMat = new THREE.MeshStandardMaterial({ color: '#c99f82', roughness: 0.9 })
      const hairMat = new THREE.MeshStandardMaterial({ color: hair, roughness: 0.95 })
      const trouserMat = new THREE.MeshStandardMaterial({ color: '#202b3d', roughness: 1 })
      const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 0.72, 4, 10), coatMat)
      torso.position.y = 1.05
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.27, 16, 14), skinMat)
      head.position.y = 1.82
      const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.278, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMat)
      hairCap.position.y = 1.9
      const makeLimb = (x: number, y: number, material: THREE.Material, radius: number, length: number) => {
        const pivot = new THREE.Group()
        pivot.position.set(x, y, 0)
        const limb = new THREE.Mesh(new THREE.CapsuleGeometry(radius, length, 4, 8), material)
        limb.position.y = -length * 0.5 - radius
        pivot.add(limb)
        root.add(pivot)
        return pivot
      }
      const leftArm = makeLimb(-0.39, 1.39, coatMat, 0.105, 0.42)
      const rightArm = makeLimb(0.39, 1.39, coatMat, 0.105, 0.42)
      const leftLeg = makeLimb(-0.16, 0.62, trouserMat, 0.12, 0.48)
      const rightLeg = makeLimb(0.16, 0.62, trouserMat, 0.12, 0.48)
      root.add(torso, head, hairCap)
      return { root, torso, head, leftArm, rightArm, leftLeg, rightLeg }
    }
    const characters = new THREE.Group()
    const firstRig = makeCharacter('#b98e68', '#332a2b')
    const secondRig = makeCharacter('#526d82', '#211f2a')
    const firstCharacter = firstRig.root
    const secondCharacter = secondRig.root
    characters.add(firstCharacter, secondCharacter)
    world.add(characters)
    // A soft shared stargazing blanket marks the place where the pair settles.
    const blanket = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.7), new THREE.MeshStandardMaterial({ color: '#26364a', roughness: 0.96, side: THREE.DoubleSide, emissive: '#18283a', emissiveIntensity: 0.18 }))
    blanket.rotation.x = -Math.PI / 2
    blanket.position.set(0, 0.035, 0)
    characters.add(blanket)
    const littleLight = new THREE.PointLight('#ffd69a', 0, 34, 2)
    littleLight.position.set(0, 3.2, -22)
    world.add(littleLight)
    keepsakeLight.current = littleLight

    // Vast mountain silhouettes: overlapping ridges create a deep open horizon.
    const ridgeSets = [
      { x: -185, z: -125, w: 105, h: 92, color: '#26354c' },
      { x: 165, z: -145, w: 120, h: 108, color: '#26354c' },
      { x: -315, z: -255, w: 165, h: 132, color: '#17283e' },
      { x: 285, z: -285, w: 180, h: 145, color: '#17283e' },
      { x: -90, z: -360, w: 210, h: 160, color: '#111f34' },
      { x: 145, z: -410, w: 240, h: 175, color: '#111f34' },
      { x: 0, z: -570, w: 310, h: 205, color: '#0c192c' },
    ]
    ridgeSets.forEach((r, i) => {
      const mountain = new THREE.Mesh(
        new THREE.ConeGeometry(r.w, r.h, i % 2 ? 7 : 6),
        new THREE.MeshStandardMaterial({ color: r.color, roughness: 1, flatShading: true }),
      )
      mountain.position.set(r.x, r.h * 0.36 - 4, r.z)
      mountain.rotation.y = i * 0.41
      world.add(mountain)
    })

    // A calm alpine lake catches the moonlight without a costly reflection pass.
    const lake = new THREE.Mesh(
      new THREE.PlaneGeometry(680, 360),
      new THREE.MeshStandardMaterial({ color: '#101f32', metalness: 0.72, roughness: 0.19, emissive: '#14283d', emissiveIntensity: 0.24 }),
    )
    lake.rotation.x = -Math.PI / 2
    lake.position.set(0, -1.2, -205)
    world.add(lake)
    const shore = new THREE.Mesh(
      new THREE.RingGeometry(82, 118, 96),
      new THREE.MeshStandardMaterial({ color: '#354052', roughness: 0.96, flatShading: true }),
    )
    shore.rotation.x = -Math.PI / 2
    shore.position.set(0, -1.05, -175)
    world.add(shore)

    // A quiet path of warm lights leads toward the water and the distant sky.
    const pathMat = new THREE.MeshStandardMaterial({ color: '#b89a70', roughness: 0.85, emissive: '#8d673c', emissiveIntensity: 0.12 })
    const path = new THREE.Mesh(new THREE.PlaneGeometry(13, 115), pathMat)
    path.rotation.x = -Math.PI / 2
    path.position.set(0, -0.92, -68)
    world.add(path)
    for (let i = 0; i < 18; i++) {
      const z = -16 - i * 5.2
      for (const side of [-1, 1]) {
        const lamp = new THREE.Mesh(
          new THREE.SphereGeometry(0.13, 8, 8),
          new THREE.MeshBasicMaterial({ color: '#f5d7a2' }),
        )
        lamp.position.set(side * (7.4 + (i % 3) * 0.45), -0.35, z)
        world.add(lamp)
      }
    }

    // Discoverable destinations: a telescope, a lakeside bench, and a quiet hill.
    const telescope = new THREE.Group()
    const telescopeTube = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.55, 4.8, 12), new THREE.MeshStandardMaterial({ color: '#b9a27e', metalness: 0.72, roughness: 0.28 }))
    telescopeTube.rotation.z = Math.PI / 2 - 0.42
    telescopeTube.position.y = 2.4
    telescope.add(telescopeTube)
    const telescopeStand = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, 2.4, 8), new THREE.MeshStandardMaterial({ color: '#343b48', metalness: 0.5, roughness: 0.55 }))
    telescopeStand.position.y = 0.9
    telescope.add(telescopeStand)
    telescope.position.set(8, 0, -76)
    world.add(telescope)
    const telescopeGlow = new THREE.PointLight('#e6c995', 2.5, 12)
    telescopeGlow.position.set(8, 2.2, -76)
    world.add(telescopeGlow)
    const bench = new THREE.Group()
    const benchMat = new THREE.MeshStandardMaterial({ color: '#66513d', roughness: 0.9 })
    const seat = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.25, 1.2), benchMat)
    seat.position.y = 1.2
    const back = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.2, 0.22), benchMat)
    back.position.set(0, 1.85, 0.48)
    bench.add(seat, back)
    for (const x of [-2, 2]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.2, 0.22), benchMat); leg.position.set(x, 0.6, 0); bench.add(leg) }
    bench.position.set(-11, -0.1, -105)
    world.add(bench)
    const benchGlow = new THREE.PointLight('#e6c995', 1.8, 16)
    benchGlow.position.set(-11, 2.4, -105)
    world.add(benchGlow)
    const hillMarker = new THREE.Group()
    const hillRing = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.1, 8, 48), new THREE.MeshBasicMaterial({ color: '#d9c39d', transparent: true, opacity: 0.8 }))
    hillRing.rotation.x = Math.PI / 2
    hillRing.position.y = 0.15
    hillMarker.add(hillRing)
    const hillGlow = new THREE.PointLight('#d9c39d', 2.2, 18)
    hillGlow.position.y = 2
    hillMarker.add(hillGlow)
    hillMarker.position.set(36, 0, -88)
    world.add(hillMarker)
    // Sparse pine silhouettes frame the view while keeping the sky completely open.
    const treeTrunk = new THREE.CylinderGeometry(0.16, 0.22, 2.6, 6)
    const treeCrown = new THREE.ConeGeometry(1.7, 5.8, 7)
    const trunkMat = new THREE.MeshStandardMaterial({ color: '#211d1b', roughness: 1 })
    const crownMat = new THREE.MeshStandardMaterial({ color: '#142a29', roughness: 1 })
    for (let i = 0; i < 30; i++) {
      const side = i % 2 ? 1 : -1
      const x = side * (17 + (i % 5) * 7)
      const z = -8 - Math.floor(i / 2) * 13
      const scale = 0.75 + (i % 4) * 0.18
      const trunk = new THREE.Mesh(treeTrunk, trunkMat)
      trunk.position.set(x, 0.3 + scale, z)
      trunk.scale.setScalar(scale)
      const crown = new THREE.Mesh(treeCrown, crownMat)
      crown.position.set(x, 2.5 + scale, z)
      crown.scale.setScalar(scale)
      world.add(trunk, crown)
    }

    // A huge pearl moon and soft halo anchor the mountain horizon.
    const moon = new THREE.Mesh(
      new THREE.SphereGeometry(11, 48, 32),
      new THREE.MeshStandardMaterial({ color: '#f2e6d0', roughness: 0.88, emissive: '#b9a27e', emissiveIntensity: 0.3 }),
    )
    moon.position.set(34, 43, -250)
    world.add(moon)
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(17, 0.18, 8, 128),
      new THREE.MeshBasicMaterial({ color: '#e8d0a6', transparent: true, opacity: 0.58 }),
    )
    halo.position.copy(moon.position)
    world.add(halo)

    // Three hand-drawn constellations become visible when the visitor traces the sky.
    const constellations = new THREE.Group()
    const constellationDefinitions = [
      { name: 'ORION', points: [[-32, 72, -190], [-25, 80, -190], [-18, 72, -190], [-24, 61, -190], [-12, 59, -190], [-4, 47, -190]] },
      { name: 'LYRA', points: [[44, 76, -205], [52, 84, -205], [60, 73, -205], [52, 63, -205], [44, 76, -205]] },
      { name: 'CASSIOPEIA', points: [[-72, 61, -220], [-62, 72, -220], [-51, 61, -220], [-40, 73, -220], [-29, 62, -220]] },
    ]
    constellationDefinitions.forEach(definition => {
      const vertices = definition.points.map(point => new THREE.Vector3(point[0], point[1], point[2]))
      const lineGeometry = new THREE.BufferGeometry().setFromPoints(vertices)
      const line = new THREE.Line(lineGeometry, new THREE.LineBasicMaterial({ color: '#e8d2a9', transparent: true, opacity: 0.82 }))
      const nodes = new THREE.Points(new THREE.BufferGeometry().setFromPoints(vertices), new THREE.PointsMaterial({ color: '#fff0d2', size: 2.3, transparent: true, opacity: 1, sizeAttenuation: true }))
      constellations.add(line, nodes)
    })
    constellations.visible = false
    world.add(constellations)
    constellationLayer.current = constellations
    // A subtle celestial ring floats above the far ridge: a threshold, not a palace.
    const gate = new THREE.Mesh(
      new THREE.TorusGeometry(29, 0.12, 8, 160),
      new THREE.MeshBasicMaterial({ color: '#d9c39d', transparent: true, opacity: 0.5 }),
    )
    gate.position.set(-8, 31, -175)
    gate.rotation.x = 0.18
    world.add(gate)

    const starCount = window.innerWidth < 700 ? 1500 : 2800
    const starPositions = new Float32Array(starCount * 3)
    const starColors = new Float32Array(starCount * 3)
    const pearl = new THREE.Color('#e4edff')
    const gold = new THREE.Color('#f3d7a7')
    const blue = new THREE.Color('#a9c7f2')
    for (let i = 0; i < starCount; i++) {
      const radius = 150 + Math.random() * 520
      const theta = Math.random() * Math.PI * 2
      const phi = Math.random() * 1.15
      starPositions[i * 3] = Math.cos(theta) * Math.sin(phi) * radius
      starPositions[i * 3 + 1] = Math.cos(phi) * radius * 0.72 + 12
      starPositions[i * 3 + 2] = -Math.sin(theta) * Math.sin(phi) * radius - 80
      const c = i % 13 === 0 ? gold : i % 5 === 0 ? blue : pearl
      starColors[i * 3] = c.r
      starColors[i * 3 + 1] = c.g
      starColors[i * 3 + 2] = c.b
    }
    const starsGeometry = new THREE.BufferGeometry()
    starsGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3))
    starsGeometry.setAttribute('color', new THREE.BufferAttribute(starColors, 3))
    const stars = new THREE.Points(starsGeometry, new THREE.PointsMaterial({
      size: 1.05, vertexColors: true, transparent: true, opacity: 0.94, depthWrite: false, sizeAttenuation: true,
    }))
    world.add(stars)

    const dustCount = 100
    const dustPositions = new Float32Array(dustCount * 3)
    for (let i = 0; i < dustCount; i++) {
      dustPositions[i * 3] = (Math.random() - 0.5) * 65
      dustPositions[i * 3 + 1] = Math.random() * 18
      dustPositions[i * 3 + 2] = -Math.random() * 100
    }
    const dustGeometry = new THREE.BufferGeometry()
    dustGeometry.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3))
    const dust = new THREE.Points(dustGeometry, new THREE.PointsMaterial({
      color: '#e8d7b8', size: 1.5, transparent: true, opacity: 0.52, blending: THREE.AdditiveBlending, depthWrite: false,
    }))
    world.add(dust)

    // Shooting stars travel on independent, gentle arcs across the open sky.
    const shootingStars: Array<{ streak: THREE.Line; head: THREE.Mesh; phase: number; speed: number }> = []
    for (let i = 0; i < 3; i++) {
      const geometry = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(-9, 4, 0)])
      const streak = new THREE.Line(geometry, new THREE.LineBasicMaterial({ color: '#fff0d5', transparent: true, opacity: 0 }))
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 8), new THREE.MeshBasicMaterial({ color: '#fff4df', transparent: true, opacity: 0 }))
      world.add(streak, head)
      shootingStars.push({ streak, head, phase: i * 0.38, speed: 0.085 + i * 0.018 })
    }

    // Thin, translucent highlights drift over the lake like broken moonlight.
    const shimmerMaterials: THREE.MeshBasicMaterial[] = []
    for (let i = 0; i < 9; i++) {
      const material = new THREE.MeshBasicMaterial({ color: '#c6d9ed', transparent: true, opacity: 0.08, depthWrite: false })
      const glint = new THREE.Mesh(new THREE.PlaneGeometry(5 + (i % 4) * 2.4, 0.075), material)
      glint.rotation.x = -Math.PI / 2
      glint.position.set(Math.sin(i * 1.7) * (3 + i * 1.8), -1.16, -145 - i * 5.5)
      world.add(glint)
      shimmerMaterials.push(material)
    }

    const onKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase()
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) event.preventDefault()
      if (key === 'w' || key === 'arrowup') move.current.forward = true
      if (key === 's' || key === 'arrowdown') move.current.backward = true
      if (key === 'a' || key === 'arrowleft') move.current.left = true
      if (key === 'd' || key === 'arrowright') move.current.right = true
    }
    const onKeyUp = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase()
      if (key === 'w' || key === 'arrowup') move.current.forward = false
      if (key === 's' || key === 'arrowdown') move.current.backward = false
      if (key === 'a' || key === 'arrowleft') move.current.left = false
      if (key === 'd' || key === 'arrowright') move.current.right = false
    }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)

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
    let activeSpot: string | null = null
    const animate = () => {
      raf = requestAnimationFrame(animate)
      const delta = Math.min(clock.getDelta(), 0.05)
      const t = clock.elapsedTime
      stars.rotation.y += 0.000035
      camera.fov = THREE.MathUtils.damp(camera.fov, telescopeZoom.current ? 31 : 58, 2.2, delta)
      camera.updateProjectionMatrix()
      shootingStars.forEach((item, index) => {
        const phase = (t * item.speed + item.phase) % 1
        const x = -92 + phase * 190
        const y = 88 - phase * 48 + Math.sin(phase * Math.PI) * 10
        const z = -235 - index * 34
        item.streak.position.set(x, y, z)
        item.head.position.set(x, y, z)
        const visible = phase > 0.12 && phase < 0.88 ? Math.min(1, (phase - 0.12) * 5, (0.88 - phase) * 5) : 0
        ;(item.streak.material as THREE.LineBasicMaterial).opacity = visible * 0.82
        ;(item.head.material as THREE.MeshBasicMaterial).opacity = visible
      })
      shimmerMaterials.forEach((material, index) => { material.opacity = 0.035 + (Math.sin(t * 0.65 + index * 1.3) + 1) * 0.055 })
      moon.position.x = 34 + Math.sin(t * 0.025) * 1.8
      halo.position.x = moon.position.x
      if (constellationLayer.current) constellationLayer.current.rotation.y = Math.sin(t * 0.035) * 0.012
      gate.rotation.z = Math.sin(t * 0.12) * 0.025
      dust.position.y = Math.sin(t * 0.2) * 0.4
      const destination = cameraDestination.current
      if (destination) {
        explorerPosition.x = THREE.MathUtils.damp(explorerPosition.x, destination.x, 1.8, delta)
        explorerPosition.y = THREE.MathUtils.damp(explorerPosition.y, destination.y, 1.8, delta)
        explorerPosition.z = THREE.MathUtils.damp(explorerPosition.z, destination.z, 1.8, delta)
        look.current.yaw = THREE.MathUtils.damp(look.current.yaw, destination.yaw, 1.8, delta)
        look.current.pitch = THREE.MathUtils.damp(look.current.pitch, destination.pitch, 1.8, delta)
        if (Math.abs(explorerPosition.x - destination.x) + Math.abs(explorerPosition.y - destination.y) + Math.abs(explorerPosition.z - destination.z) < 0.08) cameraDestination.current = null
      }
      camera.rotation.y = THREE.MathUtils.damp(camera.rotation.y, look.current.yaw, 3.2, delta)
      camera.rotation.x = THREE.MathUtils.damp(camera.rotation.x, look.current.pitch, 3.2, delta)
      if (t < 2.8) explorerPosition.z = THREE.MathUtils.damp(explorerPosition.z, 46, 1.35, delta)
      const speed = 13 * delta
      const forward = Number(move.current.forward) - Number(move.current.backward)
      const sideways = Number(move.current.right) - Number(move.current.left)
      const spots = [{ id: 'telescope', x: 8, z: -76 }, { id: 'lakeside', x: -11, z: -105 }, { id: 'stargazing hill', x: 36, z: -88 }]
      const nearest = spots.find(spot => Math.hypot(explorerPosition.x - spot.x, explorerPosition.z - spot.z) < 11)?.id ?? null
      if (nearest !== activeSpot) { activeSpot = nearest; setNearbySpot(nearest) }
      if (forward || sideways) {
        const yaw = look.current.yaw
        explorerPosition.x += (Math.sin(yaw) * forward + Math.cos(yaw) * sideways) * speed
        explorerPosition.z += (-Math.cos(yaw) * forward + Math.sin(yaw) * sideways) * speed
        explorerPosition.x = THREE.MathUtils.clamp(explorerPosition.x, -78, 78)
        explorerPosition.z = THREE.MathUtils.clamp(explorerPosition.z, -118, 43)
      }
      const playerX = explorerPosition.x
      const playerZ = explorerPosition.z
      const yaw = camera.rotation.y
      const followX = playerX + Math.cos(yaw) * 2.1
      const followZ = playerZ + Math.sin(yaw) * 2.1
      firstCharacter.position.set(playerX, 0, playerZ)
      secondCharacter.position.set(followX, 0, followZ)
      firstCharacter.rotation.y = yaw
      secondCharacter.rotation.y = yaw + Math.PI * 0.08
      const seated = moment.current === 'sit'
      const reclining = moment.current === 'stargaze'
      const moving = Boolean(forward || sideways) && !seated && !reclining
      const walkCycle = t * 7.5
      ;[firstRig, secondRig].forEach((rig, index) => {
        const phase = walkCycle + index * 0.8
        const swing = moving ? Math.sin(phase) * 0.48 : 0
        rig.leftLeg.rotation.x = seated ? 1.28 : reclining ? 0 : swing
        rig.rightLeg.rotation.x = seated ? 1.28 : reclining ? 0 : -swing
        rig.leftArm.rotation.x = seated ? -0.72 : reclining ? 0 : -swing * 0.72
        rig.rightArm.rotation.x = seated ? -0.72 : reclining ? 0 : swing * 0.72
        rig.torso.rotation.x = seated ? -0.16 : reclining ? 0 : 0
        rig.head.rotation.x = reclining ? 0.08 : 0
        rig.root.position.y = moving ? Math.abs(Math.sin(phase * 2)) * 0.055 : 0
        if (reclining) {
          rig.root.rotation.x = -Math.PI / 2
          rig.root.position.y = 0.24
        } else {
          rig.root.rotation.x = 0
        }
      })
      if (seated) {
        firstCharacter.position.y = -0.48
        secondCharacter.position.y = -0.48
        firstRig.leftLeg.rotation.x = 1.32
        firstRig.rightLeg.rotation.x = 1.32
        secondRig.leftLeg.rotation.x = 1.32
        secondRig.rightLeg.rotation.x = 1.32
      } else if (reclining) {
        firstCharacter.position.y = 0.18
        secondCharacter.position.y = 0.18
      } else {
        firstCharacter.position.y = 0
        secondCharacter.position.y = 0
      }
      const thirdPerson = cameraMode.current === 'third'
      characters.visible = thirdPerson
      blanket.visible = thirdPerson && moment.current !== 'walk'
      blanket.position.set((playerX + followX) * 0.5, 0.035, (playerZ + followZ) * 0.5)
      blanket.rotation.y = yaw
      if (thirdPerson) {
        const desiredX = playerX - Math.sin(yaw) * 8
        const desiredY = moment.current === 'stargaze' ? 5.2 : 4.2
        const desiredZ = playerZ + Math.cos(yaw) * 8
        camera.position.x = THREE.MathUtils.damp(camera.position.x, desiredX, 3.2, delta)
        camera.position.y = THREE.MathUtils.damp(camera.position.y, desiredY, 3.2, delta)
        camera.position.z = THREE.MathUtils.damp(camera.position.z, desiredZ, 3.2, delta)
        camera.lookAt(playerX, moment.current === 'stargaze' ? 0.8 : moment.current === 'sit' ? 0.95 : 1.2, playerZ - 1)
      } else {
        camera.position.copy(explorerPosition)
        camera.rotation.y = look.current.yaw
        camera.rotation.x = look.current.pitch
      }
      renderer.render(scene, camera)
    }
    animate()

    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      keepsakeLight.current = null
      constellationLayer.current = null
      scene.traverse(object => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Points) {
          object.geometry.dispose()
          const materials = Array.isArray(object.material) ? object.material : [object.material]
          materials.forEach(material => material.dispose())
        }
      })
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [])

  function exploreSpot() {
    if (nearbySpot === 'telescope') {
      cameraDestination.current = { x: 13, y: 4.2, z: -68, yaw: 0.02, pitch: -0.12 }
      telescopeZoom.current = true
      setDiscoveryMessage('The telescope is lined up with the moonlit ridge. The view is drawing closer. Take your time with the stars.')
    } else if (nearbySpot === 'lakeside') {
      telescopeZoom.current = false
      cameraDestination.current = { x: -11, y: 2.1, z: -98, yaw: 0, pitch: -0.02 }
      setDiscoveryMessage('Take a seat by the water. The lake holds the moonlight so gently; stay here as long as you like.')
    } else if (nearbySpot === 'stargazing hill') {
      telescopeZoom.current = false
      cameraDestination.current = { x: 36, y: 5, z: -88, yaw: 0.02, pitch: 0.12 }
      setDiscoveryMessage('You made it to the quiet hill. Look up: the mountains are small beneath this enormous sky.')
    }
  }

  function returnToCar() {
    if (exiting) return
    telescopeZoom.current = false
    setExiting(true)
    window.setTimeout(onReturn, 700)
  }

  function setMovement(direction: 'forward' | 'backward' | 'left' | 'right', active: boolean) {
    move.current[direction] = active
  }

  function pointerDown(event: PointerEvent<HTMLDivElement>) {
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY }
    event.currentTarget.setPointerCapture(event.pointerId)
  }
  function pointerMove(event: PointerEvent<HTMLDivElement>) {
    const p = drag.current
    if (!p || p.id !== event.pointerId) return
    const dx = event.clientX - p.x
    const dy = event.clientY - p.y
    drag.current = { ...p, x: event.clientX, y: event.clientY }
    look.current = {
      yaw: THREE.MathUtils.clamp(look.current.yaw - dx * 0.0025, -0.85, 0.85),
      pitch: THREE.MathUtils.clamp(look.current.pitch + dy * 0.0018, -0.28, 0.28),
    }
  }

  return (
    <section className="absolute inset-0 z-50 overflow-hidden bg-[#07101e]" aria-label="The mountain sanctuary beyond the road">
      <div ref={host} className="absolute inset-0 touch-none" onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={() => { drag.current = null }} onPointerCancel={() => { drag.current = null }} />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,#050a16a8_0%,transparent_24%,transparent_62%,#050914d9_100%)]" />
      <div className={`pointer-events-none absolute inset-0 z-10 bg-[#030711] transition-opacity duration-[1800ms] ${revealed ? 'opacity-0' : 'opacity-100'}`} />
      <div className={`pointer-events-none absolute inset-0 z-[60] bg-[#030711] transition-opacity duration-700 ${exiting ? 'opacity-100' : 'opacity-0'}`} />
      <header className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-3 px-5 pt-6 sm:px-10 sm:pt-9">
        <div className="rounded-full border border-[#e6d0a8]/30 bg-[#09111e]/55 px-5 py-3 backdrop-blur-md">
          <p className="text-[9px] tracking-[.34em] text-[#e5c99c]">THE ROAD ENDS. THE SKY DOESN'T.</p>
          <h1 className="mt-1 font-display text-2xl text-[#fff1dc] sm:text-4xl">The Mountain Sanctuary</h1>
        </div>
        <button type="button" onClick={returnToCar} className="pointer-events-auto rounded-full border border-[#e6d0a8]/45 bg-[#09111e]/75 px-4 py-3 text-[10px] tracking-[.14em] text-[#f4e8d5] backdrop-blur-md hover:bg-[#1c293b]">RETURN TO THE CAR</button>
      </header>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center gap-3 px-5 pb-7 text-center">
        <p className="text-[9px] tracking-[.32em] text-[#e5c99c]">SOMEWHERE ABOVE THE NOISE</p>
        <p className="max-w-xl font-display text-2xl leading-snug text-[#fff0db] sm:text-4xl">No more miles to cover.<br /><em className="text-[#e7c99a]">Just a sky big enough to hold everything.</em></p>
        <p className="max-w-lg text-xs leading-relaxed text-[#d5d9e2] sm:text-sm">Take your time. Look around. This little world is yours to wander in.</p>
        <div className="pointer-events-auto flex flex-wrap justify-center gap-2">
          <button onClick={() => { const next = !showConstellations; setShowConstellations(next); if (constellationLayer.current) constellationLayer.current.visible = next }} className="rounded-full border border-[#b9c9e4]/45 bg-[#17243a]/65 px-5 py-3 text-[10px] tracking-[.13em] text-[#e8edfa] backdrop-blur-md hover:bg-[#263852]">{showConstellations ? 'HIDE CONSTELLATIONS' : 'TRACE THE CONSTELLATIONS ✧'}</button>
          <button onClick={() => setKeptLight(value => { const next = !value; if (keepsakeLight.current) keepsakeLight.current.intensity = next ? 5 : 0; return next })} className="rounded-full border border-[#e6d0a8]/65 bg-[#d4ad72]/20 px-5 py-3 text-[10px] tracking-[.13em] text-[#fff0d5] backdrop-blur-md hover:bg-[#d4ad72]/35">{keptLight ? 'YOUR LIGHT IS HERE ✦' : 'LEAVE A LITTLE LIGHT ✦'}</button>
          <button onClick={() => setShowWords(value => !value)} className="rounded-full border border-white/25 bg-[#0a1422]/55 px-5 py-3 text-[10px] tracking-[.13em] text-[#f0e8db] backdrop-blur-md hover:bg-[#17253a]">{showWords ? 'HIDE THE NOTE' : 'A LITTLE NOTE'}</button>
          <button onClick={() => { const next = viewMode === 'first' ? 'third' : 'first'; cameraMode.current = next; setViewMode(next); if (next === 'first') { moment.current = 'walk'; setSharedMoment('walk') } }} className="rounded-full border border-[#b9c9e4]/45 bg-[#17243a]/65 px-5 py-3 text-[10px] tracking-[.13em] text-[#e8edfa] backdrop-blur-md hover:bg-[#263852]">{viewMode === 'first' ? 'SHOW US · THIRD PERSON' : 'BACK TO FIRST PERSON'}</button>
          <button onClick={() => { moment.current = 'sit'; setSharedMoment('sit'); cameraMode.current = 'third'; setViewMode('third'); setDiscoveryMessage('A quiet little pause together, with the lake holding the stars.') }} className="rounded-full border border-[#e6d0a8]/45 bg-[#d4ad72]/15 px-5 py-3 text-[10px] tracking-[.13em] text-[#fff0d5] backdrop-blur-md hover:bg-[#d4ad72]/30">SIT TOGETHER ✦</button>
          <button onClick={() => { moment.current = 'stargaze'; setSharedMoment('stargaze'); cameraMode.current = 'third'; setViewMode('third'); setDiscoveryMessage('The two of you settle beneath the enormous sky. Watch for a shooting star.') }} className="rounded-full border border-[#e6d0a8]/45 bg-[#d4ad72]/15 px-5 py-3 text-[10px] tracking-[.13em] text-[#fff0d5] backdrop-blur-md hover:bg-[#d4ad72]/30">LIE BACK & STARGAZE ✧</button>
          {sharedMoment !== 'walk' && <button onClick={() => { moment.current = 'walk'; setSharedMoment('walk'); setDiscoveryMessage('Back on your feet. There is more of this little universe to discover.') }} className="rounded-full border border-white/25 bg-[#0a1422]/55 px-5 py-3 text-[10px] tracking-[.13em] text-[#f0e8db] backdrop-blur-md hover:bg-[#17253a]">STAND UP & EXPLORE</button>}
        </div>
        {showConstellations && <p className="max-w-md text-[10px] tracking-[.16em] text-[#d9c69f]">ORION · LYRA · CASSIOPEIA — three old patterns, waiting in the same night sky.</p>}
        {(keptLight || showWords) && <p className="max-w-md text-xs leading-relaxed text-[#f1d9ad] motion-safe:animate-[arrive_.7s_both]">{keptLight ? 'A small light, kept here beneath the same endless sky.' : 'If the world ever feels too loud, remember there is a quiet place waiting beneath the stars.'}</p>}
        {nearbySpot && (
          <div className="pointer-events-auto w-full max-w-md rounded-2xl border border-[#e6d0a8]/45 bg-[#09111e]/90 p-4 text-left shadow-lg backdrop-blur-md">
            <p className="text-[9px] tracking-[.28em] text-[#e5c99c]">YOU FOUND A QUIET PLACE</p>
            <p className="mt-1 font-display text-xl capitalize text-[#fff0db]">{nearbySpot}</p>
            <button onClick={exploreSpot} className="mt-3 rounded-full border border-[#e6d0a8]/60 bg-[#d4ad72]/20 px-4 py-2 text-[10px] tracking-[.14em] text-[#fff0d5]">EXPLORE THIS SPOT ✦</button>
          </div>
        )}
        {discoveryMessage && <div className="pointer-events-auto max-w-md rounded-2xl border border-[#e6d0a8]/35 bg-[#09111e]/90 px-5 py-4 text-sm leading-relaxed text-[#f1dfc2] shadow-lg backdrop-blur-md">{discoveryMessage}{nearbySpot === 'telescope' && <button onClick={() => { telescopeZoom.current = false; setDiscoveryMessage('The full night sky opens around you again.') }} className="mt-3 block text-[10px] tracking-[.16em] text-[#e5c99c]">WIDEN THE VIEW ✧</button>}<button onClick={() => setDiscoveryMessage('')} className="mt-3 block text-[10px] tracking-[.16em] text-[#e5c99c]">KEEP EXPLORING →</button></div>}
        <p className="text-[9px] text-[#aeb8c8]">Drag to look · WASD / arrows to walk · Follow the little lights to discover places</p>
        <div className="pointer-events-auto grid grid-cols-3 gap-1 sm:hidden" aria-label="Walk controls">
          <span />
          <button aria-label="Walk forward" onPointerDown={event => { event.currentTarget.setPointerCapture(event.pointerId); setMovement('forward', true) }} onPointerUp={() => setMovement('forward', false)} onPointerCancel={() => setMovement('forward', false)} className="h-10 w-12 rounded-lg border border-white/25 bg-[#0a1422]/70 text-white">↑</button>
          <span />
          <button aria-label="Walk left" onPointerDown={event => { event.currentTarget.setPointerCapture(event.pointerId); setMovement('left', true) }} onPointerUp={() => setMovement('left', false)} onPointerCancel={() => setMovement('left', false)} className="h-10 w-12 rounded-lg border border-white/25 bg-[#0a1422]/70 text-white">←</button>
          <button aria-label="Walk backward" onPointerDown={event => { event.currentTarget.setPointerCapture(event.pointerId); setMovement('backward', true) }} onPointerUp={() => setMovement('backward', false)} onPointerCancel={() => setMovement('backward', false)} className="h-10 w-12 rounded-lg border border-white/25 bg-[#0a1422]/70 text-white">↓</button>
          <button aria-label="Walk right" onPointerDown={event => { event.currentTarget.setPointerCapture(event.pointerId); setMovement('right', true) }} onPointerUp={() => setMovement('right', false)} onPointerCancel={() => setMovement('right', false)} className="h-10 w-12 rounded-lg border border-white/25 bg-[#0a1422]/70 text-white">→</button>
        </div>
      </div>
    </section>
  )
}
