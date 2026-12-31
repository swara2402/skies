import * as THREE from 'three';
import { CHAPTERS } from '../../data/defaultStory';
import type { ChapterId } from '../../types/story';

import { buildArcticForest } from './buildArcticTrees';
import { buildDestinationSite } from './buildDestinationPavilions';

export interface StopBeacon {
  id: ChapterId;
  t: number;
  side: 1 | -1;
  parkingLatOffset: number;
  position: THREE.Vector3;
  tangent: THREE.Vector3;
  group: THREE.Group;
  ringMesh: THREE.Mesh;
  orbMat: THREE.MeshStandardMaterial;
  haloMat: THREE.MeshBasicMaterial;
  pointLight: THREE.PointLight;
}

export interface CarRig {
  root: THREE.Group;
  bodyTilt: THREE.Group;
  wheels: THREE.Object3D[];
  brakeLightMat: THREE.MeshStandardMaterial;
  leftBlinkMat: THREE.MeshStandardMaterial;
  rightBlinkMat: THREE.MeshStandardMaterial;
  headlightConeMat: THREE.MeshBasicMaterial;
}

export interface ArcticWorldAssets {
  curve: THREE.CatmullRomCurve3;
  roadWidth: number;
  car: CarRig;
  stopBeacons: StopBeacon[];
  auroraUniforms: { uTime: { value: number } };
  snowPoints: THREE.Points;
  snowPositions: Float32Array;
  snowSpeeds: Float32Array;
  starMaterial: THREE.ShaderMaterial;
  disposables: {
    geometries: THREE.BufferGeometry[];
    materials: THREE.Material[];
    textures: THREE.Texture[];
  };
  sampleRoadHeight: (x: number, z: number) => number;
}

function createRoadTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  // Deep cold slate asphalt with subtle ice variation
  ctx.fillStyle = '#0e1524';
  ctx.fillRect(0, 0, 512, 1024);

  // Subtle tire track polishing bands
  const leftTrack = ctx.createLinearGradient(110, 0, 210, 0);
  leftTrack.addColorStop(0, 'rgba(38,54,84,0)');
  leftTrack.addColorStop(0.5, 'rgba(42,60,92,0.45)');
  leftTrack.addColorStop(1, 'rgba(38,54,84,0)');
  ctx.fillStyle = leftTrack;
  ctx.fillRect(110, 0, 100, 1024);

  const rightTrack = ctx.createLinearGradient(302, 0, 402, 0);
  rightTrack.addColorStop(0, 'rgba(38,54,84,0)');
  rightTrack.addColorStop(0.5, 'rgba(42,60,92,0.45)');
  rightTrack.addColorStop(1, 'rgba(38,54,84,0)');
  ctx.fillStyle = rightTrack;
  ctx.fillRect(302, 0, 100, 1024);

  // Thin broken wet-asphalt reflections: long low-contrast streaks catch the moon
  // and the BMW lamps without turning the road into a mirror.
  for (let i = 0; i < 150; i += 1) {
    const x = THREE.MathUtils.randFloat(68, 444);
    const y = Math.random() * 1024;
    const width = THREE.MathUtils.randFloat(2, 18);
    const alpha = THREE.MathUtils.randFloat(0.018, 0.075);
    const streak = ctx.createLinearGradient(x, y, x + width, y + 26);
    streak.addColorStop(0, `rgba(154,190,232,${alpha.toFixed(3)})`);
    streak.addColorStop(0.5, `rgba(205,224,248,${(alpha * 0.55).toFixed(3)})`);
    streak.addColorStop(1, 'rgba(154,190,232,0)');
    ctx.fillStyle = streak;
    ctx.fillRect(x, y, width, THREE.MathUtils.randFloat(12, 54));
  }

  // Fine frosty surface noise
  for (let i = 0; i < 4200; i += 1) {
    const x = Math.random() * 512;
    const y = Math.random() * 1024;
    const bright = Math.random() > 0.5;
    ctx.fillStyle = bright
      ? `rgba(180,205,245,${(Math.random() * 0.065).toFixed(3)})`
      : `rgba(5,9,18,${(Math.random() * 0.14).toFixed(3)})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Snow-dusted soft road edges (clear distinction from snowfield)
  const leftSnow = ctx.createLinearGradient(0, 0, 58, 0);
  leftSnow.addColorStop(0, 'rgba(205,222,245,0.92)');
  leftSnow.addColorStop(0.45, 'rgba(150,176,214,0.42)');
  leftSnow.addColorStop(1, 'rgba(150,176,214,0)');
  ctx.fillStyle = leftSnow;
  ctx.fillRect(0, 0, 62, 1024);

  const rightSnow = ctx.createLinearGradient(512, 0, 454, 0);
  rightSnow.addColorStop(0, 'rgba(205,222,245,0.92)');
  rightSnow.addColorStop(0.45, 'rgba(150,176,214,0.42)');
  rightSnow.addColorStop(1, 'rgba(150,176,214,0)');
  ctx.fillStyle = rightSnow;
  ctx.fillRect(450, 0, 62, 1024);

  // Crisp subtle edge lines
  ctx.fillStyle = 'rgba(218, 232, 255, 0.55)';
  ctx.fillRect(46, 0, 6, 1024);
  ctx.fillRect(460, 0, 6, 1024);

  // Soft dashed center guide line
  ctx.fillStyle = 'rgba(220, 230, 255, 0.58)';
  for (let y = 30; y < 1024; y += 170) {
    ctx.fillRect(252, y, 8, 86);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1, 38);
  texture.anisotropy = Math.min(8, maxAnisotropy);
  return texture;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 118);
  grad.addColorStop(0, 'rgba(0,0,0,0.72)');
  grad.addColorStop(0.55, 'rgba(0,0,0,0.34)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createSoftGlowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 60);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.28, 'rgba(215,235,255,0.68)');
  grad.addColorStop(0.62, 'rgba(170,210,255,0.18)');
  grad.addColorStop(1, 'rgba(140,190,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createArcticCar(disposables: ArcticWorldAssets['disposables']): CarRig {
  const root = new THREE.Group();
  const bodyTilt = new THREE.Group();
  root.add(bodyTilt);

  // Materials — varied roughness & metalness for authentic studio PBR silhouette
  const paintMat = new THREE.MeshPhysicalMaterial({
    color: 0x162238,
    metalness: 0.72,
    roughness: 0.24,
    clearcoat: 0.9,
    clearcoatRoughness: 0.14,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x9eb2d4,
    metalness: 0.85,
    roughness: 0.22,
  });
  const darkTrimMat = new THREE.MeshStandardMaterial({
    color: 0x0b101b,
    metalness: 0.15,
    roughness: 0.68,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x111d32,
    metalness: 0.25,
    roughness: 0.08,
    clearcoat: 1,
    clearcoatRoughness: 0.06,
    reflectivity: 1,
  });
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x101318,
    metalness: 0.05,
    roughness: 0.86,
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0xc2d0e8,
    metalness: 0.92,
    roughness: 0.18,
  });
  const headLightMat = new THREE.MeshStandardMaterial({
    color: 0xfff5e4,
    emissive: 0xffe4bc,
    emissiveIntensity: 3.1,
    roughness: 0.15,
  });
  const brakeLightMat = new THREE.MeshStandardMaterial({
    color: 0xff5a6a,
    emissive: 0xe62d42,
    emissiveIntensity: 1.5,
    roughness: 0.2,
  });
  const leftBlinkMat = new THREE.MeshStandardMaterial({
    color: 0x3b2c1a,
    emissive: 0xffab3d,
    emissiveIntensity: 0,
    roughness: 0.2,
  });
  const rightBlinkMat = new THREE.MeshStandardMaterial({
    color: 0x3b2c1a,
    emissive: 0xffab3d,
    emissiveIntensity: 0,
    roughness: 0.2,
  });
  const headlightConeMat = new THREE.MeshBasicMaterial({
    color: 0xdbeeff,
    transparent: true,
    opacity: 0.085,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  disposables.materials.push(
    paintMat,
    trimMat,
    darkTrimMat,
    glassMat,
    tireMat,
    rimMat,
    headLightMat,
    brakeLightMat,
    leftBlinkMat,
    rightBlinkMat,
    headlightConeMat,
  );

  // 1. Primary silhouette: sculpted coupe profile extruded along X
  const profile = new THREE.Shape();
  profile.moveTo(-2.15, 0.26);
  profile.lineTo(-2.1, 0.72);
  profile.quadraticCurveTo(-1.82, 0.98, -1.25, 1.02);
  profile.quadraticCurveTo(-0.75, 1.44, -0.05, 1.46);
  profile.lineTo(0.8, 1.44);
  profile.quadraticCurveTo(1.38, 1.38, 1.72, 0.95);
  profile.lineTo(2.12, 0.82);
  profile.quadraticCurveTo(2.24, 0.56, 2.18, 0.28);
  profile.closePath();

  const bodyGeo = new THREE.ExtrudeGeometry(profile, {
    depth: 1.68,
    bevelEnabled: true,
    bevelThickness: 0.12,
    bevelSize: 0.07,
    bevelSegments: 4,
    curveSegments: 16,
  });
  bodyGeo.center();
  // Rotate so length aligns with -Z (forward)
  bodyGeo.rotateY(Math.PI / 2);
  disposables.geometries.push(bodyGeo);

  const bodyMesh = new THREE.Mesh(bodyGeo, paintMat);
  bodyMesh.position.y = 0.86;
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  bodyTilt.add(bodyMesh);

  // 2. Underbody rocker / diffuser sill
  const sillGeo = new THREE.BoxGeometry(1.9, 0.16, 4.18);
  disposables.geometries.push(sillGeo);
  const sillMesh = new THREE.Mesh(sillGeo, darkTrimMat);
  sillMesh.position.set(0, 0.36, 0.02);
  bodyTilt.add(sillMesh);

  // 3. Secondary read: Greenhouse cabin glass canopy
  const cabinGeo = new THREE.BoxGeometry(1.56, 0.42, 2.12);
  disposables.geometries.push(cabinGeo);
  const cabinMesh = new THREE.Mesh(cabinGeo, glassMat);
  cabinMesh.position.set(0, 1.24, -0.22);
  bodyTilt.add(cabinMesh);

  // Sloped rear window glass (facing camera!)
  const rearGlassGeo = new THREE.BoxGeometry(1.52, 0.06, 0.98);
  disposables.geometries.push(rearGlassGeo);
  const rearGlass = new THREE.Mesh(rearGlassGeo, glassMat);
  rearGlass.position.set(0, 1.21, 1.05);
  rearGlass.rotation.x = 0.42;
  bodyTilt.add(rearGlass);

  // Front windshield glass
  const frontGlass = new THREE.Mesh(rearGlassGeo, glassMat);
  frontGlass.position.set(0, 1.22, -1.16);
  frontGlass.rotation.x = -0.46;
  bodyTilt.add(frontGlass);

  // Metallic roof panel trim & subtle roof rails
  const railGeo = new THREE.BoxGeometry(0.05, 0.05, 1.48);
  disposables.geometries.push(railGeo);
  [-0.64, 0.64].forEach((xPos) => {
    const rail = new THREE.Mesh(railGeo, trimMat);
    rail.position.set(xPos, 1.48, -0.25);
    bodyTilt.add(rail);
  });

  // 4. Side mirrors
  const mirrorGeo = new THREE.BoxGeometry(0.24, 0.12, 0.16);
  disposables.geometries.push(mirrorGeo);
  [-1.02, 1.02].forEach((xPos) => {
    const mirror = new THREE.Mesh(mirrorGeo, paintMat);
    mirror.position.set(xPos, 0.98, -0.82);
    bodyTilt.add(mirror);
  });

  // 5. Rear signature LED tail-light bar + license accent
  const tailBarGeo = new THREE.BoxGeometry(1.62, 0.075, 0.08);
  disposables.geometries.push(tailBarGeo);
  const tailBar = new THREE.Mesh(tailBarGeo, brakeLightMat);
  tailBar.position.set(0, 0.78, 2.21);
  bodyTilt.add(tailBar);

  // Subtle amber rear corner turn-signal / hazard indicators
  const blinkGeo = new THREE.BoxGeometry(0.24, 0.09, 0.09);
  disposables.geometries.push(blinkGeo);
  const leftBlink = new THREE.Mesh(blinkGeo, leftBlinkMat);
  leftBlink.position.set(-0.78, 0.68, 2.2);
  const rightBlink = new THREE.Mesh(blinkGeo, rightBlinkMat);
  rightBlink.position.set(0.78, 0.68, 2.2);
  bodyTilt.add(leftBlink, rightBlink);

  const plateGeo = new THREE.BoxGeometry(0.46, 0.12, 0.04);
  disposables.geometries.push(plateGeo);
  const plate = new THREE.Mesh(plateGeo, trimMat);
  plate.position.set(0, 0.56, 2.22);
  bodyTilt.add(plate);

  // Rear diffuser exhaust accents
  const exhaustGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.12, 12);
  exhaustGeo.rotateX(Math.PI / 2);
  disposables.geometries.push(exhaustGeo);
  [-0.58, 0.58].forEach((xPos) => {
    const pipe = new THREE.Mesh(exhaustGeo, trimMat);
    pipe.position.set(xPos, 0.36, 2.18);
    bodyTilt.add(pipe);
  });

  // 6. BMW M5 identity: twin kidney grille, sculpted front fascia and roundel.
  // The car faces local -Z; these details are mounted on its front plane.
  const kidneyShape = new THREE.Shape();
  kidneyShape.moveTo(-0.28, -0.25);
  kidneyShape.bezierCurveTo(-0.42, -0.22, -0.43, 0.17, -0.25, 0.25);
  kidneyShape.bezierCurveTo(-0.08, 0.31, 0.08, 0.23, 0.1, 0.04);
  kidneyShape.bezierCurveTo(0.12, -0.12, 0.03, -0.25, -0.1, -0.26);
  kidneyShape.closePath();
  const kidneyGeo = new THREE.ShapeGeometry(kidneyShape, 20);
  const kidneyFrameMat = new THREE.MeshStandardMaterial({ color: 0x9eabc0, metalness: 0.88, roughness: 0.22 });
  const kidneyInnerMat = new THREE.MeshStandardMaterial({ color: 0x05080e, metalness: 0.42, roughness: 0.32 });
  disposables.geometries.push(kidneyGeo);
  disposables.materials.push(kidneyFrameMat, kidneyInnerMat);
  [-0.22, 0.22].forEach((xPos) => {
    const frame = new THREE.Mesh(kidneyGeo, kidneyFrameMat);
    frame.position.set(xPos, 0.79, -2.255);
    frame.rotation.y = Math.PI;
    frame.scale.set(0.82, 0.9, 1);
    bodyTilt.add(frame);
    const inner = new THREE.Mesh(kidneyGeo, kidneyInnerMat);
    inner.position.set(xPos, 0.79, -2.263);
    inner.rotation.y = Math.PI;
    inner.scale.set(0.72, 0.8, 1);
    bodyTilt.add(inner);
    // Vertical grille slats catch the light as the car moves.
    for (let slat = -1; slat <= 1; slat += 1) {
      const slatMesh = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.34, 0.012), trimMat);
      slatMesh.position.set(xPos + slat * 0.085, 0.79, -2.273);
      bodyTilt.add(slatMesh);
      disposables.geometries.push(slatMesh.geometry);
    }
  });

  // BMW-style circular hood roundel.
  const roundelGeo = new THREE.CircleGeometry(0.105, 24);
  const roundelMat = new THREE.MeshStandardMaterial({ color: 0xdce6f5, metalness: 0.65, roughness: 0.28 });
  const roundel = new THREE.Mesh(roundelGeo, roundelMat);
  roundel.position.set(0, 1.035, -1.76);
  roundel.rotation.x = -0.22;
  bodyTilt.add(roundel);
  disposables.geometries.push(roundelGeo);
  disposables.materials.push(roundelMat);

  // M5 lower front splitter and wide air intakes.
  const splitterGeo = new THREE.BoxGeometry(1.92, 0.11, 0.16);
  const splitter = new THREE.Mesh(splitterGeo, darkTrimMat);
  splitter.position.set(0, 0.39, -2.19);
  bodyTilt.add(splitter);
  disposables.geometries.push(splitterGeo);
  [-0.79, 0.79].forEach((xPos) => {
    const intake = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.19, 0.035), darkTrimMat);
    intake.position.set(xPos, 0.53, -2.205);
    bodyTilt.add(intake);
    disposables.geometries.push(intake.geometry);
  });

  // 6. Front headlights + volumetric beams
  const headGeo = new THREE.BoxGeometry(0.48, 0.075, 0.09);
  disposables.geometries.push(headGeo);
  const coneGeo = new THREE.ConeGeometry(3.2, 22, 20, 1, true);
  coneGeo.translate(0, -11, 0);
  coneGeo.rotateX(Math.PI / 2 + 0.07);
  disposables.geometries.push(coneGeo);

  [-0.64, 0.64].forEach((xPos) => {
    const lens = new THREE.Mesh(headGeo, headLightMat);
    lens.position.set(xPos, 0.68, -2.18);
    bodyTilt.add(lens);

    const cone = new THREE.Mesh(coneGeo, headlightConeMat);
    cone.position.set(xPos, 0.68, -2.25);
    bodyTilt.add(cone);
  });

  // Real warm road-cast headlight spot light
  const beamLight = new THREE.SpotLight(0xfff1dc, 12, 48, Math.PI / 5.2, 0.68, 1.35);
  beamLight.position.set(0, 0.9, -2.15);
  beamLight.target.position.set(0, 0.1, -24);
  bodyTilt.add(beamLight);
  bodyTilt.add(beamLight.target);

  // Subtle crimson tail glow on wet snow behind car
  const tailGlow = new THREE.PointLight(0xff425c, 2.2, 9, 2);
  tailGlow.position.set(0, 0.72, 2.9);
  bodyTilt.add(tailGlow);

  // Camera-facing soft emissive halo adds taillight bloom without a costly
  // full-screen post-processing pass.
  const tailGlowTexture = createSoftGlowTexture();
  const tailGlowSpriteMaterial = new THREE.SpriteMaterial({
    map: tailGlowTexture,
    color: 0xff405b,
    transparent: true,
    opacity: 0.2,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  });
  const tailGlowSprite = new THREE.Sprite(tailGlowSpriteMaterial);
  tailGlowSprite.position.set(0, 0.82, 2.82);
  tailGlowSprite.scale.set(2.65, 1.15, 1);
  bodyTilt.add(tailGlowSprite);
  disposables.textures.push(tailGlowTexture);
  disposables.materials.push(tailGlowSpriteMaterial);

  // Quad M performance exhaust outlets (two per side).
  const quadExhaustGeo = new THREE.CylinderGeometry(0.085, 0.085, 0.13, 16);
  quadExhaustGeo.rotateX(Math.PI / 2);
  disposables.geometries.push(quadExhaustGeo);
  [-0.72, -0.48, 0.48, 0.72].forEach((xPos) => {
    const outlet = new THREE.Mesh(quadExhaustGeo, trimMat);
    outlet.position.set(xPos, 0.39, 2.2);
    bodyTilt.add(outlet);
  });

  // 7. Four rotating wheels with alloy rims
  const tireGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.28, 22);
  tireGeo.rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.3, 12);
  rimGeo.rotateZ(Math.PI / 2);
  const spokeGeo = new THREE.BoxGeometry(0.31, 0.36, 0.055);
  disposables.geometries.push(tireGeo, rimGeo, spokeGeo);

  const wheels: THREE.Object3D[] = [];
  const wheelCoords: Array<[number, number, number]> = [
    [-0.92, 0.36, -1.32],
    [0.92, 0.36, -1.32],
    [-0.92, 0.36, 1.34],
    [0.92, 0.36, 1.34],
  ];

  wheelCoords.forEach(([wx, wy, wz]) => {
    const wheelGroup = new THREE.Group();
    wheelGroup.rotation.order = 'YXZ';
    wheelGroup.position.set(wx, wy, wz);
    wheelGroup.add(new THREE.Mesh(tireGeo, tireMat));
    wheelGroup.add(new THREE.Mesh(rimGeo, rimMat));
    const spokeA = new THREE.Mesh(spokeGeo, darkTrimMat);
    const spokeB = new THREE.Mesh(spokeGeo, darkTrimMat);
    spokeB.rotation.x = Math.PI / 2;
    wheelGroup.add(spokeA, spokeB);
    root.add(wheelGroup);
    wheels.push(wheelGroup);
  });

  // 8. Grounded soft radial contact shadow plane
  const shadowTex = createContactShadowTexture();
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.7,
  });
  const shadowGeo = new THREE.PlaneGeometry(3.2, 5.8);
  shadowGeo.rotateX(-Math.PI / 2);
  disposables.textures.push(shadowTex);
  disposables.materials.push(shadowMat);
  disposables.geometries.push(shadowGeo);
  const contactShadow = new THREE.Mesh(shadowGeo, shadowMat);
  contactShadow.position.y = 0.03;
  root.add(contactShadow);

  return { root, bodyTilt, wheels, brakeLightMat, leftBlinkMat, rightBlinkMat, headlightConeMat };
}

export function buildArcticWorld(
  scene: THREE.Scene,
  maxAnisotropy: number,
): ArcticWorldAssets {
  const disposables: ArcticWorldAssets['disposables'] = {
    geometries: [],
    materials: [],
    textures: [],
  };

  // Gentle sweeping mountain Arctic highway extending well past start & finish
  const controlPoints = [
    new THREE.Vector3(0, 0, 26),
    new THREE.Vector3(0, 0, -20),
    new THREE.Vector3(14, 0, -90),
    new THREE.Vector3(-12, 0, -165),
    new THREE.Vector3(18, 0, -245),
    new THREE.Vector3(-10, 0, -325),
    new THREE.Vector3(16, 0, -405),
    new THREE.Vector3(-6, 0, -485),
    new THREE.Vector3(4, 0, -565),
    new THREE.Vector3(0, 0, -640),
  ];
  const curve = new THREE.CatmullRomCurve3(controlPoints, false, 'centripetal', 0.5);
  const roadWidth = 8.4;

  // Build lookup samples for accurate road-distance height field (car & road sit flush!)
  const sampleCount = 260;
  const roadSamples: THREE.Vector3[] = [];
  for (let i = 0; i <= sampleCount; i += 1) {
    roadSamples.push(curve.getPointAt(i / sampleCount));
  }

  const distFromRoad = (x: number, z: number): number => {
    let minSq = Infinity;
    for (let i = 0; i < roadSamples.length; i += 1) {
      const p = roadSamples[i];
      const dx = x - p.x;
      const dz = z - p.z;
      const sq = dx * dx + dz * dz;
      if (sq < minSq) minSq = sq;
    }
    return Math.sqrt(minSq);
  };

  // Precompute all 7 destination parking sites so terrain flattens & trees clear around them
  const parkingLatOffset = roadWidth * 0.5 + 2.75; // Centered flush under the new 6m canopy pull-off bay
  const stopSites = CHAPTERS.map((chapter, idx) => {
    const t = chapter.roadStop;
    const pt = curve.getPointAt(t);
    const tan = curve.getTangentAt(t).normalize();
    const right = new THREE.Vector3(-tan.z, 0, tan.x).normalize();
    const side: 1 | -1 = idx % 2 === 0 ? 1 : -1;
    const bayCenter = pt.clone().addScaledVector(right, side * parkingLatOffset);
    const siteCenter = pt.clone().addScaledVector(right, side * (parkingLatOffset + 4.4));
    return { chapter, t, pt, tan, right, side, bayCenter, siteCenter };
  });

  const distFromAnySite = (x: number, z: number): number => {
    let minSq = Infinity;
    for (let i = 0; i < stopSites.length; i += 1) {
      const s = stopSites[i];
      const dx = x - s.siteCenter.x;
      const dz = z - s.siteCenter.z;
      const sq = dx * dx + dz * dz;
      if (sq < minSq) minSq = sq;
    }
    return Math.sqrt(minSq);
  };

  const sampleRoadHeight = (x: number, z: number): number => {
    const dRoad = distFromRoad(x, z);
    const dSite = distFromAnySite(x, z);
    if (dRoad < roadWidth * 0.65 || dSite < 12.2) return -0.04;
    const tRoad = THREE.MathUtils.clamp((dRoad - roadWidth * 0.65) / 36, 0, 1);
    const tSite = THREE.MathUtils.clamp((dSite - 12.2) / 14, 0, 1);
    const t = Math.min(tRoad, tSite);
    const smooth = t * t * (3 - 2 * t);
    const rolling =
      Math.sin(x * 0.045) * Math.cos(z * 0.032) * 3.8 +
      Math.sin(x * 0.018 - z * 0.024) * 6.5;
    const ridgeBoost = Math.pow(THREE.MathUtils.clamp((dRoad - 22) / 72, 0, 1), 1.65) * 34;
    return -0.04 + smooth * (Math.max(0, rolling) + ridgeBoost + 0.65);
  };

  // 1. Road ribbon geometry (elevated +0.02 above base flat corridor to prevent Z-fighting)
  const segs = 280;
  const halfW = roadWidth * 0.5;
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= segs; i += 1) {
    const u = i / segs;
    const pt = curve.getPointAt(u);
    const tan = curve.getTangentAt(u).normalize();
    const right = new THREE.Vector3(-tan.z, 0, tan.x).normalize();

    const leftP = pt.clone().addScaledVector(right, -halfW);
    const rightP = pt.clone().addScaledVector(right, halfW);

    positions.push(leftP.x, 0.02, leftP.z, rightP.x, 0.02, rightP.z);
    normals.push(0, 1, 0, 0, 1, 0);
    uvs.push(0, u, 1, u);

    if (i < segs) {
      const a = i * 2;
      indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }

  const roadGeo = new THREE.BufferGeometry();
  roadGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  roadGeo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  roadGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  roadGeo.setIndex(indices);

  const roadTex = createRoadTexture(maxAnisotropy);
  const roadMat = new THREE.MeshStandardMaterial({
    map: roadTex,
    roughness: 0.2,
    metalness: 0.34,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  disposables.geometries.push(roadGeo);
  disposables.textures.push(roadTex);
  disposables.materials.push(roadMat);

  const roadMesh = new THREE.Mesh(roadGeo, roadMat);
  roadMesh.receiveShadow = true;
  scene.add(roadMesh);

  // 2. Continuous snow terrain fading seamlessly into midnight horizon fog
  const terrainGeo = new THREE.PlaneGeometry(340, 820, 96, 170);
  terrainGeo.rotateX(-Math.PI / 2);
  terrainGeo.translate(0, 0, -310);

  const tPos = terrainGeo.attributes.position as THREE.BufferAttribute;
  const tColors = new Float32Array(tPos.count * 3);
  const colorLow = new THREE.Color(0x263b58);
  const colorSnow = new THREE.Color(0x91a9c8);
  const colorPeak = new THREE.Color(0xe0eaf7);
  const tmpColor = new THREE.Color();

  for (let i = 0; i < tPos.count; i += 1) {
    const x = tPos.getX(i);
    const z = tPos.getZ(i);
    const h = sampleRoadHeight(x, z);
    tPos.setY(i, h);

    const k = THREE.MathUtils.clamp(h / 26, 0, 1);
    if (k < 0.35) {
      tmpColor.lerpColors(colorLow, colorSnow, k / 0.35);
    } else {
      tmpColor.lerpColors(colorSnow, colorPeak, (k - 0.35) / 0.65);
    }
    tColors[i * 3] = tmpColor.r;
    tColors[i * 3 + 1] = tmpColor.g;
    tColors[i * 3 + 2] = tmpColor.b;
  }
  terrainGeo.setAttribute('color', new THREE.BufferAttribute(tColors, 3));
  terrainGeo.computeVertexNormals();

  const terrainMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.96,
    metalness: 0.01,
  });
  disposables.geometries.push(terrainGeo);
  disposables.materials.push(terrainMat);

  const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
  terrainMesh.receiveShadow = true;
  scene.add(terrainMesh);

  // 3. Layered alpine mountain ranges: jagged midnight ridgelines with moonlit snow caps.
  // Two depth bands create the distant scale and silhouette of a real mountain pass.
  const addMountainRidge = (side: -1 | 1, depth: number, spread: number, heightScale: number, tint: number) => {
    const ridgeWidth = 250 * spread;
    // Broad, connected alpine ridges: layered low-frequency profiles avoid the
    // saw-tooth skyline of repeated triangular peaks while retaining rugged variation.
    const segments = 64;
    const ridge: Array<{ x: number; y: number }> = [];
    const profile = Array.from({ length: 9 }, (_, i) =>
      THREE.MathUtils.randFloat(0.82, 1.18) * (i % 2 === 0 ? 1 : -1),
    );
    for (let i = 0; i <= segments; i += 1) {
      const u = i / segments;
      const x = u * ridgeWidth;
      const envelope = 0.42 + 0.58 * Math.pow(Math.sin(u * Math.PI), 0.72);
      const broad = Math.sin(u * Math.PI * 2.15 + profile[0]) * 0.16
        + Math.sin(u * Math.PI * 4.7 + profile[1]) * 0.11
        + Math.sin(u * Math.PI * 7.9 + profile[2]) * 0.065;
      const shoulder = Math.pow(Math.max(0, Math.sin(u * Math.PI * 3.1 + profile[3])), 1.7) * 0.18;
      const peak = (43 + broad * 54 + shoulder * 48) * heightScale * envelope;
      ridge.push({ x, y: peak });
    }
    const vertices: number[] = [];
    const colors: number[] = [];
    const indices: number[] = [];
    const baseY = -2;
    const baseColor = new THREE.Color(tint);
    const shadowColor = new THREE.Color(0x101d35);
    const snowColor = new THREE.Color(0xc8d9f0);
    for (let i = 0; i < ridge.length; i += 1) {
      const p = ridge[i];
      vertices.push(p.x, baseY, 0, p.x, p.y, 0, p.x, baseY, -18);
      colors.push(baseColor.r, baseColor.g, baseColor.b, shadowColor.r, shadowColor.g, shadowColor.b, baseColor.r * 0.72, baseColor.g * 0.72, baseColor.b * 0.72);
      if (i < ridge.length - 1) {
        const a = i * 3;
        indices.push(a, a + 1, a + 3, a + 1, a + 4, a + 3);
        indices.push(a, a + 3, a + 2, a + 3, a + 5, a + 2);
      }
      // Snow cap facets sit just below the summit, broken into angular faces.
      if (i > 0 && i < ridge.length - 1 && i % 2 === 0) {
        const capY = p.y * 0.72;
        const cap = new THREE.BufferGeometry();
        cap.setAttribute('position', new THREE.Float32BufferAttribute([
          p.x - ridgeWidth / segments * 0.48, capY * 0.72, 0.08,
          p.x, p.y + 0.12, 0.08,
          p.x + ridgeWidth / segments * 0.42, capY * 0.64, 0.08,
          p.x, capY * 0.48, 0.1,
        ], 3));
        cap.setIndex([0, 1, 3, 1, 2, 3]);
        cap.computeVertexNormals();
        const capMat = new THREE.MeshStandardMaterial({ color: snowColor, roughness: 0.96, metalness: 0.01, side: THREE.DoubleSide });
        const capMesh = new THREE.Mesh(cap, capMat);
        capMesh.position.set(side * 82, 0, depth);
        capMesh.scale.x = side;
        scene.add(capMesh);
        disposables.geometries.push(cap);
        disposables.materials.push(capMat);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0.02, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(side * 82, 0, depth);
    mesh.scale.x = side;
    mesh.frustumCulled = false;
    scene.add(mesh);
    disposables.geometries.push(geo);
    disposables.materials.push(mat);
  };
  ([-1, 1] as const).forEach((side) => {
    addMountainRidge(side, -150, 1.12, 1.08, 0x344b6c);
    addMountainRidge(side, -365, 1.34, 1.3, 0x253a5b);
  });

  // 4. Realistic multi-tiered snow-laden Arctic spruce forest & boulders
  buildArcticForest(scene, curve, distFromRoad, distFromAnySite, sampleRoadHeight, disposables);

  // 4. Distant midnight sky dome + moon + twinkling stars + flowing GLSL aurora curtains
  const skyGeo = new THREE.SphereGeometry(760, 32, 20);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTop: { value: new THREE.Color(0x030612) },
      uMid: { value: new THREE.Color(0x091430) },
      uHorizon: { value: new THREE.Color(0x16274a) },
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uTop;
      uniform vec3 uMid;
      uniform vec3 uHorizon;
      varying vec3 vWorldPos;
      void main() {
        float h = clamp(normalize(vWorldPos).y, 0.0, 1.0);
        vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.28, h));
        col = mix(col, uTop, smoothstep(0.22, 0.78, h));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  disposables.geometries.push(skyGeo);
  disposables.materials.push(skyMat);
  scene.add(new THREE.Mesh(skyGeo, skyMat));

  // Distant luminous pale moon
  const moonGeo = new THREE.SphereGeometry(18, 28, 28);
  const moonMat = new THREE.MeshBasicMaterial({ color: 0xecf2ff, fog: false });
  const glowTex = createSoftGlowTexture();
  const moonHaloMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0xc2d5ff,
    transparent: true,
    opacity: 0.48,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false,
  });
  disposables.geometries.push(moonGeo);
  disposables.materials.push(moonMat, moonHaloMat);
  disposables.textures.push(glowTex);

  const moonMesh = new THREE.Mesh(moonGeo, moonMat);
  moonMesh.position.set(110, 128, -560);
  const moonHalo = new THREE.Sprite(moonHaloMat);
  moonHalo.scale.set(135, 135, 1);
  moonHalo.position.copy(moonMesh.position);
  scene.add(moonMesh, moonHalo);

  // Flowing GLSL Aurora Borealis curtains spanning the Arctic sky
  const auroraUniforms = { uTime: { value: 0 } };
  const auroraMat = new THREE.ShaderMaterial({
    uniforms: auroraUniforms,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    fog: false,
    vertexShader: `
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec3 p = position;
        float wave = sin(p.x * 0.014 + uTime * 0.24) * 16.0
                   + sin(p.x * 0.031 - uTime * 0.16) * 8.0;
        p.z += wave;
        p.y += sin(p.x * 0.022 + uTime * 0.19) * 5.0;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        float vertical = smoothstep(0.0, 0.22, vUv.y) * smoothstep(1.0, 0.18, vUv.y);
        float edges = smoothstep(0.0, 0.18, vUv.x) * smoothstep(1.0, 0.82, vUv.x);
        float ribbon = 0.55 + 0.45 * sin(vUv.x * 22.0 + uTime * 0.35 + sin(vUv.x * 9.0 - uTime * 0.22) * 2.0);
        float rays = 0.65 + 0.35 * sin(vUv.x * 95.0 - uTime * 0.5);
        vec3 mint = vec3(0.32, 0.92, 0.72);
        vec3 ice = vec3(0.45, 0.72, 1.0);
        vec3 violet = vec3(0.66, 0.52, 0.98);
        vec3 col = mix(mint, ice, smoothstep(0.2, 0.72, vUv.y));
        col = mix(col, violet, smoothstep(0.55, 0.95, vUv.y) * 0.78);
        float alpha = vertical * edges * ribbon * rays * 0.34;
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
  disposables.materials.push(auroraMat);

  const ribbonConfigs = [
    { x: -10, y: 115, z: -480, w: 540, h: 120, ry: 0.18 },
    { x: 35, y: 148, z: -610, w: 620, h: 140, ry: -0.14 },
  ];
  ribbonConfigs.forEach((rc) => {
    const geo = new THREE.PlaneGeometry(rc.w, rc.h, 80, 12);
    disposables.geometries.push(geo);
    const mesh = new THREE.Mesh(geo, auroraMat);
    mesh.position.set(rc.x, rc.y, rc.z);
    mesh.rotation.y = rc.ry;
    scene.add(mesh);
  });

  // Twinkling crisp starfield
  const starCount = 1100;
  const starPositions = new Float32Array(starCount * 3);
  const starSizes = new Float32Array(starCount);
  const starPhases = new Float32Array(starCount);

  for (let i = 0; i < starCount; i += 1) {
    const theta = Math.random() * Math.PI * 2;
    const phi = THREE.MathUtils.randFloat(0.08, Math.PI * 0.44);
    const r = THREE.MathUtils.randFloat(420, 690);
    starPositions[i * 3] = Math.sin(phi) * Math.cos(theta) * r;
    starPositions[i * 3 + 1] = Math.cos(phi) * r + 24;
    starPositions[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * r - 240;
    starSizes[i] = THREE.MathUtils.randFloat(1.3, 3.2);
    starPhases[i] = Math.random() * Math.PI * 2;
  }

  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  starGeo.setAttribute('aSize', new THREE.BufferAttribute(starSizes, 1));
  starGeo.setAttribute('aPhase', new THREE.BufferAttribute(starPhases, 1));
  const starMaterial = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 } },
    vertexShader: `
      attribute float aSize;
      attribute float aPhase;
      uniform float uTime;
      varying float vTwinkle;
      void main() {
        vTwinkle = 0.58 + 0.42 * sin(uTime * 1.4 + aPhase);
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = aSize * (1.2 + vTwinkle * 0.5);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      varying float vTwinkle;
      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        float alpha = smoothstep(0.5, 0.08, d) * vTwinkle;
        gl_FragColor = vec4(0.92, 0.95, 1.0, alpha);
      }
    `,
  });
  disposables.geometries.push(starGeo);
  disposables.materials.push(starMaterial);
  scene.add(new THREE.Points(starGeo, starMaterial));

  // 5. Falling gentle snow particles
  const snowCount = 720;
  const snowPositions = new Float32Array(snowCount * 3);
  const snowSpeeds = new Float32Array(snowCount);
  for (let i = 0; i < snowCount; i += 1) {
    snowPositions[i * 3] = THREE.MathUtils.randFloatSpread(64);
    snowPositions[i * 3 + 1] = THREE.MathUtils.randFloat(0.2, 26);
    snowPositions[i * 3 + 2] = THREE.MathUtils.randFloatSpread(64);
    snowSpeeds[i] = THREE.MathUtils.randFloat(1.4, 3.2);
  }
  const snowGeo = new THREE.BufferGeometry();
  snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPositions, 3));
  const snowMat = new THREE.PointsMaterial({
    map: glowTex,
    color: 0xeaf2ff,
    size: 0.24,
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  disposables.geometries.push(snowGeo);
  disposables.materials.push(snowMat);
  const snowPoints = new THREE.Points(snowGeo, snowMat);
  snowPoints.frustumCulled = false;
  scene.add(snowPoints);

  // 6. Seven prominent Nordic roadside destinations with paved parking bays & landmarks
  const stopBeacons: StopBeacon[] = [];

  stopSites.forEach(({ chapter, t, pt, tan, side, bayCenter }) => {
    const built = buildDestinationSite(chapter, side, maxAnisotropy, disposables);
    built.root.position.set(bayCenter.x, 0, bayCenter.z);
    // Align local -Z forward along the highway tangent
    built.root.rotation.y = Math.atan2(-tan.x, -tan.z);
    scene.add(built.root);

    stopBeacons.push({
      id: chapter.id,
      t,
      side,
      parkingLatOffset,
      position: pt.clone(),
      tangent: tan.clone(),
      group: built.root,
      ringMesh: built.beaconRing,
      orbMat: built.beaconMat,
      haloMat: built.parkingGlowMat,
      pointLight: built.accentLight,
    });
  });

  // 7. Create the hero Arctic grand tourer
  const car = createArcticCar(disposables);
  scene.add(car.root);

  return {
    curve,
    roadWidth,
    car,
    stopBeacons,
    auroraUniforms,
    snowPoints,
    snowPositions,
    snowSpeeds,
    starMaterial,
    disposables,
    sampleRoadHeight,
  };
}
