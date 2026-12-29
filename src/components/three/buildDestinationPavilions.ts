import * as THREE from 'three';
import type { ChapterMeta } from '../../types/story';

export interface DisposablesBag {
  geometries: THREE.BufferGeometry[];
  materials: THREE.Material[];
  textures: THREE.Texture[];
}

function createParkingBayTexture(accentHex: string, maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  // Fresh dark-slate pull-off asphalt
  ctx.fillStyle = '#121b2d';
  ctx.fillRect(0, 0, 512, 1024);

  // Subtle gritty ice micro-texture
  for (let i = 0; i < 3200; i += 1) {
    const x = Math.random() * 512;
    const y = Math.random() * 1024;
    ctx.fillStyle = Math.random() > 0.5
      ? `rgba(195,215,248,${(Math.random() * 0.055).toFixed(3)})`
      : `rgba(5,9,18,${(Math.random() * 0.14).toFixed(3)})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Painted parking stall border (facing out toward the pavilion edge)
  ctx.strokeStyle = 'rgba(232, 240, 255, 0.72)';
  ctx.lineWidth = 8;
  ctx.strokeRect(72, 248, 368, 528);

  // Accent parking stop-bar near the front edge
  ctx.fillStyle = accentHex;
  ctx.globalAlpha = 0.72;
  ctx.fillRect(108, 286, 296, 12);
  ctx.globalAlpha = 1;

  // Clean subtle "P" emblem painted softly inside the bay
  ctx.fillStyle = 'rgba(232, 240, 255, 0.36)';
  ctx.font = '600 132px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('P', 256, 540);

  // Dashed highway merge guide lines at entry/exit ends
  ctx.strokeStyle = 'rgba(220, 232, 255, 0.45)';
  ctx.lineWidth = 5;
  ctx.setLineDash([28, 24]);
  ctx.beginPath();
  ctx.moveTo(26, 28);
  ctx.lineTo(26, 996);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

function createDestinationSignTexture(
  roman: string,
  title: string,
  accentHex: string,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 224;
  const ctx = canvas.getContext('2d')!;

  // Matte Nordic dark-slate monolith panel
  ctx.fillStyle = '#0b1324';
  ctx.fillRect(0, 0, 512, 224);

  // Fine inner border hairline
  ctx.strokeStyle = 'rgba(228, 236, 255, 0.28)';
  ctx.lineWidth = 3;
  ctx.strokeRect(14, 14, 484, 196);

  // Subtle top accent line
  ctx.fillStyle = accentHex;
  ctx.fillRect(196, 36, 120, 4);

  // Roman numeral kicker
  ctx.fillStyle = accentHex;
  ctx.font = '500 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`STOP ${roman}  ·  P`, 256, 76);

  // Exact chapter title (auto-wrap gracefully if long)
  ctx.fillStyle = '#f2f6ff';
  ctx.textAlign = 'center';
  ctx.font = '500 40px Georgia, serif';

  const words = title.split(' ');
  if (words.length <= 3 && title.length <= 18) {
    ctx.fillText(title, 256, 140);
  } else {
    const mid = Math.ceil(words.length / 2);
    const line1 = words.slice(0, mid).join(' ');
    const line2 = words.slice(mid).join(' ');
    ctx.font = '500 34px Georgia, serif';
    ctx.fillText(line1, 256, 124);
    ctx.fillText(line2, 256, 168);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

export interface DestinationBuildResult {
  root: THREE.Group;
  parkingGlowMat: THREE.MeshBasicMaterial;
  accentLight: THREE.PointLight;
  beaconRing: THREE.Mesh;
  beaconMat: THREE.MeshStandardMaterial;
}

export function buildDestinationSite(
  chapter: ChapterMeta,
  side: 1 | -1,
  maxAnisotropy: number,
  disposables: DisposablesBag,
): DestinationBuildResult {
  const root = new THREE.Group();
  const accentColor = new THREE.Color(chapter.accent);

  // Shared grounded architectural materials
  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0x222c40,
    roughness: 0.88,
    metalness: 0.08,
  });
  const curbMat = new THREE.MeshStandardMaterial({
    color: 0x3b4966,
    roughness: 0.82,
    metalness: 0.1,
  });
  const timberMat = new THREE.MeshStandardMaterial({
    color: 0x3d2e26,
    roughness: 0.84,
    metalness: 0.05,
  });
  const darkSteelMat = new THREE.MeshStandardMaterial({
    color: 0x182132,
    roughness: 0.34,
    metalness: 0.78,
  });
  const roofSnowMat = new THREE.MeshStandardMaterial({
    color: 0xaec3e4,
    roughness: 0.88,
    metalness: 0.02,
  });
  const glassGlowMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    emissive: accentColor,
    emissiveIntensity: 1.55,
    roughness: 0.18,
    metalness: 0.1,
    transparent: true,
    opacity: 0.88,
  });
  const warmWindowMat = new THREE.MeshStandardMaterial({
    color: 0xffe4bc,
    emissive: 0xffc882,
    emissiveIntensity: 1.65,
    roughness: 0.2,
    metalness: 0.05,
  });
  disposables.materials.push(
    stoneMat,
    curbMat,
    timberMat,
    darkSteelMat,
    roofSnowMat,
    glassGlowMat,
    warmWindowMat,
  );

  // ------------------------------------------------------------------
  // 1. Seamless organically curved pull-off bay joining the highway shoulder
  // ------------------------------------------------------------------
  const bayWidth = 6.0;
  const halfCore = 7.4;
  const taperEnd = 15.2;

  // Build one smooth S-curved asphalt silhouette in XZ (drawn in Shape XY then rotated -90° around X)
  const bayShape = new THREE.Shape();
  const roadEdgeX = -side * (bayWidth * 0.5 + 0.35);
  const outerEdgeX = side * (bayWidth * 0.5);

  bayShape.moveTo(roadEdgeX, -taperEnd);
  bayShape.bezierCurveTo(
    roadEdgeX + side * 0.6,
    -taperEnd + 3.4,
    outerEdgeX,
    -halfCore - 2.6,
    outerEdgeX,
    -halfCore,
  );
  bayShape.lineTo(outerEdgeX, halfCore);
  bayShape.bezierCurveTo(
    outerEdgeX,
    halfCore + 2.6,
    roadEdgeX + side * 0.6,
    taperEnd - 3.4,
    roadEdgeX,
    taperEnd,
  );
  bayShape.closePath();

  const apronGeo = new THREE.ShapeGeometry(bayShape, 24);
  apronGeo.rotateX(-Math.PI / 2);
  const apronMat = new THREE.MeshStandardMaterial({
    color: 0x101829,
    roughness: 0.48,
    metalness: 0.14,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  disposables.geometries.push(apronGeo);
  disposables.materials.push(apronMat);
  const apronMesh = new THREE.Mesh(apronGeo, apronMat);
  apronMesh.position.y = 0.022;
  apronMesh.receiveShadow = true;
  root.add(apronMesh);

  // Inner painted stall deck directly over the bay center
  const bayLength = 13.4;
  const bayGeo = new THREE.PlaneGeometry(bayWidth - 0.6, bayLength);
  bayGeo.rotateX(-Math.PI / 2);
  if (side === -1) {
    const uv = bayGeo.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i += 1) {
      uv.setX(i, 1 - uv.getX(i));
    }
  }
  const bayTex = createParkingBayTexture(chapter.accent, maxAnisotropy);
  const bayMat = new THREE.MeshStandardMaterial({
    map: bayTex,
    roughness: 0.44,
    metalness: 0.16,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  disposables.geometries.push(bayGeo);
  disposables.textures.push(bayTex);
  disposables.materials.push(bayMat);

  const bayMesh = new THREE.Mesh(bayGeo, bayMat);
  bayMesh.position.y = 0.028;
  bayMesh.receiveShadow = true;
  root.add(bayMesh);

  // Outer low concrete curbing & wheel-stop blocks inside the stall
  const curbGeo = new THREE.BoxGeometry(0.45, 0.24, bayLength);
  const stopBlockGeo = new THREE.BoxGeometry(2.15, 0.14, 0.24);
  disposables.geometries.push(curbGeo, stopBlockGeo);
  const curb = new THREE.Mesh(curbGeo, curbMat);
  curb.position.set(side * (bayWidth * 0.5 - 0.02), 0.12, 0);
  curb.receiveShadow = true;
  root.add(curb);

  const wheelStop = new THREE.Mesh(stopBlockGeo, curbMat);
  wheelStop.position.set(0, 0.07, -2.65);
  root.add(wheelStop);

  // Sleek overhead Nordic timber-and-steel parking shelter arch casting warm downward glow
  const canopyGroup = new THREE.Group();
  const postGeo = new THREE.BoxGeometry(0.2, 3.65, 0.2);
  postGeo.translate(0, 1.825, 0);
  const roofBeamGeo = new THREE.BoxGeometry(4.4, 0.22, 6.2);
  const snowCapGeo = new THREE.BoxGeometry(4.48, 0.12, 6.28);
  const stripLightGeo = new THREE.BoxGeometry(0.18, 0.06, 4.6);
  const canopyLightMat = new THREE.MeshStandardMaterial({
    color: 0xfff3de,
    emissive: 0xffd7a4,
    emissiveIntensity: 2.2,
    roughness: 0.2,
  });
  disposables.geometries.push(postGeo, roofBeamGeo, snowCapGeo, stripLightGeo);
  disposables.materials.push(canopyLightMat);

  [-2.6, 2.6].forEach((pz) => {
    const p = new THREE.Mesh(postGeo, darkSteelMat);
    p.position.set(side * 2.55, 0, pz);
    p.castShadow = true;
    canopyGroup.add(p);
  });
  const roofDeck = new THREE.Mesh(roofBeamGeo, timberMat);
  roofDeck.position.set(side * 0.55, 3.62, 0);
  roofDeck.castShadow = true;
  const roofSnow = new THREE.Mesh(snowCapGeo, roofSnowMat);
  roofSnow.position.set(side * 0.55, 3.78, 0);
  const stripLight = new THREE.Mesh(stripLightGeo, canopyLightMat);
  stripLight.position.set(side * 0.25, 3.48, 0);
  canopyGroup.add(roofDeck, roofSnow, stripLight);
  root.add(canopyGroup);

  // Subtle illuminated ground border frame around the parking stall (brightens & shifts on park!)
  const parkingGlowMat = new THREE.MeshBasicMaterial({
    color: accentColor,
    transparent: true,
    opacity: 0.26,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  disposables.materials.push(parkingGlowMat);

  const borderBarLongGeo = new THREE.PlaneGeometry(0.16, 6.9);
  borderBarLongGeo.rotateX(-Math.PI / 2);
  const borderBarShortGeo = new THREE.PlaneGeometry(3.6, 0.16);
  borderBarShortGeo.rotateX(-Math.PI / 2);
  disposables.geometries.push(borderBarLongGeo, borderBarShortGeo);

  [-1.8, 1.8].forEach((bx) => {
    const bar = new THREE.Mesh(borderBarLongGeo, parkingGlowMat);
    bar.position.set(bx, 0.044, 0);
    root.add(bar);
  });
  [-3.45, 3.45].forEach((bz) => {
    const bar = new THREE.Mesh(borderBarShortGeo, parkingGlowMat);
    bar.position.set(0, 0.044, bz);
    root.add(bar);
  });

  // Low glowing walkway guide markers leading from car door to pavilion steps
  const stepGlowGeo = new THREE.BoxGeometry(0.28, 0.04, 0.55);
  disposables.geometries.push(stepGlowGeo);
  [-1.4, 1.4].forEach((sz) => {
    [3.15, 4.15, 5.15].forEach((sx) => {
      const marker = new THREE.Mesh(stepGlowGeo, glassGlowMat);
      marker.position.set(side * sx, 0.2, sz);
      root.add(marker);
    });
  });

  // Twin low Nordic bollard lights flanking the parking bay entrance & exit
  const bollardGeo = new THREE.CylinderGeometry(0.11, 0.14, 1.15, 10);
  bollardGeo.translate(0, 0.575, 0);
  const bollardLensGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.24, 10);
  disposables.geometries.push(bollardGeo, bollardLensGeo);

  [-5.2, 5.2].forEach((bz) => {
    const post = new THREE.Mesh(bollardGeo, darkSteelMat);
    post.position.set(side * (bayWidth * 0.5 + 0.65), 0, bz);
    const lens = new THREE.Mesh(bollardLensGeo, glassGlowMat);
    lens.position.set(side * (bayWidth * 0.5 + 0.65), 0.92, bz);
    root.add(post, lens);
  });

  // ------------------------------------------------------------------
  // 2. Wayfinding Nordic monolith sign facing oncoming driver (+Z!)
  // ------------------------------------------------------------------
  const signGroup = new THREE.Group();
  signGroup.position.set(side * 1.15, 0, 8.8);
  const signPostGeo = new THREE.BoxGeometry(0.14, 2.35, 0.14);
  signPostGeo.translate(0, 1.175, 0);
  const signPanelGeo = new THREE.BoxGeometry(2.95, 1.28, 0.12);
  const signTex = createDestinationSignTexture(chapter.roman, chapter.title, chapter.accent, maxAnisotropy);
  const signFaceMat = new THREE.MeshStandardMaterial({
    map: signTex,
    emissive: new THREE.Color(0xffffff),
    emissiveMap: signTex,
    emissiveIntensity: 0.65,
    roughness: 0.45,
    metalness: 0.1,
  });
  disposables.geometries.push(signPostGeo, signPanelGeo);
  disposables.textures.push(signTex);
  disposables.materials.push(signFaceMat);

  [-1.25, 1.25].forEach((px) => {
    const p = new THREE.Mesh(signPostGeo, darkSteelMat);
    p.position.x = px;
    signGroup.add(p);
  });
  const signPanel = new THREE.Mesh(signPanelGeo, [
    darkSteelMat,
    darkSteelMat,
    darkSteelMat,
    darkSteelMat,
    signFaceMat,
    signFaceMat,
  ]);
  signPanel.position.y = 2.05;
  signGroup.add(signPanel);
  root.add(signGroup);

  // ------------------------------------------------------------------
  // 3. Stone walkway stepping cleanly from parking stall to pavilion
  // ------------------------------------------------------------------
  const plazaX = side * 6.9;
  const walkwayGeo = new THREE.BoxGeometry(4.4, 0.18, 4.2);
  disposables.geometries.push(walkwayGeo);
  const walkway = new THREE.Mesh(walkwayGeo, stoneMat);
  walkway.position.set(side * 4.4, 0.09, 0);
  walkway.receiveShadow = true;
  root.add(walkway);

  // Broad raised stone terrace supporting the pavilion
  const deckGeo = new THREE.BoxGeometry(8.2, 0.32, 10.2);
  disposables.geometries.push(deckGeo);
  const deck = new THREE.Mesh(deckGeo, stoneMat);
  deck.position.set(plazaX, 0.16, 0);
  deck.receiveShadow = true;
  deck.castShadow = true;
  root.add(deck);

  // ------------------------------------------------------------------
  // 4. Architectural landmark tailored to each of the 7 chapters
  // ------------------------------------------------------------------
  const pavilion = new THREE.Group();
  pavilion.position.set(plazaX, 0.32, 0);
  // Orient front facade cleanly toward the parking bay & oncoming road
  pavilion.rotation.y = side === 1 ? -Math.PI / 2 : Math.PI / 2;

  const beaconMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    emissive: accentColor,
    emissiveIntensity: 2.2,
    roughness: 0.2,
    metalness: 0.1,
  });
  disposables.materials.push(beaconMat);

  if (chapter.id === 1) {
    // I. Nordic Storybook Cabin — warm timber, pitched snow roof, mullioned glowing windows
    const wallGeo = new THREE.BoxGeometry(6.6, 3.6, 4.8);
    const roofSlopeGeo = new THREE.BoxGeometry(4.3, 0.22, 5.9);
    const snowSlopeGeo = new THREE.BoxGeometry(4.32, 0.14, 5.92);
    const winGeo = new THREE.BoxGeometry(1.65, 2.2, 0.14);
    const doorGeo = new THREE.BoxGeometry(1.3, 2.45, 0.16);
    disposables.geometries.push(wallGeo, roofSlopeGeo, snowSlopeGeo, winGeo, doorGeo);

    const walls = new THREE.Mesh(wallGeo, timberMat);
    walls.position.y = 1.8;
    walls.castShadow = true;
    walls.receiveShadow = true;
    pavilion.add(walls);

    const roofL = new THREE.Mesh(roofSlopeGeo, darkSteelMat);
    roofL.position.set(-1.62, 4.65, 0);
    roofL.rotation.z = 0.56;
    const roofR = new THREE.Mesh(roofSlopeGeo, darkSteelMat);
    roofR.position.set(1.62, 4.65, 0);
    roofR.rotation.z = -0.56;
    const snowL = new THREE.Mesh(snowSlopeGeo, roofSnowMat);
    snowL.position.set(-1.68, 4.8, 0);
    snowL.rotation.z = 0.56;
    const snowR = new THREE.Mesh(snowSlopeGeo, roofSnowMat);
    snowR.position.set(1.68, 4.8, 0);
    snowR.rotation.z = -0.56;
    pavilion.add(roofL, roofR, snowL, snowR);

    [-1.85, 1.85].forEach((wx) => {
      const win = new THREE.Mesh(winGeo, warmWindowMat);
      win.position.set(wx, 1.8, 2.41);
      pavilion.add(win);
    });
    const door = new THREE.Mesh(doorGeo, glassGlowMat);
    door.position.set(0, 1.22, 2.42);
    pavilion.add(door);

    // Chimney
    const chimGeo = new THREE.BoxGeometry(0.68, 1.9, 0.68);
    disposables.geometries.push(chimGeo);
    const chim = new THREE.Mesh(chimGeo, curbMat);
    chim.position.set(2.05, 5.1, -0.9);
    pavilion.add(chim);

    // Warm timber trim and mullions break up the cabin's broad flat facade.
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x241b18, roughness: 0.86 });
    const trimGeo = new THREE.BoxGeometry(0.11, 2.32, 0.12);
    const crossGeo = new THREE.BoxGeometry(1.72, 0.11, 0.13);
    const lanternGeo = new THREE.BoxGeometry(0.34, 0.52, 0.3);
    const lanternGlowMat = new THREE.MeshStandardMaterial({
      color: 0xffc47a, emissive: 0xff9a42, emissiveIntensity: 2.4, roughness: 0.28,
    });
    disposables.geometries.push(trimGeo, crossGeo, lanternGeo);
    disposables.materials.push(frameMat, lanternGlowMat);
    [-1.85, 1.85].forEach((wx) => {
      const vertical = new THREE.Mesh(trimGeo, frameMat);
      vertical.position.set(wx, 1.8, 2.5);
      const horizontal = new THREE.Mesh(crossGeo, frameMat);
      horizontal.position.set(wx, 1.8, 2.5);
      pavilion.add(vertical, horizontal);
    });
    const lantern = new THREE.Mesh(lanternGeo, lanternGlowMat);
    lantern.position.set(-1.05, 2.55, 2.62);
    pavilion.add(lantern);
    const cabinSpill = new THREE.PointLight(0xffa34d, 22, 15, 1.65);
    cabinSpill.position.set(-1.05, 2.25, 3.25);
    pavilion.add(cabinSpill);
    const canopySpill = new THREE.PointLight(0xffbd79, 15, 11, 1.8);
    canopySpill.position.set(-side * 0.7, 3.15, 0.15);
    root.add(canopySpill);
  } else if (chapter.id === 2) {
    // II. Starlight Observatory Overlook — cylindrical violet glass hall + telescope dome
    const drumGeo = new THREE.CylinderGeometry(3.1, 3.3, 3.2, 24);
    const bandGeo = new THREE.CylinderGeometry(3.18, 3.18, 1.35, 24);
    const domeGeo = new THREE.SphereGeometry(3.1, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.5);
    const scopeGeo = new THREE.CylinderGeometry(0.24, 0.34, 3.4, 12);
    disposables.geometries.push(drumGeo, bandGeo, domeGeo, scopeGeo);

    const drum = new THREE.Mesh(drumGeo, darkSteelMat);
    drum.position.y = 1.6;
    drum.castShadow = true;
    pavilion.add(drum);

    const windowBand = new THREE.Mesh(bandGeo, glassGlowMat);
    windowBand.position.y = 1.65;
    pavilion.add(windowBand);

    const dome = new THREE.Mesh(domeGeo, curbMat);
    dome.position.y = 3.2;
    pavilion.add(dome);

    const scope = new THREE.Mesh(scopeGeo, darkSteelMat);
    scope.position.set(0.6, 5.2, 1.2);
    scope.rotation.x = 0.72;
    pavilion.add(scope);
  } else if (chapter.id === 3) {
    // III. Aurora Glass Sanctuary — dramatic dark-steel A-frame ribs over glowing mint glass
    const prismGeo = new THREE.ConeGeometry(4.1, 6.2, 4);
    prismGeo.rotateY(Math.PI / 4);
    prismGeo.scale(1.15, 1, 0.85);
    const ribGeo = new THREE.BoxGeometry(0.26, 6.95, 0.28);
    disposables.geometries.push(prismGeo, ribGeo);

    const core = new THREE.Mesh(prismGeo, glassGlowMat);
    core.position.y = 3.1;
    pavilion.add(core);

    [-2.1, 0, 2.1].forEach((rz) => {
      const l = new THREE.Mesh(ribGeo, darkSteelMat);
      l.position.set(-1.55, 2.95, rz);
      l.rotation.z = -0.44;
      const r = new THREE.Mesh(ribGeo, darkSteelMat);
      r.position.set(1.55, 2.95, rz);
      r.rotation.z = 0.44;
      pavilion.add(l, r);
    });
  } else if (chapter.id === 4) {
    // IV. Moonlit Arch & Viewing Deck — luminous circular stone moon gate
    const archGeo = new THREE.TorusGeometry(2.85, 0.38, 16, 42);
    const innerRingGeo = new THREE.TorusGeometry(2.42, 0.08, 10, 42);
    const pillarGeo = new THREE.BoxGeometry(0.65, 2.1, 0.65);
    disposables.geometries.push(archGeo, innerRingGeo, pillarGeo);

    const arch = new THREE.Mesh(archGeo, curbMat);
    arch.position.y = 3.2;
    arch.castShadow = true;
    pavilion.add(arch);

    const glowRing = new THREE.Mesh(innerRingGeo, glassGlowMat);
    glowRing.position.y = 3.2;
    pavilion.add(glowRing);

    [-3.1, 3.1].forEach((px) => {
      const p = new THREE.Mesh(pillarGeo, curbMat);
      p.position.set(px, 1.05, 0);
      pavilion.add(p);
    });
  } else if (chapter.id === 5) {
    // V. Eclipse Sanctuary — obsidian monolith disc framed by glowing amber solar corona
    const wallGeo = new THREE.CylinderGeometry(3.8, 3.9, 1.65, 28, 1, true, Math.PI * 0.72, Math.PI * 1.56);
    const sunRingGeo = new THREE.TorusGeometry(2.25, 0.14, 14, 48);
    const darkDiscGeo = new THREE.CylinderGeometry(2.08, 2.08, 0.34, 36);
    darkDiscGeo.rotateX(Math.PI / 2);
    disposables.geometries.push(wallGeo, sunRingGeo, darkDiscGeo);

    const wall = new THREE.Mesh(wallGeo, curbMat);
    wall.position.y = 0.82;
    wall.material = curbMat.clone();
    (wall.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
    disposables.materials.push(wall.material as THREE.Material);
    pavilion.add(wall);

    const ring = new THREE.Mesh(sunRingGeo, glassGlowMat);
    ring.position.y = 3.4;
    pavilion.add(ring);

    const disc = new THREE.Mesh(darkDiscGeo, darkSteelMat);
    disc.position.y = 3.4;
    pavilion.add(disc);
  } else if (chapter.id === 6) {
    // VI. North-Star Timber Pier & Twin Beacon Columns
    const colGeo = new THREE.BoxGeometry(0.68, 5.4, 0.68);
    const slitGeo = new THREE.BoxGeometry(0.18, 4.4, 0.74);
    const railGeo = new THREE.BoxGeometry(6.8, 0.1, 0.14);
    disposables.geometries.push(colGeo, slitGeo, railGeo);

    [-2.4, 2.4].forEach((cx) => {
      const col = new THREE.Mesh(colGeo, darkSteelMat);
      col.position.set(cx, 2.7, -0.5);
      col.castShadow = true;
      const slit = new THREE.Mesh(slitGeo, glassGlowMat);
      slit.position.set(cx, 2.6, -0.5);
      pavilion.add(col, slit);
    });

    const beam = new THREE.Mesh(railGeo, darkSteelMat);
    beam.position.set(0, 5.35, -0.5);
    pavilion.add(beam);

    const frontRail = new THREE.Mesh(railGeo, timberMat);
    frontRail.position.set(0, 0.95, 2.2);
    pavilion.add(frontRail);
  } else {
    // VII. Final Horizon Glasshouse & Beacon Tower — tallest welcoming sanctuary
    const baseHallGeo = new THREE.BoxGeometry(6.4, 3.8, 5.2);
    const glassHallGeo = new THREE.BoxGeometry(5.6, 3.1, 4.7);
    const towerGeo = new THREE.BoxGeometry(2.3, 8.2, 2.3);
    const lanternGeo = new THREE.BoxGeometry(1.75, 2.1, 2.36);
    const capRoofGeo = new THREE.BoxGeometry(7.2, 0.34, 5.9);
    disposables.geometries.push(baseHallGeo, glassHallGeo, towerGeo, lanternGeo, capRoofGeo);

    const hallFrame = new THREE.Mesh(baseHallGeo, darkSteelMat);
    hallFrame.position.y = 1.9;
    hallFrame.castShadow = true;
    const hallGlass = new THREE.Mesh(glassHallGeo, glassGlowMat);
    hallGlass.position.y = 1.85;
    const hallRoof = new THREE.Mesh(capRoofGeo, curbMat);
    hallRoof.position.y = 3.92;
    pavilion.add(hallFrame, hallGlass, hallRoof);

    const tower = new THREE.Mesh(towerGeo, darkSteelMat);
    tower.position.set(0, 4.1, -0.8);
    tower.castShadow = true;
    const towerLantern = new THREE.Mesh(lanternGeo, warmWindowMat);
    towerLantern.position.set(0, 6.75, -0.8);
    pavilion.add(tower, towerLantern);
  }

  root.add(pavilion);

  // Overhead gentle rotating destination crown ring floating above each pavilion
  const beaconRingGeo = new THREE.TorusGeometry(0.95, 0.045, 10, 40);
  disposables.geometries.push(beaconRingGeo);
  const beaconRing = new THREE.Mesh(beaconRingGeo, beaconMat);
  // The high hovering ring read as a stray white oval above the first cabin.
  // Keep the animation handle for compatibility, but remove the floating geometry from view.
  beaconRing.visible = false;
  beaconRing.position.set(plazaX, chapter.id === 7 ? 9.8 : 7.6, 0);

  // Rich luminous accent pool spilling out onto the parking bay & snow
  const accentLight = new THREE.PointLight(accentColor, 14, 34, 1.45);
  accentLight.position.set(side * 4.1, 4.2, 0);
  root.add(accentLight);

  return {
    root,
    parkingGlowMat,
    accentLight,
    beaconRing,
    beaconMat,
  };
}
