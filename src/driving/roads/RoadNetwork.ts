import * as THREE from 'three'
import { MAIN_ROUTE_POINTS, ROUTE_REGIONS, SIDE_ROADS, type RouteRegion } from '../data/routeConfig'
import { MILESTONES, type MilestoneDef } from '../data/milestoneConfig'

export interface RoadSample {
  roadId: string
  dist: number
  t: number
  point: THREE.Vector3
  tangent: THREE.Vector3
  right: THREE.Vector3
  halfWidth: number
}

export interface RoadSpline {
  id: string
  curve: THREE.CatmullRomCurve3
  length: number
  halfWidth: number
  samples: RoadSample[]
}

export interface ParkingBay {
  milestone: MilestoneDef
  center: THREE.Vector3
  forward: THREE.Vector3
  right: THREE.Vector3
  width: number
  length: number
}

export interface RouteDirection {
  arrow: '↑' | '↖' | '↗' | '←' | '→' | '↺'
  instruction: string
  nextDestination: string
  distanceToNext: number
}

export interface RoadQueryResult {
  roadId: string
  sample: RoadSample
  roadY: number
  lateralOffset: number
  maxLateral: number
  inBay: ParkingBay | null
  mainDist: number
}

export class RoadNetwork {
  readonly roads = new Map<string, RoadSpline>()
  readonly mainRoad: RoadSpline
  readonly parkingBays: ParkingBay[] = []

  constructor() {
    const mainCurve = new THREE.CatmullRomCurve3(
      MAIN_ROUTE_POINTS.map(([x, y, z]) => new THREE.Vector3(x, y, z)),
      false,
      'catmullrom',
      0.45,
    )
    this.mainRoad = this.buildSpline('main', mainCurve, 4.3, 2.0)
    this.roads.set('main', this.mainRoad)

    for (const side of SIDE_ROADS) {
      const forkT = THREE.MathUtils.clamp(side.forkMainDist / this.mainRoad.length, 0, 1)
      const rejoinT = THREE.MathUtils.clamp(side.rejoinMainDist / this.mainRoad.length, 0, 1)
      const forkPt = mainCurve.getPointAt(forkT)
      const rejoinPt = mainCurve.getPointAt(rejoinT)

      const pts = [
        forkPt,
        ...side.midPoints.map(([x, y, z]) => new THREE.Vector3(x, y, z)),
        rejoinPt,
      ]
      const sideCurve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.45)
      const spline = this.buildSpline(side.id, sideCurve, side.halfWidth, 2.0)
      this.roads.set(side.id, spline)
    }

    for (const m of MILESTONES) {
      const road = this.roads.get(m.roadId) ?? this.mainRoad
      const t = THREE.MathUtils.clamp(m.roadDistance / road.length, 0.01, 0.99)
      const pt = road.curve.getPointAt(t)
      const tangent = road.curve.getTangentAt(t).normalize()
      const right = new THREE.Vector3().crossVectors(tangent, new THREE.Vector3(0, 1, 0)).normalize()
      const sign = m.baySide === 'right' ? 1 : -1
      const center = pt.clone().addScaledVector(right, sign * m.bayOffset)
      this.parkingBays.push({
        milestone: m,
        center,
        forward: tangent,
        right,
        width: m.isFinal ? 10.5 : 4.2,
        length: m.isFinal ? 16.0 : 12.0,
      })
    }
  }

  private buildSpline(id: string, curve: THREE.CatmullRomCurve3, halfWidth: number, stepMeters: number): RoadSpline {
    const length = curve.getLength()
    const count = Math.max(40, Math.ceil(length / stepMeters))
    const samples: RoadSample[] = []
    const up = new THREE.Vector3(0, 1, 0)

    for (let i = 0; i <= count; i++) {
      const t = i / count
      const point = curve.getPointAt(t)
      const tangent = curve.getTangentAt(t).normalize()
      const right = new THREE.Vector3().crossVectors(tangent, up).normalize()
      samples.push({
        roadId: id,
        dist: t * length,
        t,
        point,
        tangent,
        right,
        halfWidth,
      })
    }
    return { id, curve, length, halfWidth, samples }
  }

  queryPosition(pos: THREE.Vector3, preferredRoadId = 'main'): RoadQueryResult {
    let bestSample: RoadSample | null = null
    let bestDistSq = Infinity
    let bestLateral = 0

    for (const spline of this.roads.values()) {
      for (const s of spline.samples) {
        const dx = pos.x - s.point.x
        const dz = pos.z - s.point.z
        const dSq = dx * dx + dz * dz
        // Slight preference for current road near junctions to avoid jitter
        const bias = spline.id === preferredRoadId ? 0.88 : 1.0
        if (dSq * bias < bestDistSq) {
          bestDistSq = dSq * bias
          bestSample = s
          bestLateral = dx * s.right.x + dz * s.right.z
        }
      }
    }

    const sample = bestSample ?? this.mainRoad.samples[0]
    let maxLateral = sample.halfWidth + 1.05 // asphalt + shoulder
    let inBay: ParkingBay | null = null

    for (const bay of this.parkingBays) {
      const dx = pos.x - bay.center.x
      const dz = pos.z - bay.center.z
      const distSq = dx * dx + dz * dz
      if (distSq < 26 * 26) {
        // Widen drivable boundary near parking bay
        const along = Math.abs(dx * bay.forward.x + dz * bay.forward.z)
        if (along < bay.length * 0.78) {
          maxLateral = Math.max(maxLateral, Math.abs(bay.milestone.bayOffset) + bay.width * 0.55)
        }
        if (distSq <= bay.milestone.parkRadius * bay.milestone.parkRadius) {
          inBay = bay
        }
      }
    }

    // Approximate main route distance for weather & region tracking
    let mainDist = sample.dist
    if (sample.roadId !== 'main') {
      const sideDef = SIDE_ROADS.find(s => s.id === sample.roadId)
      const sideSpline = this.roads.get(sample.roadId)
      if (sideDef && sideSpline) {
        const ratio = sample.dist / sideSpline.length
        mainDist = THREE.MathUtils.lerp(sideDef.forkMainDist, sideDef.rejoinMainDist, ratio)
      }
    }

    return {
      roadId: sample.roadId,
      sample,
      roadY: sample.point.y,
      lateralOffset: bestLateral,
      maxLateral,
      inBay,
      mainDist,
    }
  }

  getRegionAt(mainDist: number): RouteRegion {
    for (const r of ROUTE_REGIONS) {
      if (mainDist >= r.startDist && mainDist < r.endDist) return r
    }
    return ROUTE_REGIONS[ROUTE_REGIONS.length - 1]
  }

  getRouteDirection(
    mainDist: number,
    activeRoadId: string,
    heading: number,
    sampleTangent: THREE.Vector3,
    completedIds: string[],
  ): RouteDirection {
    const carFwdX = -Math.sin(heading)
    const carFwdZ = -Math.cos(heading)
    const facingDot = carFwdX * sampleTangent.x + carFwdZ * sampleTangent.z

    // Next uncompleted main-route milestone (fallback to final overlook)
    const nextM =
      MILESTONES.find(m => !m.optional && m.roadDistance > mainDist - 12 && !completedIds.includes(m.id)) ??
      MILESTONES.find(m => m.isFinal)!
    const distanceToNext = Math.max(0, Math.round(nextM.roadDistance - mainDist))

    if (facingDot < -0.25) {
      return {
        arrow: '↺',
        instruction: 'Turn around to follow the route',
        nextDestination: nextM.title,
        distanceToNext,
      }
    }

    // Check upcoming side road fork within 75m
    if (activeRoadId === 'main') {
      for (const side of SIDE_ROADS) {
        const diff = side.forkMainDist - mainDist
        if (diff > 0 && diff <= 75) {
          return {
            arrow: side.forkDirection === 'left' ? '↖' : '↗',
            instruction: `Optional ${side.name} ${side.forkDirection} in ${Math.round(diff)}m`,
            nextDestination: nextM.title,
            distanceToNext,
          }
        }
      }
    }

    // Look ahead 38m on active road for curve direction
    const spline = this.roads.get(activeRoadId) ?? this.mainRoad
    const sideRoute = SIDE_ROADS.find(side => side.id === activeRoadId)
    const routeDistance = activeRoadId === 'main'
      ? mainDist
      : sideRoute
        ? THREE.MathUtils.mapLinear(mainDist, sideRoute.forkMainDist, sideRoute.rejoinMainDist, 0, spline.length)
        : 0
    const curT = THREE.MathUtils.clamp(routeDistance / spline.length, 0, 0.98)
    const aheadT = THREE.MathUtils.clamp(curT + 38 / spline.length, 0, 1)
    const aheadTan = spline.curve.getTangentAt(aheadT).normalize()
    const crossY = sampleTangent.x * aheadTan.z - sampleTangent.z * aheadTan.x
    // Note: in Three.js XZ, crossY < 0 means turning right, crossY > 0 means turning left
    const turnMag = Math.abs(crossY)

    let arrow: RouteDirection['arrow'] = '↑'
    let instruction = 'Follow the road ahead'
    if (turnMag > 0.36) {
      arrow = crossY > 0 ? '→' : '←'
      instruction = crossY > 0 ? 'Sharp curve right ahead' : 'Sharp curve left ahead'
    } else if (turnMag > 0.16) {
      arrow = crossY > 0 ? '↗' : '↖'
      instruction = crossY > 0 ? 'Curve right ahead' : 'Curve left ahead'
    }

    return {
      arrow,
      instruction,
      nextDestination: nextM.title,
      distanceToNext,
    }
  }
}
