import * as THREE from 'three'

export class StarrySky {
  readonly group = new THREE.Group()
  private starMaterial: THREE.PointsMaterial
  private milkyMaterial: THREE.PointsMaterial
  private shootingStar: THREE.Line
  private shootingMat: THREE.LineBasicMaterial
  private shootProgress = -1
  private nextShootIn = 4.5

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

    // Occasional shooting star
    const shootGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(-18, -7, -6),
    ])
    this.shootingMat = new THREE.LineBasicMaterial({
      color: '#f7e5c6',
      transparent: true,
      opacity: 0,
      fog: false,
    })
    this.shootingStar = new THREE.Line(shootGeo, this.shootingMat)
    this.group.add(this.shootingStar)
  }

  update(delta: number, centerPos: THREE.Vector3, visibility: number, reducedMotion: boolean, mainDist = 0, discoveredObjects: string[] = []) {
    this.group.position.set(centerPos.x, centerPos.y - 20, centerPos.z)
    this.starMaterial.opacity = THREE.MathUtils.clamp(visibility * 0.95, 0.08, 0.95)
    this.milkyMaterial.opacity = THREE.MathUtils.clamp(visibility * 0.34, 0.0, 0.34)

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

    if (!reducedMotion) {
      this.group.rotation.y += delta * 0.0022
    }

    if (reducedMotion || visibility < 0.55) {
      this.shootingMat.opacity = 0
      return
    }

    if (this.shootProgress < 0) {
      this.nextShootIn -= delta
      if (this.nextShootIn <= 0) {
        this.shootProgress = 0
        this.shootingStar.position.set(
          (Math.random() - 0.5) * 180,
          140 + Math.random() * 80,
          -220 - Math.random() * 80,
        )
      }
    } else {
      this.shootProgress += delta * 1.4
      if (this.shootProgress >= 1) {
        this.shootProgress = -1
        this.nextShootIn = 9 + Math.random() * 14
        this.shootingMat.opacity = 0
      } else {
        this.shootingStar.position.x -= delta * 70
        this.shootingStar.position.y -= delta * 26
        this.shootingMat.opacity = Math.sin(this.shootProgress * Math.PI) * 0.85 * visibility
      }
    }
  }
  dispose() {
    for (const landmark of this.landmarks) {
      const texture=(landmark.label.material as THREE.SpriteMaterial).map
      texture?.dispose()
    }
  }
}
