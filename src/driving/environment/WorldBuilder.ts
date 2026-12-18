import * as THREE from 'three'
import { RoadNetwork } from '../roads/RoadNetwork'
import { buildHarborPier } from './HarborPier'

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
  world.add(buildHarborPier())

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
  const windows = new THREE.InstancedMesh(new THREE.BoxGeometry(0.45, 0.3, 0.08), winMat, buildingCount * 4)

  for (let i = 0; i < buildingCount; i++) {
    const dist = 16 + (i % 48) * 10
    const t = THREE.MathUtils.clamp(dist / main.length, 0, 1)
    const pt = main.curve.getPointAt(t)
    const tan = main.curve.getTangentAt(t).normalize()
    const right = new THREE.Vector3().crossVectors(tan, new THREE.Vector3(0, 1, 0)).normalize()
    const side = i < 48 ? -1 : 1
    const isDowntown = dist > 175
    const lateral = (isDowntown ? 112 : 96) + (i % 5) * 14
    const w = (isDowntown ? 5 + (i % 4) * 1.8 : 4.2) * 0.72
    const h = (isDowntown ? 9 + (i % 7) * 4.2 : 3.2 + (i % 3) * 1.2) * 0.72
    const d = (5 + (i % 3) * 2) * 0.8

    const bx = pt.x + right.x * side * lateral
    const bz = pt.z + right.z * side * lateral
    const baseY = dist > 460 ? 0 : pt.y

    dummy.position.set(bx, baseY + h * 0.5 - 0.2, bz)
    dummy.scale.set(w, h, d)
    dummy.rotation.y = Math.atan2(tan.x, tan.z)
    dummy.updateMatrix()
    buildings.setMatrixAt(i, dummy.matrix)

    // A few lit floors on the road-facing facade make the city read as
    // inhabited architecture instead of a row of dark placeholder blocks.
    for (let floor = 0; floor < 4; floor++) {
      const windowY = baseY + h * (0.24 + floor * 0.17)
      dummy.position.set(
        bx - right.x * side * (w * 0.38),
        windowY,
        bz - right.z * side * (d * 0.38),
      )
      dummy.scale.set(1, 1, 1)
      dummy.rotation.y = Math.atan2(tan.x, tan.z)
      dummy.updateMatrix()
      windows.setMatrixAt(i * 4 + floor, dummy.matrix)
    }
  }
  buildings.instanceMatrix.needsUpdate = true
  windows.instanceMatrix.needsUpdate = true
  world.add(buildings, windows)

  // 3. Layered tree line: dense, enclosing forest first; trees thin out
  // through the climb so the mountain sky is gradually revealed.
  const treeCount = isMobile ? 250 : 420
  const trunkGeo = new THREE.CylinderGeometry(0.14, 0.22, 2.2, 6)
  const trunkMat = new THREE.MeshStandardMaterial({ color: '#241b14', roughness: 0.95 })
  const crownGeo = new THREE.ConeGeometry(1.7, 5.4, 7)
  const crownMat = new THREE.MeshStandardMaterial({ color: '#263c35', roughness: 0.92 })
  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCount)
  const crowns = new THREE.InstancedMesh(crownGeo, crownMat, treeCount)

  let placed = 0
  for (let i = 0; i < treeCount * 3 && placed < treeCount; i++) {
    const forestShare = 0.72
    const inForest = i / (treeCount * 3) < forestShare
    const localT = inForest
      ? (i / (treeCount * 3)) / forestShare
      : (i / (treeCount * 3) - forestShare) / (1 - forestShare)
    const dist = inForest
      ? 1035 + localT * 360
      : localT < 0.45
        ? 780 + (localT / 0.45) * 255
        : 1405 + ((localT - 0.45) / 0.55) * 275
    const t = THREE.MathUtils.clamp(dist / main.length, 0, 1)
    const pt = main.curve.getPointAt(t)
    const tan = main.curve.getTangentAt(t).normalize()
    const right = new THREE.Vector3().crossVectors(tan, new THREE.Vector3(0, 1, 0)).normalize()
    const side = i % 2 === 0 ? 1 : -1
    const lateral = (inForest ? 10.5 : 13.5) + ((i * 17) % (inForest ? 25 : 28))
    const tx = pt.x + right.x * side * lateral
    const tz = pt.z + right.z * side * lateral

    // Keep every trunk outside the drivable road and parking envelopes.
    const q = network.queryPosition(new THREE.Vector3(tx, pt.y, tz))
    if (Math.abs(q.lateralOffset) < q.maxLateral + 2.4) continue

    const baseScale = 0.78 + ((i * 13) % 7) * 0.13
    const forestFactor = inForest ? 1.22 : THREE.MathUtils.lerp(1.0, 0.68, localT)
    const scale = baseScale * forestFactor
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


  // 5. Continuous roadside reflectors: small warm markers make bends legible
  // without turning the night drive into a brightly lit arcade track.
  const reflectorCount = Math.floor(main.length / 22) * 2;
  const reflectorGeo = new THREE.CylinderGeometry(0.045, 0.055, 0.72, 6);
  const reflectorPostMat = new THREE.MeshStandardMaterial({ color: '#303846', roughness: 0.72 });
  const reflectorCapMat = new THREE.MeshStandardMaterial({
    color: '#ffe5b5',
    emissive: '#d99d50',
    emissiveIntensity: 1.25,
    roughness: 0.3,
  });
  const reflectorPosts = new THREE.InstancedMesh(reflectorGeo, reflectorPostMat, reflectorCount);
  const reflectorCaps = new THREE.InstancedMesh(new THREE.BoxGeometry(0.13, 0.12, 0.08), reflectorCapMat, reflectorCount);
  let reflectorIndex = 0;
  for (let dist = 22; dist < main.length - 12; dist += 22) {
    const pt = main.curve.getPointAt(dist / main.length);
    const tangent = main.curve.getTangentAt(dist / main.length).normalize();
    const right = new THREE.Vector3().crossVectors(tangent, new THREE.Vector3(0, 1, 0)).normalize();
    for (const side of [-1, 1]) {
      dummy.position.copy(pt).addScaledVector(right, side * 4.55);
      dummy.position.y += 0.36;
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      reflectorPosts.setMatrixAt(reflectorIndex, dummy.matrix);
      dummy.position.y += 0.28;
      dummy.position.addScaledVector(right, -side * 0.035);
      dummy.updateMatrix();
      reflectorCaps.setMatrixAt(reflectorIndex, dummy.matrix);
      reflectorIndex++;
    }
  }
  reflectorPosts.count = reflectorIndex;
  reflectorCaps.count = reflectorIndex;
  reflectorPosts.instanceMatrix.needsUpdate = true;
  reflectorCaps.instanceMatrix.needsUpdate = true;
  world.add(reflectorPosts, reflectorCaps);

  // 6. The bridge gets a recognisable silhouette: paired pylons and fine
  // suspension cables above the elevated crossing, with no traffic.
  const bridgeMat = new THREE.MeshStandardMaterial({ color: '#344154', metalness: 0.42, roughness: 0.48 });
  const cableMat = new THREE.LineBasicMaterial({ color: '#9aaec8', transparent: true, opacity: 0.42 });
  for (const towerDist of [555, 690]) {
    const t = towerDist / main.length;
    const pt = main.curve.getPointAt(t);
    const tangent = main.curve.getTangentAt(t).normalize();
    const right = new THREE.Vector3().crossVectors(tangent, new THREE.Vector3(0, 1, 0)).normalize();
    for (const side of [-1, 1]) {
      const tower = new THREE.Mesh(new THREE.BoxGeometry(0.9, 18, 1.05), bridgeMat);
      tower.position.copy(pt).addScaledVector(right, side * 5.15);
      tower.position.y += 8.8;
      world.add(tower);

      for (const anchorDist of [towerDist - 48, towerDist - 28, towerDist + 28, towerDist + 48]) {
        const anchor = main.curve.getPointAt(anchorDist / main.length);
        const anchorTan = main.curve.getTangentAt(anchorDist / main.length).normalize();
        const anchorRight = new THREE.Vector3().crossVectors(anchorTan, new THREE.Vector3(0, 1, 0)).normalize();
        const cableStart = pt.clone().addScaledVector(right, side * 5.15);
        cableStart.y += 17.4;
        const cableEnd = anchor.clone().addScaledVector(anchorRight, side * 4.7);
        cableEnd.y += 1.1;
        const cableGeo = new THREE.BufferGeometry().setFromPoints([cableStart, cableEnd]);
        world.add(new THREE.Line(cableGeo, cableMat));
      }
    }
    const crossBeam = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.48, 0.62), bridgeMat);
    crossBeam.position.copy(pt);
    crossBeam.position.y += 16.9;
    world.add(crossBeam);
  }

  // 7. Layered mountain silhouettes create real depth beyond the final road.
  // These are intentionally low-detail horizon forms to stay light on phones.
  const ridgeSpecs = [
    { x: -330, z: -1830, width: 230, height: 118, y: 12 },
    { x: 315, z: -1880, width: 255, height: 145, y: 10 },
    { x: -275, z: -2110, width: 290, height: 170, y: 5 },
    { x: 270, z: -2200, width: 320, height: 190, y: 3 },
    { x: 0, z: -2390, width: 390, height: 205, y: 0 },
  ];
  const farRidgeMat = new THREE.MeshStandardMaterial({ color: '#111d31', roughness: 1, flatShading: true });
  const nearRidgeMat = new THREE.MeshStandardMaterial({ color: '#182840', roughness: 1, flatShading: true });
  ridgeSpecs.forEach((ridge, index) => {
    const shape = new THREE.Mesh(
      new THREE.ConeGeometry(ridge.width, ridge.height, 7),
      index < 2 ? nearRidgeMat : farRidgeMat,
    );
    shape.position.set(ridge.x, ridge.y + ridge.height * 0.38, ridge.z);
    shape.rotation.y = index * 0.37;
    world.add(shape);
  });

  // 8. Low rocks and scrub break up the repeated tree line and soften the
  // transition from forest to exposed mountain terrain.
  const rockCount = isMobile ? 48 : 96;
  const rockGeo = new THREE.DodecahedronGeometry(1, 0);
  const rockMat = new THREE.MeshStandardMaterial({ color: '#293344', roughness: 0.98, flatShading: true });
  const rocks = new THREE.InstancedMesh(rockGeo, rockMat, rockCount);
  for (let i = 0; i < rockCount; i++) {
    const dist = 820 + (i / rockCount) * 940;
    const t = dist / main.length;
    const pt = main.curve.getPointAt(t);
    const tangent = main.curve.getTangentAt(t).normalize();
    const right = new THREE.Vector3().crossVectors(tangent, new THREE.Vector3(0, 1, 0)).normalize();
    const side = i % 2 === 0 ? 1 : -1;
    const lateral = 12 + ((i * 19) % 23);
    dummy.position.copy(pt).addScaledVector(right, side * lateral);
    dummy.position.y += 0.35 + (i % 3) * 0.12;
    const scale = 0.45 + (i % 5) * 0.16;
    dummy.scale.set(scale * 1.45, scale * 0.72, scale);
    dummy.rotation.set((i % 4) * 0.12, i * 0.73, (i % 3) * 0.08);
    dummy.updateMatrix();
    rocks.setMatrixAt(i, dummy.matrix);
  }
  rocks.instanceMatrix.needsUpdate = true;
  world.add(rocks);

  return world
}
