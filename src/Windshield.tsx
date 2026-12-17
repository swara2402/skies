import { useEffect, useRef, type RefObject } from 'react'
import { FINISH, PARK, type Content } from './defaults'
import { useMedia } from './storage'

export type Clock = { time: number; distance: number; moving: boolean; started: boolean; reduced: boolean }
const clamp = (n: number) => Math.max(0, Math.min(n, 1))
const ease = (n: number) => clamp(n) ** 2 * (3 - 2 * clamp(n))
export function speedAt(time: number) {
  if (time < 5) return ease(time / 5)
  if (time < PARK) return 1 - .38 * ease((time - 51) / 18) + .25 * ease((time - 78) / 12)
  return .87 * (1 - ease((time - PARK) / (FINISH - PARK)))
}
const fract = (n: number) => n - Math.floor(n)
const noise = (n: number) => fract(Math.sin(n * 78.233 + 14.7) * 43758.5453)

export function Windshield({ clock, content, scene, time, minimal }: { clock: RefObject<Clock>; content: Content; scene: number; time: number; minimal: boolean }) {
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
      const token = `${time}-${started}-${reduced}-${config.current.rain}`
      if (quiet && painted === token) return
      previousDraw = now; painted = token
      const travel = reduced ? time * .4 : clock.current.distance
      const turn = ease((time - PARK) / 8)
      const street = started ? ease(time / 4) * (1 - ease((time - 98) / 13)) : 0
      const bend = (ease((time - 77) / 15) * .07 + turn * .16) * w
      styles.setProperty('--sway', `${moving && !reduced ? (Math.sin(travel * 5) + Math.cos(travel * 9) * .4) * .48 : 0}px`)
      ctx!.clearRect(0, 0, w, h)
      if (!started || reduced) return
      const horizon = .566 * h
      const dash = .83 * h
      const cx = w / 2
      const span = Math.max(w, 650)
      function point(x: number, t: number) {
        return [cx + x * t * span + bend * (t - t * t * 2), horizon + (dash - horizon) * t]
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
      }
      const sky = ease((time - 20) / 21)
      const skyClock = quiet ? travel : now / 1000
      for (let i = 0; i < 54; i++) {
        const x = noise(i + 2) * w, y = noise(i + 68) * h * .49
        ctx!.fillStyle = `rgba(195,212,247,${sky * (.33 + .19 * Math.sin(skyClock * (.55 + noise(i)) + i))})`
        ctx!.fillRect(x, y, i % 7 === 0 ? 1.7 : 1, i % 7 === 0 ? 1.7 : 1)
      }
      const meteor = fract(now / 22000)
      if (!quiet && time >= FINISH && meteor < .048) {
        const p = meteor / .048
        const x = w * (.78 + p * .15), y = h * (.12 + p * .1)
        drawLine([x, y], [x - w * .047, y - h * .028], `rgba(207,227,248,${Math.sin(p * Math.PI) * .85})`, 1.3)
      }
      if (config.current.rain && time > 36 && time < 98) for (let i = 0; i < 43; i++) {
        const p = fract(noise(i + 113) + travel * (.018 + noise(i + 3) * .026))
        const x = noise(i + 19) * w + p * 16, y = p * dash
        drawLine([x, y], [x + 1.5, y + 7 + p * 8], `rgba(146,173,204,${Math.sin(p * Math.PI) * .23})`, .8)
      }
    }
    raf = requestAnimationFrame(render)
    return () => { cancelAnimationFrame(raf); resize.disconnect() }
  }, [clock])
  return <div ref={frame} className="absolute inset-0 isolate overflow-hidden bg-[#091322] [--sway:0px]" aria-hidden="true">
    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_58%,#263950_0%,#0c172b_39%,#060a15_75%)]" />
    <div className="absolute inset-0" style={{ transform: `translate3d(${minimal ? 0 : -pullOver * 2.4}%,var(--sway),0) scale(1.055)` }}>
      <Plate src={city || '/windshield.webp'} fallback="/windshield.webp" />
      <div className="absolute inset-0" style={{ opacity: mountain }}><Plate src="/mountain-pass.webp" fallback="/windshield.webp" /></div>
      <div className="absolute inset-0" style={{ opacity: pullOver }}><Plate src={vista || '/overlook.webp'} fallback="/overlook.webp" /></div>
    </div>
    <canvas ref={canvas} className={`absolute inset-0 size-full ${minimal ? 'invisible' : ''}`} />
    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_43%,transparent_15%,#03050c80_100%),linear-gradient(180deg,#03060e80_0%,#05091510_23%,#05091514_61%,transparent_74%,#05060b_100%)]" />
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