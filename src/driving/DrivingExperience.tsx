import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'
import * as THREE from 'three'
import type { Content } from '../defaults'
import type { MilestoneDef } from './data/milestoneConfig'
import { SIDE_ROADS } from './data/routeConfig'
import { RoadNetwork, type RouteDirection } from './roads/RoadNetwork'
import { buildRoadMeshes } from './roads/RoadBuilder'
import { buildWorldEnvironment } from './environment/WorldBuilder'
import { StarrySky } from './environment/StarrySky'
import { WeatherManager } from './engine/WeatherManager'
import { VehicleController, type Gear } from './vehicle/VehicleController'
import { VehicleInput, type InputState } from './vehicle/VehicleInput'
import { CockpitModel } from './vehicle/CockpitModel'
import { MilestoneManager, type MilestoneHUDHint, type MilestoneStatus } from './milestones/MilestoneManager'
import { AudioEngine } from './audio/AudioEngine'
import { loadProgress, saveProgress } from './storage/progressStorage'

export interface DrivingHUDState {
  speedKmh: number
  gear: Gear
  headlightsOn: boolean
  engineOn: boolean
  regionName: string
  regionSub: string
  mainDist: number
  totalDist: number
  activeRoadId: string
  sideRoadName: string | null
  direction: RouteDirection
  hint: MilestoneHUDHint | null
  milestoneStatuses: MilestoneStatus[]
}

export interface DrivingHandle {
  startEngine: () => void
  restartJourney: () => void
  jumpToDist: (dist: number) => void
  toggleHeadlights: () => void
  beginMilestone: (id: string) => void
  endMilestone: (id: string) => void
  getTouchInput: () => InputState
}

type Props = {
  content: Content
  started: boolean
  paused: boolean
  exploringId: string | null
  reducedMotion: boolean
  muted: boolean
  volume: number
  onHUDUpdate: (hud: DrivingHUDState) => void
  onPauseToggle: () => void
  onOpenMilestone: (milestone: MilestoneDef) => void
  skyView: boolean
  skyLook: { yaw: number; pitch: number }
}

export const DrivingExperience = forwardRef<DrivingHandle, Props>(function DrivingExperience(
  {
    content,
    started,
    paused,
    exploringId,
    reducedMotion,
    muted,
    volume,
    onHUDUpdate,
    onPauseToggle,
    onOpenMilestone,
    skyView,
    skyLook,
  },
  ref,
) {
  const hostRef = useRef<HTMLDivElement>(null)
  const propsRef = useRef({
    content,
    started,
    paused,
    exploringId,
    reducedMotion,
    muted,
    volume,
    onHUDUpdate,
    onPauseToggle,
    onOpenMilestone,
    skyView,
    skyLook,
  })
  propsRef.current = {
    content,
    started,
    paused,
    exploringId,
    reducedMotion,
    muted,
    volume,
    onHUDUpdate,
    onPauseToggle,
    onOpenMilestone,
    skyView,
    skyLook,
  }

  const engineRef = useRef<{
    vehicle: VehicleController
    input: VehicleInput
    milestones: MilestoneManager
    audio: AudioEngine
    roadNetwork: RoadNetwork
    currentHint: MilestoneHUDHint | null
  } | null>(null)

  useImperativeHandle(ref, () => ({
    startEngine() {
      const eng = engineRef.current
      if (!eng) return
      eng.vehicle.engineOn = true
      eng.audio.start()
    },
    restartJourney() {
      const eng = engineRef.current
      if (!eng) return
      eng.vehicle.snapToMainDist(0)
      eng.vehicle.engineOn = true
      eng.milestones.reset()
      eng.audio.start()
    },
    jumpToDist(dist: number) {
      const eng = engineRef.current
      if (!eng) return
      eng.vehicle.snapToMainDist(dist)
      eng.vehicle.engineOn = true
    },
    toggleHeadlights() {
      const eng = engineRef.current
      if (!eng) return
      eng.vehicle.headlightsOn = !eng.vehicle.headlightsOn
    },
    beginMilestone(id: string) {
      engineRef.current?.milestones.beginExploring(id)
    },
    endMilestone(id: string) {
      engineRef.current?.milestones.finishExploring(id)
    },
    getTouchInput() {
      return (
        engineRef.current?.input.touch ?? {
          throttle: false,
          brake: false,
          steerLeft: false,
          steerRight: false,
          handbrake: false,
          reverseToggle: false,
        }
      )
    },
  }))

  useEffect(() => {
    const eng = engineRef.current
    if (!eng) return
    eng.audio.setMuted(muted)
    eng.audio.setVolume(volume)
  }, [muted, volume])

  useEffect(() => {
    const hostEl = hostRef.current
    if (!hostEl) return

    const isMobile = window.innerWidth < 768
    const saved = loadProgress()

    const scene = new THREE.Scene()
    scene.background = new THREE.Color('#101d35')
    scene.fog = new THREE.FogExp2('#172640', 0.00225)

    const camera = new THREE.PerspectiveCamera(isMobile ? 68 : 66, 1, 0.08, 650)
    // Separate aim rig: the driving view targets the actual road centreline ahead,
    // not a potentially stale steering/body heading.
    const cameraAim = new THREE.Camera()
    cameraAim.rotation.order = 'YXZ'
    const renderer = new THREE.WebGLRenderer({
      antialias: !isMobile,
      powerPreference: 'high-performance',
    })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.4 : 1.75))
    renderer.shadowMap.enabled = !isMobile
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.12
    hostEl.appendChild(renderer.domElement)

    // Lighting
    const hemi = new THREE.HemisphereLight('#91acd5', '#24202a', 0.92)
    scene.add(hemi)
    const moonLight = new THREE.DirectionalLight('#d6e4ff', 1.12)
    moonLight.position.set(-80, 120, -40)
    scene.add(moonLight)

    // World & Roads
    const roadNetwork = new RoadNetwork()
    const { group: roadGroup, roadMaterials, bayRingMeshes } = buildRoadMeshes(roadNetwork)
    scene.add(roadGroup)

    const worldGroup = buildWorldEnvironment(roadNetwork, isMobile)
    scene.add(worldGroup)

    const starrySky = new StarrySky()
    scene.add(starrySky.group)

    const weather = new WeatherManager(isMobile)
    scene.add(weather.rainPoints, weather.mistPoints)

    // Vehicle & Cockpit
    const vehicle = new VehicleController(roadNetwork)
    if (saved.started && saved.pos) {
      vehicle.position.set(saved.pos[0], saved.pos[1], saved.pos[2])
      vehicle.heading = saved.heading
      vehicle.mainDist = saved.mainDist
      vehicle.engineOn = true
    }

    const cockpit = new CockpitModel()
    cockpit.cameraMount.add(camera)
    // Keep the driver's camera independent from chassis pitch/roll so the horizon stays level.
    // It follows the vehicle's position and heading, while the cockpit body can still lean.
    cockpit.cameraMount.rotation.order = 'YXZ'
    scene.add(cockpit.cameraMount)
    scene.add(cockpit.group)

    const input = new VehicleInput()
    const milestones = new MilestoneManager(saved.completedMilestones, saved.unlockedMilestones)
    const audio = new AudioEngine()
    audio.setMuted(propsRef.current.muted)
    audio.setVolume(propsRef.current.volume)

    engineRef.current = {
      vehicle,
      input,
      milestones,
      audio,
      roadNetwork,
      currentHint: null,
    }

    input.setCallbacks({
      onPause: () => propsRef.current.onPauseToggle(),
      onHeadlight: () => {
        vehicle.headlightsOn = !vehicle.headlightsOn
      },
      onInteract: () => {
        const hint = engineRef.current?.currentHint
        if (hint?.canExplore && !propsRef.current.exploringId && !propsRef.current.paused) {
          propsRef.current.onOpenMilestone(hint.milestone)
        }
      },
    })

    const resize = () => {
      const w = hostEl.clientWidth
      const h = hostEl.clientHeight
      if (!w || !h) return
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }
    const observer = new ResizeObserver(resize)
    observer.observe(hostEl)
    resize()

    let raf = 0
    let prevTime = performance.now()
    let accumulator = 0
    let lastHudEmit = 0
    let lastSaveEmit = 0
    let visitedSideRoads = new Set<string>(saved.visitedSideRoads)
    const fixedDt = 1 / 60

    const animate = (now: number) => {
      raf = requestAnimationFrame(animate)
      const rawDelta = Math.min((now - prevTime) / 1000, 0.06)
      prevTime = now

      const cur = propsRef.current
      const simPaused = cur.paused || Boolean(cur.exploringId) || !cur.started
      input.setEnabled(!simPaused)

      if (!simPaused) {
        accumulator += rawDelta
        while (accumulator >= fixedDt) {
          vehicle.update(fixedDt, input.getState(), false)
          accumulator -= fixedDt
        }
      }

      let telemetry = vehicle.getTelemetry()
      // The final overlook is a true arrival: once the car is safely inside
      // its bay and fully stopped, switch the engine off before the letter.
      if (telemetry.inBay?.milestone.isFinal && telemetry.isStationary && vehicle.engineOn) {
        vehicle.engineOn = false
        vehicle.gear = 'P'
        telemetry = vehicle.getTelemetry()
      }
      if (telemetry.roadId !== 'main') {
        visitedSideRoads.add(telemetry.roadId)
      }

      // Update cockpit transform & camera comfort
      cockpit.group.position.copy(vehicle.position)
      cockpit.group.rotation.set(0, vehicle.heading, 0)
      cockpit.group.rotateX(vehicle.roadPitch + (cur.reducedMotion ? 0 : vehicle.bodyPitch))
      cockpit.group.rotateZ(cur.reducedMotion ? 0 : vehicle.bodyRoll)

      // Subtle camera bump/sway only when moving and not reduced motion
      const shake =
        cur.reducedMotion || telemetry.speedKmh < 2
          ? 0
          : Math.sin(now * 0.018) * 0.0025 + telemetry.boundaryBump * 0.012
      camera.position.set(0, shake, 0)
      // Driver-eye camera: world-space follow prevents the cockpit's body pitch/roll
      // from tilting the horizon. Heading still tracks the car smoothly through bends.
      const forwardX = -Math.sin(vehicle.heading)
      const forwardZ = -Math.cos(vehicle.heading)
      cockpit.cameraMount.position.set(
        vehicle.position.x + forwardX * 0.18,
        vehicle.position.y + 1.46,
        vehicle.position.z + forwardZ * 0.18,
      )

      if (cur.skyView) {
        // Sky-view keeps its free-look controls.
        cameraAim.rotation.set(
          -1.16 + cur.skyLook.pitch,
          vehicle.heading + cur.skyLook.yaw,
          0,
          'YXZ',
        )
      } else {
        // Aim down the centre of the active road. This corrects saved/stale car
        // headings and keeps the lane centred through bends instead of letting
        // the road drift into a screen corner.
        const roadQuery = roadNetwork.queryPosition(vehicle.position, telemetry.roadId)
        const activeSpline = roadNetwork.roads.get(telemetry.roadId) ?? roadNetwork.mainRoad

        // Use a shorter, speed-sensitive preview so tight bends do not pull the
        // camera toward a distant chord across the inside of the curve.
        const lookAhead = THREE.MathUtils.clamp(10 + Math.abs(vehicle.speed) * 0.48, 10, 20)
        const lookAheadDist = Math.min(activeSpline.length, roadQuery.sample.dist + lookAhead)
        const lookAheadT = lookAheadDist / activeSpline.length
        const lookAheadPoint = activeSpline.curve.getPointAt(lookAheadT)
        const futureTangent = activeSpline.curve.getTangentAt(lookAheadT).normalize()

        // Keep the driver's view aligned with the car, while gently anticipating
        // the road's next direction. Never swing the view sideways to chase a
        // far-away spline point when entering a turn.
        const carForward = new THREE.Vector3(-Math.sin(vehicle.heading), 0, -Math.cos(vehicle.heading))
        const roadForward = new THREE.Vector3(futureTangent.x, 0, futureTangent.z).normalize()
        if (roadForward.dot(carForward) < 0) roadForward.negate()
        const turnAngle = Math.acos(THREE.MathUtils.clamp(carForward.dot(roadForward), -1, 1))
        const anticipation = THREE.MathUtils.clamp(0.12 + turnAngle * 0.22, 0.12, 0.28)
        const aimDirection = carForward.lerp(roadForward, anticipation).normalize()
        const aimPoint = cockpit.cameraMount.position.clone().addScaledVector(aimDirection, 24)
        // A small amount of road elevation anticipation helps on climbs without
        // pitching the camera down into the bonnet or rolling the horizon.
        aimPoint.y = THREE.MathUtils.lerp(
          cockpit.cameraMount.position.y,
          lookAheadPoint.y + 1.2,
          0.28,
        )
        cameraAim.position.copy(cockpit.cameraMount.position)
        cameraAim.lookAt(aimPoint)
      }

      cockpit.cameraMount.quaternion.slerp(
        cameraAim.quaternion,
        1 - Math.exp(-6.5 * rawDelta),
      )

      // Dashboard glow: illuminates on start, dims when parked at final overlook
      const atFinalParked =
        cur.exploringId === 'final_overlook' ||
        (telemetry.inBay?.milestone.isFinal && telemetry.isStationary)
      const targetGlow = !cur.started ? 0.18 : atFinalParked || cur.skyView ? 0.10 : 1.0

      // Weather & Sky updates
      weather.update(
        rawDelta,
        telemetry.mainDist,
        vehicle.position,
        cur.content.rain,
        cur.reducedMotion,
        scene,
        moonLight,
        roadMaterials,
      )
      cockpit.update(
        rawDelta,
        now,
        telemetry,
        targetGlow,
        weather.current.rainIntensity,
        cur.reducedMotion,
      )
      starrySky.update(rawDelta, vehicle.position, weather.current.starVisibility, cur.reducedMotion, telemetry.mainDist, cur.content.discoveredObjects)

      // Pulse parking bay rings subtly
      for (const [mId, mesh] of bayRingMeshes.entries()) {
        const mat = mesh.material as THREE.MeshBasicMaterial
        const isCurrent = telemetry.inBay?.milestone.id === mId
        mat.opacity = isCurrent ? 0.85 : 0.35 + (cur.reducedMotion ? 0 : Math.sin(now * 0.003) * 0.12)
      }

      // Milestone detection
      const hint = milestones.update(vehicle.position, telemetry, roadNetwork.parkingBays)
      if (engineRef.current) {
        engineRef.current.currentHint = hint
      }

      // Audio update
      audio.update({
        engineOn: telemetry.engineOn && !atFinalParked,
        paused: simPaused,
        speedKmh: telemetry.speedKmh,
        rainIntensity: weather.current.rainIntensity,
        elevation: vehicle.position.y,
      })

      // Emit HUD state at ~12Hz
      if (now - lastHudEmit > 85) {
        lastHudEmit = now
        const region = roadNetwork.getRegionAt(telemetry.mainDist)
        const sideDef = SIDE_ROADS.find(s => s.id === telemetry.roadId)
        const q = roadNetwork.queryPosition(vehicle.position, telemetry.roadId)
        const direction = roadNetwork.getRouteDirection(
          telemetry.mainDist,
          telemetry.roadId,
          vehicle.heading,
          q.sample.tangent,
          milestones.getCompletedIds(),
        )
        cur.onHUDUpdate({
          speedKmh: Math.round(telemetry.speedKmh),
          gear: telemetry.gear,
          headlightsOn: telemetry.headlightsOn,
          engineOn: telemetry.engineOn && !atFinalParked,
          regionName: region.name,
          regionSub: sideDef ? sideDef.subtitle : region.region,
          mainDist: telemetry.mainDist,
          totalDist: roadNetwork.mainRoad.length,
          activeRoadId: telemetry.roadId,
          sideRoadName: sideDef ? sideDef.name : null,
          direction,
          hint,
          milestoneStatuses: milestones.getAllStatuses(),
        })
      }

      // Persist journey checkpoint every ~2s
      if (cur.started && now - lastSaveEmit > 2000) {
        lastSaveEmit = now
        saveProgress({
          started: true,
          mainDist: telemetry.mainDist,
          pos: [vehicle.position.x, vehicle.position.y, vehicle.position.z],
          heading: vehicle.heading,
          completedMilestones: milestones.getCompletedIds(),
          unlockedMilestones: milestones.getUnlockedIds(),
          visitedSideRoads: Array.from(visitedSideRoads),
          volume: cur.volume,
          muted: cur.muted,
          staticDrive: cur.reducedMotion,
        })
      }

      renderer.render(scene, camera)
    }

    raf = requestAnimationFrame(animate)

    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
      input.dispose()
      audio.dispose()
      starrySky.dispose()
      scene.traverse(obj => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points || obj instanceof THREE.Line) {
          obj.geometry.dispose()
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material]
          mats.forEach(m => m.dispose())
        }
      })
      renderer.dispose()
      renderer.domElement.remove()
      engineRef.current = null
    }
  }, [])

  return (
    <div
      ref={hostRef}
      className="absolute inset-0 touch-none overflow-hidden bg-[#101d35] select-none"
      aria-hidden="true"
    />
  )
})
