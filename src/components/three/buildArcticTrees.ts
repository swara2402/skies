import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { DisposablesBag } from './buildDestinationPavilions';

/**
 * Generates an organic scalloped spruce branch whorl (non-indexed for clean flat/soft facets
 * and vertex-normal light variation across drooping snow-heavy boughs).
 */
function createBoughTierGeometry(
  outerRadius: number,
  height: number,
  yBottom: number,
  lobes: number,
  droop: number,
  twist: number,
  asymmetrySeed: number,
): THREE.BufferGeometry {
  const radialSegs = lobes * 4;
  const heightSegs = 3;
  const geo = new THREE.ConeGeometry(outerRadius, height, radialSegs, heightSegs, false);
  const pos = geo.attributes.position as THREE.BufferAttribute;

  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const dist = Math.hypot(x, z);
    const normH = (y + height * 0.5) / height; // 0 = bottom rim, 1 = apex
    const angle = Math.atan2(z, x) + twist;

    if (dist > 0.02) {
      // Scalloped radiating bough clusters with organic variation per branch
      const lobeWave = Math.cos(angle * lobes);
      const subWave = Math.sin(angle * (lobes * 2 - 1) + asymmetrySeed * 3.1);
      const radiusFactor = 1.0 + lobeWave * 0.24 + subWave * 0.09;

      // Natural heavy-snow downward arch toward branch tips
      const tipWeight = Math.pow(1 - normH, 1.45);
      const archDroop = -(lobeWave * 0.5 + 0.5) * droop * tipWeight - tipWeight * droop * 0.28;

      // Slight organic lateral asymmetry so trees never look machine-turned
      const asymX = Math.sin(asymmetrySeed * 7.3) * 0.08 * (1 - normH);
      const asymZ = Math.cos(asymmetrySeed * 5.9) * 0.08 * (1 - normH);

      pos.setXYZ(
        i,
        x * radiusFactor + asymX,
        y + archDroop,
        z * radiusFactor + asymZ,
      );
    }
  }

  geo.translate(0, yBottom + height * 0.5, 0);
  const nonIndexed = geo.toNonIndexed();
  geo.dispose();
  nonIndexed.computeVertexNormals();
  return nonIndexed;
}

/**
 * Generates frosted snow blanket resting on the upper tips/ridges of a spruce bough tier.
 */
function createSnowMantleGeometry(
  outerRadius: number,
  height: number,
  yBottom: number,
  lobes: number,
  droop: number,
  twist: number,
  asymmetrySeed: number,
): THREE.BufferGeometry {
  const radialSegs = lobes * 4;
  const geo = new THREE.ConeGeometry(outerRadius * 0.94, height * 0.62, radialSegs, 2, true);
  const pos = geo.attributes.position as THREE.BufferAttribute;

  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const dist = Math.hypot(x, z);
    const normH = (y + height * 0.31) / (height * 0.62);
    const angle = Math.atan2(z, x) + twist;

    if (dist > 0.02) {
      const lobeWave = Math.cos(angle * lobes);
      const subWave = Math.sin(angle * (lobes * 2 - 1) + asymmetrySeed * 3.1);
      const radiusFactor = 1.0 + lobeWave * 0.25 + subWave * 0.08;
      const tipWeight = Math.pow(1 - normH, 1.35);
      const archDroop = -(lobeWave * 0.5 + 0.5) * droop * 0.78 * tipWeight;

      const asymX = Math.sin(asymmetrySeed * 7.3) * 0.07 * (1 - normH);
      const asymZ = Math.cos(asymmetrySeed * 5.9) * 0.07 * (1 - normH);

      pos.setXYZ(
        i,
        x * radiusFactor + asymX,
        y + archDroop + 0.06,
        z * radiusFactor + asymZ,
      );
    }
  }

  // Lift cleanly onto the upper slope of the evergreen whorl
  geo.translate(0, yBottom + height * 0.68, 0);
  const nonIndexed = geo.toNonIndexed();
  geo.dispose();
  nonIndexed.computeVertexNormals();
  return nonIndexed;
}

export function buildArcticForest(
  scene: THREE.Scene,
  curve: THREE.CatmullRomCurve3,
  distFromRoad: (x: number, z: number) => number,
  distFromAnySite: (x: number, z: number) => number,
  sampleRoadHeight: (x: number, z: number) => number,
  disposables: DisposablesBag,
): void {
  // Build one richly detailed multi-tiered boreal spruce archetype (5 staggered whorls!)
  const tiers = [
    { r: 2.35, h: 2.1, y: 1.05, lobes: 7, droop: 0.52, twist: 0.1 },
    { r: 1.98, h: 2.0, y: 2.35, lobes: 7, droop: 0.44, twist: 0.58 },
    { r: 1.6, h: 1.85, y: 3.55, lobes: 6, droop: 0.36, twist: 1.12 },
    { r: 1.2, h: 1.65, y: 4.65, lobes: 6, droop: 0.26, twist: 0.38 },
    { r: 0.78, h: 1.55, y: 5.65, lobes: 5, droop: 0.16, twist: 0.92 },
  ];

  // Slightly flared dark bark trunk extending well up into the crown
  // Keep bark confined to the lower stem. A full-height dark cylinder can
  // read as a detached black spike if the crown is occluded by the hillside
  // or viewed edge-on while the chase camera turns.
  const rawTrunk = new THREE.CylinderGeometry(0.11, 0.25, 1.55, 8);
  rawTrunk.translate(0, 0.72, 0);
  const trunkGeo = rawTrunk.toNonIndexed();
  rawTrunk.dispose();
  trunkGeo.computeVertexNormals();

  const boughParts = tiers.map((tier, idx) =>
    createBoughTierGeometry(tier.r, tier.h, tier.y, tier.lobes, tier.droop, tier.twist, idx + 1.4),
  );
  const snowParts = tiers.map((tier, idx) =>
    createSnowMantleGeometry(tier.r, tier.h, tier.y, tier.lobes, tier.droop, tier.twist, idx + 1.4),
  );

  const mergedBoughs = mergeGeometries(boughParts, false);
  const mergedSnow = mergeGeometries(snowParts, false);
  boughParts.forEach((g) => g.dispose());
  snowParts.forEach((g) => g.dispose());

  if (!mergedBoughs || !mergedSnow) {
    trunkGeo.dispose();
    return;
  }

  // Materials calibrated for moonlight + subtle aurora rim sheen
  const trunkMat = new THREE.MeshStandardMaterial({
    color: 0x241d1c,
    roughness: 0.94,
    metalness: 0.02,
  });
  const pineMat = new THREE.MeshStandardMaterial({
    color: 0xffffff, // Multiplied by per-instance spruce color tint
    roughness: 0.86,
    metalness: 0.02,
  });
  const snowMat = new THREE.MeshStandardMaterial({
    color: 0xb9cee8,
    roughness: 0.78,
    metalness: 0.04,
  });

  disposables.geometries.push(trunkGeo, mergedBoughs, mergedSnow);
  disposables.materials.push(trunkMat, pineMat, snowMat);

  const treeCount = 260;
  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCount);
  const boughs = new THREE.InstancedMesh(mergedBoughs, pineMat, treeCount);
  const snowMantles = new THREE.InstancedMesh(mergedSnow, snowMat, treeCount);

  boughs.castShadow = true;
  boughs.receiveShadow = true;
  snowMantles.receiveShadow = true;

  const dummy = new THREE.Object3D();
  const deepSpruce = new THREE.Color(0x112a30);
  const frostPine = new THREE.Color(0x1f424a);
  const blueSpruce = new THREE.Color(0x1b3749);
  const instColor = new THREE.Color();

  let placed = 0;
  let attempts = 0;
  while (placed < treeCount && attempts < 2200) {
    attempts += 1;
    const z = THREE.MathUtils.randFloat(-625, 28);
    const side = Math.random() > 0.5 ? 1 : -1;
    const uApprox = THREE.MathUtils.clamp((26 - z) / 666, 0, 1);
    const roadPt = curve.getPointAt(uApprox);

    // Cluster trees organically in natural groves near shoulder & deeper slopes
    const nearGrove = Math.random() < 0.42;
    const offset = nearGrove
      ? THREE.MathUtils.randFloat(8.6, 17.5)
      : THREE.MathUtils.randFloat(18.0, 56.0);
    const x = roadPt.x + side * offset;

    if (distFromRoad(x, z) < 8.4 || distFromAnySite(x, z) < 16.5) continue;

    const y = sampleRoadHeight(x, z) - 0.35;
    const heightScale = THREE.MathUtils.randFloat(0.76, 1.52);
    const widthScale = heightScale * THREE.MathUtils.randFloat(0.78, 1.12);

    dummy.position.set(x, y, z);
    // Subtle organic lean from mountain wind
    dummy.rotation.set(
      THREE.MathUtils.randFloat(-0.045, 0.045),
      Math.random() * Math.PI * 2,
      THREE.MathUtils.randFloat(-0.045, 0.045),
    );
    dummy.scale.set(widthScale, heightScale, widthScale);
    dummy.updateMatrix();

    trunks.setMatrixAt(placed, dummy.matrix);
    boughs.setMatrixAt(placed, dummy.matrix);
    snowMantles.setMatrixAt(placed, dummy.matrix);

    const mixT = Math.random();
    if (mixT < 0.5) instColor.lerpColors(deepSpruce, frostPine, mixT * 2);
    else instColor.lerpColors(frostPine, blueSpruce, (mixT - 0.5) * 2);
    boughs.setColorAt(placed, instColor);
    placed += 1;
  }

  trunks.count = placed;
  boughs.count = placed;
  snowMantles.count = placed;
  trunks.instanceMatrix.needsUpdate = true;
  boughs.instanceMatrix.needsUpdate = true;
  snowMantles.instanceMatrix.needsUpdate = true;
  if (boughs.instanceColor) boughs.instanceColor.needsUpdate = true;
  trunks.computeBoundingSphere();
  boughs.computeBoundingSphere();
  snowMantles.computeBoundingSphere();
  scene.add(trunks, boughs, snowMantles);

  // Add subtle snow-dusted weathered Arctic boulders along the verge & groves
  const rawRock = new THREE.DodecahedronGeometry(1.15, 1);
  const rPos = rawRock.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < rPos.count; i += 1) {
    const rx = rPos.getX(i);
    const ry = rPos.getY(i);
    const rz = rPos.getZ(i);
    const bump = 1 + Math.sin(rx * 2.4 + ry * 1.9) * 0.16 + Math.cos(rz * 2.1) * 0.12;
    rPos.setXYZ(i, rx * bump * 1.25, ry * bump * 0.68, rz * bump);
  }
  const rockGeo = rawRock.toNonIndexed();
  rawRock.dispose();
  rockGeo.computeVertexNormals();

  const rockMat = new THREE.MeshStandardMaterial({
    color: 0x3b4a64,
    roughness: 0.92,
    metalness: 0.04,
  });
  disposables.geometries.push(rockGeo);
  disposables.materials.push(rockMat);

  const rockCount = 58;
  const rocks = new THREE.InstancedMesh(rockGeo, rockMat, rockCount);
  rocks.receiveShadow = true;

  let rocksPlaced = 0;
  let rockAttempts = 0;
  while (rocksPlaced < rockCount && rockAttempts < 600) {
    rockAttempts += 1;
    const z = THREE.MathUtils.randFloat(-610, 22);
    const side = Math.random() > 0.5 ? 1 : -1;
    const uApprox = THREE.MathUtils.clamp((26 - z) / 666, 0, 1);
    const roadPt = curve.getPointAt(uApprox);
    const x = roadPt.x + side * THREE.MathUtils.randFloat(6.8, 28);
    if (distFromRoad(x, z) < 6.4 || distFromAnySite(x, z) < 15.2) continue;

    const y = sampleRoadHeight(x, z) - 0.18;
    const s = THREE.MathUtils.randFloat(0.65, 1.85);
    dummy.position.set(x, y, z);
    dummy.rotation.set(
      THREE.MathUtils.randFloat(-0.2, 0.2),
      Math.random() * Math.PI * 2,
      THREE.MathUtils.randFloat(-0.2, 0.2),
    );
    dummy.scale.set(s * THREE.MathUtils.randFloat(0.85, 1.25), s * THREE.MathUtils.randFloat(0.65, 1.0), s);
    dummy.updateMatrix();
    rocks.setMatrixAt(rocksPlaced, dummy.matrix);
    rocksPlaced += 1;
  }

  rocks.count = rocksPlaced;
  rocks.instanceMatrix.needsUpdate = true;
  rocks.computeBoundingSphere();
  scene.add(rocks);
}
