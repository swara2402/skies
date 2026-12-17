import * as THREE from 'three'
import { MILESTONES, type MilestoneDef, type MilestoneState } from '../data/milestoneConfig'
import type { ParkingBay } from '../roads/RoadNetwork'
import type { VehicleTelemetry } from '../vehicle/VehicleController'

export interface MilestoneStatus {
  def: MilestoneDef
  state: MilestoneState
}

export interface MilestoneHUDHint {
  milestone: MilestoneDef
  state: MilestoneState
  distanceMeters: number
  directionLabel: string
  prompt: string
  detail: string
  canExplore: boolean
}

export class MilestoneManager {
  private states = new Map<string, MilestoneState>()
  private activeExploringId: string | null = null

  constructor(completedIds: string[] = [], unlockedIds: string[] = []) {
    for (const m of MILESTONES) {
      if (completedIds.includes(m.id)) {
        this.states.set(m.id, 'RESUMABLE')
      } else if (unlockedIds.includes(m.id)) {
        this.states.set(m.id, 'AVAILABLE')
      } else {
        this.states.set(m.id, 'LOCKED')
      }
    }
  }

  getState(id: string): MilestoneState {
    return this.states.get(id) ?? 'LOCKED'
  }

  getCompletedIds(): string[] {
    return MILESTONES.filter(m => {
      const s = this.getState(m.id)
      return s === 'COMPLETED' || s === 'RESUMABLE'
    }).map(m => m.id)
  }

  getUnlockedIds(): string[] {
    return MILESTONES.filter(m => this.getState(m.id) !== 'LOCKED').map(m => m.id)
  }

  getAllStatuses(): MilestoneStatus[] {
    return MILESTONES.map(def => ({ def, state: this.getState(def.id) }))
  }

  /**
   * Evaluates vehicle position and speed against parking bays and returns
   * the current contextual HUD hint if near or inside a milestone zone.
   */
  update(
    vehiclePos: THREE.Vector3,
    telemetry: VehicleTelemetry,
    parkingBays: ParkingBay[],
  ): MilestoneHUDHint | null {
    if (this.activeExploringId) {
      const def = MILESTONES.find(m => m.id === this.activeExploringId)
      if (def) {
        return {
          milestone: def,
          state: 'EXPLORING',
          distanceMeters: 0,
          directionLabel: 'PARKED',
          prompt: def.title,
          detail: '',
          canExplore: true,
        }
      }
    }

    let closestHint: MilestoneHUDHint | null = null
    let closestDist = Infinity

    for (const bay of parkingBays) {
      const m = bay.milestone
      const dist = vehiclePos.distanceTo(bay.center)
      const prevState = this.getState(m.id)
      const isCompleted = prevState === 'COMPLETED' || prevState === 'RESUMABLE'
      const dirLabel = m.isFinal ? '↑ AHEAD' : m.baySide === 'left' ? '← PULL LEFT' : 'PULL RIGHT →'
      const sideWord = m.isFinal ? 'ahead' : `on the ${m.baySide}`

      if (dist <= m.parkRadius) {
        if (telemetry.isStationary) {
          if (!isCompleted) {
            this.states.set(m.id, 'PARKED')
          }
          return {
            milestone: m,
            state: isCompleted ? 'RESUMABLE' : 'PARKED',
            distanceMeters: Math.round(dist),
            directionLabel: 'PARKED',
            prompt: m.isFinal ? 'Read the Final Letter' : `Explore: ${m.title}`,
            detail: 'Press Enter or click here to open',
            canExplore: true,
          }
        } else {
          if (!isCompleted) {
            this.states.set(m.id, 'PARKING')
          }
          return {
            milestone: m,
            state: isCompleted ? 'RESUMABLE' : 'PARKING',
            distanceMeters: Math.round(dist),
            directionLabel: 'BRAKE TO STOP',
            prompt: `Inside ${m.title} Bay`,
            detail: 'Hold S / Down Arrow (or Brake) to stop and park',
            canExplore: false,
          }
        }
      }

      if (dist <= 26 && dist < closestDist) {
        closestDist = dist
        if (!isCompleted && prevState === 'LOCKED') {
          this.states.set(m.id, 'AVAILABLE')
        }
        closestHint = {
          milestone: m,
          state: isCompleted ? 'RESUMABLE' : 'AVAILABLE',
          distanceMeters: Math.round(dist),
          directionLabel: dirLabel,
          prompt: telemetry.isStationary
            ? `Pull slightly closer into the bay (${Math.round(dist)}m)`
            : `Park ${sideWord} · ${m.title}`,
          detail: telemetry.isStationary
            ? `Drive forward ${Math.round(dist)}m into the glowing gold ring`
            : `Steer into the glowing bay ${sideWord} and brake to a stop (${Math.round(dist)}m)`,
          canExplore: false,
        }
      } else if (dist <= m.approachRadius && dist < closestDist) {
        closestDist = dist
        if (prevState === 'LOCKED') {
          this.states.set(m.id, 'APPROACHING')
        }
        closestHint = {
          milestone: m,
          state: isCompleted ? 'RESUMABLE' : 'APPROACHING',
          distanceMeters: Math.round(dist),
          directionLabel: `${dirLabel} · ${Math.round(dist)}m`,
          prompt: `Approaching ${m.title}`,
          detail: `Slow down and pull into the lit bay ${sideWord}`,
          canExplore: false,
        }
      }
    }

    return closestHint
  }

  beginExploring(id: string) {
    this.activeExploringId = id
    this.states.set(id, 'EXPLORING')
  }

  finishExploring(id: string) {
    if (this.activeExploringId === id) {
      this.activeExploringId = null
    }
    this.states.set(id, 'RESUMABLE')
  }

  reset() {
    this.activeExploringId = null
    for (const m of MILESTONES) {
      this.states.set(m.id, 'LOCKED')
    }
  }
}
