import { useEffect, useRef, type RefObject } from 'react'
import { FINISH, PARK, type Content } from './defaults'
import { useMedia } from './storage'

export type Clock = { time: number; distance: number; moving: boolean; started: boolean; reduced: boolean; steering: number }
const clamp = (n: number) => Math.max(0, Math.min(1))
const ease = (n: number) => clamp(n) ** 2 * (3 - 2 * clamp(n))
export function speedAt(time: number) {
  if (time < 5) return ease(time / 5)
  if (time < PARK) return 1 - .38 * ease((time - 51) / 18) + .25 * ease((time - 78) / 12)
  return .87 * (1 - ease((time - PARK) / (FINISH - PARK)))
}
const fract = (n: number) => n - Math.floor(n)
const noise = (n: number) => fract(Math.sin(n * 78.233 + 14.7) * 43758.5453)

export function Windshield({ clock, content, scene, time, minimal, steering = 0 }: { clock: RefObject<Clock>; content: Content; scene: number; time: number; minimal: boolean; steering?: number }) {
  const frame = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const config = useRef({ rain: content.rain })
  config.current.rain = content.rain
  const city = useMedia(content.background)
  const vista = useMedia(content.overlook)
  const mountain = ease((time - 12) / 35)
  const pullOver = ease((time - PARK - 2) / 10)
  useEffect(() => {
    const el = canvas.current
    const outer = frame.current
    const ctx = el?.getContext('2d')
    if (!el || !ctx || !outer) return
    const styles = outer.style
    let w = 0, h = 0, raf = 0, previous = 0, previousDraw = 0, painted = ''
    const resize = new ResizeObserver(() => {
      const dpr = Math.min(devicePixelRatio, 1.5)
      w = outer.clientWidth; h = outer.clientHeight
      el.width = Math.round(w * dpr); el.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      painted = ''
    })
    resize.observe(outer)
    function render(now: number) {
      raf = requestAnimationFrame(render)
      const elapsed = previous ? Math.min((now - previous) / 1000, .06) : 0
      previous = now
      const { time, moving, started, reduced } = clock.current
      if (moving) clock.current.distance += elapsed * speedAt(time)
      if (now - previousDraw < 31 || !w || !h) return
      const quiet = reduced || (started && !moving && time < FINISH)
      const token = `${time}-${started}-${reduced}-${config.current.rain}-${Math.round(steering * 100)}`
      if (quiet && painted === token) return
      previousDraw = now; painted = token
      const travel = reduced ? time * .4 : clock.current.distance
      const turn = ease((time - PARK) / 8)
      const street = started ? ease(time / 4) * (1 - ease((time - 98) / 13)) : 0
      const dynamicBend = steering * w * .25
      let routeBend = 0
      const segment1 = ease(Math.max(0, Math.min(1, (travel - 8) / 6))) * .12
      const segment2 = ease(Math.max(0, Math.min(1, (travel - 22) / 8))) * -.15
      const segment3 = ease(Math.max(0, Math.min(1, (travel - 40) / 10))) * .18
      const segment4 = ease(Math.max(0, Math.min(1, (travel - 65) / 7))) * -.14
      const segment5 = ease(Math.max(0, Math.min(1, (travel - 82) / 9))) * .11
      routeBend = (segment1 + segment2 + segment3 + segment4 + segment5) * w
      const bend = (turn * .16) * w + dynamicBend + routeBend
      const speed = moving && !reduced ? speedAt(time) : 0
      const rumble = moving && !reduced ? Math.sin(travel * 40) * speed * 1.2 : 0
      styles.setProperty('--sway', `${moving && !reduced ? (Math.sin(travel * 5) + Math.cos(travel * 9) * .4 + steering * 3 + rumble) * .48 : 0}px`)
      styles.setProperty('--tilt', `${steering * 2.5}deg`)
      styles.setProperty('--shake', `${moving && !reduced ? rumble : 0}px`)
      ctx!.clearRect(0, 0, w, h)
      if (!started || reduced) return
      const horizon = .566 * h
      const dash = .83 * h
      const cx = w / 2
      const span = Math.max(w, 650)
      const roadTilt = steering * .08
      function point(x: number, t: number) {
        const roadWobble = steering * Math.sin(t * Math.PI * 2) * .15
        const tiltOffset = roadTilt * (t - .5) * w * .3
        return [cx + x * t * span + bend * (t - t * t * 2) + roadWobble * w * t + tiltOffset, horizon + (dash - horizon) * t]
      }
      const drawLine = (a: number[], b: number[], color: string, width: number) => {
        ctx!.beginPath(); ctx!.moveTo(a[0], a[1]); ctx!.lineTo(b[0], b[1]); ctx!.strokeStyle = color; ctx!.lineWidth = width; ctx!.stroke()
      }
      if (street > .005) {
        const road = ctx!.createLinearGradient(0, horizon, 0, dash)
        road.addColorStop(0, 'rgba(20,25,32,0)'); road.addColorStop(.65, `rgba(13,17,22,${street * .85})`); road.addColorStop(1, `rgba(19,22,28,${street * .94})`)
        ctx!.beginPath()
        for (let side = 0; side < 2; side++) for (let i = 0; i <= 16; i++) {
          const [x, y] = point(side ? .43 : -.43, (side ? 16 - i : i) / 16)
          if (!side && !i) ctx!.moveTo(x, y); else ctx!.lineTo(x, y)
        }
        ctx!.fillStyle = road; ctx!.fill()
        for (const side of [-1, 1]) for (let i = 1; i <= 16; i++) {
          drawLine(point(.31 * side, (i - 1) / 16), point(.31 * side, i / 16), `rgba(191,169,131,${street * i / 55})`, Math.max(.5, i / 13))
        }
        for (let i = 0; i < 19; i++) {
          const z = fract(i / 19 - travel * .19)
          const near = .055 / (.055 + z * 1.45)
          const far = .055 / (.055 + (z + .024) * 1.45)
          drawLine(point(0, far), point(0, near), `rgba(235,211,162,${street * Math.min(.82, near * 2) * clamp(z * 140)})`, .6 + near * 4)
        }
        const density = 1 - .9 * ease((time - 13) / 29)
        for (let i = 0; i < 11; i++) {
          if (noise(i + 41) > density) continue
          const z = fract(i / 11 - travel * .064)
          const p = .063 / (.063 + z * .75)
          const side = i % 2 ? 1 : -1
          const [x, y] = point(side * .42, p)
          const height = h * p * .39
          const lightX = x - side * height * .14
          const lightY = y - height
          const alpha = street * clamp(z * 20) * Math.min(1, p * 4)
          drawLine([x, y], [x, lightY + 3], `rgba(97,88,76,${alpha * .8})`, Math.max(.6, p * 3))
          drawLine([x, lightY + 3], [lightX, lightY], `rgba(128,104,76,${alpha * .7})`, Math.max(.6, p * 2.2))
          const radius = 6 + p * 63
          const glow = ctx!.createRadialGradient(lightX, lightY, 0, lightX, lightY, radius)
          glow.addColorStop(0, `rgba(255,218,157,${alpha * .76})`); glow.addColorStop(.22, `rgba(232,158,77,${alpha * .17})`); glow.addColorStop(1, 'rgba(232,158,77,0)')
          ctx!.fillStyle = glow; ctx!.fillRect(lightX - radius, lightY - radius, radius * 2, radius * 2)
          const reflection = ctx!.createRadialGradient(x, y + 4, 0, x, y + 4, 3 + p * 24)
          reflection.addColorStop(0, `rgba(229,151,68,${alpha * .38})`); reflection.addColorStop(1, 'rgba(229,151,68,0)')
          ctx!.fillStyle = reflection; ctx!.fillRect(x - 32, y - 29, 64, 65)
        }
        if (time < 28) for (let i = 0; i < 4; i++) {
          const travelPoint = fract(i * .29 + travel * .023)
          const [x, y] = point(.08 + i * .015, .07 - travelPoint * .056)
          const alpha = street * (1 - ease((time - 15) / 13))
          drawLine([x - 2, y], [x + 2, y], `rgba(240,119,94,${alpha * .56})`, 1.1)
        }
        for (let side of [-1, 1]) {
          for (let i = 0; i < 25; i++) {
            const z = fract(i * .13 + travel * .08)
            const p = .045 / (.045 + z * .9)
            const [x, y] = point(side * (.52 + noise(i + 500) * .2), p)
            const height = p * h * .55
            const alpha = street * clamp(z * 30) * Math.min(1, p * 5)
            ctx!.fillStyle = `rgba(25,35,30,${alpha})`
            ctx!.fillRect(x - 2 * p, y - height, 4 * p, height)
            ctx!.fillStyle = `rgba(35,50,40,${alpha * .6})`
            ctx!.fillRect(x - 8 * p, y - height * 1.3, 16 * p, height * .3)
          }
        }
        if (speed > .3 && !quiet) {
          for (let i = 0; i < Math.floor(speed * 12); i++) {
            const z = fract(noise(i + 600) + travel * .3)
            const x = noise(i + 650) * w + (Math.random() - .5) * 40 * speed
            const y = dash - z * (dash - horizon) * .7
            const blurAlpha = .08 * speed * Math.sin(z * Math.PI)
            drawLine([x, y], [x + (Math.random() - .5) * 60 * speed, y + 40 * speed], `rgba(200,210,230,${blurAlpha})`, 1 + speed)
          }
        }
        for (let side of [-1, 1]) {
          for (let i = 0; i < 12; i++) {
            const z = fract(i * .21 + travel * .11)
            const p = .05 / (.05 + z * .85)
            const [x, y] = point(side * .48, p)
            const alpha = street * clamp(z * 25) * Math.min(1, p * 4)
            drawLine([x, y], [x, y - p * h * .2], `rgba(140,130,120,${alpha * .5})`, 2 + p * 3)
          }
        }
        if (moving && !quiet) {
          for (let i = 0; i < 15; i++) {
            const z = fract(noise(i + 700) + travel * .4)
            const x = w * .5 + (Math.random() - .5) * w * .8
            const y = dash - z * (dash - horizon) * .3
            const dustAlpha = .06 * Math.sin(z * Math.PI)
            ctx!.fillStyle = `rgba(180,170,150,${dustAlpha})`
            ctx!.beginPath()
            ctx!.arc(x, y, 3 + Math.random() * 5, 0, Math.PI * 2)
            ctx!.fill()
          }
        }
      }
      const sky = ease((time - 20) / 21)
      const skyClock = quiet ? travel : now / 1000
      for (let i = 0; i < 80; i++) {
        const x = noise(i + 2) * w, y = noise(i + 68) * h * .49
        const twinkle = .33 + .25 * Math.sin(skyClock * (.55 + noise(i) * 2) + i * 1.5)
        const size = i % 5 === 0 ? 2.2 : i % 7 === 0 ? 1.7 : 1
        ctx!.fillStyle = `rgba(210,230,255,${sky * twinkle})`
        ctx!.fillRect(x, y, size, size)
      }
      for (let i = 0; i < 15; i++) {
        const x = noise(i + 100) * w, y = noise(i + 150) * h * .55
        const twinkle = .2 + .15 * Math.sin(skyClock * (.3 + noise(i) * 3) + i * 2)
        ctx!.fillStyle = `rgba(255,220,180,${sky * twinkle})`
        ctx!.beginPath()
        ctx!.arc(x, y, 1.2, 0, Math.PI * 2)
        ctx!.fill()
      }
      const shootingStar = fract(now / 8000)
      if (!quiet && shootingStar < .03) {
        const p = shootingStar / .03
        const x = w * (.6 + p * .3), y = h * (.15 + p * .12)
        drawLine([x, y], [x - w * .06, y - h * .035], `rgba(255,240,220,${Math.sin(p * Math.PI) * .9})`, 1.5)
      }
      const meteor = fract(now / 22000)
      if (!quiet && time >= FINISH && meteor < .048) {
        const p = meteor / .048
        const x = w * (.78 + p * .15), y = h * (.12 + p * .1)
        drawLine([x, y], [x - w * .047, y - h * .028], `rgba(207,227,248,${Math.sin(p * Math.PI) * .85})`, 1.3)
      }
      if (config.current.rain && time > 36 && time < 98) for (let i = 0; i < 60; i++) {
        const p = fract(noise(i + 113) + travel * (.018 + noise(i + 3) * .026))
        const x = noise(i + 19) * w + p * 20, y = p * dash
        drawLine([x, y], [x + 2, y + 10 + p * 10], `rgba(160,190,230,${Math.sin(p * Math.PI) * .3})`, .9)
      }
      if (!quiet && moving) {
        for (let i = 0; i < 8; i++) {
          const floatY = h * .85 + Math.sin(skyClock * 0.5 + i) * 20
          const floatX = w * (.1 + i * .12) + Math.cos(skyClock * 0.3 + i * 2) * 15
          ctx!.fillStyle = `rgba(180,200,230,${.1 + Math.sin(skyClock + i) * .05})`
          ctx!.beginPath()
          ctx!.arc(floatX, floatY, 2 + Math.sin(skyClock + i) * 1, 0, Math.PI * 2)
          ctx!.fill()
        }
        for (let i = 0; i < 12; i++) {
          const fireflyX = noise(i + 200) * w + Math.sin(skyClock * 1.2 + i * 3) * 30
          const fireflyY = h * (.35 + noise(i + 250) * .35) + Math.cos(skyClock * 0.8 + i) * 15
          const fireflyGlow = .25 + Math.sin(skyClock * 2 + i * 1.5) * .2
          const glow = ctx!.createRadialGradient(fireflyX, fireflyY, 0, fireflyX, fireflyY, 6)
          glow.addColorStop(0, `rgba(200,255,150,${fireflyGlow})`)
          glow.addColorStop(1, 'rgba(200,255,150,0)')
          ctx!.fillStyle = glow
          ctx!.fillRect(fireflyX - 8, fireflyY - 8, 16, 16)
        }
        const headlight = fract(now / 3500)
        if (headlight < .06) {
          const p = headlight / .06
          const headX = w * (.5 + Math.sin(travel * 2) * .4)
          const headY = horizon + p * (dash - horizon) * .6
          const headGlow = ctx!.createRadialGradient(headX, headY, 0, headX, headY, 40 + p * 80)
          headGlow.addColorStop(0, `rgba(255,250,230,${.15 * Math.sin(p * Math.PI)})`)
          headGlow.addColorStop(1, 'rgba(255,250,230,0)')
          ctx!.fillStyle = headGlow
          ctx!.fillRect(headX - 120, headY - 120, 240, 240)
        }
      }
      for (let i = 0; i < 25; i++) {
        const hazeX = noise(i + 300) * w
        const hazeY = horizon + noise(i + 350) * (h - horizon) * .4
        const hazeAlpha = .02 + Math.sin(skyClock * .2 + i) * .015
        ctx!.fillStyle = `rgba(160,180,210,${hazeAlpha})`
        ctx!.fillRect(hazeX, hazeY, 30 + noise(i * 2) * 50, 2)
      }
      const milestones = [
        { dist: 10, label: 'START', icon: '★' },
        { dist: 25, label: 'FIRST TURN', icon: '↱' },
        { dist: 45, label: 'HIGHWAY', icon: '🛣️' },
        { dist: 70, label: 'COAST', icon: '🌊' },
        { dist: 88, label: 'FINAL STRETCH', icon: '🏁' },
      ]
      for (const m of milestones) {
        const progress = ease(Math.max(0, Math.min(1, (travel - m.dist) / 2.5)))
        const fadeIn = ease(Math.max(0, Math.min(1, (travel - m.dist + 1) / 1.5)))
        const fadeOut = 1 - ease(Math.max(0, Math.min(1, (travel - m.dist - 3) / 2)))
        const alpha = fadeIn * fadeOut * street
        if (alpha > .02) {
          const [mx, my] = point(0, .92)
          ctx!.fillStyle = `rgba(236,206,155,${alpha * .9})`
          ctx!.font = 'bold 14px system-ui'
          ctx!.textAlign = 'center'
          ctx!.fillText(`${m.icon} ${m.label}`, mx, my - 40)
        }
      }
      const moonX = w * .82, moonY = h * .18
      const moonGlow = .6 + Math.sin(skyClock * .15) * .15
      const moonGlowGradient = ctx!.createRadialGradient(moonX, moonY, 0, moonX, moonY, 50)
      moonGlowGradient.addColorStop(0, `rgba(255,250,235,${moonGlow * .25})`)
      moonGlowGradient.addColorStop(.3, `rgba(220,230,255,${moonGlow * .1})`)
      moonGlowGradient.addColorStop(1, 'rgba(220,230,255,0)')
      ctx!.fillStyle = moonGlowGradient
      ctx!.fillRect(moonX - 60, moonY - 60, 120, 120)
      ctx!.fillStyle = `rgba(255,253,245,${moonGlow})`
      ctx!.beginPath()
      ctx!.arc(moonX, moonY, 12, 0, Math.PI * 2)
      ctx!.fill()
      for (let i = 0; i < 35; i++) {
        const cityX = noise(i + 400) * w
        const cityY = horizon * .92 + noise(i + 450) * 30
        const cityTwinkle = .3 + .4 * Math.sin(skyClock * (.8 + noise(i) * 2) + i * 2.5)
        const cityColor = i % 3 === 0 ? '255,210,150' : i % 5 === 0 ? '180,220,255' : '220,200,180'
        ctx!.fillStyle = `rgba(${cityColor},${cityTwinkle})`
        ctx!.fillRect(cityX, cityY, 1.5, 1.5)
      }
      if (!quiet && moving) {
        const dustCount = 15
        for (let i = 0; i < dustCount; i++) {
          const dustZ = fract(i / dustCount + travel * .3)
          const dustX = w * (.2 + noise(i + 500) * .6) + Math.sin(skyClock * 1.5 + i) * 10
          const dustY = dash - dustZ * (dash - horizon) * .3
          const dustAlpha = .08 * Math.sin(dustZ * Math.PI)
          ctx!.fillStyle = `rgba(200,210,220,${dustAlpha})`
          ctx!.beginPath()
          ctx!.arc(dustX, dustY, 1 + dustZ * 2, 0, Math.PI * 2)
          ctx!.fill()
        }
      }
    }
    raf = requestAnimationFrame(render)
    return () => { cancelAnimationFrame(raf); resize.disconnect() }
  }, [clock, steering])
  return <div ref={frame} className="absolute inset-0 isolate overflow-hidden bg-[#091322] [--sway:0px]" aria-hidden="true">
    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_58%,#2f4a6b_0%,#152542_35%,#0a1428_60%,#050810_85%)]" />
    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_40%,rgba(180,140,100,0.08)_0%,transparent_50%)]" />
    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_45%,rgba(120,160,200,0.06)_0%,transparent_50%)]" />
    <div className="absolute inset-0" style={{ transform: `translate3d(${minimal ? 0 : -pullOver * 2.4}%,var(--sway),0) scale(1.055)` }}>
      <Plate src={city || '/windshield.webp'} fallback="/windshield.webp" />
      <div className="absolute inset-0" style={{ opacity: mountain }}><Plate src="/mountain-pass.webp" fallback="/windshield.webp" /></div>
      <div className="absolute inset-0" style={{ opacity: pullOver }}><Plate src={vista || '/overlook.webp'} fallback="/overlook.webp" /></div>
    </div>
    <canvas ref={canvas} className={`absolute inset-0 size-full ${minimal ? 'invisible' : ''}`} />
    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_43%,transparent_15%,#03050c80_100%),linear-gradient(180deg,#03060e80_0%,#05091510_23%,#05091514_61%,transparent_74%,#05060b_100%)]" />
    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_82%_20%,rgba(255,250,230,0.07)_0%,transparent_40%)]" />
    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_18%_35%,rgba(210,180,150,0.05)_0%,transparent_45%)]" />
    <div className="absolute inset-x-0 bottom-0 h-[15%] bg-linear-to-t from-[#04050a] to-transparent" />
    {scene === 0 && <div className="pointer-events-none absolute inset-0 bg-[#03050a] animate-[reveal-glass_1.7s_ease-out_both]" />}
  </div>
}

function Plate({ src, fallback }: { src: string; fallback: string }) {
  return <img key={src} src={src} alt="" draggable={false} onError={event => {
    const img = event.currentTarget
    if (!img.src.endsWith(fallback)) img.src = fallback
    else img.style.visibility = 'hidden'
  }} className="absolute top-0 left-1/2 h-full w-full min-w-[660px] max-w-none -translate-x-1/2 object-fill" />
}