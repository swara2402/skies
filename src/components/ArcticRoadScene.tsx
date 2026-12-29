import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { CHAPTERS } from '../data/defaultStory';
import type { ChapterId, ChapterMeta } from '../types/story';
import { buildArcticWorld } from './three/buildArcticWorld';

interface ArcticRoadSceneProps {
  initialProgress: number;
  initialParkedChapterId: ChapterId | null;
  targetProgress: number | null;
  onClearTarget: () => void;
  onProgressChange: (progress: number) => void;
  onNearbyChapterChange: (chapter: ChapterMeta | null, isParked: boolean) => void;
  onEnterChapter: (id: ChapterId) => void;
  driveInputRef: React.MutableRefObject<{ forward: number; steer: number }>;
  reducedMotion: boolean;
  isTransitioning: boolean;
  introVisible: boolean;
}

const _pos = new THREE.Vector3();
const _tan = new THREE.Vector3();
const _right = new THREE.Vector3();
const _camDesired = new THREE.Vector3();
const _lookDesired = new THREE.Vector3();
const _lookCurrent = new THREE.Vector3();

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function ArcticRoadScene({
  initialProgress,
  initialParkedChapterId,
  targetProgress,
  onClearTarget,
  onProgressChange,
  onNearbyChapterChange,
  onEnterChapter,
  driveInputRef,
  reducedMotion,
  isTransitioning,
  introVisible,
}: ArcticRoadSceneProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  // Mirror mutable props into refs so the WebGL scene mounts ONCE and never resets
  const targetRef = useRef<number | null>(targetProgress);
  const progressRef = useRef<number>(initialProgress);
  const initialParkedRef = useRef<ChapterId | null>(initialParkedChapterId);
  const onClearTargetRef = useRef(onClearTarget);
  const onProgressChangeRef = useRef(onProgressChange);
  const onNearbyChangeRef = useRef(onNearbyChapterChange);
  const onEnterChapterRef = useRef(onEnterChapter);
  const reducedMotionRef = useRef(reducedMotion);
  const isTransitioningRef = useRef(isTransitioning);
  const introVisibleRef = useRef(introVisible);

  useEffect(() => {
    targetRef.current = targetProgress;
  }, [targetProgress]);
  useEffect(() => {
    onClearTargetRef.current = onClearTarget;
  }, [onClearTarget]);
  useEffect(() => {
    onProgressChangeRef.current = onProgressChange;
  }, [onProgressChange]);
  useEffect(() => {
    onNearbyChangeRef.current = onNearbyChapterChange;
  }, [onNearbyChapterChange]);
  useEffect(() => {
    onEnterChapterRef.current = onEnterChapter;
  }, [onEnterChapter]);
  useEffect(() => {
    reducedMotionRef.current = reducedMotion;
  }, [reducedMotion]);
  useEffect(() => {
    isTransitioningRef.current = isTransitioning;
  }, [isTransitioning]);
  useEffect(() => {
    introVisibleRef.current = introVisible;
  }, [introVisible]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(Math.max(window.devicePixelRatio || 1, 1), 1.75));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x080c14);
    scene.fog = new THREE.FogExp2(0x121a2b, 0.0047);

    // Mandatory procedural studio environment reflection for metallic car finish
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();
    roomEnv.dispose();

    // Balanced warm/cool three-point outdoor lighting rig
    const hemiLight = new THREE.HemisphereLight(0x344b7a, 0x080d1c, 0.62);
    scene.add(hemiLight);

    const moonKeyLight = new THREE.DirectionalLight(0xb9ccf2, 1.18);
    moonKeyLight.position.set(45, 72, -160);
    moonKeyLight.castShadow = !isSoftwareGl;
    moonKeyLight.shadow.mapSize.set(1024, 1024);
    moonKeyLight.shadow.camera.near = 10;
    moonKeyLight.shadow.camera.far = 145;
    moonKeyLight.shadow.camera.left = -28;
    moonKeyLight.shadow.camera.right = 28;
    moonKeyLight.shadow.camera.top = 34;
    moonKeyLight.shadow.camera.bottom = -34;
    moonKeyLight.shadow.bias = -0.0005;
    moonKeyLight.shadow.normalBias = 0.02;
    scene.add(moonKeyLight);

    const auroraRimLight = new THREE.DirectionalLight(0x62d9c2, 0.48);
    auroraRimLight.position.set(-55, 38, -280);
    scene.add(auroraRimLight);

    const warmFillLight = new THREE.DirectionalLight(0xffc58a, 0.2);
    warmFillLight.position.set(20, 14, 40);
    scene.add(warmFillLight);

    const world = buildArcticWorld(scene, renderer.capabilities.getMaxAnisotropy());

    // Do not display the procedural stand-in while the supplied BMW GLB loads.
    // The road scene should show the real vehicle, never a second placeholder car.
    world.car.root.visible = false;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const camera = new THREE.PerspectiveCamera(52, width / Math.max(1, height), 0.2, 1200);

    // Pre-position car & camera immediately (spawn right inside the lit parking stall when returning from a chapter!)
    const startT = THREE.MathUtils.clamp(progressRef.current, 0.015, 0.975);
    const startBeacon = initialParkedRef.current
      ? world.stopBeacons.find((b) => b.id === initialParkedRef.current)
      : null;
    const startLat = startBeacon ? startBeacon.side * startBeacon.parkingLatOffset : 0;

    world.curve.getPointAt(startT, _pos);
    world.curve.getTangentAt(startT, _tan).normalize();
    _right.set(-_tan.z, 0, _tan.x).normalize();

    const startCarX = _pos.x + _right.x * startLat;
    const startCarZ = _pos.z + _right.z * startLat;
    world.car.root.position.set(startCarX, 0, startCarZ);
    world.car.root.rotation.y = Math.atan2(-_tan.x, -_tan.z);

    if (introVisibleRef.current && !startBeacon) {
      // Showroom angle: face the front of the BMW and offset it left for the landing copy.
      camera.position.set(startCarX + _tan.x * 10 + _right.x * 5.2, 3.25, startCarZ + _tan.z * 10 + _right.z * 5.2);
      _lookCurrent.set(startCarX, 1.15, startCarZ);
    } else if (startBeacon) {
      const s = startBeacon.side;
      camera.position.set(
        startCarX - _tan.x * 13.6 + _right.x * (-s * 3.8),
        5.0,
        startCarZ - _tan.z * 13.6 + _right.z * (-s * 3.8),
      );
      _lookCurrent.set(
        startCarX + _tan.x * 4.5 + _right.x * (s * 4.2),
        2.8,
        startCarZ + _tan.z * 4.5 + _right.z * (s * 4.2),
      );
    } else {
      camera.position.set(startCarX - _tan.x * 11.4, 4.35, startCarZ - _tan.z * 11.4);
      _lookCurrent.set(startCarX + _tan.x * 12, 1.55, startCarZ + _tan.z * 12);
    }
    camera.lookAt(_lookCurrent);

    if (!isSoftwareGl) {
      void renderer.compileAsync(scene, camera).catch(() => {
        // Shader pre-warming is best-effort; the regular render path remains available.
      });
    }

    // Driving simulation state
    let t = startT;
    let speed = 0; // t-units per second
    let lateralOffset = startLat; // meters from road centerline
    let lateralVelocity = 0; // m/s across road
    let headingOffset = 0; // radians relative to road tangent
    let wheelSteerAngle = 0; // visible front wheel pivot angle
    let parkBlendSmooth = startBeacon ? 1 : 0; // silky damped 0..1 parking camera blend
    let wheelAngle = 0;
    let lastReportTime = 0;
    let lastNearbyId: ChapterId | null = null;
    let lastIsParked = false;
    let elapsed = 0;
    let contextLost = false;

    const keys = {
      up: false,
      down: false,
      left: false,
      right: false,
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        keys.up = true;
        targetRef.current = null;
        onClearTargetRef.current();
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        keys.down = true;
        targetRef.current = null;
        onClearTargetRef.current();
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        keys.left = true;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        keys.right = true;
      } else if ((e.key === 'Enter' || e.key === 'e' || e.key === 'E') && lastNearbyId && lastIsParked && !isTransitioningRef.current) {
        e.preventDefault();
        onEnterChapterRef.current(lastNearbyId);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') keys.up = false;
      else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') keys.down = false;
      else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = false;
      else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = false;
    };

    const onWindowBlur = () => {
      keys.up = false;
      keys.down = false;
      keys.left = false;
      keys.right = false;
      driveInputRef.current.forward = 0;
      driveInputRef.current.steer = 0;
    };

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = Math.max(1, container.clientHeight || window.innerHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(Math.max(window.devicePixelRatio || 1, 1), 1.75));
      renderer.setSize(w, h);
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
    };
    const onContextRestored = () => {
      contextLost = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onWindowBlur);
    window.addEventListener('resize', onResize);
    const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onResize) : null;
    resizeObserver?.observe(container);
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    let disposed = false;
    let loadedCar: THREE.Group | null = null;
    const loadedCarSideIndicators: THREE.MeshStandardMaterial[] = [];
    const loadedCarWheelNodes: THREE.Object3D[] = [];

    // Replace the temporary scene car with the supplied BMW G90 M5 model.
    // The GLB is gzip-compressed in public/models to keep the repository asset small.
    const disposeLoadedCar = (model: THREE.Group) => {
      const textures = new Set<THREE.Texture>();
      const roots: THREE.Object3D[] = [model, ...loadedCarWheelNodes];
      roots.forEach((root) => {
        root.traverse((object) => {
          if (!(object instanceof THREE.Mesh)) return;
          object.geometry.dispose();
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach((material) => {
            Object.values(material).forEach((value) => {
              if (value instanceof THREE.Texture) textures.add(value);
            });
            material.dispose();
          });
        });
      });
      textures.forEach((texture) => texture.dispose());
      loadedCarWheelNodes.length = 0;
    };

    fetch(`${import.meta.env.BASE_URL}models/bmw_g90_m5_matte_black.glb.gz`)
      .then((response) => {
        if (!response.ok) throw new Error(`BMW model request failed: ${response.status}`);
        return response.arrayBuffer();
      })
      .then((compressed) => {
        if (typeof DecompressionStream === 'undefined') {
          throw new Error('This browser does not support gzip model decompression.');
        }
        const stream = new Blob([compressed]).stream().pipeThrough(new DecompressionStream('gzip'));
        return new Response(stream).arrayBuffer();
      })
      .then((glb) => new Promise<THREE.Group>((resolve, reject) => {
        new GLTFLoader().parse(glb, '', (gltf) => resolve(gltf.scene), reject);
      }))
      .then((model) => {
        if (disposed) {
          disposeLoadedCar(model);
          return;
        }

        // Keep the roof upright, then turn the nose down the road (away from the camera).
        // The source GLB is already upright. Rotating around Z here flips the
        // entire vehicle upside down (the previous patch caused the exposed roof/
        // underbody appearance). Keep the road-facing yaw correction only.
        model.rotation.y = Math.PI;
        model.updateMatrixWorld(true);

        // Keep the real model proportions and sit its tyres exactly on the road.
        const initialBounds = new THREE.Box3().setFromObject(model);
        const initialSize = initialBounds.getSize(new THREE.Vector3());
        const scale = 5.05 / Math.max(initialSize.z, 0.001);
        model.scale.setScalar(scale);
        model.updateMatrixWorld(true);

        const bounds = new THREE.Box3().setFromObject(model);
        const center = bounds.getCenter(new THREE.Vector3());
        model.position.x -= center.x;
        model.position.y -= bounds.min.y;
        model.position.z -= center.z;

        // Add discreet amber side repeater lamps to the real GLB. The source
        // asset has no reliably named indicator meshes, so place them from its
        // measured bounds near the front and rear side sections.
        const sideLampGeometry = new THREE.BoxGeometry(0.035, Math.max(0.045, initialSize.y * scale * 0.035), Math.max(0.14, initialSize.z * scale * 0.055));
        const halfWidth = Math.max(0.5, initialSize.x * scale * 0.5);
        const bodyHeight = Math.max(0.5, initialSize.y * scale);
        const halfLength = Math.max(1, initialSize.z * scale * 0.5);
        [-1, 1].forEach((side) => {
          const sideLampMaterial = new THREE.MeshStandardMaterial({
            color: 0xffa12b,
            emissive: 0xff7a12,
            emissiveIntensity: 0.05,
            roughness: 0.38,
            metalness: 0.05,
            toneMapped: false,
          });
          sideLampMaterial.userData.side = side < 0 ? 'left' : 'right';
          loadedCarSideIndicators.push(sideLampMaterial);
          [-0.34, 0.34].forEach((longitudinal) => {
            const lamp = new THREE.Mesh(sideLampGeometry, sideLampMaterial);
            lamp.name = side < 0 ? 'BMW_Left_Side_Indicator' : 'BMW_Right_Side_Indicator';
            lamp.position.set(side * (halfWidth + 0.008), bodyHeight * 0.48, longitudinal * halfLength);
            lamp.castShadow = false;
            lamp.receiveShadow = false;
            model.add(lamp);
          });
        });

        const wheelNodes: THREE.Object3D[] = [];
        model.traverse((object) => {
          if (object instanceof THREE.Mesh) {
            object.castShadow = true;
            object.receiveShadow = true;
          }

          const objectName = object.name || '';
          const normalizedName = objectName.toLowerCase();
          const isWheelNode = /(wheel|tire|tyre|rim)/i.test(normalizedName);
          let hasWheelAncestor = false;
          let ancestor = object.parent;
          while (ancestor && ancestor !== model) {
            if (/(wheel|tire|tyre|rim)/i.test(ancestor.name || '')) {
              hasWheelAncestor = true;
              break;
            }
            ancestor = ancestor.parent;
          }
          if (isWheelNode && !hasWheelAncestor && object !== model) {
            object.userData.skiesFrontWheel = /front|_f[lr]\b|\b[lr]f\b/i.test(normalizedName);
            wheelNodes.push(object);
          }

          if (!(object instanceof THREE.Mesh)) return;
          const meshName = object.name || '';
          const sourceMaterials = Array.isArray(object.material) ? object.material : [object.material];
          const correctedMaterials = sourceMaterials.map((sourceMaterial) => {
            const material = sourceMaterial.clone();
            const identity = `${meshName} ${material.name || ''}`.toLowerCase();
            const protectedFinish = /glass|window|windscreen|windshield|tire|tyre|rubber|wheel|rim|chrome|metal|light|lamp|led|interior|seat|leather|carbon|grille|grill|brake|engine|exhaust|badge|logo|plate|plastic|trim|shadow|emblem/i.test(identity);
            const namedBody = /body|paint|exterior|bonnet|hood|door|fender|bumper|boot|trunk|shell|chassis/i.test(identity);
            const colorMaterial = material as THREE.MeshStandardMaterial;
            const base = colorMaterial.color;
            const greenTint = base && base.g > base.r * 1.12 && base.g > base.b * 1.08;
            const hasUnlabelledPaintTexture = !protectedFinish && !namedBody && Boolean((material as THREE.MeshStandardMaterial).map);
            const isExteriorPaint = namedBody || (!protectedFinish && (greenTint || hasUnlabelledPaintTexture || !colorMaterial.map));

            if (isExteriorPaint && (material instanceof THREE.MeshStandardMaterial || material instanceof THREE.MeshPhysicalMaterial)) {
              // Remove source paint maps/tints that were washing the body grey-green.
              material.map = null;
              material.color.set(0x090a0c);
              material.metalness = 0.18;
              material.roughness = 0.84;
              if (material instanceof THREE.MeshPhysicalMaterial) {
                material.clearcoat = 0.08;
                material.clearcoatRoughness = 0.92;
              }
              material.transparent = false;
              material.opacity = 1;
              material.alphaMap = null;
              material.needsUpdate = true;
            }
            return material;
          });
          object.material = Array.isArray(object.material) ? correctedMaterials : correctedMaterials[0];
        });

        world.car.bodyTilt.clear();
        world.car.wheels.forEach((wheel) => world.car.root.remove(wheel));
        world.car.wheels.length = 0;
        world.car.bodyTilt.add(model);
        model.updateMatrixWorld(true);
        // Keep wheel pivots as chassis siblings: body pitch/roll/suspension no
        // longer rotates the tyres, while their own spin and steering stay live.
        for (let i = 0; i < wheelNodes.length; i += 1) {
          const wheel = wheelNodes[i];
          world.car.root.attach(wheel);
          wheel.userData.skiesBaseRotation = wheel.rotation.clone();
          loadedCarWheelNodes.push(wheel);
          world.car.wheels.push(wheel);
        }
        world.car.root.visible = true;
        loadedCar = model;
        // The imported vehicle arrives asynchronously; warm its materials before
        // the landing overlay is dismissed so the first drive frame stays smooth.
        if (!isSoftwareGl) {
          void renderer.compileAsync(scene, camera).catch(() => {
            // Best-effort shader compilation; normal rendering remains the fallback.
          });
        }
      })
      .catch((error: unknown) => {
        console.warn('Could not load the BMW G90 M5 model; keeping the scene fallback car.', error);
      });

    let frameId = 0;
    let lastNow = performance.now();
    let isPageVisible = !document.hidden;
    let pendingSync: WebGLSync | null = null;

    function afterDraw(cb: () => void) {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      pendingSync = sync;
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          if (pendingSync === sync) pendingSync = null;
          return;
        }
        const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 6);
        } else {
          if (sync) gl.deleteSync(sync);
          if (pendingSync === sync) pendingSync = null;
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 6);
    }

    function tick() {
      if (disposed || !isPageVisible) return;
      if (introVisibleRef.current && !isTransitioningRef.current) {
        lastNow = performance.now();
        frameId = window.setTimeout(tick, 120);
        return;
      }
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;
      elapsed += reducedMotionRef.current ? dt * 0.15 : dt;

      if (!contextLost) {
        const input = driveInputRef.current;
        const manualForward = isTransitioningRef.current ? 0 : THREE.MathUtils.clamp((keys.up ? 1 : 0) - (keys.down ? 1 : 0) + input.forward, -1, 1);
        const manualSteer = isTransitioningRef.current ? 0 : THREE.MathUtils.clamp((keys.right ? 1 : 0) - (keys.left ? 1 : 0) + input.steer, -1, 1);

        if (Math.abs(manualForward) > 0.05 && targetRef.current !== null) {
          targetRef.current = null;
          onClearTargetRef.current();
        }

        // Smooth cruise / autopilot / manual speed control
        let desiredSpeed = 0;
        const targetStop = targetRef.current;
        if (targetStop !== null) {
          const diff = targetStop - t;
          if (Math.abs(diff) < 0.0015) {
            t = targetStop;
            speed = 0;
            targetRef.current = null;
            onClearTargetRef.current();
          } else {
            desiredSpeed = THREE.MathUtils.clamp(diff * 1.45, -0.072, 0.072);
          }
        } else if (Math.abs(manualForward) > 0.05) {
          desiredSpeed = THREE.MathUtils.clamp(manualForward, -1, 1) * 0.058;
        }

        speed = THREE.MathUtils.damp(speed, desiredSpeed, Math.abs(desiredSpeed) > Math.abs(speed) ? 2.6 : 3.8, dt);
        t = THREE.MathUtils.clamp(t + speed * dt, 0.015, 0.975);
        progressRef.current = t;

        // Locate closest destination bay for parking pull-off & wider manual steering
        let closestBeacon = world.stopBeacons[0];
        let closestBeaconDist = Infinity;
        for (let i = 0; i < world.stopBeacons.length; i += 1) {
          const d = Math.abs(world.stopBeacons[i].t - t);
          if (d < closestBeaconDist) {
            closestBeaconDist = d;
            closestBeacon = world.stopBeacons[i];
          }
        }
        const insideBayZone = closestBeaconDist < 0.026;
        const maxSteerLat = insideBayZone ? closestBeacon.parkingLatOffset + 0.65 : 2.15;

        // Automatically glide into the destination parking bay like a natural lane exit!
        let desiredParkLat = 0;
        if (targetStop !== null && Math.abs(targetStop - t) < 0.055) {
          for (let i = 0; i < world.stopBeacons.length; i += 1) {
            const targetBeacon = world.stopBeacons[i];
            if (Math.abs(targetBeacon.t - targetStop) < 0.008) {
              desiredParkLat = targetBeacon.side * targetBeacon.parkingLatOffset;
              break;
            }
          }
        }

        const isParkedInBay =
          insideBayZone &&
          Math.abs(speed) < 0.01 &&
          Math.abs(lateralOffset - closestBeacon.side * closestBeacon.parkingLatOffset) < 2.6;

        // Lateral steering: smooth, responsive velocity-based turning (no rubber-band snapping!)
        const minLat = insideBayZone && closestBeacon.side === -1 ? -maxSteerLat : -2.65;
        const maxLat = insideBayZone && closestBeacon.side === 1 ? maxSteerLat : 2.65;

        const prevLat = lateralOffset;
        let desiredLatVel = 0;

        if (targetStop !== null) {
          desiredLatVel = THREE.MathUtils.clamp((desiredParkLat - lateralOffset) * 2.1, -6.5, 6.5);
        } else if (Math.abs(manualSteer) > 0.05) {
          // Turn naturally faster while moving; gentle low-speed maneuver nudging when crawling
          const speedScale = 0.42 + THREE.MathUtils.clamp(Math.abs(speed) / 0.035, 0, 1) * 0.78;
          desiredLatVel = manualSteer * 7.6 * speedScale;
        }

        // Smoothly damp lateral velocity for crisp, weighty steering feel
        lateralVelocity = THREE.MathUtils.damp(lateralVelocity, desiredLatVel, 7.5, dt);
        lateralOffset = THREE.MathUtils.clamp(lateralOffset + lateralVelocity * dt, minLat, maxLat);
        const actualLatVel = (lateralOffset - prevLat) / Math.max(0.001, dt);

        // Actual forward speed in world meters/sec (~666m curve length)
        const forwardMps = speed * 666;
        // True travel heading relative to road tangent (negative = right/+X, positive = left/-X)
        const travelHeading =
          Math.abs(forwardMps) > 0.8 || Math.abs(actualLatVel) > 0.25
            ? -Math.atan2(actualLatVel, Math.max(Math.abs(forwardMps), 5.2))
            : 0;
        const manualTurnHint = Math.abs(manualSteer) > 0.05 ? -manualSteer * 0.14 : 0;
        const targetHeading = THREE.MathUtils.clamp(
          travelHeading + (Math.abs(forwardMps) < 0.8 ? manualTurnHint * 0.5 : 0),
          -0.44,
          0.44,
        );
        // Flip steering yaw when reversing so backing up turns intuitively!
        const reverseSign = forwardMps < -0.5 ? -1 : 1;
        headingOffset = THREE.MathUtils.damp(headingOffset, targetHeading * reverseSign, 6.8, dt);

        // Visible front wheel Ackermann pivot (turns right when D/→ pressed!)
        const desiredWheelSteer =
          targetStop !== null
            ? THREE.MathUtils.clamp(-actualLatVel * 0.085, -0.42, 0.42)
            : -manualSteer * 0.46;
        wheelSteerAngle = THREE.MathUtils.damp(wheelSteerAngle, desiredWheelSteer, 11, dt);

        world.curve.getPointAt(t, _pos);
        world.curve.getTangentAt(t, _tan).normalize();
        _right.set(-_tan.z, 0, _tan.x).normalize();

        const carX = _pos.x + _right.x * lateralOffset;
        const carZ = _pos.z + _right.z * lateralOffset;
        world.car.root.position.set(carX, 0, carZ);

        // Car nose cleanly points into turns & parking pull-offs
        const roadYaw = Math.atan2(-_tan.x, -_tan.z);
        world.car.root.rotation.y = roadYaw + headingOffset;

        // Subtle body roll & pitch on acceleration, braking & steering
        const pitchTarget = THREE.MathUtils.clamp((desiredSpeed - speed) * 0.78, -0.028, 0.024);
        const rollTarget = THREE.MathUtils.clamp(actualLatVel * 0.0085, -0.045, 0.045);
        world.car.bodyTilt.rotation.x = THREE.MathUtils.damp(world.car.bodyTilt.rotation.x, pitchTarget, 6, dt);
        world.car.bodyTilt.rotation.z = THREE.MathUtils.damp(world.car.bodyTilt.rotation.z, rollTarget, 6.5, dt);
        const suspensionTarget = Math.sin(elapsed * 9) * Math.min(Math.abs(speed) * 0.12, 0.006);
        world.car.bodyTilt.position.y = THREE.MathUtils.damp(world.car.bodyTilt.position.y, suspensionTarget, 9, dt);

        // Brake light & rear amber turn/hazard indicator feedback
        const isBraking = manualForward < -0.1 || (speed > 0.005 && desiredSpeed < speed - 0.01) || isParkedInBay;
        world.car.brakeLightMat.emissiveIntensity = THREE.MathUtils.damp(
          world.car.brakeLightMat.emissiveIntensity,
          isBraking ? 3.2 : 1.5,
          9,
          dt,
        );

        const blinkWave = Math.sin(elapsed * 7.2) > 0 ? 2.8 : 0;
        const autoPullingInto = targetStop !== null && Math.abs(desiredParkLat) > 0.5 ? Math.sign(desiredParkLat) : 0;
        const leftSignalOn = isParkedInBay || autoPullingInto === -1 || (Math.abs(manualSteer) > 0.05 && manualSteer < 0);
        const rightSignalOn = isParkedInBay || autoPullingInto === 1 || (Math.abs(manualSteer) > 0.05 && manualSteer > 0);
        world.car.leftBlinkMat.emissiveIntensity = leftSignalOn ? blinkWave : 0;
        world.car.rightBlinkMat.emissiveIntensity = rightSignalOn ? blinkWave : 0;
        // The imported G90 M5 uses dedicated amber side repeaters; flash the
        // corresponding side while steering or pulling into a chapter bay.
        for (let i = 0; i < loadedCarSideIndicators.length; i += 1) {
          const material = loadedCarSideIndicators[i];
          const isLeft = material.userData.side === 'left';
          material.emissiveIntensity = (isLeft ? leftSignalOn : rightSignalOn) ? (blinkWave > 0 ? 3.4 : 0.05) : 0.05;
        }

        // Rotate all four wheels forward & visibly steer the front two (indices 0 & 1)
        wheelAngle = (wheelAngle + forwardMps * dt * 2.4) % (Math.PI * 2);
        for (let i = 0; i < world.car.wheels.length; i += 1) {
          const wheel = world.car.wheels[i];
          const baseRotation = wheel.userData.skiesBaseRotation as THREE.Euler | undefined;
          if (baseRotation) {
            wheel.rotation.copy(baseRotation);
            wheel.rotateX(-wheelAngle);
            if (wheel.userData.skiesFrontWheel) wheel.rotateY(wheelSteerAngle);
          } else {
            wheel.rotation.x = -wheelAngle;
            if (i < 2) wheel.rotation.y = wheelSteerAngle;
          }
        }

        // Hold a clean front-facing showroom composition until the user starts the journey.
        const approachFactor = isTransitioningRef.current ? 1 : 0;
        if (introVisibleRef.current && !isParkedInBay) {
          _camDesired.set(carX + _tan.x * 10 + _right.x * 5.2, 3.25, carZ + _tan.z * 10 + _right.z * 5.2);
          camera.position.x = THREE.MathUtils.damp(camera.position.x, _camDesired.x, 3.2, dt);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, _camDesired.y, 3.2, dt);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, _camDesired.z, 3.2, dt);
          _lookDesired.set(carX, 1.15, carZ);
          _lookCurrent.x = THREE.MathUtils.damp(_lookCurrent.x, _lookDesired.x, 4.2, dt);
          _lookCurrent.y = THREE.MathUtils.damp(_lookCurrent.y, _lookDesired.y, 4.2, dt);
          _lookCurrent.z = THREE.MathUtils.damp(_lookCurrent.z, _lookDesired.z, 4.2, dt);
          camera.lookAt(_lookCurrent);
        } else {
        // Smooth chase camera with silky damped parking blend (zero abrupt pops entering/exiting bay!)
        parkBlendSmooth = THREE.MathUtils.damp(parkBlendSmooth, isParkedInBay ? 1 : 0, 2.8, dt);
        const parkSide = closestBeacon.side;
        const chapterCamera = CHAPTERS.find((chapter) => chapter.id === closestBeacon.id)?.cameraTarget;
        const camBack = THREE.MathUtils.lerp(11.4 + Math.abs(speed) * 14, chapterCamera?.z ?? 7.6, approachFactor) + parkBlendSmooth * 2.2;
        const camHeight = THREE.MathUtils.lerp(4.3, chapterCamera?.y ?? 3.0, approachFactor) + parkBlendSmooth * 0.7;
        const camSideSwing = parkBlendSmooth * (-parkSide * 3.8) + lateralOffset * 0.2 + headingOffset * 2.4 + (chapterCamera?.x ?? 0) * parkBlendSmooth;

        _camDesired.set(
          carX - _tan.x * camBack + _right.x * camSideSwing,
          camHeight,
          carZ - _tan.z * camBack + _right.z * camSideSwing,
        );

        camera.position.x = THREE.MathUtils.damp(camera.position.x, _camDesired.x, 4.2, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _camDesired.y, 4.2, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _camDesired.z, 4.2, dt);

        const lookSideShift = parkBlendSmooth * (parkSide * 4.2) - headingOffset * 5.5 + (chapterCamera?.lookX ?? 0) * parkBlendSmooth;
        const lookAhead = THREE.MathUtils.lerp(14.5, chapterCamera?.lookZ ?? 4.5, parkBlendSmooth);
        const lookY = THREE.MathUtils.lerp(1.55, chapterCamera?.lookY ?? 2.8, parkBlendSmooth);
        _lookDesired.set(
          carX + _tan.x * lookAhead + _right.x * lookSideShift,
          lookY,
          carZ + _tan.z * lookAhead + _right.z * lookSideShift,
        );
        _lookCurrent.x = THREE.MathUtils.damp(_lookCurrent.x, _lookDesired.x, 5.2, dt);
        _lookCurrent.y = THREE.MathUtils.damp(_lookCurrent.y, _lookDesired.y, 5.2, dt);
        _lookCurrent.z = THREE.MathUtils.damp(_lookCurrent.z, _lookDesired.z, 5.2, dt);
        camera.lookAt(_lookCurrent);
        }

        const desiredFov = 51 + Math.abs(speed) * 95 + approachFactor * 6;
        if (Math.abs(camera.fov - desiredFov) > 0.05) {
          camera.fov = THREE.MathUtils.damp(camera.fov, desiredFov, 4, dt);
          camera.updateProjectionMatrix();
        }

        // Animate aurora curtains & twinkling stars
        world.auroraUniforms.uTime.value = elapsed;
        world.starMaterial.uniforms.uTime.value = elapsed;

        // Drift falling snow relative to the car so flakes surround the road everywhere
        const snowAttr = world.snowPoints.geometry.attributes.position as THREE.BufferAttribute;
        const arr = world.snowPositions;
        const speeds = world.snowSpeeds;
        for (let i = 0; i < speeds.length; i += 1) {
          const idx = i * 3;
          arr[idx + 1] -= speeds[i] * dt * (reducedMotionRef.current ? 0.2 : 1);
          arr[idx] += Math.sin(elapsed * 0.6 + i) * 0.22 * dt;
          if (arr[idx + 1] < 0) {
            arr[idx + 1] = 24;
          }
          // Wrap horizontally around vehicle
          if (arr[idx] - carX > 32) arr[idx] -= 64;
          else if (arr[idx] - carX < -32) arr[idx] += 64;
          if (arr[idx + 2] - carZ > 32) arr[idx + 2] -= 64;
          else if (arr[idx + 2] - carZ < -32) arr[idx + 2] += 64;
        }
        snowAttr.needsUpdate = true;

        // Subtle destination lighting & parking stall glow boost on approach
        let nearest: ChapterMeta | null = null;
        let nearestDist = Infinity;
        for (let i = 0; i < world.stopBeacons.length; i += 1) {
          const beacon = world.stopBeacons[i];
          const d = Math.abs(beacon.t - t);
          if (d < 0.044 && d < nearestDist) {
            nearestDist = d;
            nearest = CHAPTERS[i];
          }
          const activeGlow = d < 0.044 ? 1 - d / 0.044 : 0;
          beacon.ringMesh.rotation.y = (beacon.ringMesh.rotation.y + dt * (0.45 + activeGlow * 1.15)) % (Math.PI * 2);
          beacon.orbMat.emissiveIntensity = 1.65 + activeGlow * 2.2 + Math.sin(elapsed * 1.8 + i) * 0.18;
          beacon.haloMat.opacity = 0.24 + activeGlow * 0.62;
          beacon.pointLight.intensity = 10 + activeGlow * 12;
        }

        const nextId = nearest?.id ?? null;
        const nextParked = nearest !== null && isParkedInBay;
        if (nextId !== lastNearbyId || nextParked !== lastIsParked) {
          lastNearbyId = nextId;
          lastIsParked = nextParked;
          onNearbyChangeRef.current(nearest, nextParked);
        }

        if (now - lastReportTime > 90) {
          lastReportTime = now;
          onProgressChangeRef.current(t);
        }

        renderer.render(scene, camera);
      }

      if (isPageVisible) {
        if (isSoftwareGl) afterDraw(tick);
        else frameId = requestAnimationFrame(tick);
      }
    }

    const onVisibilityChange = () => {
      isPageVisible = !document.hidden;
      if (!isPageVisible) {
        onWindowBlur();
        if (isSoftwareGl) clearTimeout(frameId);
        else cancelAnimationFrame(frameId);
        if (pendingSync) {
          const gl = renderer.getContext() as WebGL2RenderingContext;
          gl.deleteSync(pendingSync);
          pendingSync = null;
        }
        return;
      }
      lastNow = performance.now();
      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    if (isPageVisible) frameId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onWindowBlur);
      window.removeEventListener('resize', onResize);
      resizeObserver?.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (pendingSync) {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        gl.deleteSync(pendingSync);
        pendingSync = null;
      }
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);

      if (loadedCar) disposeLoadedCar(loadedCar);
      world.disposables.geometries.forEach((g) => g.dispose());
      world.disposables.materials.forEach((m) => m.dispose());
      world.disposables.textures.forEach((tx) => tx.dispose());
      envTarget.dispose();
      renderer.dispose();
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  if (webglFailed) {
    return (
      <div
        className="absolute inset-0 flex flex-col items-center justify-center text-center px-6"
        style={{
          background:
            'radial-gradient(ellipse at 50% 25%, rgba(107, 232, 200, 0.16), transparent 55%), linear-gradient(180deg, #040814 0%, #0b1938 60%, #070f22 100%)',
        }}
      >
        <p className="font-display text-3xl text-[#eef4ff]">Skies</p>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-[#b2c3e0]">
          3D graphics are unavailable in this browser. Use the chapter stops below to explore all seven destinations.
        </p>
      </div>
    );
  }

  return <div ref={mountRef} className="absolute inset-0 h-full w-full" aria-label="Arctic highway 3D scene" />;
}
