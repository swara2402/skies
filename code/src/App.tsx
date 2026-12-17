import { useEffect, useRef, useState, type ReactNode } from 'react'
import { defaults, FINISH, PARK, sceneAt, scenes, type Content, type Memory } from './defaults'
import { load, useMedia } from './storage'
import { Editor } from './Editor'
import { speedAt, Windshield, type Clock } from './Windshield'

const icons: Record<string, ReactNode> = {
  star: <><path d="M12 2c0 6-4 10-10 10 6 0 10 4 10 10 0-6 4-10 10-10-6 0-10-4-10-10Z"/><path d="M21 3v4m-2-2h4M4 18v4m-2-2h4"/></>,
  sound: <><path d="M4 9v6h4l5 4V5L8 9H4Z"/><path d="M16 9a4 4 0 0 1 0 6m2.5-8.5a7.8 7.8 0 0 1 0 11"/></>,
  muted: <><path d="M4 9v6h4l5 4V5L8 9H4Z"/><path d="m17 10 4 4m0-4-4 4"/></>,
  route: <><circle cx="5" cy="17" r="2"/><circle cx="19" cy="7" r="2"/><path d="M7 17h10a2.5 2.5 0 0 0 0-5H7a2.5 2.5 0 0 1 0-5h10"/></>,
  arrow: <path d="M3 12h17m-6-6 6 6-6 6"/>,
  down: <path d="m6 10 6 6 6-6"/>,
  mouse: <><rect x="6.5" y="3" width="11" height="18" rx="5.5"/><path d="M12 7v4"/></>,
  play: <path d="m8 5 12 7-12 7Z"/>,
  pause: <><path d="M9 5v14M15 5v14"/></>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
  next: <><path d="m5 6 10 6-10 6zM18 6v12"/></>,
  prev: <><path d="m19 6-10 6 10 6zM6 6v12"/></>,
  pin: <><path d="M19 10c0 5-7 10-7 10S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2"/></>,
  lock: <><rect x="6" y="10" width="12" height="10" rx="2"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/></>,
  memory: <><path d="M7 21V5l10-2v15l-10 3Z"/><path d="m10 10 4-.8m-4 4 4-.8"/></>,
}
function Icon({ name, size = 18 }: { name: string; size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round">{icons[name]}</svg>
}
const glass = 'inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-2.5 rounded-full border border-[#b6becf]/25 bg-[#080d17]/85 px-4 text-sm text-ivory transition-colors hover:border-gold/65 hover:bg-[#141925]'
const solid = 'inline-flex min-h-12 cursor-pointer items-center justify-center gap-5 rounded-full border border-[#ecce9b] bg-[#e9c791] px-6 text-sm font-bold text-[#271b13] shadow-[0_3px_32px_#e4a96332] transition-colors hover:bg-[#f4dcb5]'
type Panel = 'route' | 'editor' | 'radio' | 'memories' | 'memory' | 'reflection' | 'future' | 'letter' | 'star'
const starPoints = [[15, 26], [72, 22], [88, 34], [24, 48], [82, 49], [12, 59], [65, 37], [37, 26]]
const panelLabels: Partial<Record<Panel, string>> = { radio: 'CAR STEREO', editor: 'THIS BROWSER ONLY', letter: 'A LETTER FOR YOU', star: 'THINGS I REMEMBER' }

export default function App() {
  const [content, setContent] = useState(load)
  const [started, setStarted] = useState(false)
  const [moving, setMoving] = useState(false)
  const [time, setTime] = useState(0)
  const [panel, setPanel] = useState<Panel | null>(null)
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [staticDrive, setStaticDrive] = useState(false)
  const [memory, setMemory] = useState<Memory | null>(null)
  const [star, setStar] = useState<number | null>(null)
  const [hoverStar, setHoverStar] = useState<number | null>(null)
  const [trackIndex, setTrackIndex] = useState(0)
  const [ambientIndex, setAmbientIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [ambience, setAmbience] = useState(false)
  const [volume, setVolume] = useState(.7)
  const [muted, setMuted] = useState(false)
  const [audioError, setAudioError] = useState('')
  const [steering, setSteering] = useState(0)
  const player = useRef<HTMLAudioElement>(null)
  const atmosphere = useRef<HTMLAudioElement>(null)
  const main = useRef<HTMLElement>(null)
  const touch = useRef<number | null>(null)
  const keys = useRef<Set<string>>(new Set())
  const clock = useRef<Clock>({ time: 0, distance: 0, moving: false, started: false, reduced, steering: 0 })
  const scene = started ? sceneAt(time) : 0
  const step = scenes[scene]
  const parked = time >= FINISH
  const minimal = reduced || staticDrive
  const playlist = content.tracks.filter(t => t.kind !== 'Ambient')
  const ambientTracks = content.tracks.filter(t => t.kind === 'Ambient')
  const track = playlist[trackIndex] ?? playlist[0]
  const ambient = ambientTracks[ambientIndex] ?? ambientTracks[0]
  const trackUrl = useMedia(track?.media ?? '')
  const ambientUrl = useMedia(ambient?.media ?? '')
  clock.current = { ...clock.current, time, moving, started, reduced: minimal }

  useEffect(() => {
    const mq = matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(mq.matches)
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])
  useEffect(() => {
    if (!moving) return
    let last = performance.now()
    const timer = window.setInterval(() => {
      const now = performance.now()
      const delta = Math.min((now - last) / 1000, .25)
      last = now
      if (!document.hidden) setTime(value => Math.min(FINISH, value + delta))
    }, 100)
    return () => window.clearInterval(timer)
  }, [moving])
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') { keys.current.add('left') }
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { keys.current.add('right') }
    }
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') { keys.current.delete('left') }
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { keys.current.delete('right') }
    }
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    return () => { window.removeEventListener('keydown', handleKeyDown); window.removeEventListener('keyup', handleKeyUp) }
  }, [])
  useEffect(() => {
    const interval = setInterval(() => {
      setSteering(prev => {
        let target = 0
        if (keys.current.has('left')) target = -1
        if (keys.current.has('right')) target = 1
        const newSteering = prev + (target - prev) * .12
        clock.current.steering = newSteering
        return newSteering
      })
    }, 30)
    return () => clearInterval(interval)
  }, [])
  useEffect(() => { if (parked) setMoving(false) }, [parked])
  useEffect(() => {
    for (const element of [player.current, atmosphere.current]) if (element) { element.volume = volume; element.muted = muted }
  }, [volume, muted, trackUrl, ambientUrl])
  useEffect(() => { player.current?.pause(); setPlaying(false); setAudioError('') }, [track?.id])
  useEffect(() => { atmosphere.current?.pause(); setAmbience(false) }, [ambient?.id])

  function depart() {
    clock.current.distance = 0
    setTime(0); setStarted(true); setMoving(true); setPanel(null)
    main.current?.focus()
  }
  function destination() {
    if (!started) clock.current.distance = PARK * .8
    setStarted(true); setTime(minimal ? FINISH : PARK); setMoving(!minimal); setPanel(null)
  }
  function toggleDrive() {
    if (!started || parked) depart()
    else setMoving(value => !value)
  }
  function nudge(direction: number, amount: number) {
    if (!started) { if (direction > 0) depart(); return }
    if (parked && direction > 0) return
    setTime(value => Math.max(0, Math.min(minimal ? FINISH : FINISH - .15, value + direction * amount)))
    if (parked && direction < 0) setMoving(false)
  }
  function play(element: HTMLAudioElement | null, url: string, ambientMode = false) {
    if (!element || !url) return
    if (!element.paused) { element.pause(); return }
    setAudioError('')
    element.play().catch(() => setAudioError(ambientMode ? 'This ambient file could not be played.' : 'This recording could not be played. Try another file.'))
  }
  const marker = content.memories.length ? content.memories[Math.min(content.memories.length - 1, Math.max(0, Math.floor((time - 15) / 19 * content.memories.length)))] : undefined
  const activeStar = star ?? hoverStar

  return <main ref={main} tabIndex={-1} aria-label="Somewhere Under the Same Stars" data-scene={scene}
    className="relative isolate h-dvh min-h-[280px] w-full overflow-hidden bg-[#070b18] text-ivory outline-none"
    onWheel={e => { if (!panel && Math.abs(e.deltaY) > 5) nudge(Math.sign(e.deltaY), Math.min(2.6, Math.abs(e.deltaY) / 44)) }}
    onTouchStart={e => { touch.current = panel ? null : e.touches[0].clientY }}
    onTouchEnd={e => { if (touch.current === null || panel) return; const delta = touch.current - e.changedTouches[0].clientY; if (Math.abs(delta) > 32) nudge(Math.sign(delta), Math.min(9, Math.abs(delta) / 18)); touch.current = null }}
    onTouchCancel={() => { touch.current = null }}
    onKeyDown={e => {
      if (panel || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || (e.target instanceof HTMLElement && e.target.closest('button,a,input,select,textarea'))) return
      if (e.key === ' ') { e.preventDefault(); toggleDrive() }
      if (['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) { e.preventDefault(); nudge(e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1, 5) }
    }}>
    <Windshield clock={clock} content={content} scene={scene} time={time} minimal={minimal} steering={steering} />
    {started && !minimal && <div className="absolute bottom-8 left-1/2 z-20 -translate-x-1/2">
      <div className="flex items-center gap-5">
        <div className="relative size-20 rounded-full border-2 border-gold/30 bg-[#080c16]/60 backdrop-blur-sm">
          <div className="absolute inset-2 rounded-full border border-gold/20" style={{ transform: `rotate(${steering * 35}deg)` }}>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-gold/60" />
            <div className="absolute top-1 left-1/2 -translate-x-1/2 w-1 h-5 bg-gold/40 rounded-full" />
            <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-5 bg-gold/40 rounded-full" />
          </div>
        </div>
        <div className="flex flex-col gap-1">
          <p className="text-xs text-gold font-bold tracking-wider">ROUTE PROGRESS</p>
          <div className="w-44 h-2 rounded-full bg-[#080c16]/60 border border-gold/20 overflow-hidden">
            <div className="h-full bg-gradient-to-r from-gold/80 to-gold rounded-full transition-all duration-300" style={{ width: `${Math.min(100, (time / FINISH) * 100)}%` }} />
          </div>
          <div className="flex justify-between text-[10px] text-mist">
            <span>★ Start</span>
            <span>🏁 End</span>
          </div>
        </div>
        <div className="flex flex-col items-center">
          <p className="text-[10px] text-mist">SPEED</p>
          <p className="text-xl font-bold text-gold tabular-nums">{moving ? Math.round(clock.current.distance * 8 + 30) : 0}</p>
          <p className="text-[9px] text-mist">MPH</p>
        </div>
      </div>
      <p className="text-center text-xs text-mist mt-2">← A / D → STEER • SPACE = PAUSE</p>
    </div>}
    <header className="absolute inset-x-0 top-0 z-20 flex items-center justify-between gap-3 px-4 pt-4 sm:px-9 sm:pt-7 lg:px-12">
      <div className="flex items-center gap-3">
        <div className="grid size-11 shrink-0 place-items-center rounded-full border border-gold/45 bg-[#080c16]/80 text-gold"><Icon name="star" size={22} /></div>
        <div><p className="text-sm font-bold tracking-[.21em]">THE LONG WAY</p><p className="hidden text-sm text-mist min-[390px]:block">A midnight drive</p></div>
      </div>
      <div className="flex shrink-0 gap-2 sm:gap-3">
        <button className={`${glass} px-0 sm:px-4`} aria-label="Car radio" onClick={() => setPanel('radio')}><Icon name={muted ? 'muted' : 'sound'} /><span className="hidden sm:inline">Radio</span></button>
        <button className={`${glass} px-0 sm:px-4`} aria-label="Route options" onClick={() => setPanel('route')}><Icon name="route" /><span className="hidden sm:inline">Route</span></button>
      </div>
    </header>

    {scene === 0 ? <section className="pointer-events-none absolute inset-x-0 top-[13%] bottom-[18%] z-10 flex items-center justify-center px-4 text-center sm:top-[11%] sm:bottom-[17%]">
      <div className="motion-safe:animate-[arrive_1.25s_.28s_both]">
        <div className="mx-auto mb-3 flex items-center justify-center gap-3 text-gold sm:mb-5 [@media(max-height:540px)]:mb-1"><span className="h-px w-9 bg-linear-to-l from-gold/65 to-transparent" /><Icon name="star" size={23} /><span className="h-px w-9 bg-linear-to-r from-gold/65 to-transparent" /></div>
        <p className="mb-3 text-sm font-semibold tracking-[.32em] text-gold [@media(max-height:540px)]:mb-1">A DRIVE FOR TWO</p>
        <h1 className="font-display text-[clamp(3rem,8vw,8.6rem)] leading-[.82] font-medium tracking-[-.041em] [text-shadow:0_5px_34px_#04060d] [@media(max-height:640px)]:text-[clamp(2.4rem,9.5vh,5.8rem)]">
          Somewhere Under<br />{' '}<em className="font-medium text-[#edd6b3]">the Same Stars</em>
        </h1>
        <p className="mx-auto mt-5 max-w-lg text-[15px] font-medium text-ivory [text-shadow:0_2px_12px_#000,0_2px_6px_#000] sm:mt-7 sm:text-base [@media(max-height:540px)]:mt-2">{content.opening || defaults.opening}</p>
        <button className={`${solid} pointer-events-auto mt-6 sm:mt-8 [@media(max-height:540px)]:mt-3`} onClick={depart}>Begin the drive <Icon name="arrow" /></button>
      </div>
    </section> : <>
      {scene === 3 && content.stars.length > 0 && <div className="absolute inset-0 z-10">
        <svg className="pointer-events-none absolute inset-0 size-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {activeStar !== null && starPoints.slice(0, Math.min(8, content.stars.length)).map(([x, y], index) => index === activeStar || Math.abs(activeStar - index) > 2 ? null : <line key={index} x1={starPoints[activeStar][0]} y1={starPoints[activeStar][1]} x2={x} y2={y} stroke="#c5d5f0" vectorEffect="non-scaling-stroke" opacity=".58" />)}
        </svg>
        {content.stars.slice(0, 8).map((item, index) => <button key={item.id} style={{ left: `${starPoints[index][0]}%`, top: `${starPoints[index][1]}%` }} className="absolute grid size-11 -translate-x-1/2 -translate-y-1/2 cursor-pointer place-items-center rounded-full text-gold hover:text-white focus-visible:text-white" aria-label={item.title || 'Read star message'} onFocus={() => setHoverStar(index)} onBlur={() => setHoverStar(null)} onMouseEnter={() => setHoverStar(index)} onMouseLeave={() => setHoverStar(null)} onClick={() => { setStar(index); setPanel('star') }}><span className="rounded-full bg-[#111b36]/80 p-1 shadow-[0_0_17px_#d9b8849c]"><Icon name="star" size={16} /></span></button>)}
      </div>}
      <section key={scene} className={`pointer-events-none absolute inset-x-5 z-10 mx-auto max-w-2xl text-center [text-shadow:0_2px_10px_#000,0_2px_25px_#000] motion-safe:animate-[arrive_1s_both] ${scene === 3 ? 'top-[58%] [@media(max-height:540px)]:top-[47%]' : 'top-[24%] sm:top-[25%] [@media(max-height:540px)]:top-[23%]'}`}>
        <p className="mb-2 text-sm font-bold tracking-[.28em] text-gold">{scene === 7 ? 'WE’RE HERE' : scene === 6 ? 'TAKING THE TURN' : 'THE LONG WAY'}</p>
        <h1 className="font-display text-[clamp(3rem,6vw,6.6rem)] leading-[.88] text-ivory [@media(max-height:540px)]:text-[clamp(2.3rem,9vh,4.3rem)]">{step.name}</h1>
        {scene === 1 && <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-ivory">{content.city}</p>}
        {scene === 2 && marker && <button className={`${glass} pointer-events-auto mt-6 [@media(max-height:540px)]:mt-2`} onClick={() => { setMemory(marker); setPanel('memory') }}><Icon name="memory" />{marker.title || 'A roadside memory'}</button>}
        {scene === 3 && <button className={`${glass} pointer-events-auto mt-4 [@media(max-height:540px)]:mt-1`} onClick={() => { setStar(null); setPanel('star') }}>Find a constellation <Icon name="star" size={15} /></button>}
        {(scene === 4 || scene === 5) && <button className={`${glass} pointer-events-auto mt-6 [@media(max-height:540px)]:mt-2`} onClick={() => setPanel(scene === 4 ? 'reflection' : 'future')}>{scene === 4 ? 'A quiet reflection' : 'A thought for the road'} <Icon name="arrow" /></button>}
        {scene === 6 && <p className="mt-4 text-base text-ivory">Look how clear the sky is here.</p>}
        {scene === 7 && <div className="mt-5 [@media(max-height:540px)]:mt-2"><p className="mb-5 text-base text-ivory [@media(max-height:540px)]:mb-2">There’s no hurry now.</p><button className={`${solid} pointer-events-auto`} onClick={() => setPanel('letter')}>Read the letter <Icon name="arrow" /></button></div>}
      </section>
    </>}

    <footer className="absolute inset-x-0 bottom-0 z-20 px-4 pb-3 sm:px-9 sm:pb-5 lg:px-12">
      {!started && <div className="pointer-events-none mb-3 flex flex-col items-center gap-1 text-sm text-mist sm:mb-6 [@media(max-height:540px)]:hidden"><Icon name="mouse" size={17} /><span className="hidden sm:inline">Scroll or use the arrow keys to travel</span><span className="sm:hidden">Swipe to travel</span></div>}
      <div className="flex items-center justify-between gap-3 border-t border-[#c0c8d9]/20 pt-2 sm:pt-3">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <span className={`shrink-0 rounded-full ${parked ? 'bg-[#a7afbd]' : 'bg-gold shadow-[0_0_9px_#edb968]'} size-1.5 ${scene === 6 && moving && !minimal ? 'animate-[indicator_1.15s_infinite]' : ''}`} />
          <div><p className="text-sm font-bold tracking-[.12em] text-gold">{!started ? 'ENGINE IDLE' : parked ? 'ENGINE OFF' : moving ? scene === 6 ? 'PARKING' : 'ON THE ROAD' : 'DRIVE PAUSED'}</p><p className="truncate text-sm text-mist">{step.region}</p></div>
        </div>
        {started && <button className={`${glass} shrink-0 px-3 sm:px-4`} aria-label={parked ? 'Replay drive' : moving ? 'Pause drive' : 'Resume drive'} onClick={toggleDrive}><Icon name={moving ? 'pause' : 'play'} size={16} /><span className="hidden sm:inline">{parked ? 'Replay' : moving ? 'Pause' : 'Resume'}</span></button>}
        <div className="flex shrink-0 items-center gap-2 text-sm text-mist"><Icon name={started ? 'pin' : 'star'} size={16} /><span className="hidden min-[420px]:inline">{started ? (parked ? 'At the viewpoint' : moving ? `${Math.round(speedAt(time) * 62)} km/h` : 'On hold') : 'LOCAL TIME · MIDNIGHT'}</span><span className="min-[420px]:hidden">{started ? (moving ? `${Math.round(speedAt(time) * 62)} km/h` : 'Still') : 'MIDNIGHT'}</span></div>
      </div>
    </footer>

    <audio ref={player} src={trackUrl || undefined} preload="none" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} onError={() => { if (trackUrl) setAudioError('The recording is unavailable or unsupported on this device.') }} />
    <audio ref={atmosphere} src={ambientUrl || undefined} preload="none" loop onPlay={() => setAmbience(true)} onPause={() => setAmbience(false)} onError={() => { if (ambientUrl) setAudioError('The ambient recording is unavailable or unsupported on this device.') }} />
    {panel && <Dialog title={{ route: 'The route', editor: 'Private studio', radio: 'Midnight radio', memories: 'Roadside memories', memory: memory?.title || 'A roadside memory', reflection: 'The quiet stretch', future: 'Roads we could take', letter: 'Somewhere Under the Same Stars', star: star === null ? 'Find a constellation' : content.stars[star]?.title || 'A constellation' }[panel]} label={panel === 'memory' ? memory?.date || 'A PASSING MEMORY' : panelLabels[panel] || 'THE LONG WAY'}
      onClose={() => { setPanel(null); setStar(null); setHoverStar(null) }} fallback={main.current} wide={panel === 'editor'}>
      {panel === 'route' && <div className="grid gap-2">
        <p className="mb-2 text-sm leading-relaxed text-mist">Scroll, swipe, or use the arrow keys to move along the road. Space pauses or resumes the drive when focus is on the windshield.</p>
        <button className={glass} onClick={depart}>{started ? 'Start the drive again' : 'Begin the drive'}</button>
        {!parked && <button className={glass} onClick={destination}>Go to the viewpoint</button>}
        {parked && <button className={glass} onClick={() => setPanel('letter')}>Read the final letter</button>}
        <button className={glass} onClick={() => setPanel('memories')}>Browse roadside memories</button>
        <button className={glass} onClick={() => setPanel('reflection')}>Read the quiet reflection</button>
        <button className={glass} onClick={() => setPanel('future')}>Read Roads We Could Take</button>
        <button className={glass} onClick={() => { setStar(null); setPanel('star') }}>Explore constellations</button>
        <label className="flex min-h-11 items-center gap-3 text-sm"><input className="size-5 accent-gold" type="checkbox" checked={minimal} disabled={reduced} onChange={e => setStaticDrive(e.target.checked)} />{reduced ? 'Reduced motion is set by your device' : 'Keep scenery still'}</label>
        <button className="flex min-h-11 cursor-pointer items-center justify-center gap-2 border-t border-white/15 text-sm text-mist hover:text-ivory" onClick={() => { setMoving(false); setPanel('editor') }}><Icon name="lock" size={15} /> Owner studio</button>
      </div>}
      {panel === 'editor' && <Editor content={content} onSave={setContent} />}
      {panel === 'memories' && <div className="grid gap-2">{content.memories.length ? content.memories.map(item => <button key={item.id} className={glass} onClick={() => { setMemory(item); setPanel('memory') }}>{item.title || 'Untitled memory'}{item.date && <span className="text-mist"> · {item.date}</span>}</button>) : <p>No memories have been added.</p>}</div>}
      {panel === 'memory' && memory && <><MemoryPhoto id={memory.media} /><Writing text={memory.message} /><div className="mt-5"><Writing text={memory.detail} /></div><button className={`${glass} mt-6`} onClick={() => setPanel('memories')}>Other memories</button></>}
      {panel === 'star' && (star === null ? <div className="grid gap-2">{content.stars.length ? content.stars.map((item, index) => <button key={item.id} className={glass} onClick={() => setStar(index)}><Icon name="star" size={15} />{item.title || 'Unnamed constellation'}</button>) : <p>No constellations have been added.</p>}</div> : <><Writing text={content.stars[star]?.message} /><button className={`${glass} mt-6`} onClick={() => setStar(null)}>Other constellations</button></>)}
      {panel === 'reflection' && <Writing text={content.reflections} />}
      {panel === 'future' && <Writing text={content.future} />}
      {panel === 'letter' && <><Writing text={content.letter} /><p className="mt-6 font-display text-3xl italic text-gold">{content.signature}</p></>}
      {['reflection', 'future'].includes(panel) && started && !parked && <button className={`${glass} mt-6`} onClick={toggleDrive}><Icon name={moving ? 'pause' : 'play'} />{moving ? 'Pause the drive' : 'Resume the drive'}</button>}
      {panel === 'radio' && <div className="grid gap-4">
        <div className={`rounded-lg border border-gold/30 bg-[#0a0a0b] p-4 ${playing ? 'shadow-[0_0_24px_#e2a45b24]' : ''}`}>
          <p className="font-mono text-sm tracking-[.15em] text-gold">{track ? track.title || 'Untitled recording' : 'NO RECORDING LOADED'}</p>
          <p className="mt-1 text-sm text-mist">{track ? `${track.kind}${track.artist ? ` · ${track.artist}` : ''}` : 'You can stay with the quiet, or add your own audio in the owner studio.'}</p>
        </div>
        <div className="flex justify-center gap-2">
          <button className={glass} disabled={playlist.length < 2} aria-label="Previous track" onClick={() => setTrackIndex(Math.max(0, (playlist.indexOf(track) - 1 + playlist.length) % playlist.length))}><Icon name="prev" /></button>
          <button className={glass} disabled={!trackUrl} aria-label={playing ? 'Pause recording' : 'Play recording'} onClick={() => play(player.current, trackUrl)}><Icon name={playing ? 'pause' : 'play'} /></button>
          <button className={glass} disabled={playlist.length < 2} aria-label="Next track" onClick={() => setTrackIndex((playlist.indexOf(track) + 1) % playlist.length)}><Icon name="next" /></button>
          <button className={glass} aria-label="Mute audio" aria-pressed={muted} onClick={() => setMuted(v => !v)}><Icon name={muted ? 'muted' : 'sound'} /></button>
        </div>
        {playlist.length > 1 && <label className="grid gap-1 text-sm">Playlist<select className="min-h-11 rounded border border-white/25 bg-[#101725] px-3" value={playlist.indexOf(track)} onChange={e => setTrackIndex(Number(e.target.value))}>{playlist.map((item, i) => <option key={item.id} value={i}>{item.title || 'Untitled recording'}</option>)}</select></label>}
        <label className="flex min-h-11 items-center gap-4 text-sm">Volume <input className="min-h-11 min-w-0 flex-1 accent-gold" type="range" min="0" max="1" step=".01" value={volume} onChange={e => setVolume(Number(e.target.value))} /><span>{Math.round(volume * 100)}%</span></label>
        {ambientTracks.length > 1 && <label className="grid gap-1 text-sm">Ambient track<select className="min-h-11 rounded border border-white/25 bg-[#101725] px-3" value={ambientTracks.indexOf(ambient)} onChange={e => setAmbientIndex(Number(e.target.value))}>{ambientTracks.map((item, index) => <option key={item.id} value={index}>{item.title || 'Untitled ambience'}</option>)}</select></label>}
        {ambient && <button className={glass} disabled={!ambientUrl} aria-pressed={ambience} onClick={() => play(atmosphere.current, ambientUrl, true)}>{ambience ? 'Stop ambient audio' : 'Play ambient audio'}</button>}
        {(audioError || (track && !trackUrl) || (ambient && !ambientUrl)) && <p role="status" className="text-sm text-gold">{audioError || 'An audio file is missing or still loading.'}</p>}
      </div>}
    </Dialog>}
  </main>
}

function MemoryPhoto({ id }: { id: string }) {
  const url = useMedia(id)
  const [broken, setBroken] = useState(false)
  useEffect(() => { setBroken(false) }, [url])
  return url && !broken ? <img src={url} loading="lazy" alt="Owner’s photograph for this memory" onError={() => setBroken(true)} className="mb-5 max-h-72 w-full rounded-md border border-white/15 bg-[#080c14] object-contain" /> : id ? <p className="mb-4 text-sm text-mist">The photograph isn’t available on this device.</p> : null
}
function Writing({ text = '' }: { text?: string }) {
  return <p className="whitespace-pre-wrap font-display text-[clamp(1.35rem,3vw,1.85rem)] leading-[1.36] text-ivory">{text}</p>
}
function Dialog({ title, label, children, onClose, fallback, wide }: { title: string; label: string; children: ReactNode; onClose: () => void; fallback: HTMLElement | null; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    const dialog = ref.current
    const origin = document.activeElement
    dialog?.showModal()
    return () => {
      dialog?.close()
      if (origin instanceof HTMLElement && origin.isConnected) origin.focus()
      else fallback?.focus()
    }
  }, [fallback])
  useEffect(() => { titleRef.current?.focus(); ref.current?.scrollTo(0, 0) }, [title])
  return <dialog ref={ref} aria-labelledby="dialog-title" onCancel={e => { e.preventDefault(); onClose() }} onClick={e => { if (e.target === ref.current) { const bounds = ref.current.getBoundingClientRect(); if (e.clientX < bounds.left || e.clientX > bounds.right || e.clientY < bounds.top || e.clientY > bounds.bottom) onClose() } }}
    className={`fixed inset-0 z-50 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] ${wide ? 'max-w-3xl' : 'max-w-xl'} overflow-auto overscroll-contain rounded-2xl border border-[#cec2aa]/25 bg-[#0c1424] p-5 text-ivory shadow-2xl backdrop:bg-[#03050c]/60 sm:p-8 motion-safe:animate-[arrive_.3s_both]`}>
    <div className="mb-5 flex items-start justify-between gap-3">
      <div className="min-w-0"><p className="mb-2 text-sm font-bold tracking-[.2em] text-gold">{label}</p><h2 ref={titleRef} tabIndex={-1} id="dialog-title" className="font-display text-4xl leading-[.95] wrap-break-word outline-none sm:text-5xl">{title}</h2></div>
      <button className={`${glass} shrink-0 px-0`} aria-label="Close" onClick={onClose}><Icon name="close" /></button>
    </div>
    {children}
  </dialog>
}