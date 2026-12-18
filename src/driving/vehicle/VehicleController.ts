import * as THREE from 'three'
import { RoadNetwork, type ParkingBay } from '../roads/RoadNetwork'
import type { InputState } from './VehicleInput'

export type Gear = 'P' | 'R' | 'N' | 'D'

export interface VehicleTelemetry {
  speedKmh: number
  speedMs: number
  rpm: number
  gear: Gear
  steeringAngle: number
  headlightsOn: boolean
  engineOn: boolean
  roadId: string
  mainDist: number
  inBay: ParkingBay | null
  nearBay: { bay: ParkingBay; distance: number } | null
  isStationary: boolean
  boundaryBump: number
}

export class VehicleController {
  readonly position = new THREE.Vector3(0, 0, -4)
  heading = 0 // 0 = facing -Z
  roadPitch = 0 // radians, positive = uphill
  speed = 0 // m/s (positive = forward, negative = reverse)
  steeringAngle = 0 // radians (-0.55 to +0.55)
  bodyPitch = 0
  bodyRoll = 0
  rpm = 800
  gear: Gear = 'P'
  headlightsOn = true
  engineOn = false
  activeRoadId = 'main'
  mainDist = 0
  inBay: ParkingBay | null = null
  nearBay: { bay: ParkingBay; distance: number } | null = null
  boundaryBump = 0

  private readonly maxForwardSpeed = 20.5 // ~74 km/h
  private readonly maxReverseSpeed = 6.5 // ~23 km/h
  private readonly accelRate = 7.2
  private readonly brakeRate = 14.5
  private readonly handbrakeRate = 22.0
  private readonly coastDrag = 1.65
  private readonly maxSteer = 0.52

  constructor(private readonly roadNetwork: RoadNetwork) {
    this.snapToMainDist(0)
  }

  snapToMainDist(dist: number) {
    const t = THREE.MathUtils.clamp(dist / this.roadNetwork.mainRoad.length, 0, 1)
    const pt = this.roadNetwork.mainRoad.curve.getPointAt(t)
    const tan = this.roadNetwork.mainRoad.curve.getTangentAt(t).normalize()
    this.position.copy(pt)
    this.heading = Math.atan2(-tan.x, -tan.z)
    this.roadPitch = Math.asin(THREE.MathUtils.clamp(tan.y, -0.4, 0.4))
    this.speed = 0
    this.steeringAngle = 0
    this.bodyPitch = 0
    this.bodyRoll = 0
    this.activeRoadId = 'main'
    this.mainDist = dist
  }

  update(dt: number, input: InputState, paused: boolean) {
    if (paused) return

    if (!this.engineOn) {
      this.speed = 0
      this.gear = 'P'
      this.rpm = 0
      this.steeringAngle = THREE.MathUtils.damp(this.steeringAngle, 0, 6, dt)
      this.bodyPitch = THREE.MathUtils.damp(this.bodyPitch, 0, 6, dt)
      this.bodyRoll = THREE.MathUtils.damp(this.bodyRoll, 0, 6, dt)
      return
    }

    // Steering input with speed-sensitive limit & natural centering
    const steerDir = (input.steerLeft ? 1 : 0) - (input.steerRight ? 1 : 0)
    const speedFactor = THREE.MathUtils.clamp(1 - Math.abs(this.speed) / 34, 0.42, 1.0)
    const targetSteer = steerDir * this.maxSteer * speedFactor
    const steerResponse = steerDir !== 0 ? 5.8 : 7.5
    this.steeringAngle = THREE.MathUtils.damp(this.steeringAngle, targetSteer, steerResponse, dt)

    // Acceleration, braking, reverse
    const prevSpeed = this.speed
    if (input.handbrake) {
      if (Math.abs(this.speed) < 0.25) {
        this.speed = 0
      } else {
        this.speed -= Math.sign(this.speed) * this.handbrakeRate * dt
      }
    } else if (input.brake) {
      // Brake always brings the car to a complete stop in either direction.
      if (this.speed > 0) {
        this.speed = Math.max(0, this.speed - this.brakeRate * dt)
      } else if (this.speed < 0) {
        this.speed = Math.min(0, this.speed + this.brakeRate * dt)
      }
    } else if (input.throttle) {
      if (input.reverseToggle) {
        // Reverse gear: first settle any forward movement, then accelerate backward.
        if (this.speed > 0) {
          this.speed = Math.max(0, this.speed - this.brakeRate * dt)
        } else {
          this.speed = Math.max(-this.maxReverseSpeed, this.speed - this.accelRate * dt)
        }
      } else if (this.speed < 0) {
        // Selecting Drive while reversing first brings the car to a stop.
        this.speed = Math.min(0, this.speed + this.brakeRate * dt)
      } else {
        this.speed = Math.min(this.maxForwardSpeed, this.speed + this.accelRate * dt)
      }
    } else {
      // Natural rolling resistance
      if (Math.abs(this.speed) < 0.12) {
        this.speed = 0
      } else {
        this.speed -= Math.sign(this.speed) * this.coastDrag * dt
      }
    }

    // Bicycle-model turning
    if (Math.abs(this.speed) > 0.04) {
      const wheelbase = 2.7
      const angularVel = (this.speed / wheelbase) * Math.tan(this.steeringAngle)
      this.heading += angularVel * dt
    }

    // Move along heading (-Z is forward when heading = 0)
    const forwardX = -Math.sin(this.heading)
    const forwardZ = -Math.cos(this.heading)
    this.position.x += forwardX * this.speed * dt
    this.position.z += forwardZ * this.speed * dt

    // Query road network for elevation, boundaries, and parking bays
    const q = this.roadNetwork.queryPosition(this.position, this.activeRoadId)
    this.activeRoadId = q.roadId
    this.mainDist = q.mainDist
    this.position.y = THREE.MathUtils.damp(this.position.y, q.roadY, 18, dt)
    const forwardDot = forwardX * q.sample.tangent.x + forwardZ * q.sample.tangent.z
    const targetSlopePitch = Math.asin(THREE.MathUtils.clamp(q.sample.tangent.y * Math.sign(forwardDot || 1), -0.35, 0.35))
    this.roadPitch = THREE.MathUtils.damp(this.roadPitch, targetSlopePitch, 8, dt)
    this.inBay = q.inBay

    // Check nearby parking bays (for gentle adjustment prompt)
    this.nearBay = null
    if (!this.inBay) {
      for (const bay of this.roadNetwork.parkingBays) {
        const d = this.position.distanceTo(bay.center)
        if (d < 24) {
          this.nearBay = { bay, distance: d }
          break
        }
      }
    }

    // Recoverable road boundary collision
    this.boundaryBump = Math.max(0, this.boundaryBump - dt * 3)
    if (Math.abs(q.lateralOffset) > q.maxLateral) {
      const excess = Math.abs(q.lateralOffset) - q.maxLateral
      const pushDir = -Math.sign(q.lateralOffset)
      this.position.x += q.sample.right.x * pushDir * excess
      this.position.z += q.sample.right.z * pushDir * excess
      // Softly align heading slightly back toward road tangent
      const roadHeading = Math.atan2(-q.sample.tangent.x, -q.sample.tangent.z)
      const angleDiff = Math.atan2(Math.sin(roadHeading - this.heading), Math.cos(roadHeading - this.heading))
      this.heading += angleDiff * Math.min(1, dt * 4.5)
      this.speed *= 0.94
      if (excess > 0.12) this.boundaryBump = 1
    }

    // Subtle suspension pitch & roll
    const accel = (this.speed - prevSpeed) / Math.max(dt, 0.001)
    const targetPitch = THREE.MathUtils.clamp(-accel * 0.0035, -0.025, 0.025)
    const targetRoll = THREE.MathUtils.clamp(-this.steeringAngle * (this.speed / 18) * 0.045, -0.03, 0.03)
    this.bodyPitch = THREE.MathUtils.damp(this.bodyPitch, targetPitch, 8, dt)
    this.bodyRoll = THREE.MathUtils.damp(this.bodyRoll, targetRoll, 8, dt)

    // Gear & RPM calculation
    if (input.reverseToggle) {
      this.gear = 'R'
    } else if (Math.abs(this.speed) < 0.1) {
      this.gear = 'N'
    } else if (this.speed < -0.1) {
      this.gear = 'R'
    } else {
      this.gear = 'D'
    }
    const speedRatio = Math.abs(this.speed) / this.maxForwardSpeed
    const targetRpm = 820 + speedRatio * 3400 + (input.throttle ? 450 : 0)
    this.rpm = THREE.MathUtils.damp(this.rpm, targetRpm, 6, dt)
  }

  getTelemetry(): VehicleTelemetry {
    const speedKmh = Math.abs(this.speed) * 3.6
    return {
      speedKmh,
      speedMs: this.speed,
      rpm: this.rpm,
      gear: this.gear,
      steeringAngle: this.steeringAngle,
      headlightsOn: this.headlightsOn,
      engineOn: this.engineOn,
      roadId: this.activeRoadId,
      mainDist: this.mainDist,
      inBay: this.inBay,
      nearBay: this.nearBay,
      isStationary: speedKmh < 1.8,
      boundaryBump: this.boundaryBump,
    }
  }
}
