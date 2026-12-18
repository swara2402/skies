import * as THREE from 'three'

export class StarrySky {
  readonly group = new THREE.Group()
  private starMaterial: THREE.PointsMaterial
  private milkyMaterial: THREE.PointsMaterial
  private shootingStar: THREE.Line
  private shootingMat: THREE.LineBasicMaterial
  private nextShootIn = 2.2
  private auroraUniforms: { time: { value: number }; visibility: { value: number } } | null = null
  private auroraGroup: THREE.Group | null = null
  private shootingStars: { line: THREE.Line; material: THREE.LineBasicMaterial; progress: number; speed: number; start: THREE.Vector3; drift: THREE.Vector3 }[] = []

  private landmarks: { id: string; revealAt: number; group: THREE.Group; label: THREE.Sprite }[] = []

  private createLandmark(id: string, name: string, revealAt: number, x: number, y: number, z: number) {
    const group = new THREE.Group()
    group.position.set(x, y, z)
    const addStar = (sx: number, sy: number, size = 3.5) => {
      const geo = new THREE.BufferGeometry()
      geo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0], 3))
      const mat = new THREE.PointsMaterial({ color: '#dce8ff', size, transparent: true, opacity: 0.85, depthWrite: false, fog: false })
      const star = new THREE.Points(geo, mat)
      star.position.set(sx, sy, 0)
      group.add(star)
    }
    let points: THREE.Vector3[] = []
    if (id === 'pleiades') {
      points = [[0,0],[-5,3],[4,4],[-3,-4],[6,-3],[1,-6],[-7,-1]].map(([px,py]) => new THREE.Vector3(px,py,0))
      points.forEach((p,i) => addStar(p.x,p.y,i===0?5:3.4))
    } else if (id === 'orion') {
      points = [[-10,12],[10,12],[-6,0],[0,-2],[6,0],[-12,-17],[12,-17]].map(([px,py]) => new THREE.Vector3(px,py,0))
      points.forEach((p,i) => addStar(p.x,p.y,i===3?5:3.5))
      const belt = new THREE.BufferGeometry().setFromPoints(points.slice(2,5))
      group.add(new THREE.Line(belt,new THREE.LineBasicMaterial({color:'#b9c9e2',transparent:true,opacity:0.4,fog:false})))
      const outline = new THREE.BufferGeometry().setFromPoints([points[0],points[1],points[4],points[6]])
      group.add(new THREE.Line(outline,new THREE.LineBasicMaterial({color:'#b9c9e2',transparent:true,opacity:0.22,fog:false})))
    } else if (id === 'andromeda') {
      let seed=441
      const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
      const positions=new Float32Array(420*3)
      for(let i=0;i<420;i++){const a=random()*Math.PI*2;const r=Math.sqrt(random())*10;positions[i*3]=Math.cos(a)*r;positions[i*3+1]=Math.sin(a)*r*.48;positions[i*3+2]=(random()-.5)*1.5}
      const geo=new THREE.BufferGeometry()
      geo.setAttribute('position',new THREE.BufferAttribute(positions,3))
      group.add(new THREE.Points(geo,new THREE.PointsMaterial({color:'#c9c4df',size:1.1,transparent:true,opacity:.6,depthWrite:false,fog:false,blending:THREE.AdditiveBlending})))
    } else {
      const color=id==='saturn'?'#e2c79c':id==='moon'?'#e4e0d4':'#e4d4b5'
      const body=new THREE.Mesh(new THREE.SphereGeometry(id==='moon'?2.6:1.7,16,12),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.85,fog:false}))
      group.add(body)
      const halo=new THREE.Mesh(new THREE.SphereGeometry(id==='moon'?4.5:3.2,16,12),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.12,side:THREE.BackSide,fog:false}))
      group.add(halo)
    }
    const canvas=document.createElement('canvas')
    canvas.width=512;canvas.height=96
    const ctx=canvas.getContext('2d')
    if(ctx){ctx.font='500 30px Georgia,serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#e8d8b9';ctx.shadowColor='#a9c8ff';ctx.shadowBlur=14;ctx.fillText(name.toUpperCase(),256,48)}
    const texture=new THREE.CanvasTexture(canvas)
    texture.colorSpace=THREE.SRGBColorSpace
    const label=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,transparent:true,opacity:0,depthWrite:false,fog:false}))
    label.scale.set(42,8,1);label.position.set(0,-13,0);label.userData.isSkyLabel=true
    group.add(label)
    return {id,revealAt,group,label}
  }

  constructor() {
    // Layered northern lights: broad translucent veils with animated vertical
    // curtains. These sit in the distant sky, not as a flat image on the screen.
    const aurora = new THREE.Group()
    this.auroraGroup = aurora
    this.auroraUniforms = { time: { value: 0 }, visibility: { value: 1 } }
    const auroraVertex = `
      varying vec2 vUv;
      uniform float time;
      void main() {
        vUv = uv;
        vec3 p = position;
        p.z += sin(uv.x * 18.0 + time * 0.22) * 5.0;
        p.z += sin(uv.x * 43.0 - time * 0.31) * 2.0;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `
    const auroraFragment = `
      varying vec2 vUv;
      uniform float time;
      uniform float visibility;
      void main() {
        float x = vUv.x;
        float y = vUv.y;
        float curtains = pow(0.5 + 0.5 * sin(x * 39.0 + sin(x * 8.0 + time * 0.22) * 2.8 - time * 0.48), 5.0);
        float fineCurtains = pow(0.5 + 0.5 * sin(x * 91.0 - time * 0.72 + sin(x * 13.0) * 2.0), 9.0);
        float veil = smoothstep(0.02, 0.35, y) * (1.0 - smoothstep(0.76, 1.0, y));
        float band = exp(-pow((y - (0.48 + 0.10 * sin(x * 5.0 + time * 0.12))) * 2.6, 2.0));
        float edge = smoothstep(0.0, 0.12, x) * (1.0 - smoothstep(0.84, 1.0, x));
        float light = (0.16 + curtains * 0.58 + fineCurtains * 0.22) * veil * band * edge;
        vec3 deepGreen = vec3(0.0, 0.34, 0.22);
        vec3 emerald = vec3(0.0, 0.95, 0.48);
        vec3 cyan = vec3(0.02, 0.58, 0.62);
        vec3 color = mix(deepGreen, emerald, clamp(curtains * 0.9 + y * 0.12, 0.0, 1.0));
        color = mix(color, cyan, fineCurtains * 0.32);
        gl_FragColor = vec4(color * (0.7 + band * 1.15), light * 0.88 * visibility);
      }
    `
    const auroraLayers = [
      // A central high veil plus matching left/right curtains frame the road.
      { w: 760, h: 250, x: 0, y: 150, z: -350, opacity: 0.78 },
      { w: 590, h: 245, x: -172, y: 158, z: -322, opacity: 1 },
      { w: 590, h: 245, x: 172, y: 158, z: -322, opacity: 1 },
      { w: 650, h: 205, x: -235, y: 112, z: -405, opacity: 0.62 },
      { w: 650, h: 205, x: 235, y: 112, z: -405, opacity: 0.62 },
    ]
    for (const layer of auroraLayers) {
      const material = new THREE.ShaderMaterial({
        uniforms: this.auroraUniforms,
        vertexShader: auroraVertex,
        fragmentShader: auroraFragment,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        fog: false,
      })
      const veil = new THREE.Mesh(new THREE.PlaneGeometry(layer.w, layer.h, 48, 12), material)
      veil.position.set(layer.x, layer.y, layer.z)
      veil.rotation.y = layer.x === 0 ? 0 : -Math.sign(layer.x) * 0.28
      veil.renderOrder = 2
      veil.userData.opacity = layer.opacity
      aurora.add(veil)
    }
    this.group.add(aurora)

    // Main starfield dome
    const starCount = 1500
    const positions = new Float32Array(starCount * 3)
    const colors = new Float32Array(starCount * 3)
    const cWarm = new THREE.Color('#f7dfb8')
    const cCool = new THREE.Color('#cfe0ff')
    const cWhite = new THREE.Color('#eef4ff')

    for (let i = 0; i < starCount; i++) {
      const r = 360 + Math.random() * 140
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(0.08 + Math.random() * 0.92) // upper hemisphere
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      positions[i * 3 + 1] = r * Math.cos(phi)
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta)

      const pick = i % 7 === 0 ? cWarm : i % 3 === 0 ? cCool : cWhite
      const brightness = 0.55 + Math.random() * 0.45
      colors[i * 3] = pick.r * brightness
      colors[i * 3 + 1] = pick.g * brightness
      colors[i * 3 + 2] = pick.b * brightness
    }

    const starGeo = new THREE.BufferGeometry()
    starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    starGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    this.starMaterial = new THREE.PointsMaterial({
      size: 1.55,
      sizeAttenuation: true,
      vertexColors: true,
      transparent: true,
      opacity: 0.4,
      depthWrite: false,
      fog: false,
    })
    this.group.add(new THREE.Points(starGeo, this.starMaterial))

    // Restrained Milky Way band
    const milkyCount = 900
    const mPos = new Float32Array(milkyCount * 3)
    for (let i = 0; i < milkyCount; i++) {
      const r = 420 + Math.random() * 40
      const u = (Math.random() - 0.5) * Math.PI * 1.3
      const bandOffset = (Math.random() + Math.random() - 1) * 0.16
      const tilt = 0.52
      const x = r * Math.cos(u)
      const y0 = r * Math.sin(bandOffset) + 120
      const z0 = r * Math.sin(u)
      mPos[i * 3] = x
      mPos[i * 3 + 1] = y0 * Math.cos(tilt) - z0 * Math.sin(tilt)
      mPos[i * 3 + 2] = y0 * Math.sin(tilt) + z0 * Math.cos(tilt)
    }
    const milkyGeo = new THREE.BufferGeometry()
    milkyGeo.setAttribute('position', new THREE.BufferAttribute(mPos, 3))
    this.milkyMaterial = new THREE.PointsMaterial({
      color: '#a9c0e8',
      size: 1.15,
      transparent: true,
      opacity: 0.15,
      depthWrite: false,
      fog: false,
    })
    this.group.add(new THREE.Points(milkyGeo, this.milkyMaterial))

    // Story landmarks are symbolic sky guides, not date/location-accurate planet positions.
    const skyObjects: [string,string,number,number,number,number][] = [
      ['moon','The Moon',0,85,170,-280],
      ['pleiades','Pleiades',460,-95,215,-275],
      ['orion','Orion',760,145,185,-300],
      ['saturn','Saturn',1380,-145,175,-285],
      ['milky-way','The Milky Way',1550,0,205,-320],
      ['andromeda','Andromeda',1740,175,175,-290],
    ]
    for (const [id,name,revealAt,x,y,z] of skyObjects) {
      const landmark=this.createLandmark(id,name,revealAt,x,y,z)
      this.landmarks.push(landmark)
      this.group.add(landmark.group)
    }

    // Multiple independent meteors: long luminous trails, staggered so the
    // sky feels alive rather than showing one tiny streak every few seconds.
    const shootGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(-34, -13, -2),
    ])
    this.shootingMat = new THREE.LineBasicMaterial({
      color: '#fff2d7',
      transparent: true,
      opacity: 0,
      fog: false,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    this.shootingStar = new THREE.Line(shootGeo, this.shootingMat)
    this.group.add(this.shootingStar)
    for (let i = 0; i < 4; i++) {
      const material = new THREE.LineBasicMaterial({
        color: i % 2 ? '#bcefff' : '#fff0cf',
        transparent: true,
        opacity: 0,
        fog: false,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
      const line = new THREE.Line(shootGeo.clone(), material)
      line.visible = false
      this.group.add(line)
      this.shootingStars.push({
        line, material, progress: -1, speed: 0.55 + Math.random() * 0.45,
        start: new THREE.Vector3(), drift: new THREE.Vector3(),
      })
    }
  }

  update(delta: number, centerPos: THREE.Vector3, visibility: number, reducedMotion: boolean, mainDist = 0, discoveredObjects: string[] = [], routeHeading = 0) {
    this.group.position.set(centerPos.x, centerPos.y - 20, centerPos.z)
    // Keep the aurora curtains symmetrically distributed relative to the route,
    // not fixed to world north while the road bends beneath the car.
    if (this.auroraGroup) this.auroraGroup.rotation.y = routeHeading
    this.starMaterial.opacity = THREE.MathUtils.clamp(visibility * 0.95, 0.08, 0.95)
    this.milkyMaterial.opacity = THREE.MathUtils.clamp(visibility * 0.34, 0.0, 0.34)
    if (this.auroraUniforms) { this.auroraUniforms.time.value += reducedMotion ? 0 : delta; this.auroraUniforms.visibility.value = THREE.MathUtils.clamp(visibility, 0, 1) }
    this.group.children.forEach(child => {
      if (child instanceof THREE.Group && child.children.some(item => item instanceof THREE.Mesh && item.material instanceof THREE.ShaderMaterial)) {
        child.visible = visibility > 0.08
        child.traverse(item => {
          if (item instanceof THREE.Mesh && item.material instanceof THREE.ShaderMaterial) {
            item.material.uniformsNeedUpdate = true
            item.material.opacity = THREE.MathUtils.clamp(visibility, 0, 1)
          }
        })
      }
    })

    for (const landmark of this.landmarks) {
      const reveal = THREE.MathUtils.smoothstep(mainDist, landmark.revealAt, landmark.revealAt + 170)
      const strength = THREE.MathUtils.clamp(visibility * reveal, 0, 1)
      const discovered = discoveredObjects.includes(landmark.id)
      landmark.group.visible = strength > 0.015
      landmark.group.traverse(object => {
        const material = (object as THREE.Points | THREE.Line | THREE.Mesh | THREE.Sprite).material
        if (!material) return
        const materials = Array.isArray(material) ? material : [material]
        for (const mat of materials) {
          if ('opacity' in mat) mat.opacity = (object.userData.isSkyLabel ? (discovered ? 0.92 : 0) : 0.82) * strength
        }
      })
      landmark.label.visible = discovered && strength > 0.2
    }

    if (!reducedMotion) this.group.rotation.y += delta * 0.00045

    // Meteors are visible in normal driving and sky-look mode. Each has its own
    // cadence, trajectory and fading tail; reduced-motion users get a still sky.
    if (reducedMotion || visibility < 0.18) {
      this.shootingMat.opacity = 0
      for (const meteor of this.shootingStars) {
        meteor.material.opacity = 0
        meteor.line.visible = false
      }
      return
    }
    this.nextShootIn -= delta
    if (this.nextShootIn <= 0) {
      const idle = this.shootingStars.find(meteor => meteor.progress < 0)
      if (idle) {
        idle.progress = 0
        idle.start.set((Math.random() - 0.5) * 330, 105 + Math.random() * 115, -245 - Math.random() * 100)
        idle.drift.set(-42 - Math.random() * 36, -18 - Math.random() * 20, -3)
        idle.line.position.copy(idle.start)
        idle.line.visible = true
      }
      this.nextShootIn = 1.6 + Math.random() * 3.6
    }
    for (const meteor of this.shootingStars) {
      if (meteor.progress < 0) continue
      meteor.progress += delta * meteor.speed
      meteor.line.position.copy(meteor.start).addScaledVector(meteor.drift, meteor.progress)
      const fade = Math.sin(Math.min(1, meteor.progress) * Math.PI)
      meteor.material.opacity = fade * 0.96 * visibility
      if (meteor.progress >= 1) {
        meteor.progress = -1
        meteor.line.visible = false
      }
    }
    this.shootingMat.opacity = 0
  }
  dispose() {
    for (const landmark of this.landmarks) {
      const texture=(landmark.label.material as THREE.SpriteMaterial).map
      texture?.dispose()
    }
  }
}
