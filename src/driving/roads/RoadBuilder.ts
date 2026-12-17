import * as THREE from 'three'
import { RoadNetwork, type RoadSpline } from './RoadNetwork'
import { SIDE_ROADS } from '../data/routeConfig'

export interface RoadBuildResult {
  group: THREE.Group
  roadMaterials: THREE.MeshStandardMaterial[]
  bayRingMeshes: Map<string, THREE.Mesh>
}

export function buildRoadMeshes(network: RoadNetwork): RoadBuildResult {
  const group = new THREE.Group()
  const roadMaterials: THREE.MeshStandardMaterial[] = []
  const bayRingMeshes = new Map<string, THREE.Mesh>()

  const asphaltMat = new THREE.MeshStandardMaterial({
    color: '#171b22',
    roughness: 0.78,
    metalness: 0.08,
  })
  roadMaterials.push(asphaltMat)

  const shoulderMat = new THREE.MeshStandardMaterial({
    color: '#11161d',
    roughness: 0.92,
    metalness: 0.02,
  })

  const centerLineMat = new THREE.MeshStandardMaterial({
    color: '#c7aa77',
    emissive: '#3d2f1a',
    emissiveIntensity: 0.25,
    roughness: 0.6,
  })

  const edgeLineMat = new THREE.MeshStandardMaterial({
    color: '#9aa4b4',
    emissive: '#1d2430',
    emissiveIntensity: 0.15,
    roughness: 0.6,
  })

  for (const spline of network.roads.values()) {
    // Main asphalt ribbon
    const roadMesh = createRibbonMesh(spline, spline.halfWidth, 0.02, asphaltMat)
    roadMesh.receiveShadow = true
    group.add(roadMesh)

    // Shoulder ribbon
    const shoulderMesh = createRibbonMesh(spline, spline.halfWidth + 1.25, -0.02, shoulderMat)
    shoulderMesh.receiveShadow = true
    group.add(shoulderMesh)

    // Edge lines
    for (const side of [-1, 1]) {
      const edgeMesh = createLineRibbon(spline, side * (spline.halfWidth - 0.28), 0.04, 0.09, edgeLineMat)
      group.add(edgeMesh)
    }

    // Dashed center line
    const centerDashes = createDashedCenterLine(spline, centerLineMat)
    group.add(centerDashes)
  }

  // Bridge deck & guardrails (main road 485m to 775m)
  const bridgeGroup = buildBridgeStructure(network.mainRoad)
  group.add(bridgeGroup)

  // Forest & mountain roadside guardrails
  const mountainRails = buildGuardrails(network.mainRoad, 1100, 1740)
  group.add(mountainRails)

  // Parking bays & roadside signs
  for (const bay of network.parkingBays) {
    const bayGroup = new THREE.Group()
    bayGroup.position.copy(bay.center)

    const angle = Math.atan2(bay.forward.x, bay.forward.z)
    bayGroup.rotation.y = angle

    // Paved bay pad
    const pad = new THREE.Mesh(
      new THREE.BoxGeometry(bay.width, 0.08, bay.length),
      asphaltMat,
    )
    pad.position.y = -0.01
    pad.receiveShadow = true
    bayGroup.add(pad)

    // Glowing amber/gold bay ring on asphalt
    const borderGeo = new THREE.RingGeometry(
      bay.milestone.isFinal ? 5.6 : 2.9,
      bay.milestone.isFinal ? 6.2 : 3.35,
      36,
    )
    borderGeo.rotateX(-Math.PI / 2)
    const borderMat = new THREE.MeshBasicMaterial({
      color: '#f2cf94',
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
    })
    const borderRing = new THREE.Mesh(borderGeo, borderMat)
    borderRing.position.y = 0.06
    bayGroup.add(borderRing)
    bayRingMeshes.set(bay.milestone.id, borderRing)

    // Illuminated roadside milestone beacon & sign
    const signSide = bay.milestone.baySide === 'right' ? 1 : -1
    const postX = bay.milestone.isFinal ? 5.8 : signSide * (bay.width * 0.5 + 0.55)
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.14, 4.4, 8),
      new THREE.MeshStandardMaterial({ color: '#2b323d', roughness: 0.6 }),
    )
    post.position.set(postX, 2.2, 0)
    bayGroup.add(post)

    const lantern = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.65, 0.55),
      new THREE.MeshStandardMaterial({
        color: '#ffe8bd',
        emissive: '#edb968',
        emissiveIntensity: 2.2,
        roughness: 0.15,
      }),
    )
    lantern.position.set(postX, 4.55, 0)
    bayGroup.add(lantern)

    // Soft vertical beacon column so the bay is easy to spot from afar
    const beaconBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.65, 9.0, 12, 1, true),
      new THREE.MeshBasicMaterial({
        color: '#e8c58d',
        transparent: true,
        opacity: 0.14,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    )
    beaconBeam.position.set(0, 4.5, 0)
    bayGroup.add(beaconBeam)

    const bayLight = new THREE.PointLight('#edb968', 5.5, 36, 1.35)
    bayLight.position.set(postX, 4.2, 0)
    bayGroup.add(bayLight)

    // Readable 3D Parking Bay signboard
    const baySign = createDirectionBoard(
      bay.milestone.title.toUpperCase(),
      bay.milestone.isFinal ? 'FINAL VIEWPOINT · PARK HERE' : 'PARKING BAY · STOP TO EXPLORE',
      bay.milestone.isFinal ? '↓' : bay.milestone.baySide === 'left' ? '←' : '→',
      3.4,
      1.35,
    )
    baySign.position.set(postX, 2.75, 2.8)
    baySign.rotation.y = Math.PI
    bayGroup.add(baySign)

    group.add(bayGroup)

    // Advance direction board ~55m before the bay on the main/side road
    const bayRoad = network.roads.get(bay.milestone.roadId) ?? network.mainRoad
    const warnDist = Math.max(20, bay.milestone.roadDistance - 55)
    const warnT = THREE.MathUtils.clamp(warnDist / bayRoad.length, 0.01, 0.99)
    const warnPt = bayRoad.curve.getPointAt(warnT)
    const warnTan = bayRoad.curve.getTangentAt(warnT).normalize()
    const warnRight = new THREE.Vector3().crossVectors(warnTan, new THREE.Vector3(0, 1, 0)).normalize()
    const warnSide = bay.milestone.baySide === 'left' ? -1 : 1
    const warnBoard = createDirectionBoard(
      bay.milestone.title.toUpperCase(),
      bay.milestone.isFinal ? 'VIEWPOINT AHEAD · 55m' : `PULL ${bay.milestone.baySide.toUpperCase()} IN 55m`,
      bay.milestone.isFinal ? '↑' : bay.milestone.baySide === 'left' ? '←' : '→',
      3.6,
      1.4,
    )
    warnBoard.position.copy(warnPt).addScaledVector(warnRight, warnSide * (bayRoad.halfWidth + 2.2))
    warnBoard.rotation.y = Math.atan2(-warnTan.x, -warnTan.z)
    group.add(warnBoard)
  }

  // Side road fork direction boards (~28m before fork & at fork)
  for (const side of SIDE_ROADS) {
    for (const offset of [-28, 0]) {
      const t = THREE.MathUtils.clamp((side.forkMainDist + offset) / network.mainRoad.length, 0, 1)
      const pt = network.mainRoad.curve.getPointAt(t)
      const tangent = network.mainRoad.curve.getTangentAt(t).normalize()
      const right = new THREE.Vector3().crossVectors(tangent, new THREE.Vector3(0, 1, 0)).normalize()
      const dir = side.forkDirection === 'right' ? 1 : -1

      const signBoard = createDirectionBoard(
        side.name.toUpperCase(),
        offset < 0 ? `OPTIONAL DETOUR · ${side.forkDirection.toUpperCase()} IN 28m` : 'OPTIONAL SIDE ROAD',
        side.forkDirection === 'left' ? '↖' : '↗',
        3.5,
        1.35,
      )
      signBoard.position.copy(pt).addScaledVector(right, dir * 6.0)
      signBoard.rotation.y = Math.atan2(-tangent.x, -tangent.z)
      group.add(signBoard)
    }
  }

  // Route region welcome boards
  const regionBoards: { dist: number; title: string; sub: string }[] = [
    { dist: 170, title: 'THE CITY', sub: 'STAY ON MAIN ROAD ↑' },
    { dist: 485, title: 'THE BRIDGE', sub: 'ELEVATED CROSSING ↑' },
    { dist: 785, title: 'MEMORY LANE', sub: 'QUIET BACK ROADS ↑' },
    { dist: 1070, title: 'FOREST HIGHWAY', sub: 'HEADLIGHTS RECOMMENDED ↑' },
    { dist: 1370, title: 'MOUNTAIN PASS', sub: 'WINDING CLIMB ↑' },
  ]
  for (const rb of regionBoards) {
    const t = THREE.MathUtils.clamp(rb.dist / network.mainRoad.length, 0, 1)
    const pt = network.mainRoad.curve.getPointAt(t)
    const tan = network.mainRoad.curve.getTangentAt(t).normalize()
    const right = new THREE.Vector3().crossVectors(tan, new THREE.Vector3(0, 1, 0)).normalize()
    const board = createDirectionBoard(rb.title, rb.sub, '↑', 3.4, 1.3)
    board.position.copy(pt).addScaledVector(right, 6.2)
    board.rotation.y = Math.atan2(-tan.x, -tan.z)
    group.add(board)
  }

  return { group, roadMaterials, bayRingMeshes }
}

function createDirectionBoard(
  title: string,
  subtitle: string,
  arrow: string,
  width: number,
  height: number,
): THREE.Group {
  const signGroup = new THREE.Group()

  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 200
  const ctx = canvas.getContext('2d')!

  // Midnight-navy sign background with gold border
  ctx.fillStyle = '#0c1628'
  ctx.fillRect(0, 0, 512, 200)
  ctx.strokeStyle = '#e8c58d'
  ctx.lineWidth = 8
  ctx.strokeRect(10, 10, 492, 180)

  // Arrow badge on left
  ctx.fillStyle = '#e8c58d'
  ctx.font = 'bold 86px sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(arrow, 66, 102)

  // Divider
  ctx.strokeStyle = 'rgba(232, 197, 141, 0.4)'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(122, 26)
  ctx.lineTo(122, 174)
  ctx.stroke()

  // Title & subtitle
  ctx.textAlign = 'left'
  ctx.fillStyle = '#f2ede4'
  ctx.font = 'bold 38px sans-serif'
  ctx.fillText(title, 142, 74, 350)

  ctx.fillStyle = '#e8c58d'
  ctx.font = 'bold 26px sans-serif'
  ctx.fillText(subtitle, 142, 134, 350)

  const tex = new THREE.CanvasTexture(canvas)
  tex.anisotropy = 4

  const boardMat = new THREE.MeshStandardMaterial({
    map: tex,
    emissive: '#ffffff',
    emissiveMap: tex,
    emissiveIntensity: 0.42,
    roughness: 0.45,
  })
  const backMat = new THREE.MeshStandardMaterial({ color: '#1b222c', roughness: 0.8 })

  const board = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, 0.08),
    [backMat, backMat, backMat, backMat, boardMat, backMat],
  )
  board.position.y = 2.65
  signGroup.add(board)

  const poleMat = new THREE.MeshStandardMaterial({ color: '#2e3744', roughness: 0.7 })
  const poleGeo = new THREE.CylinderGeometry(0.06, 0.075, 2.7, 8)
  for (const px of [-width * 0.35, width * 0.35]) {
    const pole = new THREE.Mesh(poleGeo, poleMat)
    pole.position.set(px, 1.35, 0)
    signGroup.add(pole)
  }

  return signGroup
}

function createRibbonMesh(spline: RoadSpline, halfWidth: number, yOffset: number, material: THREE.Material) {
  const samples = spline.samples
  const positions: number[] = []
  const uvs: number[] = []
  const indices: number[] = []

  for (let i = 0; i < samples.length; i++) {
    const s = samples[i]
    for (const side of [-1, 1]) {
      const v = s.point.clone().addScaledVector(s.right, side * halfWidth)
      v.y += yOffset
      positions.push(v.x, v.y, v.z)
      uvs.push(side === -1 ? 0 : 1, s.dist * 0.2)
    }
    if (i < samples.length - 1) {
      const base = i * 2
      indices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2)
    }
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return new THREE.Mesh(geo, material)
}

function createLineRibbon(
  spline: RoadSpline,
  lateralOffset: number,
  yOffset: number,
  halfLineWidth: number,
  material: THREE.Material,
) {
  const samples = spline.samples
  const positions: number[] = []
  const indices: number[] = []

  for (let i = 0; i < samples.length; i++) {
    const s = samples[i]
    for (const side of [-1, 1]) {
      const v = s.point.clone().addScaledVector(s.right, lateralOffset + side * halfLineWidth)
      v.y += yOffset
      positions.push(v.x, v.y, v.z)
    }
    if (i < samples.length - 1) {
      const base = i * 2
      indices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2)
    }
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return new THREE.Mesh(geo, material)
}

function createDashedCenterLine(spline: RoadSpline, material: THREE.Material) {
  const dashGeo = new THREE.BoxGeometry(0.14, 0.02, 2.2)
  const count = Math.floor(spline.length / 6.5)
  const instanced = new THREE.InstancedMesh(dashGeo, material, count)
  const dummy = new THREE.Object3D()

  for (let i = 0; i < count; i++) {
    const t = THREE.MathUtils.clamp((i * 6.5 + 2) / spline.length, 0, 1)
    const pt = spline.curve.getPointAt(t)
    const tan = spline.curve.getTangentAt(t).normalize()
    dummy.position.set(pt.x, pt.y + 0.045, pt.z)
    dummy.lookAt(pt.x + tan.x, pt.y + tan.y + 0.045, pt.z + tan.z)
    dummy.updateMatrix()
    instanced.setMatrixAt(i, dummy.matrix)
  }
  instanced.instanceMatrix.needsUpdate = true
  return instanced
}

function buildBridgeStructure(mainRoad: RoadSpline) {
  const group = new THREE.Group()
  const postGeo = new THREE.BoxGeometry(0.22, 1.15, 0.22)
  const railMat = new THREE.MeshStandardMaterial({ color: '#394657', metalness: 0.45, roughness: 0.5 })
  const pillarMat = new THREE.MeshStandardMaterial({ color: '#1b222c', roughness: 0.85 })
  const lampMat = new THREE.MeshStandardMaterial({
    color: '#ffe3b3',
    emissive: '#e8b366',
    emissiveIntensity: 1.5,
  })

  for (let d = 500; d <= 750; d += 12) {
    const t = d / mainRoad.length
    const pt = mainRoad.curve.getPointAt(t)
    const tan = mainRoad.curve.getTangentAt(t).normalize()
    const right = new THREE.Vector3().crossVectors(tan, new THREE.Vector3(0, 1, 0)).normalize()

    for (const side of [-1, 1]) {
      const post = new THREE.Mesh(postGeo, railMat)
      post.position.copy(pt).addScaledVector(right, side * 4.9)
      post.position.y += 0.58
      group.add(post)

      if (d % 24 === 0) {
        const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), lampMat)
        lamp.position.copy(pt).addScaledVector(right, side * 4.9)
        lamp.position.y += 2.2
        group.add(lamp)
      }
    }

    if (d % 36 === 0) {
      const pillarHeight = Math.max(2, pt.y + 4)
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.4, pillarHeight, 1.4), pillarMat)
      pillar.position.set(pt.x, pt.y - pillarHeight * 0.5 - 0.1, pt.z)
      group.add(pillar)
    }
  }
  return group
}

function buildGuardrails(mainRoad: RoadSpline, startDist: number, endDist: number) {
  const group = new THREE.Group()
  const postGeo = new THREE.BoxGeometry(0.12, 0.72, 0.12)
  const railMat = new THREE.MeshStandardMaterial({ color: '#4c5563', metalness: 0.4, roughness: 0.55 })

  for (let d = startDist; d <= endDist; d += 10) {
    const t = d / mainRoad.length
    const pt = mainRoad.curve.getPointAt(t)
    const tan = mainRoad.curve.getTangentAt(t).normalize()
    const right = new THREE.Vector3().crossVectors(tan, new THREE.Vector3(0, 1, 0)).normalize()

    for (const side of [-1, 1]) {
      const post = new THREE.Mesh(postGeo, railMat)
      post.position.copy(pt).addScaledVector(right, side * 5.05)
      post.position.y += 0.36
      group.add(post)
    }
  }
  return group
}
