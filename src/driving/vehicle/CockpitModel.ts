import * as THREE from 'three'
import type { VehicleTelemetry } from './VehicleController'

export class CockpitModel {
  readonly group = new THREE.Group()
  readonly cameraMount = new THREE.Group()
  private steeringWheelGroup = new THREE.Group()
  private dashCanvas: HTMLCanvasElement
  private dashCtx: CanvasRenderingContext2D
  private dashTexture: THREE.CanvasTexture
  private dashMat: THREE.MeshBasicMaterial
  private leftHeadlight: THREE.SpotLight
  private rightHeadlight: THREE.SpotLight
  private windshieldRainMat: THREE.MeshBasicMaterial
  private rainCanvas: HTMLCanvasElement
  private rainCtx: CanvasRenderingContext2D
  private rainTexture: THREE.CanvasTexture
  private glowLevel = 0
  private lastDashDraw = 0
  private rainDrops: { x: number; y: number; r: number; v: number }[] = []

  constructor() {
    // Natural right-hand-drive eye point: close to the windshield, near the car centreline,
    // and level enough to keep the road horizon straight ahead.
    this.cameraMount.position.set(0, 1.42, 0)
    this.cameraMount.rotation.x = -0.025
    this.group.add(this.cameraMount)

    const trimMat = new THREE.MeshStandardMaterial({ color: '#0d1118', roughness: 0.72, metalness: 0.12 })
    const darkTrimMat = new THREE.MeshStandardMaterial({ color: '#07090e', roughness: 0.85 })
    const goldAccentMat = new THREE.MeshStandardMaterial({ color: '#c8a978', roughness: 0.35, metalness: 0.6 })

    // Hood / bonnet visible through lower windshield
    const hood = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.12, 1.35), new THREE.MeshStandardMaterial({
      color: '#111824',
      roughness: 0.28,
      metalness: 0.5,
    }))
    hood.position.set(0, 0.78, -1.38)
    hood.rotation.x = 0.05
    this.group.add(hood)

    // Main dashboard body
    const dashBase = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.34, 0.55), trimMat)
    dashBase.position.set(0, 0.80, -0.58)
    this.group.add(dashBase)

    // Instrument cluster hood
    const cowl = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.17, 0.32), darkTrimMat)
    cowl.position.set(0.26, 0.97, -0.56)
    this.group.add(cowl)

    // Dynamic instrument cluster display
    this.dashCanvas = document.createElement('canvas')
    this.dashCanvas.width = 512
    this.dashCanvas.height = 192
    this.dashCtx = this.dashCanvas.getContext('2d')!
    this.dashTexture = new THREE.CanvasTexture(this.dashCanvas)
    this.dashMat = new THREE.MeshBasicMaterial({ map: this.dashTexture, transparent: true, opacity: 1 })
    const clusterScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.15), this.dashMat)
    clusterScreen.position.set(0.26, 0.95, -0.39)
    clusterScreen.rotation.x = -0.15
    this.group.add(clusterScreen)

    // Center console radio bezel
    const radioBezel = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.20, 0.08), darkTrimMat)
    radioBezel.position.set(-0.18, 0.82, -0.33)
    radioBezel.rotation.x = -0.18
    this.group.add(radioBezel)

    // A-pillars & roof frame
    for (const side of [-1, 1]) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.92, 0.08), darkTrimMat)
      pillar.position.set(side * 0.74, 1.24, -0.48)
      pillar.rotation.x = 0.56
      pillar.rotation.z = side * 0.08
      this.group.add(pillar)

      // Side mirror housing
      const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.11), trimMat)
      mirror.position.set(side * 0.86, 1.00, -0.46)
      this.group.add(mirror)
      const mirrorGlass = new THREE.Mesh(
        new THREE.PlaneGeometry(0.13, 0.075),
        new THREE.MeshStandardMaterial({ color: '#1b283b', roughness: 0.1, metalness: 0.9 }),
      )
      mirrorGlass.position.set(side * 0.86, 1.00, -0.402)
      this.group.add(mirrorGlass)
    }

    // Roof header & rear-view mirror
    const header = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.08, 0.25), darkTrimMat)
    // Keep the roof header above the driver's sightline instead of across the windshield.
    header.position.set(0, 1.98, -0.30)
    this.group.add(header)

    const rearMirror = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.065, 0.04), darkTrimMat)
    rearMirror.position.set(0, 1.78, -0.38)
    this.group.add(rearMirror)

    // Steering wheel assembly (RHD)
    this.steeringWheelGroup.position.set(0.26, 0.91, -0.34)
    this.steeringWheelGroup.rotation.x = -0.28

    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.175, 0.02, 12, 36), darkTrimMat)
    const accentRing = new THREE.Mesh(new THREE.TorusGeometry(0.175, 0.004, 6, 36), goldAccentMat)
    accentRing.position.z = 0.014
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.03, 18), trimMat)
    hub.rotation.x = Math.PI / 2

    const spokeLeft = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.026, 0.018), trimMat)
    spokeLeft.position.set(-0.08, 0, 0)
    const spokeRight = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.026, 0.018), trimMat)
    spokeRight.position.set(0.08, 0, 0)
    const spokeBottom = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.14, 0.018), trimMat)
    spokeBottom.position.set(0, -0.08, 0)

    this.steeringWheelGroup.add(rim, accentRing, hub, spokeLeft, spokeRight, spokeBottom)
    this.group.add(this.steeringWheelGroup)

    // Windshield glass + rain droplets canvas
    this.rainCanvas = document.createElement('canvas')
    this.rainCanvas.width = 256
    this.rainCanvas.height = 128
    this.rainCtx = this.rainCanvas.getContext('2d')!
    for (let i = 0; i < 42; i++) {
      this.rainDrops.push({
        x: Math.random() * 256,
        y: Math.random() * 128,
        r: 1.2 + Math.random() * 2.2,
        v: 18 + Math.random() * 28,
      })
    }
    this.rainTexture = new THREE.CanvasTexture(this.rainCanvas)
    this.windshieldRainMat = new THREE.MeshBasicMaterial({
      map: this.rainTexture,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    })
    const windshield = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 0.72), this.windshieldRainMat)
    windshield.position.set(0, 1.22, -0.58)
    windshield.rotation.x = 0.56
    this.group.add(windshield)

    // Headlights (left & right SpotLights illuminating actual road)
    this.leftHeadlight = this.createHeadlight(-0.62)
    this.rightHeadlight = this.createHeadlight(0.62)
    this.group.add(this.leftHeadlight, this.leftHeadlight.target)
    this.group.add(this.rightHeadlight, this.rightHeadlight.target)
  }

  private createHeadlight(x: number) {
    const light = new THREE.SpotLight('#fff0d4', 18, 95, Math.PI * 0.23, 0.55, 1.2)
    light.position.set(x, 0.62, -1.85)
    light.target.position.set(x * 0.85, 0.1, -24)
    return light
  }

  update(
    delta: number,
    now: number,
    telemetry: VehicleTelemetry,
    targetGlow: number,
    rainIntensity: number,
    reducedMotion: boolean,
  ) {
    this.glowLevel = THREE.MathUtils.damp(this.glowLevel, targetGlow, 3.2, delta)

    // Rotate steering wheel with steering angle
    this.steeringWheelGroup.rotation.z = telemetry.steeringAngle * 2.6

    // Headlight intensity
    const beamStrength = telemetry.headlightsOn ? 18 * (0.35 + 0.65 * this.glowLevel) : 0
    this.leftHeadlight.intensity = beamStrength
    this.rightHeadlight.intensity = beamStrength

    // Redraw instrument cluster at ~24fps
    if (now - this.lastDashDraw > 42) {
      this.lastDashDraw = now
      this.drawInstrumentCluster(telemetry)
    }

    // Windshield rain droplets
    if (rainIntensity > 0.05) {
      this.windshieldRainMat.opacity = Math.min(0.65, rainIntensity * 0.72)
      this.rainCtx.clearRect(0, 0, 256, 128)
      this.rainCtx.fillStyle = 'rgba(185, 210, 240, 0.55)'
      for (const d of this.rainDrops) {
        if (!reducedMotion) {
          d.y += d.v * delta * (0.5 + rainIntensity)
          if (d.y > 128) {
            d.y = -4
            d.x = Math.random() * 256
          }
        }
        this.rainCtx.beginPath()
        this.rainCtx.arc(d.x, d.y, d.r, 0, Math.PI * 2)
        this.rainCtx.fill()
      }
      this.rainTexture.needsUpdate = true
    } else {
      this.windshieldRainMat.opacity = 0
    }
  }

  private drawInstrumentCluster(telemetry: VehicleTelemetry) {
    const ctx = this.dashCtx
    const w = 512
    const h = 192
    ctx.clearRect(0, 0, w, h)

    ctx.fillStyle = '#060911'
    ctx.fillRect(0, 0, w, h)

    const alpha = THREE.MathUtils.clamp(this.glowLevel, 0.05, 1)
    ctx.globalAlpha = alpha

    // Speedometer arc (left)
    this.drawGauge(ctx, 136, 102, 68, telemetry.speedKmh / 100, '#e8c58d', `${Math.round(telemetry.speedKmh)}`, 'km/h')

    // Tachometer arc (right)
    this.drawGauge(ctx, 376, 102, 68, telemetry.rpm / 6000, '#9fb6d8', telemetry.gear, 'GEAR')

    // Center indicators
    ctx.fillStyle = telemetry.headlightsOn ? '#e8c58d' : '#3a4252'
    ctx.font = 'bold 16px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(telemetry.headlightsOn ? 'LIGHTS ON' : 'LIGHTS OFF', w / 2, 72)

    ctx.fillStyle = '#b8c2d5'
    ctx.font = '14px monospace'
    ctx.fillText(telemetry.engineOn ? 'ENGINE READY' : 'ENGINE OFF', w / 2, 118)

    ctx.globalAlpha = 1
    this.dashTexture.needsUpdate = true
  }

  private drawGauge(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    ratio: number,
    accent: string,
    centerText: string,
    subText: string,
  ) {
    const start = Math.PI * 0.78
    const end = Math.PI * 2.22
    const clamped = THREE.MathUtils.clamp(ratio, 0, 1)

    ctx.strokeStyle = '#1b2436'
    ctx.lineWidth = 10
    ctx.beginPath()
    ctx.arc(cx, cy, r, start, end)
    ctx.stroke()

    ctx.strokeStyle = accent
    ctx.lineWidth = 10
    ctx.beginPath()
    ctx.arc(cx, cy, r, start, start + (end - start) * clamped)
    ctx.stroke()

    // Needle
    const angle = start + (end - start) * clamped
    ctx.strokeStyle = '#f2ede4'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.lineTo(cx + Math.cos(angle) * (r - 12), cy + Math.sin(angle) * (r - 12))
    ctx.stroke()

    ctx.fillStyle = '#f2ede4'
    ctx.font = 'bold 26px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(centerText, cx, cy + 16)

    ctx.fillStyle = '#8b96ab'
    ctx.font = '12px sans-serif'
    ctx.fillText(subText, cx, cy + 36)
  }
}
