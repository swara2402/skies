import * as THREE from 'three'

/**
 * A quiet timber pier beside the optional Harbor Overlook detour.
 * Kept as a small, low-poly scene so it remains inexpensive on phones.
 */
export function buildHarborPier(): THREE.Group {
  const pier = new THREE.Group()

  const timber = new THREE.MeshStandardMaterial({ color: '#514334', roughness: 0.86 })
  const timberEdge = new THREE.MeshStandardMaterial({ color: '#302c2b', roughness: 0.92 })
  const metal = new THREE.MeshStandardMaterial({ color: '#333b48', metalness: 0.48, roughness: 0.56 })
  const lamp = new THREE.MeshStandardMaterial({
    color: '#ffe5b5',
    emissive: '#e9b66e',
    emissiveIntensity: 1.7,
    roughness: 0.35,
  })
  const hullMat = new THREE.MeshStandardMaterial({ color: '#252f40', roughness: 0.62 })
  const sailMat = new THREE.MeshStandardMaterial({ color: '#c5c5bc', roughness: 0.94, side: THREE.DoubleSide })

  // Main deck and the short shoreward landing.
  const deck = new THREE.Mesh(new THREE.BoxGeometry(48, 0.42, 6.2), timber)
  deck.position.set(91, 0.38, -390)
  pier.add(deck)
  const landing = new THREE.Mesh(new THREE.BoxGeometry(8, 0.34, 4.8), timber)
  landing.position.set(65, 0.32, -390)
  pier.add(landing)

  // A gently sloped boardwalk links the optional Harbor Overlook road to
  // the shore landing, so the pier reads as an accessible destination.
  const boardwalk = new THREE.Mesh(new THREE.BoxGeometry(21.5, 0.28, 3.4), timber)
  boardwalk.position.set(57.6, 1.08, -397.6)
  boardwalk.rotation.set(0, -Math.PI / 4, -0.068)
  pier.add(boardwalk)

  const boardwalkEdge = new THREE.MeshStandardMaterial({ color: '#302c2b', roughness: 0.92 })
  for (const side of [-1, 1]) {
    const edge = new THREE.Mesh(new THREE.BoxGeometry(21.5, 0.16, 0.14), boardwalkEdge)
    edge.position.set(57.6 - side * 1.15, 1.27, -397.6 + side * 1.15)
    edge.rotation.set(0, -Math.PI / 4, -0.068)
    pier.add(edge)
  }

  // Dark support piles beneath the deck.
  const pileGeo = new THREE.CylinderGeometry(0.22, 0.28, 3.0, 7)
  for (let i = 0; i < 9; i++) {
    const x = 69 + i * 5.5
    for (const z of [-392.4, -387.6]) {
      const pile = new THREE.Mesh(pileGeo, timberEdge)
      pile.position.set(x, -0.92, z)
      pier.add(pile)
    }
  }

  // Low railings at the outer end keep the silhouette delicate, not fenced in.
  const railPosts = new THREE.InstancedMesh(new THREE.BoxGeometry(0.16, 1.05, 0.16), metal, 12)
  const railDummy = new THREE.Object3D()
  let railIndex = 0
  for (const z of [-392.75, -387.25]) {
    for (let i = 0; i < 6; i++) {
      railDummy.position.set(96 + i * 4.1, 1.08, z)
      railDummy.rotation.set(0, 0, 0)
      railDummy.updateMatrix()
      railPosts.setMatrixAt(railIndex++, railDummy.matrix)
    }
  }
  railPosts.instanceMatrix.needsUpdate = true
  pier.add(railPosts)

  for (const z of [-392.75, -387.25]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(21, 0.12, 0.12), timberEdge)
    rail.position.set(106.25, 1.55, z)
    pier.add(rail)
  }

  // Small warm deck lights: visible markers rather than bright street lamps.
  const bollardGeo = new THREE.CylinderGeometry(0.13, 0.17, 0.72, 8)
  const glowGeo = new THREE.SphereGeometry(0.16, 8, 8)
  for (const x of [72, 86, 100, 114]) {
    const post = new THREE.Mesh(bollardGeo, metal)
    post.position.set(x, 0.92, -393.0)
    pier.add(post)
    const bulb = new THREE.Mesh(glowGeo, lamp)
    bulb.position.set(x, 1.32, -393.0)
    pier.add(bulb)
  }

  // A single moored sailboat gives the harbor a sense of scale without adding traffic.
  const boat = new THREE.Group()
  const hull = new THREE.Mesh(new THREE.CapsuleGeometry(1.0, 7.5, 3, 7), hullMat)
  hull.rotation.z = Math.PI / 2
  hull.scale.set(0.62, 1, 1)
  hull.position.y = 0.0
  boat.add(hull)

  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 8.5, 6), metal)
  mast.position.set(0, 4.15, 0)
  boat.add(mast)
  const sailShape = new THREE.BufferGeometry()
  sailShape.setAttribute('position', new THREE.Float32BufferAttribute([
    0.12, 7.9, 0,
    0.12, 1.1, 0,
    3.2, 2.0, 0,
  ], 3))
  sailShape.setIndex([0, 1, 2])
  sailShape.computeVertexNormals()
  boat.add(new THREE.Mesh(sailShape, sailMat))
  boat.position.set(129, -0.05, -423)
  boat.rotation.y = -0.22
  boat.scale.setScalar(0.9)
  pier.add(boat)

  return pier
}
