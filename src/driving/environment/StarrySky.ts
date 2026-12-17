import * as THREE from 'three'

export class StarrySky {
  readonly group = new THREE.Group()
  private starMaterial: THREE.PointsMaterial
  private milkyMaterial: THREE.PointsMaterial
  private shootingStar: THREE.Line
  private shootingMat: THREE.LineBasicMaterial
  private shootProgress = -1
  private nextShootIn = 4.5

  constructor() {
    // Main starfield dome
    const starCount = 1500
    const positions = new Float32Array(starCount * 3)
    const colors = new Float32Array(starCount * 3)
    const cWarm = new THREE.Color('#f7dfb8')
    const cCool = new THREE.Color('#cfe0ff')
    const cWhite = new THREE.Color('#eef4ff')

    for (let i = 0; i < starCount; i++) {
      const r = 360 + Math.random() * 140
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(0.08 + Math.random() * 0.92) // upper hemisphere
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      positions[i * 3 + 1] = r * Math.cos(phi)
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta)

      const pick = i % 7 === 0 ? cWarm : i % 3 === 0 ? cCool : cWhite
      const brightness = 0.55 + Math.random() * 0.45
      colors[i * 3] = pick.r * brightness
      colors[i * 3 + 1] = pick.g * brightness
      colors[i * 3 + 2] = pick.b * brightness
    }

    const starGeo = new THREE.BufferGeometry()
    starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    starGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    this.starMaterial = new THREE.PointsMaterial({
      size: 1.55,
      sizeAttenuation: true,
      vertexColors: true,
      transparent: true,
      opacity: 0.4,
      depthWrite: false,
      fog: false,
    })
    this.group.add(new THREE.Points(starGeo, this.starMaterial))

    // Restrained Milky Way band
    const milkyCount = 900
    const mPos = new Float32Array(milkyCount * 3)
    for (let i = 0; i < milkyCount; i++) {
      const r = 420 + Math.random() * 40
      const u = (Math.random() - 0.5) * Math.PI * 1.3
      const bandOffset = (Math.random() + Math.random() - 1) * 0.16
      const tilt = 0.52
      const x = r * Math.cos(u)
      const y0 = r * Math.sin(bandOffset) + 120
      const z0 = r * Math.sin(u)
      mPos[i * 3] = x
      mPos[i * 3 + 1] = y0 * Math.cos(tilt) - z0 * Math.sin(tilt)
      mPos[i * 3 + 2] = y0 * Math.sin(tilt) + z0 * Math.cos(tilt)
    }
    const milkyGeo = new THREE.BufferGeometry()
    milkyGeo.setAttribute('position', new THREE.BufferAttribute(mPos, 3))
    this.milkyMaterial = new THREE.PointsMaterial({
      color: '#a9c0e8',
      size: 1.15,
      transparent: true,
      opacity: 0.15,
      depthWrite: false,
      fog: false,
    })
    this.group.add(new THREE.Points(milkyGeo, this.milkyMaterial))

    // Occasional shooting star
    const shootGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(-18, -7, -6),
    ])
    this.shootingMat = new THREE.LineBasicMaterial({
      color: '#f7e5c6',
      transparent: true,
      opacity: 0,
      fog: false,
    })
    this.shootingStar = new THREE.Line(shootGeo, this.shootingMat)
    this.group.add(this.shootingStar)
  }

  update(delta: number, centerPos: THREE.Vector3, visibility: number, reducedMotion: boolean) {
    this.group.position.set(centerPos.x, centerPos.y - 20, centerPos.z)
    this.starMaterial.opacity = THREE.MathUtils.clamp(visibility * 0.95, 0.08, 0.95)
    this.milkyMaterial.opacity = THREE.MathUtils.clamp(visibility * 0.34, 0.0, 0.34)

    if (!reducedMotion) {
      this.group.rotation.y += delta * 0.0022
    }

    if (reducedMotion || visibility < 0.55) {
      this.shootingMat.opacity = 0
      return
    }

    if (this.shootProgress < 0) {
      this.nextShootIn -= delta
      if (this.nextShootIn <= 0) {
        this.shootProgress = 0
        this.shootingStar.position.set(
          (Math.random() - 0.5) * 180,
          140 + Math.random() * 80,
          -220 - Math.random() * 80,
        )
      }
    } else {
      this.shootProgress += delta * 1.4
      if (this.shootProgress >= 1) {
        this.shootProgress = -1
        this.nextShootIn = 9 + Math.random() * 14
        this.shootingMat.opacity = 0
      } else {
        this.shootingStar.position.x -= delta * 70
        this.shootingStar.position.y -= delta * 26
        this.shootingMat.opacity = Math.sin(this.shootProgress * Math.PI) * 0.85 * visibility
      }
    }
  }
}
