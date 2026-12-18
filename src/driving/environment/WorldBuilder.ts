import * as THREE from 'three'
import { RoadNetwork } from '../roads/RoadNetwork'

export function buildWorldEnvironment(network: RoadNetwork, isMobile: boolean): THREE.Group {
  const world = new THREE.Group()
  const main = network.mainRoad

  // Ground terrain plane
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(3400, 3400),
    new THREE.MeshStandardMaterial({ color: '#172235', roughness: 0.98, metalness: 0.02 }),
  )
  ground.rotation.x = -Math.PI / 2
  ground.position.set(0, -0.25, -950)
  ground.receiveShadow = true
  world.add(ground)

  // Harbor water plane under city & bridge
  const water = new THREE.Mesh(
    new THREE.PlaneGeometry(900, 620),
    new THREE.MeshStandardMaterial({ color: '#10243a', roughness: 0.25, metalness: 0.65 }),
  )
  water.rotation.x = -Math.PI / 2
  water.position.set(60, -0.1, -550)
  world.add(water)

  // 1. Streetlights along residential, city, and bridge (0m to 770m)
  const lampCount = 72
  const poleGeo = new THREE.CylinderGeometry(0.07, 0.1, 5.2, 6)
  const poleMat = new THREE.MeshStandardMaterial({ color: '#272f3b', roughness: 0.7 })
  const bulbGeo = new THREE.SphereGeometry(0.22, 8, 8)
  const bulbMat = new THREE.MeshStandardMaterial({
    color: '#ffe0a8',
    emissive: '#e8b366',
    emissiveIntensity: 1.8,
  })

  const poles = new THREE.InstancedMesh(poleGeo, poleMat, lampCount)
  const bulbs = new THREE.InstancedMesh(bulbGeo, bulbMat, lampCount)
  const dummy = new THREE.Object3D()

  for (let i = 0; i < lampCount; i++) {
    const dist = 14 + i * 10.5
    const t = THREE.MathUtils.clamp(dist / main.length, 0, 1)
    const pt = main.curve.getPointAt(t)
    const tan = main.curve.getTangentAt(t).normalize()
    const right = new THREE.Vector3().crossVectors(tan, new THREE.Vector3(0, 1, 0)).normalize()
    const side = i % 2 === 0 ? 1 : -1

    const bx = pt.x + right.x * side * 5.6
    const bz = pt.z + right.z * side * 5.6

    dummy.position.set(bx, pt.y + 2.6, bz)
    dummy.rotation.set(0, 0, 0)
    dummy.updateMatrix()
    poles.setMatrixAt(i, dummy.matrix)

    dummy.position.set(bx - right.x * side * 0.5, pt.y + 5.15, bz - right.z * side * 0.5)
    dummy.updateMatrix()
    bulbs.setMatrixAt(i, dummy.matrix)

    // Add real point lights at sparse intervals for actual road illumination
    if (i % (isMobile ? 8 : 5) === 0 && dist < 500) {
      const pLight = new THREE.PointLight('#f0c98d', 3.4, 30, 1.45)
      pLight.position.set(bx - right.x * side * 0.5, pt.y + 4.9, bz - right.z * side * 0.5)
      world.add(pLight)
    }
  }
  poles.instanceMatrix.needsUpdate = true
  bulbs.instanceMatrix.needsUpdate = true
  world.add(poles, bulbs)

  // 2. City & Residential Buildings (0m to 480m) + distant skyline under bridge
  const buildingCount = 96
  const boxGeo = new THREE.BoxGeometry(1, 1, 1)
  const buildingMat = new THREE.MeshStandardMaterial({ color: '#202d42', roughness: 0.88 })
  const buildings = new THREE.InstancedMesh(boxGeo, buildingMat, buildingCount)
  const winMat = new THREE.MeshStandardMaterial({
    color: '#ffe3b3',
    emissive: '#d6a45a',
    emissiveIntensity: 0.9,
  })
  const windows = new THREE.InstancedMesh(new THREE.BoxGeometry(0.45, 0.3, 0.45), winMat, buildingCount)

  for (let i = 0; i < buildingCount; i++) {
    const dist = 16 + (i % 48) * 10
    const t = THREE.MathUtils.clamp(dist / main.length, 0, 1)
    const pt = main.curve.getPointAt(t)
    const tan = main.curve.getTangentAt(t).normalize()
    const right = new THREE.Vector3().crossVectors(tan, new THREE.Vector3(0, 1, 0)).normalize()
    const side = i < 48 ? -1 : 1
    const isDowntown = dist > 175
    const lateral = (isDowntown ? 13 : 11) + (i % 5) * 4.5
    const w = isDowntown ? 5 + (i % 4) * 1.8 : 4.2
    const h = isDowntown ? 9 + (i % 7) * 4.2 : 3.2 + (i % 3) * 1.2
    const d = 5 + (i % 3) * 2

    const bx = pt.x + right.x * side * lateral
    const bz = pt.z + right.z * side * lateral
    const baseY = dist > 460 ? 0 : pt.y

    dummy.position.set(bx, baseY + h * 0.5 - 0.2, bz)
    dummy.scale.set(w, h, d)
    dummy.rotation.y = Math.atan2(tan.x, tan.z)
    dummy.updateMatrix()
    buildings.setMatrixAt(i, dummy.matrix)

    dummy.position.set(bx - right.x * side * (w * 0.38), baseY + h * 0.65, bz - right.z * side * (d * 0.38))
    dummy.scale.set(1, 1, 1)
    dummy.updateMatrix()
    windows.setMatrixAt(i, dummy.matrix)
  }
  buildings.instanceMatrix.needsUpdate = true
  windows.instanceMatrix.needsUpdate = true
  world.add(buildings, windows)

  // 3. Trees along Memory Lane, Forest Highway & Mountain Pass (780m to 1680m)
  const treeCount = isMobile ? 200 : 340
  const trunkGeo = new THREE.CylinderGeometry(0.14, 0.22, 2.2, 6)
  const trunkMat = new THREE.MeshStandardMaterial({ color: '#241b14', roughness: 0.95 })
  const crownGeo = new THREE.ConeGeometry(1.7, 5.4, 7)
  const crownMat = new THREE.MeshStandardMaterial({ color: '#263c35', roughness: 0.92 })

  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCount)
  const crowns = new THREE.InstancedMesh(crownGeo, crownMat, treeCount)

  let placed = 0
  for (let i = 0; i < treeCount * 2 && placed < treeCount; i++) {
    const dist = 780 + (i / (treeCount * 2)) * 900
    const t = THREE.MathUtils.clamp(dist / main.length, 0, 1)
    const pt = main.curve.getPointAt(t)
    const tan = main.curve.getTangentAt(t).normalize()
    const right = new THREE.Vector3().crossVectors(tan, new THREE.Vector3(0, 1, 0)).normalize()
    const side = i % 2 === 0 ? 1 : -1
    const lateral = 9.5 + ((i * 17) % 24)
    const tx = pt.x + right.x * side * lateral
    const tz = pt.z + right.z * side * lateral

    // Ensure tree is not inside any road or parking bay
    const q = network.queryPosition(new THREE.Vector3(tx, pt.y, tz))
    if (Math.abs(q.lateralOffset) < q.maxLateral + 2.2) continue

    const scale = 0.8 + ((i * 13) % 7) * 0.14
    dummy.position.set(tx, pt.y + 1.0 * scale, tz)
    dummy.scale.set(scale, scale, scale)
    dummy.rotation.set(0, (i * 0.7) % Math.PI, 0)
    dummy.updateMatrix()
    trunks.setMatrixAt(placed, dummy.matrix)

    dummy.position.set(tx, pt.y + 4.3 * scale, tz)
    dummy.updateMatrix()
    crowns.setMatrixAt(placed, dummy.matrix)
    placed++
  }
  trunks.count = placed
  crowns.count = placed
  trunks.instanceMatrix.needsUpdate = true
  crowns.instanceMatrix.needsUpdate = true
  world.add(trunks, crowns)

  // 4. Mountain silhouettes around the pass & overlook
  const mountainMat = new THREE.MeshStandardMaterial({ color: '#1b2a40', roughness: 0.96, flatShading: true })
  const mountainSpecs = [
    [-160, 15, -1420, 110, 95],
    [175, 18, -1490, 130, 110],
    [-190, 22, -1630, 140, 125],
    [185, 25, -1720, 150, 130],
    [-140, 30, -1960, 170, 145],
    [150, 30, -1990, 180, 150],
    [0, 26, -2140, 220, 140],
  ]
  for (const [mx, my, mz, radius, height] of mountainSpecs) {
    const m = new THREE.Mesh(new THREE.ConeGeometry(radius, height, 6), mountainMat)
    m.position.set(mx, my + height * 0.35, mz)
    world.add(m)
  }

  return world
}
