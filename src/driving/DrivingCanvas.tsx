import { useEffect, useRef, type RefObject } from 'react'
import * as THREE from 'three'
import { FINISH, type Content } from '../defaults'
import type { Clock } from '../Windshield'

type Props = {
  clock: RefObject<Clock>
  content: Content
  scene: number
  time: number
  minimal: boolean
}

const routePoints = [
  [0, 0, 0], [0, 0, -18], [4, 0, -38], [12, 1, -58], [10, 2, -82],
  [1, 5, -108], [-8, 8, -132], [-5, 12, -158], [7, 16, -184],
  [18, 20, -210], [12, 24, -238], [0, 28, -260],
] as const

export function DrivingCanvas({ clock, content, scene, time, minimal }: Props) {
  const host = useRef<HTMLDivElement>(null)
  const props = useRef({ clock, content, scene, time, minimal })
  props.current = { clock, content, scene, time, minimal }

  useEffect(() => {
    const hostEl = host.current
    if (!hostEl) return

    const scene3d = new THREE.Scene()
    scene3d.background = new THREE.Color('#08111f')
    scene3d.fog = new THREE.FogExp2('#111827', 0.0038)

    const camera = new THREE.PerspectiveCamera(58, 1, 0.1, 600)
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 0.88
    hostEl.appendChild(renderer.domElement)

    const curve = new THREE.CatmullRomCurve3(
      routePoints.map(([x, y, z]) => new THREE.Vector3(x, y, z)),
      false,
      'catmullrom',
      0.35,
    )
    const routeLength = curve.getLength()

    const road = makeRoad(curve)
    road.receiveShadow = true
    scene3d.add(road)

    // A subtle dashed centre divider makes the route's true alignment visible.
    const centreDivider = makeCentreDivider(curve)
    scene3d.add(centreDivider)

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(600, 600),
      new THREE.MeshStandardMaterial({ color: '#10171c', roughness: 1 }),
    )
    ground.rotation.x = -Math.PI / 2
    ground.position.set(0, -0.12, -130)
    ground.receiveShadow = true
    scene3d.add(ground)

    const sun = new THREE.DirectionalLight('#c8d7ea', 1.8)
    sun.position.set(-40, 70, -20)
    sun.castShadow = true
    sun.shadow.mapSize.set(1024, 1024)
    scene3d.add(sun)
    scene3d.add(new THREE.HemisphereLight('#6d829b', '#17130f', 1.15))

    const cityLights = new THREE.Group()
    for (let i = 0; i < 38; i++) {
      const z = -7 - i * 4.2
      const side = i % 2 ? 1 : -1
      const x = side * (9 + (i % 5) * 2)
      const h = 2 + (i % 7) * 0.7
      const building = new THREE.Mesh(
        new THREE.BoxGeometry(2.2 + (i % 3), h, 2.2),
        new THREE.MeshStandardMaterial({ color: i % 4 === 0 ? '#202a35' : '#17202a', roughness: 0.9 }),
      )
      building.position.set(x, h / 2 - 0.1, z)
      cityLights.add(building)
      if (i < 18) {
        const light = new THREE.PointLight(i % 3 ? '#e8c28a' : '#9db4cf', 0.8, 12)
        light.position.set(x, h * 0.75, z)
        cityLights.add(light)
      }
    }
    scene3d.add(cityLights)

    const trees = new THREE.Group()
    for (let i = 0; i < 95; i++) {
      const z = -8 - i * 2.8
      const x = (i % 2 ? 1 : -1) * (15 + (i * 7 % 18))
      const y = curve.getPointAt(THREE.MathUtils.clamp((-z) / routeLength, 0, 1)).y
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.09, 0.13, 1.5, 6),
        new THREE.MeshStandardMaterial({ color: '#282018', roughness: 1 }),
      )
      trunk.position.set(x, y + 0.75, z)
      const crown = new THREE.Mesh(
        new THREE.ConeGeometry(1.1 + (i % 3) * 0.15, 3.2 + (i % 4) * 0.25, 7),
        new THREE.MeshStandardMaterial({ color: i % 5 === 0 ? '#26382c' : '#1d3026', roughness: 1 }),
      )
      crown.position.set(x, y + 2.9, z)
      trees.add(trunk, crown)
    }
    scene3d.add(trees)

    const stars = makeStars()
    scene3d.add(stars)

    const rain = makeRain()
    rain.visible = false
    scene3d.add(rain)

    const milestoneMarks = new THREE.Group()
    ;[15, 34, 53, 77, 98].forEach((progress, index) => {
      const t = progress / FINISH
      const point = curve.getPointAt(t)
      const marker = new THREE.Mesh(
        new THREE.CylinderGeometry(0.25, 0.38, 1.8, 8),
        new THREE.MeshStandardMaterial({
          color: index % 2 ? '#e0bb83' : '#aabbd0',
          emissive: '#bd9557',
          emissiveIntensity: 0.35,
        }),
      )
      marker.position.copy(point).add(new THREE.Vector3(index % 2 ? 7 : -7, 1.4, 0))
      milestoneMarks.add(marker)
    })
    scene3d.add(milestoneMarks)

    const vehicle = makeVehicle()
    scene3d.add(vehicle)

    const steering = new THREE.Group()
    const wheel = new THREE.Mesh(
      new THREE.TorusGeometry(0.42, 0.055, 10, 32),
      new THREE.MeshStandardMaterial({ color: '#08090b', roughness: 0.45 }),
    )
    wheel.position.set(0, -0.05, 0)
    steering.add(wheel)
    steering.position.set(0.05, -0.35, 0.82)
    camera.add(steering)
    scene3d.add(camera)

    const keys = new Set<string>()
    const keyDown = (event: KeyboardEvent) => keys.add(event.key.toLowerCase())
    const keyUp = (event: KeyboardEvent) => keys.delete(event.key.toLowerCase())
    window.addEventListener('keydown', keyDown)
    window.addEventListener('keyup', keyUp)

    const resize = () => {
      const width = hostEl.clientWidth
      const height = hostEl.clientHeight
      renderer.setSize(width, height, false)
      camera.aspect = width / height
      camera.updateProjectionMatrix()
    }
    const observer = new ResizeObserver(resize)
    observer.observe(hostEl)
    resize()

    let raf = 0
    let previous = performance.now()
    let steeringAmount = 0

    const animate = (now: number) => {
      raf = requestAnimationFrame(animate)
      const delta = Math.min((now - previous) / 1000, 0.05)
      previous = now
      const current = props.current
      const progress = THREE.MathUtils.clamp(current.time / FINISH, 0, 1)
      const point = curve.getPointAt(progress)
      const ahead = curve.getTangentAt(THREE.MathUtils.clamp(progress + 0.006, 0, 1)).normalize()
      const worldUp = new THREE.Vector3(0, 1, 0)
      const right = new THREE.Vector3().crossVectors(ahead, worldUp).normalize()
      const targetTurn = (keys.has('a') || keys.has('arrowleft') ? -1 : 0) + (keys.has('d') || keys.has('arrowright') ? 1 : 0)
      steeringAmount = THREE.MathUtils.damp(steeringAmount, targetTurn, 7, delta)

      // Keep the driver's eye exactly over the road centreline. Steering only
      // animates the wheel/car response; it must never pull the camera sideways
      // or make the view look away from the centre divider on bends.
      const cameraPosition = point.clone().add(worldUp.clone().multiplyScalar(1.65)).add(ahead.clone().multiplyScalar(-0.2))
      camera.position.lerp(cameraPosition, 1 - Math.pow(0.001, delta))
      const lookTarget = point.clone().add(ahead.clone().multiplyScalar(12)).add(worldUp.clone().multiplyScalar(1.2))
      camera.lookAt(lookTarget)

      vehicle.position.copy(point).add(worldUp.clone().multiplyScalar(-0.05))
      vehicle.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, -1), ahead)
      vehicle.rotateZ(-steeringAmount * 0.035)

      wheel.rotation.z = -steeringAmount * 0.58
      vehicle.visible = progress > 0.015

      const parked = current.time >= FINISH
      const rainVisible = current.content.rain && current.time > 36 && current.time < 98
      rain.visible = rainVisible
      if (rainVisible) {
        rain.position.copy(camera.position)
        const positions = rain.geometry.attributes.position as THREE.BufferAttribute
        for (let i = 0; i < positions.count; i++) {
          let y = positions.getY(i) - delta * (18 + (i % 5))
          if (y < -5) y = 9
          positions.setY(i, y)
        }
        positions.needsUpdate = true
      }

      stars.visible = current.time > 82
      stars.rotation.y += delta * 0.002
      const night = THREE.MathUtils.smoothstep(current.time, 18, 78)
      if (scene3d.background instanceof THREE.Color) {
        scene3d.background.lerpColors(
          new THREE.Color('#08111f'),
          new THREE.Color('#020617'),
          night,
        )
      }
      sun.intensity = 1.55 - night * 1.1
      renderer.toneMappingExposure = parked ? 0.68 : 0.88

      cityLights.visible = current.time < 58
      trees.visible = current.time > 10
      milestoneMarks.visible = !current.minimal
      renderer.render(scene3d, camera)
    }

    raf = requestAnimationFrame(animate)
    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
      window.removeEventListener('keydown', keyDown)
      window.removeEventListener('keyup', keyUp)
      scene3d.traverse(object => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose()
          const materials = Array.isArray(object.material) ? object.material : [object.material]
          materials.forEach(material => material.dispose())
        }
      })
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [])

  return (
    <div ref={host} className="absolute inset-0 overflow-hidden bg-[#08111f]" aria-hidden="true">
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[19%] bg-linear-to-t from-[#03050a]/95 to-transparent" />
      <div className="pointer-events-none absolute left-1/2 bottom-[7.5%] z-10 h-28 w-[58vw] max-w-xl -translate-x-1/2">
        <div className="absolute inset-x-[8%] bottom-0 h-[68%] rounded-[50%_50%_18%_18%] border border-[#c7bda8]/20 bg-[linear-gradient(145deg,#111722,#05070a)] shadow-[0_-12px_35px_#000]">
          <div className="absolute left-1/2 top-[40%] size-[46%] -translate-x-1/2 -translate-y-1/2 rounded-full border-[8px] border-[#171a20] shadow-[0_0_0_1px_#b9a98a,0_0_22px_#000]" />
          <div className="absolute inset-x-[13%] bottom-[12%] h-[25%] rounded-[50%] bg-[#090b10] shadow-[inset_0_2px_8px_#d9d1bc20]" />
        </div>
      </div>
    </div>
  )
}

function makeRoad(curve: THREE.CatmullRomCurve3) {
  const length = 260
  const samples = 520
  const halfWidth = 4.2
  const positions: number[] = []
  const uvs: number[] = []
  const indices: number[] = []
  for (let i = 0; i <= samples; i++) {
    const t = i / samples
    const point = curve.getPointAt(t)
    const tangent = curve.getTangentAt(t).normalize()
    const right = new THREE.Vector3().crossVectors(tangent, new THREE.Vector3(0, 1, 0)).normalize()
    for (const side of [-1, 1]) {
      const vertex = point.clone().add(right.clone().multiplyScalar(side * halfWidth))
      vertex.y += 0.03
      positions.push(vertex.x, vertex.y, vertex.z)
      uvs.push(side === -1 ? 0 : 1, t * length)
    }
    if (i < samples) {
      const base = i * 2
      indices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2)
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return new THREE.Mesh(
    geometry,
    new THREE.MeshStandardMaterial({ color: '#15191d', roughness: 0.82, metalness: 0.05 }),
  )
}

function makeCentreDivider(curve: THREE.CatmullRomCurve3) {
  const points: THREE.Vector3[] = []
  const samples = 520
  const dashEvery = 18
  const dashLength = 8
  for (let i = 0; i < samples; i++) {
    const t = i / samples
    if (i % dashEvery >= dashLength) continue
    const point = curve.getPointAt(t)
    point.y += 0.075
    points.push(point)
  }
  const geometry = new THREE.BufferGeometry().setFromPoints(points)
  return new THREE.Line(
    geometry,
    new THREE.LineBasicMaterial({ color: '#c7bda8', transparent: true, opacity: 0.72 }),
  )
}

function makeStars() {
  const positions: number[] = []
  for (let i = 0; i < 700; i++) {
    const radius = 180 + Math.random() * 220
    const theta = Math.random() * Math.PI * 2
    const phi = Math.random() * Math.PI * 0.44
    positions.push(
      Math.cos(theta) * Math.sin(phi) * radius,
      Math.cos(phi) * radius + 35,
      Math.sin(theta) * Math.sin(phi) * radius - 260,
    )
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  return new THREE.Points(
    geometry,
    new THREE.PointsMaterial({ color: '#d7e2f7', size: 0.7, sizeAttenuation: true, transparent: true, opacity: 0.9 }),
  )
}

function makeRain() {
  const positions: number[] = []
  for (let i = 0; i < 750; i++) {
    positions.push((Math.random() - 0.5) * 30, Math.random() * 14 - 5, (Math.random() - 0.5) * 30)
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  return new THREE.Points(
    geometry,
    new THREE.PointsMaterial({ color: '#91a9c4', size: 0.035, transparent: true, opacity: 0.55 }),
  )
}

function makeVehicle() {
  const vehicle = new THREE.Group()
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(1.7, 0.48, 3.8),
    new THREE.MeshStandardMaterial({ color: '#17202b', roughness: 0.35, metalness: 0.45 }),
  )
  body.position.y = 0.55
  body.castShadow = true
  vehicle.add(body)
  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(1.48, 0.55, 1.8),
    new THREE.MeshStandardMaterial({ color: '#09101a', roughness: 0.12, metalness: 0.15 }),
  )
  cabin.position.set(0, 1.02, -0.15)
  cabin.castShadow = true
  vehicle.add(cabin)
  for (const x of [-0.78, 0.78]) for (const z of [-1.25, 1.25]) {
    const wheel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.35, 0.35, 0.22, 16),
      new THREE.MeshStandardMaterial({ color: '#050607', roughness: 0.8 }),
    )
    wheel.rotation.z = Math.PI / 2
    wheel.position.set(x, 0.35, z)
    vehicle.add(wheel)
  }
  return vehicle
}
