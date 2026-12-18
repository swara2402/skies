import * as THREE from 'three'
import { WEATHER_KEYFRAMES, type WeatherKeyframe } from '../data/weatherConfig'

export interface WeatherState {
  skyColor: THREE.Color
  fogColor: THREE.Color
  fogDensity: number
  rainIntensity: number
  mistIntensity: number
  starVisibility: number
  moonIntensity: number
  roadWetness: number
}

export class WeatherManager {
  readonly rainPoints: THREE.Points
  readonly mistPoints: THREE.Points
  readonly current: WeatherState = {
    skyColor: new THREE.Color('#071020'),
    fogColor: new THREE.Color('#0b1526'),
    fogDensity: 0.0026,
    rainIntensity: 0,
    mistIntensity: 0.05,
    starVisibility: 0.35,
    moonIntensity: 0.75,
    roadWetness: 0.1,
  }
  private rainMat: THREE.PointsMaterial
  private mistMat: THREE.PointsMaterial
  private cA = new THREE.Color()
  private cB = new THREE.Color()

  constructor(isMobile: boolean) {
    const count = isMobile ? 420 : 850
    const positions = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 32
      positions[i * 3 + 1] = Math.random() * 14 - 3
      positions[i * 3 + 2] = (Math.random() - 0.5) * 32
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    this.rainMat = new THREE.PointsMaterial({
      color: '#9db5d1',
      size: 0.055,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    })
    this.rainPoints = new THREE.Points(geo, this.rainMat)
    this.rainPoints.visible = false

    // A low, camera-following bank of soft particles gives mist a visible
    // presence near the road while keeping the effect inexpensive on mobile.
    const mistCount = isMobile ? 110 : 220
    const mistPositions = new Float32Array(mistCount * 3)
    for (let i = 0; i < mistCount; i++) {
      mistPositions[i * 3] = (Math.random() - 0.5) * 76
      mistPositions[i * 3 + 1] = -2.8 + Math.random() * 7.5
      mistPositions[i * 3 + 2] = (Math.random() - 0.5) * 92
    }
    const mistGeo = new THREE.BufferGeometry()
    mistGeo.setAttribute('position', new THREE.BufferAttribute(mistPositions, 3))
    this.mistMat = new THREE.PointsMaterial({
      color: '#b9c8d9',
      size: isMobile ? 7.5 : 10.5,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      sizeAttenuation: true,
      fog: false,
    })
    this.mistPoints = new THREE.Points(mistGeo, this.mistMat)
    this.mistPoints.frustumCulled = false
    this.mistPoints.visible = false
  }

  update(
    delta: number,
    mainDist: number,
    cameraPos: THREE.Vector3,
    extraRain: boolean,
    reducedMotion: boolean,
    scene: THREE.Scene,
    moonLight: THREE.DirectionalLight,
    roadMaterials: THREE.MeshStandardMaterial[],
  ) {
    const kf = this.sampleKeyframes(mainDist)
    const lerpRate = 1 - Math.pow(0.15, delta)

    this.current.skyColor.lerp(this.cA.set(kf.skyColor), lerpRate)
    this.current.fogColor.lerp(this.cB.set(kf.fogColor), lerpRate)
    this.current.fogDensity = THREE.MathUtils.lerp(this.current.fogDensity, kf.fogDensity, lerpRate)

    const targetRain = extraRain ? Math.max(kf.rainIntensity, 0.38) : kf.rainIntensity
    this.current.rainIntensity = THREE.MathUtils.lerp(this.current.rainIntensity, targetRain, lerpRate)
    this.current.mistIntensity = THREE.MathUtils.lerp(this.current.mistIntensity, kf.mistIntensity, lerpRate)
    this.current.starVisibility = THREE.MathUtils.lerp(this.current.starVisibility, kf.starVisibility, lerpRate)
    this.current.moonIntensity = THREE.MathUtils.lerp(this.current.moonIntensity, kf.moonIntensity, lerpRate)
    this.current.roadWetness = THREE.MathUtils.lerp(this.current.roadWetness, kf.roadWetness, lerpRate)

    if (scene.background instanceof THREE.Color) {
      scene.background.copy(this.current.skyColor)
    }
    if (scene.fog instanceof THREE.FogExp2) {
      scene.fog.color.copy(this.current.fogColor)
      scene.fog.density = this.current.fogDensity
    }

    moonLight.intensity = this.current.moonIntensity

    // Mist is strongest around the forest and thins as the mountain sky clears.
    this.mistMat.opacity = THREE.MathUtils.clamp(this.current.mistIntensity * 0.13, 0, 0.085)
    this.mistPoints.visible = this.current.mistIntensity > 0.025
    if (this.mistPoints.visible) {
      this.mistPoints.position.set(cameraPos.x, cameraPos.y - 1.4, cameraPos.z - 10)
      if (!reducedMotion) this.mistPoints.rotation.y += delta * 0.006
    }

    for (const mat of roadMaterials) {
      mat.roughness = THREE.MathUtils.lerp(0.82, 0.24, this.current.roadWetness)
      mat.metalness = THREE.MathUtils.lerp(0.05, 0.32, this.current.roadWetness)
    }

    const showRain = this.current.rainIntensity > 0.04
    this.rainPoints.visible = showRain
    if (showRain) {
      this.rainMat.opacity = this.current.rainIntensity * (reducedMotion ? 0.32 : 0.62)
      this.rainPoints.position.copy(cameraPos)
      if (!reducedMotion) {
        const pos = this.rainPoints.geometry.attributes.position as THREE.BufferAttribute
        const fallSpeed = 16 + this.current.rainIntensity * 8
        for (let i = 0; i < pos.count; i++) {
          let y = pos.getY(i) - delta * fallSpeed
          if (y < -3) y = 11
          pos.setY(i, y)
        }
        pos.needsUpdate = true
      }
    }
  }

  private sampleKeyframes(dist: number): WeatherKeyframe {
    const list = WEATHER_KEYFRAMES
    if (dist <= list[0].dist) return list[0]
    if (dist >= list[list.length - 1].dist) return list[list.length - 1]

    for (let i = 0; i < list.length - 1; i++) {
      const a = list[i]
      const b = list[i + 1]
      if (dist >= a.dist && dist <= b.dist) {
        const t = (dist - a.dist) / (b.dist - a.dist)
        this.cA.set(a.skyColor).lerp(this.cB.set(b.skyColor), t)
        const skyHex = `#${this.cA.getHexString()}`
        this.cA.set(a.fogColor).lerp(this.cB.set(b.fogColor), t)
        const fogHex = `#${this.cA.getHexString()}`
        return {
          dist,
          label: t < 0.5 ? a.label : b.label,
          skyColor: skyHex,
          fogColor: fogHex,
          fogDensity: THREE.MathUtils.lerp(a.fogDensity, b.fogDensity, t),
          rainIntensity: THREE.MathUtils.lerp(a.rainIntensity, b.rainIntensity, t),
          mistIntensity: THREE.MathUtils.lerp(a.mistIntensity, b.mistIntensity, t),
          starVisibility: THREE.MathUtils.lerp(a.starVisibility, b.starVisibility, t),
          moonIntensity: THREE.MathUtils.lerp(a.moonIntensity, b.moonIntensity, t),
          roadWetness: THREE.MathUtils.lerp(a.roadWetness, b.roadWetness, t),
        }
      }
    }
    return list[0]
  }
}
