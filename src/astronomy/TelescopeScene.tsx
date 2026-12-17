import { useEffect, useRef } from 'react'
import * as THREE from 'three'

type Props = { targetId: string }

function makeMoonTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 256
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  const gradient = ctx.createLinearGradient(0, 0, 512, 256)
  gradient.addColorStop(0, '#aaa99f')
  gradient.addColorStop(0.5, '#777b80')
  gradient.addColorStop(1, '#c3beb0')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 512, 256)
  let seed = 17
  const random = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280 }
  for (let i = 0; i < 190; i++) {
    const x = random() * 512
    const y = random() * 256
    const radius = 2 + random() * 13
    ctx.beginPath()
    ctx.arc(x, y, radius, 0, Math.PI * 2)
    ctx.fillStyle = `rgba(35,38,42,${0.08 + random() * 0.2})`
    ctx.fill()
    ctx.beginPath()
    ctx.arc(x - radius * 0.18, y - radius * 0.18, radius * 0.72, 0, Math.PI * 2)
    ctx.strokeStyle = 'rgba(235,231,216,0.18)'
    ctx.lineWidth = 1.5
    ctx.stroke()
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

function addBackgroundStars(scene: THREE.Scene) {
  const count = 950
  const positions = new Float32Array(count * 3)
  const colors = new Float32Array(count * 3)
  const warm = new THREE.Color('#f4dcb6')
  const cool = new THREE.Color('#b9d2ff')
  for (let i = 0; i < count; i++) {
    const theta = Math.random() * Math.PI * 2
    const y = Math.random() * 2 - 1
    const radius = 32 + Math.random() * 18
    const ring = Math.sqrt(1 - y * y)
    positions[i * 3] = radius * ring * Math.cos(theta)
    positions[i * 3 + 1] = radius * y
    positions[i * 3 + 2] = radius * ring * Math.sin(theta)
    const color = i % 5 === 0 ? warm : cool
    colors[i * 3] = color.r
    colors[i * 3 + 1] = color.g
    colors[i * 3 + 2] = color.b
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  const material = new THREE.PointsMaterial({ size: 0.19, vertexColors: true, transparent: true, opacity: 0.75, depthWrite: false })
  scene.add(new THREE.Points(geometry, material))
}

function addPleiades(group: THREE.Group) {
  const positions = new Float32Array(7 * 3)
  const colors = new Float32Array(7 * 3)
  const points = [[0,1.8,0],[-1.7,0.7,0.2],[1.4,0.8,-0.2],[-0.9,-1.1,0.3],[1.8,-0.9,-0.3],[0.2,-0.2,0.8],[-2.1,-0.1,-0.4]]
  const color = new THREE.Color('#c9ddff')
  points.forEach((p,i)=>{positions.set(p,i*3);colors.set([color.r,color.g,color.b],i*3)})
  const geometry=new THREE.BufferGeometry()
  geometry.setAttribute('position',new THREE.BufferAttribute(positions,3))
  geometry.setAttribute('color',new THREE.BufferAttribute(colors,3))
  group.add(new THREE.Points(geometry,new THREE.PointsMaterial({size:0.58,vertexColors:true,sizeAttenuation:true})))
  points.forEach((p,i)=>{
    const glow=new THREE.Mesh(new THREE.SphereGeometry(i===0?0.12:0.085,12,12),new THREE.MeshBasicMaterial({color:'#dce9ff'}))
    glow.position.set(p[0],p[1],p[2])
    group.add(glow)
  })
}

function addNebula(group: THREE.Group) {
  const count=5200
  const positions=new Float32Array(count*3)
  const colors=new Float32Array(count*3)
  const palette=['#d5a0bd','#9c9bd6','#e6c6b1','#7797c9'].map(c=>new THREE.Color(c))
  for(let i=0;i<count;i++){
    const angle=Math.random()*Math.PI*2
    const radius=Math.pow(Math.random(),0.62)*3.3
    const spread=(Math.random()-0.5)*1.15
    positions[i*3]=Math.cos(angle)*radius
    positions[i*3+1]=Math.sin(angle)*radius*0.64
    positions[i*3+2]=spread+Math.sin(angle*3)*0.35
    const c=palette[i%palette.length]
    const fade=0.45+Math.random()*0.65
    colors[i*3]=c.r*fade;colors[i*3+1]=c.g*fade;colors[i*3+2]=c.b*fade
  }
  const geometry=new THREE.BufferGeometry()
  geometry.setAttribute('position',new THREE.BufferAttribute(positions,3))
  geometry.setAttribute('color',new THREE.BufferAttribute(colors,3))
  group.add(new THREE.Points(geometry,new THREE.PointsMaterial({size:0.095,vertexColors:true,transparent:true,opacity:0.8,depthWrite:false,blending:THREE.AdditiveBlending})))
  const core=new THREE.Mesh(new THREE.SphereGeometry(1.25,32,32),new THREE.MeshBasicMaterial({color:'#8c719e',transparent:true,opacity:0.09,blending:THREE.AdditiveBlending}))
  core.scale.set(1.8,0.8,0.7)
  group.add(core)
}

function addGalaxy(group: THREE.Group, andromeda = false) {
  const count=8500
  const positions=new Float32Array(count*3)
  const colors=new Float32Array(count*3)
  const palette=(andromeda?['#c5b8df','#e7d5c2','#8da9d5']:['#e6d4b6','#9db6e4','#c9c1df']).map(c=>new THREE.Color(c))
  for(let i=0;i<count;i++){
    const arm=i%4
    const radius=Math.pow(Math.random(),0.62)*(andromeda?4.1:3.7)
    const angle=arm*Math.PI/2+radius*1.35+(Math.random()-0.5)*0.55
    const thickness=(Math.random()-0.5)*(0.12+radius*0.11)
    positions[i*3]=Math.cos(angle)*radius
    positions[i*3+1]=thickness*(andromeda?0.7:0.5)
    positions[i*3+2]=Math.sin(angle)*radius
    const c=palette[(i+arm)%palette.length]
    const fade=0.45+Math.random()*0.55
    colors[i*3]=c.r*fade;colors[i*3+1]=c.g*fade;colors[i*3+2]=c.b*fade
  }
  const geometry=new THREE.BufferGeometry()
  geometry.setAttribute('position',new THREE.BufferAttribute(positions,3))
  geometry.setAttribute('color',new THREE.BufferAttribute(colors,3))
  group.add(new THREE.Points(geometry,new THREE.PointsMaterial({size:0.075,vertexColors:true,transparent:true,opacity:0.86,depthWrite:false,blending:THREE.AdditiveBlending})))
  const core=new THREE.Mesh(new THREE.SphereGeometry(0.46,24,24),new THREE.MeshBasicMaterial({color:'#f1d9b5',transparent:true,opacity:0.72}))
  group.add(core)
}

function buildTarget(targetId: string) {
  const group=new THREE.Group()
  if(targetId==='moon'){
    const texture=makeMoonTexture()
    const moon=new THREE.Mesh(new THREE.SphereGeometry(2.05,64,48),new THREE.MeshStandardMaterial({color:'#d4d0c6',roughness:1,map:texture??undefined}))
    group.add(moon)
    const light=new THREE.DirectionalLight('#fff0d4',2.2)
    light.position.set(-4,3,5)
    group.add(light)
  } else if(targetId==='saturn'){
    const planet=new THREE.Mesh(new THREE.SphereGeometry(1.55,64,48),new THREE.MeshStandardMaterial({color:'#d6bd91',roughness:0.92}))
    group.add(planet)
    const ring=new THREE.Mesh(new THREE.RingGeometry(1.95,3.25,128),new THREE.MeshStandardMaterial({color:'#d9c8a8',side:THREE.DoubleSide,transparent:true,opacity:0.78,roughness:1}))
    ring.rotation.x=Math.PI/2.35
    group.add(ring)
    const inner=new THREE.Mesh(new THREE.RingGeometry(1.7,2.0,128),new THREE.MeshBasicMaterial({color:'#8e7a67',side:THREE.DoubleSide,transparent:true,opacity:0.6}))
    inner.rotation.copy(ring.rotation)
    group.add(inner)
    group.rotation.z=-0.22
  } else if(targetId==='pleiades') addPleiades(group)
  else if(targetId==='orion') addNebula(group)
  else if(targetId==='milky-way') { addGalaxy(group); group.rotation.x=0.82 }
  else if(targetId==='andromeda') { addGalaxy(group,true); group.rotation.x=0.52; group.rotation.z=0.28 }
  else {
    const halo=new THREE.Mesh(new THREE.SphereGeometry(1.8,48,32),new THREE.MeshBasicMaterial({color:'#c5b6a0',wireframe:true,transparent:true,opacity:0.08}))
    group.add(halo)
    const inner=new THREE.Mesh(new THREE.SphereGeometry(1.15,48,32),new THREE.MeshBasicMaterial({color:'#e5d6ba',transparent:true,opacity:0.16}))
    group.add(inner)
  }
  return group
}

export function TelescopeScene({ targetId }: Props) {
  const hostRef=useRef<HTMLDivElement>(null)
  const cameraRef=useRef<THREE.PerspectiveCamera|null>(null)
  useEffect(()=>{
    const host=hostRef.current
    if(!host) return
    let renderer: THREE.WebGLRenderer
    try {
      renderer=new THREE.WebGLRenderer({alpha:true,antialias:window.innerWidth>700,powerPreference:'low-power'})
    } catch {
      host.dataset.webgl='unavailable'
      return
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.5))
    renderer.setClearColor(0x000000,0)
    renderer.outputColorSpace=THREE.SRGBColorSpace
    renderer.toneMapping=THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure=1.15
    host.appendChild(renderer.domElement)

    const scene=new THREE.Scene()
    const camera=new THREE.PerspectiveCamera(42,1,0.1,100)
    camera.position.set(0,0,10)
    cameraRef.current=camera
    scene.add(new THREE.AmbientLight('#b7c9e8',0.85))
    addBackgroundStars(scene)
    const target=buildTarget(targetId)
    scene.add(target)

    let width=host.clientWidth
    let height=host.clientHeight
    const resize=()=>{
      width=Math.max(1,host.clientWidth)
      height=Math.max(1,host.clientHeight)
      renderer.setSize(width,height,false)
      camera.aspect=width/height
      camera.updateProjectionMatrix()
    }
    const observer=new ResizeObserver(resize)
    observer.observe(host)
    resize()

    let raf=0
    let previous=0
    const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const animate=(time:number)=>{
      raf=requestAnimationFrame(animate)
      const delta=Math.min((time-previous)/1000,0.05)
      previous=time
      if(!reduceMotion){
        target.rotation.y+=delta*0.11
        target.rotation.x+=delta*0.025
      }
      renderer.render(scene,camera)
    }
    raf=requestAnimationFrame(animate)

    let dragging=false
    let lastX=0
    let lastY=0
    const down=(event:PointerEvent)=>{dragging=true;lastX=event.clientX;lastY=event.clientY;renderer.domElement.setPointerCapture(event.pointerId)}
    const move=(event:PointerEvent)=>{
      if(!dragging)return
      target.rotation.y+=(event.clientX-lastX)*0.008
      target.rotation.x+=(event.clientY-lastY)*0.008
      lastX=event.clientX;lastY=event.clientY
    }
    const up=()=>{dragging=false}
    const wheel=(event:WheelEvent)=>{event.preventDefault();camera.position.z=THREE.MathUtils.clamp(camera.position.z+event.deltaY*0.008,5,17)}
    renderer.domElement.addEventListener('pointerdown',down)
    renderer.domElement.addEventListener('pointermove',move)
    renderer.domElement.addEventListener('pointerup',up)
    renderer.domElement.addEventListener('pointercancel',up)
    renderer.domElement.addEventListener('wheel',wheel,{passive:false})
    return ()=>{
      cancelAnimationFrame(raf)
      observer.disconnect()
      renderer.domElement.removeEventListener('pointerdown',down)
      renderer.domElement.removeEventListener('pointermove',move)
      renderer.domElement.removeEventListener('pointerup',up)
      renderer.domElement.removeEventListener('pointercancel',up)
      renderer.domElement.removeEventListener('wheel',wheel)
      scene.traverse(object=>{
        if(object instanceof THREE.Mesh||object instanceof THREE.Points){
          object.geometry.dispose()
          const materials=Array.isArray(object.material)?object.material:[object.material]
          materials.forEach(material=>{
            if('map' in material && material.map instanceof THREE.Texture) material.map.dispose()
            material.dispose()
          })
        }
      })
      cameraRef.current=null
      renderer.dispose()
      renderer.domElement.remove()
    }
  },[targetId])

  const zoom=(amount:number)=>{ if(cameraRef.current) cameraRef.current.position.z=THREE.MathUtils.clamp(cameraRef.current.position.z+amount,5,17) }

  return (
    <div className="relative min-h-[250px] overflow-hidden rounded-2xl border border-[#a9b9d7]/20 bg-[radial-gradient(circle_at_50%_48%,#263b66_0%,#0b1730_48%,#050914_100%)]">
      <div ref={hostRef} role="img" aria-label={`Interactive illustrative 3D view of ${targetId}. Drag to rotate and use the zoom controls or scroll to zoom.`} className="absolute inset-0 touch-pan-y [&_canvas]:h-full [&_canvas]:w-full" />
      <div className="pointer-events-none absolute inset-4 rounded-full border border-[#d6c49f]/10" />
      <div className="absolute right-3 top-3 z-10 flex gap-1.5">
        <button type="button" aria-label="Zoom in" onClick={()=>zoom(-1.5)} className="grid size-9 place-items-center rounded-full border border-white/20 bg-[#050914]/75 text-lg text-[#f0dfc1] hover:border-[#d9bc8e]/70">+</button>
        <button type="button" aria-label="Zoom out" onClick={()=>zoom(1.5)} className="grid size-9 place-items-center rounded-full border border-white/20 bg-[#050914]/75 text-lg text-[#f0dfc1] hover:border-[#d9bc8e]/70">−</button>
      </div>
      <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
        <span className="rounded-full border border-white/15 bg-[#050914]/65 px-2.5 py-1 text-[9px] tracking-[.16em] text-[#c7d3e8]">DRAG TO ROTATE · SCROLL TO ZOOM</span>
        <span className="text-[9px] tracking-[.16em] text-[#b6c3d9]">ILLUSTRATIVE 3D MODEL</span>
      </div>
    </div>
  )
}
