import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { defaults, type Memory } from './defaults'
import { load, save, useMedia } from './storage'
import { Observatory } from './astronomy/Observatory'
import { AstralRealm } from './astronomy/AstralRealm'
import { MountainSanctuary } from './astronomy/MountainSanctuary'
import { HiddenWorlds } from './portals/HiddenWorlds'
import { CelestialScene } from './chapters/CelestialScene'
import { Editor } from './Editor'
import {
  DrivingExperience,
  type DrivingHUDState,
  type DrivingHandle,
} from './driving/DrivingExperience'
import { MobileControls } from './driving/ui/MobileControls'
import type { MilestoneDef } from './driving/data/milestoneConfig'
import { clearProgress, loadProgress, saveProgress } from './driving/storage/progressStorage'

const icons: Record<string, ReactNode> = {
  star: <><path d="M12 2c0 6-4 10-10 10 6 0 10 4 10 10 0-6 4-10 10-10-6 0-10-4-10-10Z"/><path d="M21 3v4m-2-2h4M4 18v4m-2-2h4"/></>,
  sound: <><path d="M4 9v6h4l5 4V5L8 9H4Z"/><path d="M16 9a4 4 0 0 1 0 6m2.5-8.5a7.8 7.8 0 0 1 0 11"/></>,
  muted: <><path d="M4 9v6h4l5 4V5L8 9H4Z"/><path d="m17 10 4 4m0-4-4 4"/></>,
  route: <><circle cx="5" cy="17" r="2"/><circle cx="19" cy="7" r="2"/><path d="M7 17h10a2.5 2.5 0 0 0 0-5H7a2.5 2.5 0 0 1 0-5h10"/></>,
  arrow: <path d="M3 12h17m-6-6 6 6-6 6"/>,
  play: <path d="m8 5 12 7-12 7Z"/>,
  pause: <><path d="M9 5v14M15 5v14"/></>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
  next: <><path d="m5 6 10 6-10 6zM18 6v12"/></>,
  prev: <><path d="m19 6-10 6 10 6zM6 6v12"/></>,
  pin: <><path d="M19 10c0 5-7 10-7 10S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2"/></>,
  lock: <><rect x="6" y="10" width="12" height="10" rx="2"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/></>,
  memory: <><path d="M7 21V5l10-2v15l-10 3Z"/><path d="m10 10 4-.8m-4 4 4-.8"/></>,
  light: <><path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.3h6c0-1 .4-1.8 1-2.3A7 7 0 0 0 12 2Z"/></>,
}

function Icon({ name, size = 18 }: { name: string; size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round">
      {icons[name]}
    </svg>
  )
}

const glass = 'inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-2.5 rounded-full border border-[#b6becf]/25 bg-[#080d17]/85 px-4 text-sm text-ivory transition-colors hover:border-gold/65 hover:bg-[#141925]'
const solid = 'inline-flex min-h-12 cursor-pointer items-center justify-center gap-4 rounded-full border border-[#ecce9b] bg-[#e9c791] px-6 text-sm font-bold text-[#271b13] shadow-[0_3px_32px_#e4a96332] transition-colors hover:bg-[#f4dcb5]'

type Panel = 'route' | 'pause' | 'editor' | 'radio' | 'memories' | 'memory' | 'city' | 'reflection' | 'accountability' | 'future' | 'letter' | 'star' | 'side_memory' | 'aurora' | 'moon' | 'eclipse' | 'wishes' | 'possibility'

const panelLabels: Partial<Record<Panel, string>> = {
  radio: 'CAR STEREO',
  pause: 'DRIVE PAUSED',
  editor: 'THIS BROWSER ONLY',
  letter: 'A LETTER FOR YOU',
  star: 'LITTLE THINGS ABOUT YOU',
  side_memory: 'THE HARBOR DETOUR',
  city: 'THE CITY · SHARED MOMENTS',
  accountability: 'THE FOREST · WHAT I UNDERSTAND NOW',
  aurora: 'CONSTELLATIONS · UNDER THE AURORA',
  moon: 'MOONLIGHT · THE WAY I SEE YOU',
  eclipse: 'THE ECLIPSE · TAKING RESPONSIBILITY',
  wishes: 'SHOOTING STARS · MY PROMISE',
  possibility: 'A NEW HORIZON · THE POSSIBILITY OF US',
}

const initialHUD: DrivingHUDState = {
  speedKmh: 0,
  gear: 'P',
  headlightsOn: true,
  engineOn: false,
  regionName: 'The car is waiting',
  regionSub: 'Quiet residential street',
  mainDist: 0,
  totalDist: 1885,
  activeRoadId: 'main',
  sideRoadName: null,
  direction: {
    arrow: '↑',
    instruction: 'Follow the road ahead',
    nextDestination: 'Where It All Began',
    distanceToNext: 365,
  },
  hint: null,
  milestoneStatuses: [],
}

export default function App() {
  const [content, setContent] = useState(load)
  const [savedProgress] = useState(loadProgress)
  const [started, setStarted] = useState(false)
  const [panel, setPanel] = useState<Panel | null>(null)
  const [observatoryReturnPanel, setObservatoryReturnPanel] = useState<Panel | null>(null)
  const [immersiveSky, setImmersiveSky] = useState(false)
  const [mountainSanctuary, setMountainSanctuary] = useState(false)
  const [hiddenWorldsOpen, setHiddenWorldsOpen] = useState(false)
  const [returnToSkyView, setReturnToSkyView] = useState(false)
  const [selectedSkyTarget, setSelectedSkyTarget] = useState('pleiades')
  const [skyLook, setSkyLook] = useState({ yaw: 0, pitch: 0 })
  const [exploringMilestone, setExploringMilestone] = useState<MilestoneDef | null>(null)
  const [showOpeningNote, setShowOpeningNote] = useState(false)
  const [confirmRestart, setConfirmRestart] = useState(false)
  const [eclipsePassed, setEclipsePassed] = useState(false)

  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [staticDrive, setStaticDrive] = useState(savedProgress.staticDrive)
  const [hud, setHud] = useState<DrivingHUDState>(initialHUD)

  const [memory, setMemory] = useState<Memory | null>(null)

  const [trackIndex, setTrackIndex] = useState(0)
  const [ambientIndex, setAmbientIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [ambience, setAmbience] = useState(false)
  const [volume, setVolume] = useState(savedProgress.volume)
  const [muted, setMuted] = useState(savedProgress.muted)
  const [audioError, setAudioError] = useState('')

  const driveRef = useRef<DrivingHandle>(null)
  const player = useRef<HTMLAudioElement>(null)
  const atmosphere = useRef<HTMLAudioElement>(null)
  const main = useRef<HTMLElement>(null)

  const minimal = reduced || staticDrive
  const paused = panel !== null || immersiveSky || mountainSanctuary || hiddenWorldsOpen
  const playlist = content.tracks.filter(t => t.kind !== 'Ambient')
  const ambientTracks = content.tracks.filter(t => t.kind === 'Ambient')
  const voiceNoteIndex = playlist.findIndex(t => t.kind === 'Voice note')
  const track = playlist[trackIndex] ?? playlist[0]
  const ambient = ambientTracks[ambientIndex] ?? ambientTracks[0]
  const trackUrl = useMedia(track?.media ?? '')
  const ambientUrl = useMedia(ambient?.media ?? '')

  useEffect(() => {
    const mq = matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(mq.matches)
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    for (const element of [player.current, atmosphere.current]) {
      if (element) {
        element.volume = volume
        element.muted = muted
      }
    }
  }, [volume, muted, trackUrl, ambientUrl])

  useEffect(() => {
    player.current?.pause()
    setPlaying(false)
    setAudioError('')
  }, [track?.id])

  useEffect(() => {
    atmosphere.current?.pause()
    setAmbience(false)
  }, [ambient?.id])

  useEffect(() => {
    if (!showOpeningNote) return
    const t = window.setTimeout(() => setShowOpeningNote(false), 6800)
    return () => window.clearTimeout(t)
  }, [showOpeningNote])

  const startDrive = useCallback((fresh = false) => {
    if (fresh) {
      clearProgress()
      driveRef.current?.restartJourney()
    } else {
      driveRef.current?.startEngine()
    }
    setStarted(true)
    setPanel(null)
    setExploringMilestone(null)
    setConfirmRestart(false)
    setShowOpeningNote(true)
    main.current?.focus()
  }, [])

  const openMilestone = useCallback((m: MilestoneDef) => {
    driveRef.current?.beginMilestone(m.id)
    setExploringMilestone(m)
    if (m.contentType === 'eclipse') setEclipsePassed(false)
    if (m.contentType === 'memories') {
      setPanel('memories')
    } else if (m.contentType === 'city') {
      setPanel('city')
    } else if (m.contentType === 'accountability') {
      setPanel('accountability')
    } else if (m.contentType === 'constellations') {
      setPanel('star')
    } else if (m.contentType === 'reflection') {
      setPanel('reflection')
    } else if (m.contentType === 'future') {
      setPanel('future')
    } else if (m.contentType === 'letter') {
      setPanel('letter')
    } else if (m.contentType === 'aurora') {
      setPanel('aurora')
    } else if (m.contentType === 'moon') {
      setPanel('moon')
    } else if (m.contentType === 'eclipse') {
      setPanel('eclipse')
    } else if (m.contentType === 'wishes') {
      setPanel('wishes')
    } else if (m.contentType === 'possibility') {
      setPanel('possibility')
    } else if (m.contentType === 'side_memory') {
      setMemory(content.memories[1] ?? content.memories[0] ?? null)
      setPanel('side_memory')
    }
  }, [content.memories])

  const enterImmersiveSky = useCallback(() => {
    if (panel && panel !== 'star') setObservatoryReturnPanel(panel)
    setPanel(null)
    setImmersiveSky(true)
    setSkyLook({ yaw: 0, pitch: 0 })
  }, [panel])

  const openSkyTarget = useCallback((targetId: string) => {
    setSelectedSkyTarget(targetId)
    setReturnToSkyView(true)
    setImmersiveSky(false)
    setPanel('star')
  }, [])

  const returnToImmersiveSky = useCallback(() => {
    setPanel(null)
    setImmersiveSky(true)
    setReturnToSkyView(false)
  }, [])

  const returnToObservatory = useCallback(() => {
    setImmersiveSky(false)
    setPanel('star')
  }, [])

  const openObservatory = useCallback(() => {
    if (panel && panel !== 'star') setObservatoryReturnPanel(panel)
    setPanel('star')
  }, [panel])

  const returnFromObservatory = useCallback(() => {
    if (returnToSkyView) {
      returnToImmersiveSky()
      return
    }
    if (observatoryReturnPanel) {
      setPanel(observatoryReturnPanel)
      setObservatoryReturnPanel(null)
    } else {
      setPanel(null)
    }
  }, [observatoryReturnPanel, returnToSkyView, returnToImmersiveSky])

  const closePanel = useCallback(() => {
    if (panel === 'star' && returnToSkyView) {
      returnToImmersiveSky()
      return
    }
    if (panel === 'star' && observatoryReturnPanel) {
      setPanel(observatoryReturnPanel)
      setObservatoryReturnPanel(null)
      return
    }
    if (exploringMilestone) {
      driveRef.current?.endMilestone(exploringMilestone.id)
      setExploringMilestone(null)
    }
    setPanel(null)
    setConfirmRestart(false)
    main.current?.focus()
  }, [exploringMilestone, panel, observatoryReturnPanel, returnToSkyView, returnToImmersiveSky])

  const handlePauseToggle = useCallback(() => {
    if (!started) return
    if (panel) {
      closePanel()
    } else {
      setPanel('pause')
    }
  }, [started, panel, closePanel])

  function playAudio(element: HTMLAudioElement | null, url: string, ambientMode = false) {
    if (!element || !url) return
    if (!element.paused) {
      element.pause()
      return
    }
    setAudioError('')
    element.play().catch(() =>
      setAudioError(
        ambientMode
          ? 'This ambient file could not be played.'
          : 'This recording could not be played. Try another file.',
      ),
    )
  }

  const hasSavedDrive = savedProgress.started && savedProgress.mainDist > 12

  return (
    <main
      ref={main}
      tabIndex={-1}
      aria-label="Skies — A Little Universe of Us"
      className="relative isolate h-dvh min-h-[280px] w-full overflow-hidden bg-[#070b18] text-ivory outline-none"
    >
      <DrivingExperience
        ref={driveRef}
        content={content}
        started={started}
        paused={paused}
        exploringId={exploringMilestone?.id ?? null}
        reducedMotion={minimal}
        muted={muted}
        volume={volume}
        onHUDUpdate={setHud}
        onPauseToggle={handlePauseToggle}
        onOpenMilestone={openMilestone}
        skyView={immersiveSky}
        skyLook={skyLook}
      />

      {mountainSanctuary && <MountainSanctuary onReturn={() => setMountainSanctuary(false)} />}
      {hiddenWorldsOpen && <HiddenWorlds onClose={() => setHiddenWorldsOpen(false)} />}

      {/* Top HUD */}
      {!immersiveSky && !mountainSanctuary && <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between gap-3 px-4 pt-4 sm:px-9 sm:pt-7 lg:px-12">
        <div className="pointer-events-auto flex items-center gap-3">
          <div className="grid size-11 shrink-0 place-items-center rounded-full border border-gold/45 bg-[#080c16]/80 text-gold">
            <Icon name="star" size={22} />
          </div>
          <div>
            <p className="text-sm font-bold tracking-[.28em]">SKIES</p>
            <p className="hidden text-sm text-mist min-[390px]:block">
              {started ? hud.regionName : 'A little universe of us'}
            </p>
          </div>
        </div>
        <div className="pointer-events-auto flex shrink-0 gap-2 sm:gap-3">
          <button className={`${glass} px-0 sm:px-4`} aria-label="Car radio" onClick={() => setPanel('radio')}>
            <Icon name={muted ? 'muted' : 'sound'} />
            <span className="hidden sm:inline">Radio</span>
          </button>
          <button className={`${glass} px-0 sm:px-4`} aria-label="Hidden worlds" onClick={() => setHiddenWorldsOpen(true)}>
            <Icon name="star" />
            <span className="hidden sm:inline">Worlds</span>
          </button>
          <button className={`${glass} px-0 sm:px-4`} aria-label="Route and milestones" onClick={() => setPanel('route')}>
            <Icon name="route" />
            <span className="hidden sm:inline">Route</span>
          </button>
          {started && (
            <button className={`${glass} px-0 sm:px-4`} aria-label="Pause drive" onClick={() => setPanel('pause')}>
              <Icon name="pause" />
              <span className="hidden sm:inline">Pause</span>
            </button>
          )}
        </div>
      </header>}

      {/* Opening Cinematic Title Overlay */}
      {!started && (
        <section className="pointer-events-none absolute inset-x-0 top-[13%] bottom-[18%] z-10 flex items-center justify-center px-4 text-center sm:top-[11%] sm:bottom-[17%]">
          <div className="motion-safe:animate-[arrive_1.25s_.28s_both]">
            <div className="mx-auto mb-3 flex items-center justify-center gap-3 text-gold sm:mb-5 [@media(max-height:540px)]:mb-1">
              <span className="h-px w-9 bg-linear-to-l from-gold/65 to-transparent" />
              <Icon name="star" size={23} />
              <span className="h-px w-9 bg-linear-to-r from-gold/65 to-transparent" />
            </div>
            <p className="mb-3 text-sm font-semibold tracking-[.32em] text-gold [@media(max-height:540px)]:mb-1">
              A NIGHT DRIVE · A SKY TO EXPLORE
            </p>
            <h1 className="font-display text-[clamp(2.8rem,7.8vw,8.2rem)] leading-[.84] font-medium tracking-[-.041em] [text-shadow:0_5px_34px_#04060d] [@media(max-height:640px)]:text-[clamp(2.2rem,9vh,5.4rem)]">
              A Little Universe<br />{' '}
              <em className="font-medium text-[#edd6b3]">of Us</em>
            </h1>
            <p className="mx-auto mt-5 max-w-lg text-[15px] font-medium text-ivory [text-shadow:0_2px_12px_#000,0_2px_6px_#000] sm:mt-7 sm:text-base [@media(max-height:540px)]:mt-2">
              {content.opening || defaults.opening}
            </p>
            <div className="pointer-events-auto mt-6 flex flex-wrap items-center justify-center gap-3 sm:mt-8 [@media(max-height:540px)]:mt-3">
              {hasSavedDrive ? (
                <>
                  <button className={solid} onClick={() => startDrive(false)}>
                    Resume the drive <Icon name="arrow" />
                  </button>
                  <button className={glass} onClick={() => startDrive(true)}>
                    Start from beginning
                  </button>
                </>
              ) : (
                <button className={solid} onClick={() => startDrive(true)}>
                  Start the engine <Icon name="arrow" />
                </button>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Subtle Opening Message Caption (bottom, never overlapping directions) */}
      {started && showOpeningNote && !panel && (
        <div className="pointer-events-none absolute inset-x-4 bottom-16 z-10 mx-auto max-w-xl text-center motion-safe:animate-[arrive_0.9s_both]">
          <p className="inline-block rounded-full border border-gold/30 bg-[#070b18]/85 px-5 py-2 text-sm text-ivory shadow-lg backdrop-blur-xs">
            “{content.opening || defaults.opening}”
          </p>
        </div>
      )}

      {/* Live Turn-by-Turn Route Directions (when between milestones) */}
      {started && !immersiveSky && !panel && !hud.hint && (
        <div className="pointer-events-none absolute inset-x-4 top-[13%] z-20 flex justify-center sm:top-[12%]">
          <div className="flex items-center gap-4 rounded-2xl border border-gold/60 bg-[#070d1a]/94 px-6 py-3.5 shadow-[0_8px_32px_#00000095] backdrop-blur-xs">
            <span className="grid size-14 shrink-0 place-items-center rounded-xl border border-gold/65 bg-gold/20 text-3xl font-bold text-gold">
              {hud.direction.arrow}
            </span>
            <div className="min-w-0 text-left">
              <p className="text-lg font-bold leading-snug text-ivory sm:text-xl">
                {hud.direction.instruction}
              </p>
              <p className="text-sm font-medium text-mist sm:text-base">
                Next: <span className="font-semibold text-gold">{hud.direction.nextDestination}</span> · {hud.direction.distanceToNext} m
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Prominent Milestone & Parking Directions Banner */}
      {started && !immersiveSky && !panel && hud.hint && (
        <div className="pointer-events-none absolute inset-x-4 top-[13%] z-20 flex justify-center sm:top-[12%]">
          {hud.hint.canExplore ? (
            <button
              type="button"
              onClick={() => openMilestone(hud.hint!.milestone)}
              className="pointer-events-auto flex max-w-xl cursor-pointer flex-col items-center gap-1.5 rounded-2xl border-2 border-gold bg-[#0b1323]/95 px-7 py-4 text-center shadow-[0_8px_36px_#e8c58d45] transition-transform hover:scale-[1.02]"
            >
              <span className="inline-flex items-center gap-2 text-sm font-extrabold tracking-[.22em] text-gold">
                <Icon name="pin" size={16} /> {hud.hint.directionLabel}
              </span>
              <span className="font-display text-3xl leading-tight font-semibold text-ivory sm:text-4xl">
                {hud.hint.prompt}
              </span>
              <span className="text-sm font-medium text-gold/95 sm:text-base">
                {hud.hint.detail}
              </span>
            </button>
          ) : (
            <div className="flex max-w-xl flex-col items-center gap-1.5 rounded-2xl border border-gold/60 bg-[#080d18]/92 px-7 py-4 text-center shadow-[0_6px_28px_#00000090] backdrop-blur-xs">
              <span className="inline-flex items-center gap-2 rounded-full bg-gold/20 px-4 py-1 text-sm font-extrabold tracking-[.2em] text-gold">
                {hud.hint.directionLabel}
              </span>
              <p className="font-display text-2xl leading-tight font-semibold text-ivory sm:text-3xl">
                {hud.hint.prompt}
              </p>
              <p className="text-sm font-medium text-mist sm:text-base">
                {hud.hint.detail}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Mobile Touch Controls */}
      {started && !panel && !immersiveSky && (
        <MobileControls
          touchInput={driveRef.current?.getTouchInput() ?? {
            throttle: false,
            brake: false,
            steerLeft: false,
            steerRight: false,
            handbrake: false,
            reverseToggle: false,
          }}
          visible={!panel}
        />
      )}

      {/* Bottom Driving Telemetry Bar */}
      {!immersiveSky && !mountainSanctuary && <footer className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-4 pb-3 sm:px-9 sm:pb-5 lg:px-12">
        {!started && (
          <div className="mb-3 flex flex-col items-center gap-1 text-xs text-mist sm:mb-5 sm:text-sm [@media(max-height:540px)]:hidden">
            <span className="hidden sm:inline">Drive with W A S D or Arrow keys · Space handbrake · L headlights · Esc pause</span>
            <span className="sm:hidden">Use touch pedals &amp; steering to drive along the route</span>
          </div>
        )}
        <div className="pointer-events-auto flex items-center justify-between gap-3 border-t border-[#c0c8d9]/20 bg-[#070b18]/55 pt-2 backdrop-blur-xs sm:pt-3">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <span
              className={`size-2 shrink-0 rounded-full ${
                !started || !hud.engineOn
                  ? 'bg-[#8d96a6]'
                  : hud.hint?.canExplore
                    ? 'animate-[indicator_1.15s_infinite] bg-gold shadow-[0_0_9px_#edb968]'
                    : 'bg-gold shadow-[0_0_9px_#edb968]'
              }`}
            />
            <div className="min-w-0">
              <p className="text-xs font-bold tracking-[.12em] text-gold sm:text-sm">
                {!started
                  ? 'ENGINE IDLE'
                  : !hud.engineOn
                    ? 'ENGINE OFF'
                    : hud.hint?.canExplore
                      ? 'PARKED'
                      : hud.speedKmh > 1
                        ? 'ON THE ROAD'
                        : 'STOPPED'}
              </p>
              <p className="truncate text-xs text-mist sm:text-sm">{hud.regionSub}</p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            {started && (
              <button
                type="button"
                aria-label={hud.headlightsOn ? 'Turn headlights off' : 'Turn headlights on'}
                aria-pressed={hud.headlightsOn}
                onClick={() => driveRef.current?.toggleHeadlights()}
                className={`inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs transition-colors ${
                  hud.headlightsOn
                    ? 'border-gold/55 bg-gold/15 text-gold'
                    : 'border-white/20 bg-[#080d17]/80 text-mist'
                }`}
              >
                <Icon name="light" size={14} />
                <span className="hidden sm:inline">Lights</span>
              </button>
            )}
            <div className="flex items-center gap-2 font-mono text-xs text-mist sm:text-sm">
              <Icon name={started ? 'pin' : 'star'} size={15} />
              <span>
                {started
                  ? `${hud.gear} · ${hud.speedKmh} km/h`
                  : 'MIDNIGHT'}
              </span>
            </div>
          </div>
        </div>
      </footer>}

      {immersiveSky && (
        <AstralRealm
          title={exploringMilestone?.title ?? 'THE GOLDEN QUIET'}
          onExit={returnToObservatory}
          onObservatory={() => openSkyTarget(selectedSkyTarget)}
          onLookChange={setSkyLook}
        />
      )}

      {/* HTMLAudioElements for Owner's Radio & Ambient Tracks (never autoplayed) */}
      <audio
        ref={player}
        src={trackUrl || undefined}
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onError={() => {
          if (trackUrl) setAudioError('The recording is unavailable or unsupported on this device.')
        }}
      />
      <audio
        ref={atmosphere}
        src={ambientUrl || undefined}
        preload="none"
        loop
        onPlay={() => setAmbience(true)}
        onPause={() => setAmbience(false)}
        onError={() => {
          if (ambientUrl) setAudioError('The ambient recording is unavailable or unsupported on this device.')
        }}
      />

      {/* Dialog Overlay for Milestones, Route, Pause, Radio & Owner Studio */}
      {panel && !mountainSanctuary && (
        <Dialog
          title={
            {
              route: 'The route & milestones',
              pause: 'Drive paused',
              editor: 'Private studio',
              radio: 'Midnight radio',
              memories: exploringMilestone?.title || 'Things I Remember',
              city: exploringMilestone?.title || 'Do You Remember?',
              accountability: exploringMilestone?.title || 'What I Understand Now',
              aurora: exploringMilestone?.title || 'What Makes Us Special',
              moon: exploringMilestone?.title || 'How I See You',
              eclipse: exploringMilestone?.title || "My Mistakes & I'm Sorry",
              wishes: exploringMilestone?.title || 'My Promise',
              possibility: exploringMilestone?.title || 'The Possibility of Us',
              memory: memory?.title || 'A roadside memory',
              side_memory: memory?.title || 'The Harbor Detour',
              reflection: exploringMilestone?.title || 'What I Understand Now',
              future: exploringMilestone?.title || 'Roads We Could Take',
              letter: 'Under the Same Sky',
              star: content.constellationName || 'Our constellation',
            }[panel]
          }
          label={
            panel === 'memory'
              ? memory?.date || 'A PASSING MEMORY'
              : exploringMilestone?.subtitle || panelLabels[panel] || 'THE LONG WAY'
          }
          onClose={closePanel}
          fallback={main.current}
          wide={panel === 'editor' || panel === 'letter' || panel === 'star'}
        >
          {panel === 'pause' && (
            <div className="grid gap-3">
              <button className={solid} onClick={closePanel}>
                Resume driving
              </button>
              <button className={glass} onClick={() => setPanel('radio')}>
                Audio &amp; car radio
              </button>
              <label className="flex min-h-11 items-center gap-3 rounded-xl border border-white/10 px-4 text-sm">
                <input
                  className="size-5 accent-gold"
                  type="checkbox"
                  checked={minimal}
                  disabled={reduced}
                  onChange={e => {
                    setStaticDrive(e.target.checked)
                    saveProgress({ ...loadProgress(), staticDrive: e.target.checked })
                  }}
                />
                {reduced ? 'Reduced motion is active via system settings' : 'Reduced motion (reduce camera sway & rain particles)'}
              </label>
              <button className={glass} onClick={() => { setStarted(false); setPanel(null) }}>
                Return to opening
              </button>
              {!confirmRestart ? (
                <button className={glass} onClick={() => setConfirmRestart(true)}>
                  Restart journey
                </button>
              ) : (
                <div className="grid gap-2 rounded-xl border border-gold/40 bg-[#101829] p-3 text-sm">
                  <p className="text-ivory">Reset your driving position and milestone progress?</p>
                  <div className="flex gap-2">
                    <button className={solid} onClick={() => startDrive(true)}>
                      Confirm restart
                    </button>
                    <button className={glass} onClick={() => setConfirmRestart(false)}>
                      Cancel
                    </button>
                  </div>
                </div>
              )}
              <button
                className="mt-2 flex min-h-11 cursor-pointer items-center justify-center gap-2 border-t border-white/15 pt-3 text-sm text-mist hover:text-ivory"
                onClick={() => setPanel('editor')}
              >
                <Icon name="lock" size={15} /> Owner studio
              </button>
            </div>
          )}

          {panel === 'route' && (
            <div className="grid gap-3">
              <p className="text-sm leading-relaxed text-mist">
                Drive with <strong className="text-ivory">W A S D</strong> or <strong className="text-ivory">Arrow keys</strong>. Pull into illuminated roadside bays and brake to a stop to open each milestone. Optional side roads fork off the main route and reconnect ahead.
              </p>
              <div className="grid gap-2">
                {hud.milestoneStatuses.map(({ def, state }) => {
                  const unlocked = state !== 'LOCKED'
                  return (
                    <div
                      key={def.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/15 bg-[#080f1c] px-4 py-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-ivory">
                          {def.title}{' '}
                          {def.optional && <span className="text-xs font-normal text-gold">(Optional)</span>}
                        </p>
                        <p className="text-xs text-mist">{def.subtitle}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="rounded-full border border-white/15 px-2.5 py-0.5 text-[11px] tracking-wider text-gold">
                          {state}
                        </span>
                        {unlocked && (
                          <span className="max-w-28 text-right text-[11px] leading-relaxed text-mist">
                            {state === 'RESUMABLE' || state === 'COMPLETED'
                              ? 'Drive back to the bay to revisit'
                              : 'Find the bay along the road'}
                          </span>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
              <button
                className="mt-2 flex min-h-11 cursor-pointer items-center justify-center gap-2 border-t border-white/15 pt-3 text-sm text-mist hover:text-ivory"
                onClick={() => setPanel('editor')}
              >
                <Icon name="lock" size={15} /> Owner studio
              </button>
            </div>
          )}

          {panel === 'editor' && <Editor content={content} onSave={setContent} />}

          {panel === 'city' && (
            <div className="grid gap-4">
              <Writing text={content.city} />
              <p className="text-xs font-bold tracking-[.18em] text-gold">LITTLE MOMENTS, KEPT CLOSE</p>
              {content.memories.length ? content.memories.map(item => (
                <button key={item.id} className={`${glass} justify-start`} onClick={() => { setMemory(item); setPanel('memory') }}>
                  {item.title || 'Untitled memory'}{item.date && <span className="text-mist"> · {item.date}</span>}
                </button>
              )) : <p className="text-sm text-mist">Add your photographs and memories in the private studio.</p>}
              <div className="mt-3 rounded-xl border border-[#d9bc8e]/25 bg-[#101a2b]/75 p-4">
                <p className="text-[10px] font-bold tracking-[.2em] text-gold">FIRST LIGHT · A SMALL SCIENCE NOTE</p>
                <p className="mt-2 text-sm leading-relaxed text-ivory">Light does not arrive instantly. When we look at a distant star, we see the light that left it earlier. A light-year measures the distance that light travels in one year — not an amount of time.</p>
                <button className={glass + ' mt-4'} onClick={openObservatory}>Look up at the sky <Icon name="arrow" size={14} /></button>
              </div>
            </div>
          )}

          {panel === 'memories' && (
            <div className="grid gap-2">
              {content.memories.length ? (
                content.memories.map(item => (
                  <button
                    key={item.id}
                    className={glass}
                    onClick={() => {
                      setMemory(item)
                      setPanel('memory')
                    }}
                  >
                    {item.title || 'Untitled memory'}
                    {item.date && <span className="text-mist"> · {item.date}</span>}
                  </button>
                ))
              ) : (
                <p>No memories have been added.</p>
              )}
            </div>
          )}

          {(panel === 'memory' || panel === 'side_memory') && memory && (
            <>
              <MemoryPhoto id={memory.media} />
              <Writing text={memory.message} />
              {memory.detail && (
                <div className="mt-5">
                  <Writing text={memory.detail} />
                </div>
              )}
              {panel === 'memory' && (
                <button className={`${glass} mt-6`} onClick={() => setPanel('memories')}>
                  Other memories
                </button>
              )}
            </>
          )}

          {panel === 'star' && (
            <div className="grid gap-4">
              {exploringMilestone && (
                <div className="rounded-xl border border-[#d9bc8e]/25 bg-[#101a2b]/75 p-4">
                  <p className="text-[10px] font-bold tracking-[.22em] text-gold">PARKED AT {exploringMilestone.title.toUpperCase()}</p>
                  <p className="mt-2 text-sm leading-relaxed text-ivory">The road is paused. Take a moment to explore the sky from this stop. Your observations and constellation are saved as you make them.</p>
                </div>
              )}
              <Observatory
                content={content}
                onChange={next => {
                  setContent(next)
                  save(next)
                }}
                onReturn={returnToSkyView ? returnFromObservatory : observatoryReturnPanel ? returnFromObservatory : undefined}
                returnLabel={returnToSkyView ? 'Back to the sky' : 'Back to this stop'}
                initialView={returnToSkyView ? 'telescope' : 'sky'}
                initialTargetId={selectedSkyTarget}
                onEnterSkyView={enterImmersiveSky}
              />
            </div>
          )}

          {panel === 'aurora' && (
            <div className="grid gap-3">
              <CelestialScene kind="aurora" />
              <Writing text={content.reflections} />
              <p className="text-xs leading-relaxed text-mist">A real aurora can appear in the same night sky as bright constellations. The sky stays still here: the stars form their patterns while the aurora rests behind them.</p>
            </div>
          )}
          {panel === 'moon' && (
            <div className="grid gap-3">
              <CelestialScene kind="moon" />
              <p className="text-sm leading-relaxed text-ivory">A quiet moonlit space for the things you admire about him — the qualities, details and little things you want him to know you see.</p>
            </div>
          )}
          {panel === 'eclipse' && (
            <div className="grid gap-3">
              <CelestialScene kind="eclipse" eclipsePassed={eclipsePassed} />
              <p className="text-xs font-bold tracking-[.2em] text-gold">
                {eclipsePassed ? "I'M SORRY" : 'MY MISTAKES'}
              </p>
              <Writing text={eclipsePassed ? content.accountability : content.reflections} />
              {!eclipsePassed ? (
                <button className={solid} onClick={() => setEclipsePassed(true)}>
                  Continue to my apology <Icon name="arrow" size={15} />
                </button>
              ) : (
                <button className={glass} onClick={() => setEclipsePassed(false)}>
                  Revisit what I need to acknowledge
                </button>
              )}
              <p className="text-xs leading-relaxed text-mist">
                {eclipsePassed
                  ? 'As the shadow passes, the light returns. An apology cannot erase what happened, but it can make room for honesty and change.'
                  : 'As the shadow moves across the light, take responsibility for what happened and what you wish you had handled differently.'}
              </p>
            </div>
          )}
          {panel === 'wishes' && (
            <div className="grid gap-3">
              <CelestialScene kind="wishes" />
              <Writing text={content.future} />
              <p className="text-xs leading-relaxed text-mist">Shooting stars have long inspired wishes. Here, each wish is paired with a promise you intend to support through your actions.</p>
            </div>
          )}
          {panel === 'possibility' && (
            <div className="grid gap-4">
              <CelestialScene kind="possibility" />
              <Writing text={content.letter} />
              <p className="mt-2 text-center font-display text-3xl italic text-gold">Should we start again?</p>
              <p className="text-center text-xs leading-relaxed text-mist">An invitation, with room for an honest answer.</p>
            </div>
          )}
          {panel === 'reflection' && (
            <div className="grid gap-4">
              <Writing text={content.reflections} />
              <div className="rounded-xl border border-[#d9bc8e]/25 bg-[#101a2b]/75 p-4">
                <p className="text-sm leading-relaxed text-ivory">The rain can wait. Take a moment with the stars before you continue.</p>
                <button className={glass + ' mt-4'} onClick={openObservatory}>Look up from Memory Lane <Icon name="arrow" size={14} /></button>
              </div>
            </div>
          )}
          {panel === 'accountability' && (
            <div className="grid gap-4">
              <Writing text={content.accountability} />
              <div className="rounded-xl border border-[#d9bc8e]/25 bg-[#101a2b]/75 p-4">
                <p className="text-sm leading-relaxed text-ivory">A quiet pause beneath the trees. Explore the sky, then return to the same roadside bay.</p>
                <button className={glass + ' mt-4'} onClick={openObservatory}>Look up from the forest road <Icon name="arrow" size={14} /></button>
              </div>
            </div>
          )}
          {panel === 'future' && (
            <div className="grid gap-4">
              <Writing text={content.future} />
              <div className="rounded-xl border border-[#d9bc8e]/25 bg-[#101a2b]/75 p-4">
                <p className="text-sm leading-relaxed text-ivory">Above the tree line, the sky opens. Choose an object and keep the discovery.</p>
                <button className={glass + ' mt-4'} onClick={openObservatory}>Look up from the mountain road <Icon name="arrow" size={14} /></button>
              </div>
            </div>
          )}
          {panel === 'letter' && (
            <div className="grid gap-8">
              <div>
                <Writing text={content.letter} />
                <p className="mt-6 font-display text-3xl italic text-gold">{content.signature}</p>
              </div>
              <div className="rounded-2xl border border-[#d9bc8e]/35 bg-[linear-gradient(135deg,#17253a,#0b1322)] p-5">
                <p className="text-[10px] font-bold tracking-[.24em] text-[#e5c58f]">BEYOND THE FINAL VIEWPOINT</p>
                <p className="mt-2 text-sm leading-relaxed text-[#e6e1d8]">The road brought you here. Now step out into a different kind of place: an open mountain sanctuary beneath an enormous night sky. The drive will wait right here.</p>
                <button className={solid + ' mt-4'} onClick={() => setMountainSanctuary(true)}>Step into the mountain sky <Icon name="arrow" size={15} /></button>
              </div>
              {voiceNoteIndex >= 0 && (
                <div className="rounded-2xl border border-[#d9bc8e]/30 bg-[linear-gradient(135deg,#1b1a25,#111a29)] p-5">
                  <p className="text-[10px] font-bold tracking-[.24em] text-[#e5c58f]">ONE MORE THING, IN MY OWN VOICE</p>
                  <p className="mt-2 text-sm leading-relaxed text-[#e6e1d8]">Some things feel different when they are heard instead of read. If you want, there is a little voice note waiting here.</p>
                  <button className={solid + ' mt-4'} onClick={() => { setTrackIndex(voiceNoteIndex); setPanel('radio') }}>
                    Listen to my voice note <Icon name="play" size={15} />
                  </button>
                </div>
              )}
              <div className="border-t border-[#d9bc8e]/20 pt-6">
                <p className="mb-3 text-[10px] font-bold tracking-[.25em] text-[#d9bc8e]">THE SKY WE MADE</p>
                <Observatory content={content} initialView="constellation" onChange={next => { setContent(next); save(next) }} onEnterSkyView={enterImmersiveSky} />
              </div>
            </div>
          )}

          {panel === 'radio' && (
            <div className="grid gap-4">
              <div className={`rounded-lg border border-gold/30 bg-[#0a0a0b] p-4 ${playing ? 'shadow-[0_0_24px_#e2a45b24]' : ''}`}>
                <p className="font-mono text-sm tracking-[.15em] text-gold">
                  {track ? track.title || 'Untitled recording' : 'NO RECORDING LOADED'}
                </p>
                <p className="mt-1 text-sm text-mist">
                  {track
                    ? `${track.kind}${track.artist ? ` · ${track.artist}` : ''}`
                    : 'You can drive with the quiet road & rain ambience, or add your own songs/voice notes in the Owner studio.'}
                </p>
              </div>
              <div className="flex justify-center gap-2">
                <button
                  className={glass}
                  disabled={playlist.length < 2}
                  aria-label="Previous track"
                  onClick={() => setTrackIndex(Math.max(0, (playlist.indexOf(track) - 1 + playlist.length) % playlist.length))}
                >
                  <Icon name="prev" />
                </button>
                <button
                  className={glass}
                  disabled={!trackUrl}
                  aria-label={playing ? 'Pause recording' : 'Play recording'}
                  onClick={() => playAudio(player.current, trackUrl)}
                >
                  <Icon name={playing ? 'pause' : 'play'} />
                </button>
                <button
                  className={glass}
                  disabled={playlist.length < 2}
                  aria-label="Next track"
                  onClick={() => setTrackIndex((playlist.indexOf(track) + 1) % playlist.length)}
                >
                  <Icon name="next" />
                </button>
                <button
                  className={glass}
                  aria-label="Mute all audio"
                  aria-pressed={muted}
                  onClick={() => {
                    const next = !muted
                    setMuted(next)
                    saveProgress({ ...loadProgress(), muted: next })
                  }}
                >
                  <Icon name={muted ? 'muted' : 'sound'} />
                </button>
              </div>
              {playlist.length > 1 && (
                <label className="grid gap-1 text-sm">
                  Playlist
                  <select
                    className="min-h-11 rounded border border-white/25 bg-[#101725] px-3"
                    value={playlist.indexOf(track)}
                    onChange={e => setTrackIndex(Number(e.target.value))}
                  >
                    {playlist.map((item, i) => (
                      <option key={item.id} value={i}>
                        {item.title || 'Untitled recording'}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <label className="flex min-h-11 items-center gap-4 text-sm">
                Master volume
                <input
                  className="min-h-11 min-w-0 flex-1 accent-gold"
                  type="range"
                  min="0"
                  max="1"
                  step=".01"
                  value={volume}
                  onChange={e => {
                    const v = Number(e.target.value)
                    setVolume(v)
                    saveProgress({ ...loadProgress(), volume: v })
                  }}
                />
                <span>{Math.round(volume * 100)}%</span>
              </label>
              {ambientTracks.length > 1 && (
                <label className="grid gap-1 text-sm">
                  Ambient track
                  <select
                    className="min-h-11 rounded border border-white/25 bg-[#101725] px-3"
                    value={ambientTracks.indexOf(ambient)}
                    onChange={e => setAmbientIndex(Number(e.target.value))}
                  >
                    {ambientTracks.map((item, index) => (
                      <option key={item.id} value={index}>
                        {item.title || 'Untitled ambience'}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              {ambient && (
                <button
                  className={glass}
                  disabled={!ambientUrl}
                  aria-pressed={ambience}
                  onClick={() => playAudio(atmosphere.current, ambientUrl, true)}
                >
                  {ambience ? 'Stop ambient audio' : 'Play ambient audio'}
                </button>
              )}
              {(audioError || (track && !trackUrl) || (ambient && !ambientUrl)) && (
                <p role="status" className="text-sm text-gold">
                  {audioError || 'An audio file is missing or still loading.'}
                </p>
              )}
            </div>
          )}
        </Dialog>
      )}
    </main>
  )
}

function MemoryPhoto({ id }: { id: string }) {
  const url = useMedia(id)
  const [broken, setBroken] = useState(false)
  useEffect(() => {
    setBroken(false)
  }, [url])
  return url && !broken ? (
    <img
      src={url}
      loading="lazy"
      alt="Owner’s photograph for this memory"
      onError={() => setBroken(true)}
      className="mb-5 max-h-72 w-full rounded-md border border-white/15 bg-[#080c14] object-contain"
    />
  ) : id ? (
    <p className="mb-4 text-sm text-mist">The photograph isn’t available on this device.</p>
  ) : null
}

function Writing({ text = '' }: { text?: string }) {
  return (
    <p className="whitespace-pre-wrap font-display text-[clamp(1.35rem,3vw,1.85rem)] leading-[1.36] text-ivory">
      {text}
    </p>
  )
}

function Dialog({
  title,
  label,
  children,
  onClose,
  fallback,
  wide,
}: {
  title: string
  label: string
  children: ReactNode
  onClose: () => void
  fallback: HTMLElement | null
  wide?: boolean
}) {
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
  useEffect(() => {
    titleRef.current?.focus()
    ref.current?.scrollTo(0, 0)
  }, [title])
  return (
    <dialog
      ref={ref}
      aria-labelledby="dialog-title"
      onCancel={e => {
        e.preventDefault()
        onClose()
      }}
      onClick={e => {
        if (e.target === ref.current) {
          const bounds = ref.current.getBoundingClientRect()
          if (
            e.clientX < bounds.left ||
            e.clientX > bounds.right ||
            e.clientY < bounds.top ||
            e.clientY > bounds.bottom
          ) {
            onClose()
          }
        }
      }}
      className={`fixed inset-0 z-50 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] ${
        wide ? 'max-w-3xl' : 'max-w-xl'
      } overflow-auto overscroll-contain rounded-2xl border border-[#cec2aa]/25 bg-[#0c1424] p-5 text-ivory shadow-2xl backdrop:bg-[#03050c]/60 sm:p-8 motion-safe:animate-[arrive_.3s_both]`}
    >
      <div className="mb-5 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="mb-2 text-sm font-bold tracking-[.2em] text-gold">{label}</p>
          <h2
            ref={titleRef}
            tabIndex={-1}
            id="dialog-title"
            className="font-display text-4xl leading-[.95] wrap-break-word outline-none sm:text-5xl"
          >
            {title}
          </h2>
        </div>
        <button className={`${glass} shrink-0 px-0`} aria-label="Close" onClick={onClose}>
          <Icon name="close" />
        </button>
      </div>
      {children}
    </dialog>
  )
}
