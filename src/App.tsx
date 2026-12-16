import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  ArrowRight,
  Check,
  ChevronDown,
  Download,
  Eye,
  FileAudio2,
  ImagePlus,
  LockKeyhole,
  Moon,
  Music2,
  Pause,
  Play,
  Plus,
  Save,
  Settings2,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type KeyboardEvent,
  type CSSProperties,
  type ReactNode,
} from 'react'
import { initialJourney } from './defaults'
import {
  blobToDataUrl,
  dataUrlToMedia,
  getAllMedia,
  getMedia,
  isJourneyData,
  readDrafts,
  readJourney,
  removeMedia,
  replaceMedia,
  saveMedia,
  writeDrafts,
  writeJourney,
} from './storage'
import type {
  Constellation,
  Draft,
  GalleryItem,
  JourneyData,
  PlaylistItem,
  Reflection,
  StarPoint,
  TimelineEntry,
  VoiceNote,
} from './types'

const transition = { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const }

type DriveMessage =
  | { id: string; kind: 'opening' | 'constellation' | 'arrival' }
  | { id: string; kind: 'timeline'; entry?: TimelineEntry }
  | { id: string; kind: 'gallery'; item?: GalleryItem }
  | { id: string; kind: 'reflection'; item?: Reflection }
  | { id: string; kind: 'possibility'; item?: Reflection }
  | { id: string; kind: 'playlist'; item?: PlaylistItem; index?: number }
  | { id: string; kind: 'voice'; note: VoiceNote }
  | { id: string; kind: 'star'; star: StarPoint }

function makeId() {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

function referencedMedia(data: JourneyData, drafts: Draft[] = []) {
  const ids = new Set<string>()
  for (const version of [data, ...drafts.map((draft) => draft.data)]) {
    version.gallery.forEach((item) => item.mediaId && ids.add(item.mediaId))
    version.playlist.forEach((item) => item.mediaId && ids.add(item.mediaId))
    version.voiceNotes?.forEach((item) => item.mediaId && ids.add(item.mediaId))
  }
  return ids
}

async function removeUnreferencedMedia(data: JourneyData, drafts: Draft[]) {
  const used = referencedMedia(data, drafts)
  const records = await getAllMedia().catch(() => [])
  await Promise.all(
    records.filter((record) => !used.has(record.id)).map((record) => removeMedia(record.id)),
  )
}

function Starscape() {
  const stars = useMemo(
    () =>
      Array.from({ length: 92 }, (_, index) => {
        const seed = index * 137.508
        return {
          left: `${(Math.sin(seed) * 0.5 + 0.5) * 100}%`,
          top: `${(Math.cos(seed * 1.71) * 0.5 + 0.5) * 88}%`,
          size: index % 13 === 0 ? 2 : 1,
          delay: `${(index % 17) * -0.31}s`,
        }
      }),
    [],
  )

  return (
    <div className="starscape" aria-hidden="true">
      {stars.map((star, index) => (
        <i
          className={`sky-star ${index % 13 === 0 ? 'sky-star--bright' : ''}`}
          key={index}
          style={{
            left: star.left,
            top: star.top,
            width: star.size,
            height: star.size,
            animationDelay: star.delay,
          }}
        />
      ))}
      <i className="shooting-star shooting-star--one" />
      <i className="shooting-star shooting-star--two" />
    </div>
  )
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  multiline = false,
  rows = 3,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  multiline?: boolean
  rows?: number
}) {
  return (
    <label className="editor-field">
      <span>{label}</span>
      {multiline ? (
        <textarea
          rows={rows}
          value={value}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
        />
      ) : (
        <input
          value={value}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
    </label>
  )
}

function App() {
  const reduceMotion = useReducedMotion()
  const [data, setData] = useState<JourneyData>(() => readJourney(initialJourney))
  const [adminOpen, setAdminOpen] = useState(false)
  const [drafts, setDrafts] = useState<Draft[]>(readDrafts)
  const [selectedConstellation, setSelectedConstellation] = useState(
    () => readJourney(initialJourney).constellations[0]?.id ?? '',
  )
  const [selectedReply, setSelectedReply] = useState('')
  const [localAcknowledgement, setLocalAcknowledgement] = useState('')
  const [notice, setNotice] = useState('')
  const [mediaUrls, setMediaUrls] = useState<Record<string, string>>({})
  const [storageReady, setStorageReady] = useState(true)
  const [motionPaused, setMotionPaused] = useState(Boolean(reduceMotion))
  const [journeyStarted, setJourneyStarted] = useState(false)
  const [journeyProgress, setJourneyProgress] = useState(0)
  const [selectedStar, setSelectedStar] = useState<StarPoint | null>(null)
  const importInput = useRef<HTMLInputElement>(null)
  const galleryInput = useRef<HTMLInputElement>(null)
  const audioInput = useRef<HTMLInputElement>(null)
  const voiceInput = useRef<HTMLInputElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const adminClose = useRef<HTMLButtonElement>(null)
  const adminTrigger = useRef<HTMLButtonElement>(null)
  const adminWasOpen = useRef(false)

  const activeConstellation =
    data.constellations.find((item) => item.id === selectedConstellation) ??
    data.constellations[0]

  const storyMessages: DriveMessage[] = [
    { id: 'opening', kind: 'opening' },
    ...(data.timeline.length
      ? data.timeline.map((entry) => ({ id: `timeline-${entry.id}`, kind: 'timeline' as const, entry }))
      : [{ id: 'timeline-empty', kind: 'timeline' as const }]),
    { id: 'constellation', kind: 'constellation' },
    ...(data.gallery.length
      ? data.gallery.map((item) => ({ id: `gallery-${item.id}`, kind: 'gallery' as const, item }))
      : [{ id: 'gallery-empty', kind: 'gallery' as const }]),
    ...(data.reflections.length
      ? data.reflections.map((item) => ({ id: `reflection-${item.id}`, kind: 'reflection' as const, item }))
      : [{ id: 'reflection-empty', kind: 'reflection' as const }]),
    ...(data.possibilities.length
      ? data.possibilities.map((item) => ({ id: `possibility-${item.id}`, kind: 'possibility' as const, item }))
      : [{ id: 'possibility-empty', kind: 'possibility' as const }]),
    ...(data.playlist.length
      ? data.playlist.map((item, index) => ({ id: `playlist-${item.id}`, kind: 'playlist' as const, item, index }))
      : [{ id: 'playlist-empty', kind: 'playlist' as const }]),
    ...(data.voiceNotes ?? []).map((note) => ({ id: `voice-${note.id}`, kind: 'voice' as const, note })),
    { id: 'arrival', kind: 'arrival' },
  ]
  const messageIndex = journeyProgress < 0.07
    ? 0
    : journeyProgress >= 0.94
      ? storyMessages.length - 1
      : 1 + Math.floor(((journeyProgress - 0.07) / 0.87) * (storyMessages.length - 2))
  const activeMessage: DriveMessage = selectedStar
    ? { id: `star-${selectedStar.id}`, kind: 'star', star: selectedStar }
    : storyMessages[messageIndex]

  const announce = useCallback((message: string) => {
    setNotice(message)
  }, [])

  useEffect(() => {
    const saved = writeJourney(data)
    setStorageReady(saved)
  }, [data])

  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(''), 3400)
    return () => window.clearTimeout(timer)
  }, [notice])

  useEffect(() => {
    if (adminOpen) {
      adminWasOpen.current = true
      adminClose.current?.focus()
    } else if (adminWasOpen.current) {
      adminWasOpen.current = false
      adminTrigger.current?.focus()
    }
  }, [adminOpen])

  useEffect(() => {
    const ids = [
      ...data.gallery.flatMap((item) => (item.mediaId ? [item.mediaId] : [])),
      ...data.playlist.flatMap((item) => (item.mediaId ? [item.mediaId] : [])),
      ...(data.voiceNotes ?? []).map((item) => item.mediaId),
    ]
    let active = true
    const urls: string[] = []
    Promise.all(
      [...new Set(ids)].map(async (id) => {
        const record = await getMedia(id).catch(() => undefined)
        if (!record) return [id, ''] as const
        const url = URL.createObjectURL(record.blob)
        urls.push(url)
        return [id, url] as const
      }),
    ).then((entries) => {
      if (active) setMediaUrls(Object.fromEntries(entries.filter(([, url]) => url)))
      else urls.forEach(URL.revokeObjectURL)
    })
    return () => {
      active = false
      urls.forEach(URL.revokeObjectURL)
    }
  }, [data.gallery, data.playlist, data.voiceNotes])

  useEffect(() => {
    let frame = 0
    const updateProgress = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const track = trackRef.current
        if (!track) return
        const range = Math.max(1, track.scrollWidth - track.clientWidth)
        setJourneyProgress(Math.min(1, Math.max(0, track.scrollLeft / range)))
      })
    }
    updateProgress()
    const track = trackRef.current
    track?.addEventListener('scroll', updateProgress, { passive: true })
    window.addEventListener('resize', updateProgress)
    return () => {
      cancelAnimationFrame(frame)
      track?.removeEventListener('scroll', updateProgress)
      window.removeEventListener('resize', updateProgress)
    }
  }, [data.duration])

  // Once the visitor starts, the road carries the story forward at a calm,
  // continuous pace. Manual scrolling remains available; pause stops the drive.
  useEffect(() => {
    const track = trackRef.current
    if (!journeyStarted || motionPaused || reduceMotion || !track) return

    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth)
    if (maxScroll <= 0) return

    const durationMs = (data.duration ?? 8) * 60 * 1000
    const pixelsPerMs = maxScroll / durationMs
    let previousTime = 0
    let frame = 0

    const cruise = (time: number) => {
      if (!previousTime) previousTime = time
      const elapsed = Math.min(80, time - previousTime)
      previousTime = time
      track.scrollLeft = Math.min(maxScroll, track.scrollLeft + elapsed * pixelsPerMs)
      if (track.scrollLeft >= maxScroll - 1) {
        setJourneyStarted(false)
        return
      }
      frame = requestAnimationFrame(cruise)
    }

    frame = requestAnimationFrame(cruise)
    return () => cancelAnimationFrame(frame)
  }, [journeyStarted, motionPaused, reduceMotion, data.duration])

  const updateData = useCallback((update: (previous: JourneyData) => JourneyData) => {
    setData((previous) => update(previous))
  }, [])

  const updateTimeline = (id: string, key: keyof TimelineEntry, value: string) =>
    updateData((previous) => ({
      ...previous,
      timeline: previous.timeline.map((item) =>
        item.id === id ? { ...item, [key]: value } : item,
      ),
    }))

  const updateReflection = (
    collection: 'reflections' | 'possibilities',
    id: string,
    key: keyof Reflection,
    value: string,
  ) =>
    updateData((previous) => ({
      ...previous,
      [collection]: previous[collection].map((item) =>
        item.id === id ? { ...item, [key]: value } : item,
      ),
    }))

  const updateConstellation = (
    id: string,
    update: (constellation: Constellation) => Constellation,
  ) =>
    updateData((previous) => ({
      ...previous,
      constellations: previous.constellations.map((item) =>
        item.id === id ? update(item) : item,
      ),
    }))

  const updateGallery = (id: string, key: keyof GalleryItem, value: string) =>
    updateData((previous) => ({
      ...previous,
      gallery: previous.gallery.map((item) =>
        item.id === id ? { ...item, [key]: value } : item,
      ),
    }))

  const updatePlaylist = (id: string, key: keyof PlaylistItem, value: string) =>
    updateData((previous) => ({
      ...previous,
      playlist: previous.playlist.map((item) =>
        item.id === id ? { ...item, [key]: value } : item,
      ),
    }))

  const addGalleryFiles = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? [])
    for (const file of files) {
      if (!file.type.startsWith('image/') && !file.type.startsWith('video/')) {
        announce(`“${file.name}” is not a supported image or video.`)
        continue
      }
      if (file.size > 40 * 1024 * 1024) {
        announce(`“${file.name}” is larger than the 40 MB per-file limit.`)
        continue
      }
      const id = makeId()
      try {
        await saveMedia({ id, name: file.name, type: file.type, blob: file })
        updateData((previous) => ({
          ...previous,
          gallery: [
            ...previous.gallery,
            {
              id: makeId(),
              title: file.name.replace(/\.[^.]+$/, ''),
              caption: '',
              date: '',
              mediaId: id,
              mediaType: file.type,
              fileName: file.name,
            },
          ],
        }))
      } catch {
        announce(`Could not save “${file.name}” on this device.`)
      }
    }
    event.target.value = ''
  }

  const addAudioFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('audio/')) {
      announce('Choose a supported audio file.')
      event.target.value = ''
      return
    }
    if (file.size > 40 * 1024 * 1024) {
      announce('Audio files must be 40 MB or smaller.')
      event.target.value = ''
      return
    }
    const id = makeId()
    try {
      await saveMedia({ id, name: file.name, type: file.type, blob: file })
      updateData((previous) => ({
        ...previous,
        playlist: [
          ...previous.playlist,
          {
            id: makeId(),
            title: file.name.replace(/\.[^.]+$/, ''),
            artist: 'Local audio file',
            mediaId: id,
            fileName: file.name,
            type: 'audio',
          },
        ],
      }))
      announce('Audio added. It will only play when you press play.')
    } catch {
      announce('Could not save this audio file on the device.')
    }
    event.target.value = ''
  }

  const addVoiceNote = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('audio/')) {
      announce('Choose a supported audio file for the voice note.')
      event.target.value = ''
      return
    }
    if (file.size > 40 * 1024 * 1024) {
      announce('Voice notes must be 40 MB or smaller.')
      event.target.value = ''
      return
    }
    const id = makeId()
    try {
      await saveMedia({ id, name: file.name, type: file.type, blob: file })
      updateData((previous) => ({
        ...previous,
        voiceNotes: [
          ...(previous.voiceNotes ?? []),
          {
            id: makeId(),
            title: file.name.replace(/\.[^.]+$/, ''),
            mediaId: id,
            mediaType: file.type,
            fileName: file.name,
          },
        ],
      }))
      announce('Voice note added. It will only play when selected.')
    } catch {
      announce('Could not save this voice note on the device.')
    }
    event.target.value = ''
  }

  const addPlaylistLink = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    const formData = new FormData(form)
    const rawUrl = String(formData.get('url') ?? '').trim()
    const title = String(formData.get('title') ?? '').trim()
    const artist = String(formData.get('artist') ?? '').trim()
    try {
      const url = new URL(rawUrl)
      if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Unsupported protocol')
      updateData((previous) => ({
        ...previous,
        playlist: [
          ...previous.playlist,
          { id: makeId(), title: title || url.hostname, artist, url: url.href, type: 'link' },
        ],
      }))
      form.reset()
      announce('Link added to the playlist.')
    } catch {
      announce('Add a complete web link beginning with https://')
    }
  }

  const saveDraft = () => {
    const draft: Draft = {
      id: makeId(),
      savedAt: new Date().toISOString(),
      data: JSON.parse(JSON.stringify(data)) as JourneyData,
    }
    const nextDrafts = [draft, ...drafts].slice(0, 12)
    if (!writeDrafts(nextDrafts)) {
      announce('This draft could not be saved. Check available browser storage.')
      return
    }
    setDrafts(nextDrafts)
    announce('Draft saved on this device.')
  }

  const restoreDraft = (draft: Draft) => {
    setData(JSON.parse(JSON.stringify(draft.data)) as JourneyData)
    announce('Draft restored. Your current version is still in the latest backup.')
  }

  const deleteDraft = (id: string) => {
    const nextDrafts = drafts.filter((draft) => draft.id !== id)
    writeDrafts(nextDrafts)
    setDrafts(nextDrafts)
    void removeUnreferencedMedia(data, nextDrafts)
  }

  const exportBackup = async () => {
    try {
      const records = await getAllMedia()
      const media = await Promise.all(
        records.map(async (record) => ({
          id: record.id,
          name: record.name,
          type: record.type,
          dataUrl: await blobToDataUrl(record.blob),
        })),
      )
      const payload = {
        format: 'somewhere-under-the-same-stars',
        version: 1,
        exportedAt: new Date().toISOString(),
        data,
        media,
      }
      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: 'application/json',
      })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `same-stars-backup-${new Date().toISOString().slice(0, 10)}.json`
      link.click()
      URL.revokeObjectURL(url)
      announce('Private backup downloaded to this device.')
    } catch {
      announce('Backup could not be created. Try removing a very large media file.')
    }
  }

  const importBackup = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (file.size > 100 * 1024 * 1024) {
      announce('Backup files must be 100 MB or smaller.')
      event.target.value = ''
      return
    }
    try {
      const parsed = JSON.parse(await file.text()) as {
        format?: string
        version?: number
        data?: unknown
        media?: Array<{ id: string; name: string; type: string; dataUrl: string }>
      }
      if (
        parsed.format !== 'somewhere-under-the-same-stars' ||
        parsed.version !== 1 ||
        !isJourneyData(parsed.data)
      ) {
        throw new Error('This is not a compatible backup.')
      }
      if (parsed.media !== undefined && !Array.isArray(parsed.media)) {
        throw new Error('Backup media list is invalid.')
      }
      const records = await Promise.all((parsed.media ?? []).map(dataUrlToMedia))
      if (new Set(records.map((record) => record.id)).size !== records.length) {
        throw new Error('Backup contains duplicate media identifiers.')
      }
      const restoredMediaIds = new Set(records.map((record) => record.id))
      const referencedIds = [
        ...parsed.data.gallery.map((item) => item.mediaId),
        ...parsed.data.playlist.map((item) => item.mediaId),
        ...(parsed.data.voiceNotes ?? []).map((item) => item.mediaId),
      ].filter((id): id is string => Boolean(id))
      if (referencedIds.some((id) => !restoredMediaIds.has(id))) {
        throw new Error('Backup is missing one or more referenced media files.')
      }
      await replaceMedia(records)
      setData(parsed.data as JourneyData)
      announce('Backup restored on this device.')
    } catch {
      announce('That backup could not be read. Choose a valid JSON backup file.')
    }
    event.target.value = ''
  }

  const removeGalleryItem = async (item: GalleryItem) => {
    const nextData = {
      ...data,
      gallery: data.gallery.filter((entry) => entry.id !== item.id),
    }
    updateData((previous) => ({
      ...previous,
      gallery: previous.gallery.filter((entry) => entry.id !== item.id),
    }))
    await removeUnreferencedMedia(nextData, drafts)
    announce('Memory removed from this device.')
  }

  const removePlaylistItem = async (item: PlaylistItem) => {
    const nextData = {
      ...data,
      playlist: data.playlist.filter((entry) => entry.id !== item.id),
    }
    updateData((previous) => ({
      ...previous,
      playlist: previous.playlist.filter((entry) => entry.id !== item.id),
    }))
    await removeUnreferencedMedia(nextData, drafts)
  }

  const removeVoiceNote = async (item: VoiceNote) => {
    const nextData = {
      ...data,
      voiceNotes: (data.voiceNotes ?? []).filter((entry) => entry.id !== item.id),
    }
    updateData((previous) => ({
      ...previous,
      voiceNotes: (previous.voiceNotes ?? []).filter((entry) => entry.id !== item.id),
    }))
    await removeUnreferencedMedia(nextData, drafts)
    announce('Voice note removed from this device.')
  }

  const exportInfo =
    'This experience stores text in this browser and uploaded media in this device’s IndexedDB. It has no backend, analytics, or automatic audio.'

  const sceneStyle = {
    '--city-opacity': Math.max(0, 1 - journeyProgress * 4.5),
    '--city-shift': `${-journeyProgress * 72}px`,
    '--ridge-opacity': Math.min(1, Math.max(0, (journeyProgress - 0.24) * 2.8)),
    '--ridge-shift': `${journeyProgress * 28}px`,
    '--tree-shift': `${-journeyProgress * 84}px`,
    '--coast-opacity': data.scenery === 'coastal'
      ? Math.min(1, Math.max(0, (journeyProgress - 0.35) * 3))
      : 0,
    '--coast-shift': `${journeyProgress * 24}px`,
    '--journey-progress': journeyProgress,
  } as CSSProperties
  const moveJourney = (direction: -1 | 1) => {
    const track = trackRef.current
    if (!track) return
    setSelectedStar(null)
    setJourneyStarted(false)
    const distance = Math.max(220, Math.round(track.clientWidth * 0.34))
    const target = Math.min(
      Math.max(0, track.scrollLeft + direction * distance),
      Math.max(0, track.scrollWidth - track.clientWidth),
    )
    track.scrollTo({ left: target, behavior: reduceMotion ? 'auto' : 'smooth' })
    track.focus({ preventScroll: true })
  }

  const beginJourney = () => {
    const track = trackRef.current
    if (!track) return
    setSelectedStar(null)
    track.focus({ preventScroll: true })
    const firstMove = Math.max(180, Math.round(track.clientWidth * 0.12))
    if (track.scrollLeft < firstMove) {
      track.scrollTo({ left: firstMove, behavior: reduceMotion ? 'auto' : 'smooth' })
    }
    setJourneyStarted(!reduceMotion)
  }

  return (
    <div className="app-shell drive-app">
      <Starscape />
      <div className="ambient-glow" aria-hidden="true" />
      <header className="site-header">
        <div className="wordmark">
          <span className="wordmark__symbol"><Moon size={16} strokeWidth={1.35} /></span>
          <span>SOMEWHERE <em>UNDER</em> THE SAME STARS</span>
        </div>
        <div className="header-actions">
          <span className="privacy-chip" title="Private to this device">
            <LockKeyhole size={12} aria-hidden="true" />
            <span className="privacy-chip-full">JUST FOR THIS DEVICE</span>
            <span className="privacy-chip-compact" aria-hidden="true">ON DEVICE</span>
          </span>
          <button
            className="icon-button admin-trigger"
            ref={adminTrigger}
            onClick={() => setAdminOpen(true)}
            aria-label="Open private editor"
            title="Private editor"
          >
            <Settings2 size={17} />
          </button>
        </div>
      </header>

      <main className="drive-stage" style={sceneStyle} data-scenery={data.scenery ?? 'mountain'} data-drive-state={journeyProgress >= 0.995 ? 'parked' : journeyStarted ? 'moving' : 'waiting'} data-drive-paused={motionPaused ? 'true' : 'false'}>
        <div
          className={`windshield-scene ${motionPaused || reduceMotion ? 'is-paused' : ''}`}
          data-camera={
            (journeyProgress > 0.29 && journeyProgress < 0.37) ||
            (journeyProgress > 0.67 && journeyProgress < 0.75)
              ? 'exterior'
              : 'interior'
          }
          data-weather={journeyProgress > 0.46 && journeyProgress < 0.64 ? 'rain' : 'clear'}
          role="region"
          aria-label="Night-drive scene with interactive journey stops and star notes"
        >
          <div className="scene-sky" />
          <div className="scene-rain" aria-hidden="true">
            <i className="scene-rain__streaks" />
            <i className="scene-rain__wiper" />
          </div>
          <div className="scene-moon" />
          <div className="scene-city" aria-hidden="true">
            {Array.from({ length: 28 }, (_, index) => (
              <i key={index} style={{ left: `${(index * 37 + 3) % 100}%`, height: `${10 + (index * 17) % 28}px` }} />
            ))}
          </div>
          <div className="scene-coast" aria-hidden="true" />
          <div className="scene-ridges" aria-hidden="true"><i /><i /><i /></div>
          <div className="scene-trees" aria-hidden="true"><i /><i /><i /><i /><i /><i /><i /></div>
          <div className="scene-horizon" />
          <div className="scene-road">
            <i className="road-edge road-edge--left" />
            <i className="road-edge road-edge--right" />
            <i className="road-dashes" />
            <i className="road-trail road-trail--left" />
            <i className="road-trail road-trail--right" />
          </div>
          <div className="scene-dashboard"><i /><span /></div>
          <div className="scene-passing-lights" aria-hidden="true">
            <i className="passing-light passing-light--left" />
            <i className="passing-light passing-light--right" />
            <i className="passing-light passing-light--far-left" />
            <i className="passing-light passing-light--far-right" />
          </div>
          <div className="scene-edge scene-edge--left" aria-hidden="true" />
          <div className="scene-edge scene-edge--right" aria-hidden="true" />
          <div className="exterior-cutaway" aria-hidden="true">
            <div className="exterior-cutaway__moon" />
            <div className="exterior-cutaway__hills" />
            <div className="exterior-cutaway__road" />
            <div className="exterior-cutaway__car">
              <i className="exterior-cutaway__window" />
              <i className="exterior-cutaway__wheel exterior-cutaway__wheel--left" />
              <i className="exterior-cutaway__wheel exterior-cutaway__wheel--right" />
              <i className="exterior-cutaway__headlight" />
              <i className="exterior-cutaway__taillight" />
            </div>
            <span className="exterior-cutaway__caption">SOMEWHERE BETWEEN HERE AND THE STARS</span>
          </div>
        </div>

        <div className="journey-overlay">
          <div className="scene-star-map" role="group" aria-label="Choose a star to reveal its note">
            {activeConstellation?.stars.map((star) => (
              <button
                key={star.id}
                className={`scene-star ${selectedStar?.id === star.id ? 'is-selected' : ''}`}
                style={{ left: `${star.x}%`, top: `${star.y}%` }}
                aria-label={star.label ? `Star: ${star.label}` : 'An unnamed star'}
                aria-pressed={selectedStar?.id === star.id}
                onClick={() => setSelectedStar(star)}
              />
            ))}
          </div>
          <div className="scene-controls">
            <span className="drive-status" aria-live="polite">
              {journeyProgress >= 0.995 ? 'PARKED BENEATH THE STARS' : journeyStarted ? 'THE NIGHT DRIVE' : 'A QUIET NIGHT'}
            </span>
            <button
              type="button"
              aria-label="Previous journey moment"
              title="Previous moment"
              onClick={() => moveJourney(-1)}
            >
              <ArrowRight size={14} style={{ transform: 'rotate(180deg)' }} />
            </button>
            <button
              type="button"
              onClick={() => setMotionPaused((paused) => !paused)}
              aria-pressed={Boolean(motionPaused || reduceMotion)}
              aria-label={reduceMotion
                ? 'Ambient motion is disabled by the reduced-motion preference'
                : motionPaused ? 'Resume ambient motion' : 'Pause ambient motion'}
              disabled={Boolean(reduceMotion)}
            >
              {motionPaused ? <Play size={14} /> : <Pause size={14} />}
              <span>{reduceMotion ? 'MOTION REDUCED' : motionPaused ? 'RESUME DRIVE' : 'PAUSE DRIVE'}</span>
            </button>
            <button
              type="button"
              aria-label="Next journey moment"
              title="Next moment"
              onClick={() => moveJourney(1)}
            >
              <ArrowRight size={14} />
            </button>
          </div>
        </div>

        <div
          className="drive-content"
          ref={trackRef}
          role="region"
          aria-label="Continuous night drive. Swipe, use a horizontal trackpad gesture, or use the arrow keys for short moves."
          aria-keyshortcuts="ArrowLeft ArrowRight Home End"
          tabIndex={0}
          onKeyDown={(event) => {
            if (event.target instanceof HTMLElement && event.target.matches('input, textarea, select, audio, button, a')) {
              return
            }
            if (
              event.target instanceof HTMLElement &&
              event.target.closest('.windshield-message-panel') &&
              ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'].includes(event.key)
            ) {
              return
            }
            const track = trackRef.current
            if (!track) return
            if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
              event.preventDefault()
              const distance = Math.max(72, Math.round(track.clientWidth * 0.1))
              track.scrollBy({
                left: event.key === 'ArrowRight' ? distance : -distance,
                behavior: reduceMotion ? 'instant' : 'smooth',
              })
            } else if (event.key === 'Home') {
              event.preventDefault()
              track.scrollTo({ left: 0, behavior: reduceMotion ? 'instant' : 'smooth' })
            } else if (event.key === 'End') {
              event.preventDefault()
              track.scrollTo({ left: track.scrollWidth, behavior: reduceMotion ? 'instant' : 'smooth' })
            }
          }}
        >
          <div className="drive-runway" style={{ width: `${(data.duration ?? 8) * 65}vw` }}>
            <div className="drive-message-viewport">
              <AnimatePresence mode="wait" initial={false}>
                <motion.article
                  key={activeMessage.id}
                  className={`windshield-message-panel ${activeMessage.kind === 'opening' ? 'windshield-message-panel--opening' : ''}`}
                  tabIndex={0}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: reduceMotion ? 0 : 0.24, ease: 'easeOut' }}
                  aria-live="polite"
                  aria-atomic="true"
                >
                  {activeMessage.kind === 'opening' && (
                    <>
                      <p className="eyebrow hero-eyebrow"><span /> A QUIET PLACE TO BEGIN</p>
                      <h1>{data.title}</h1>
                      <p className="hero-subtitle">{data.subtitle}</p>
                      <button className="drive-button" onClick={beginJourney}>
                        <span>Let’s take the long way</span><ArrowRight size={17} />
                      </button>
                      <p className="hero-footnote">No reply is required. You can leave at any time.</p>
                      <p className="horizontal-hint">Settle in. The road will carry us forward.</p>
                    </>
                  )}

                  {activeMessage.kind === 'timeline' && (
                    <>
                      <p className="eyebrow">MOMENTS ALONG THE WAY</p>
                      {activeMessage.entry ? (
                        <>
                          <p className="timeline-date">{activeMessage.entry.date || 'A moment, if it feels true'}</p>
                          <h2>{activeMessage.entry.title}</h2>
                          <p>{activeMessage.entry.body || 'A space for a real memory, in your own words.'}</p>
                        </>
                      ) : (
                        <>
                          <h2>The road behind us</h2>
                          <p>Nothing has to be filled in. Add only a memory you know is true in the private editor.</p>
                        </>
                      )}
                      <p className="small-note"><LockKeyhole size={13} /> A prompt, not an assumption about your story.</p>
                    </>
                  )}

                  {activeMessage.kind === 'constellation' && (
                    <>
                      <p className="eyebrow">A LITTLE ROOM IN THE SKY</p>
                      <h2>{activeConstellation?.name ?? 'The night sky'}</h2>
                      <p className="quiet-copy">{activeConstellation?.note ?? 'Leave this stretch of sky open.'}</p>
                      {data.constellations.length > 1 && (
                        <div className="constellation-tabs" role="group" aria-label="Choose a constellation">
                          {data.constellations.map((constellation) => (
                            <button
                              key={constellation.id}
                              className={constellation.id === activeConstellation?.id ? 'is-selected' : ''}
                              aria-pressed={constellation.id === activeConstellation?.id}
                              onClick={() => {
                                setSelectedConstellation(constellation.id)
                                setSelectedStar(null)
                              }}
                            >
                              {constellation.name}
                            </button>
                          ))}
                        </div>
                      )}
                      <p className="small-note">Choose a light above to see its note here.</p>
                    </>
                  )}

                  {activeMessage.kind === 'gallery' && (
                    <>
                      <p className="eyebrow">A MEMORY, IF YOU WANT IT</p>
                      <GalleryStop
                        gallery={activeMessage.item ? [activeMessage.item] : []}
                        mediaUrls={mediaUrls}
                        onUpload={() => galleryInput.current?.click()}
                      />
                    </>
                  )}

                  {activeMessage.kind === 'reflection' && (
                    <>
                      <p className="eyebrow">A QUIET CONVERSATION</p>
                      <ReflectionStop reflection={activeMessage.item} />
                    </>
                  )}

                  {activeMessage.kind === 'possibility' && (
                    <>
                      <p className="eyebrow">A POSSIBILITY, HELD GENTLY</p>
                      <PossibilitiesStop possibility={activeMessage.item} />
                    </>
                  )}

                  {activeMessage.kind === 'playlist' && (
                    <>
                      <p className="eyebrow">WHEN THE ROAD GETS QUIETER</p>
                      <PlaylistStop
                        title={data.playlistTitle}
                        intro={data.playlistIntro}
                        playlist={activeMessage.item ? [activeMessage.item] : []}
                        trackIndex={activeMessage.index}
                        mediaUrls={mediaUrls}
                      />
                    </>
                  )}

                  {activeMessage.kind === 'voice' && (
                    <>
                      <p className="eyebrow">A VOICE NOTE, ONLY IF YOU CHOOSE</p>
                      <h2>{activeMessage.note.title}</h2>
                      {mediaUrls[activeMessage.note.mediaId] ? (
                        <audio
                          controls
                          preload="none"
                          src={mediaUrls[activeMessage.note.mediaId]}
                          aria-label={`Play ${activeMessage.note.title}`}
                        />
                      ) : <p>Audio is not available on this device.</p>}
                    </>
                  )}

                  {activeMessage.kind === 'arrival' && (
                    <>
                      <p className="eyebrow">PARKED HERE, FOR A WHILE</p>
                      <p className="panel-scroll-hint"><ChevronDown size={14} /> Scroll inside this note for the letter and private choices.</p>
                      <LetterStop title={data.letterTitle} letter={data.letter} />
                      <DestinationStop
                        prompt={data.destinationPrompt}
                        selectedReply={selectedReply}
                        setSelectedReply={setSelectedReply}
                        acknowledgement={localAcknowledgement}
                        setAcknowledgement={setLocalAcknowledgement}
                      />
                    </>
                  )}

                  {activeMessage.kind === 'star' && (
                    <>
                      <button className="message-dismiss" onClick={() => setSelectedStar(null)} aria-label="Close star note">
                        <X size={15} />
                      </button>
                      <p className="eyebrow">A LIGHT IN THE WINDSHIELD</p>
                      <h2>{activeMessage.star.label || 'A small light in the sky'}</h2>
                      {activeConstellation?.note && <p>{activeConstellation.note}</p>}
                    </>
                  )}
                </motion.article>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </main>

      <input
        className="visually-hidden"
        ref={galleryInput}
        type="file"
        accept="image/*,video/*"
        multiple
        onChange={addGalleryFiles}
        aria-label="Add images or videos to the memory gallery"
      />
      <input
        className="visually-hidden"
        ref={voiceInput}
        type="file"
        accept="audio/*"
        onChange={addVoiceNote}
        aria-label="Add an optional voice note"
      />
      <input
        className="visually-hidden"
        ref={audioInput}
        type="file"
        accept="audio/*"
        onChange={addAudioFile}
        aria-label="Add an audio file to the playlist"
      />

      <AnimatePresence>
        {adminOpen && (
          <motion.div
            className="admin-scrim"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setAdminOpen(false)
            }}
          >
            <motion.aside
              className="admin-panel"
              role="dialog"
              aria-modal="true"
              aria-labelledby="admin-title"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={transition}
              onKeyDown={(event: KeyboardEvent<HTMLElement>) => {
                if (event.key === 'Escape') setAdminOpen(false)
                if (event.key === 'Tab') {
                  const focusable = event.currentTarget.querySelectorAll<HTMLElement>(
                    'button:not([disabled]), input:not([disabled]):not(.visually-hidden), textarea:not([disabled]), summary, a[href]',
                  )
                  const first = focusable[0]
                  const last = focusable[focusable.length - 1]
                  if (event.shiftKey && document.activeElement === first) {
                    event.preventDefault()
                    last?.focus()
                  } else if (!event.shiftKey && document.activeElement === last) {
                    event.preventDefault()
                    first?.focus()
                  }
                }
              }}
            >
              <div className="admin-header">
                <div>
                  <p className="eyebrow"><Settings2 size={13} /> PRIVATE EDITOR</p>
                  <h2 id="admin-title">Make this yours.</h2>
                  <p>Your edits stay in this browser. The editor is not password-protected.</p>
                </div>
                <button
                  className="icon-button"
                  ref={adminClose}
                  onClick={() => setAdminOpen(false)}
                  aria-label="Close private editor"
                >
                  <X size={19} />
                </button>
              </div>
              <div className="admin-actions">
                <button className="admin-action-button" onClick={saveDraft}>
                  <Save size={15} /> Save draft
                </button>
                <button
                  className="admin-action-button"
                  onClick={() => {
                    setAdminOpen(false)
                    announce('Previewing the journey. Your changes remain saved locally.')
                  }}
                >
                  <Eye size={15} /> Preview
                </button>
              </div>
              <p className="storage-status">
                <span className={storageReady ? 'status-dot' : 'status-dot status-dot--error'} />
                {storageReady ? 'Changes save on this device' : 'Storage is full or unavailable'}
              </p>

              <div className="admin-sections">
                <AdminGroup title="Opening" step={0}>
                  <Field
                    label="Main heading"
                    value={data.title}
                    onChange={(value) => updateData((previous) => ({ ...previous, title: value }))}
                  />
                  <Field
                    label="Supporting line"
                    value={data.subtitle}
                    multiline
                    onChange={(value) => updateData((previous) => ({ ...previous, subtitle: value }))}
                  />
                </AdminGroup>

                <AdminGroup title="Drive atmosphere" icon={<Moon size={13} />}>
                  <label className="editor-field">
                    <span>Scenery</span>
                    <select
                      value={data.scenery ?? 'mountain'}
                      onChange={(event) =>
                        updateData((previous) => ({
                          ...previous,
                          scenery: event.target.value as JourneyData['scenery'],
                        }))
                      }
                    >
                      <option value="mountain">Mountain road</option>
                      <option value="coastal">Coastal road</option>
                      <option value="open-highway">Open highway</option>
                    </select>
                  </label>
                  <label className="editor-field">
                    <span>Journey length · {data.duration ?? 8} minutes</span>
                    <input
                      type="range"
                      min="6"
                      max="12"
                      step="1"
                      value={data.duration ?? 8}
                      onChange={(event) =>
                        updateData((previous) => ({
                          ...previous,
                          duration: Number(event.target.value),
                        }))
                      }
                    />
                    <small className="field-hint">Controls how much horizontal road there is between moments.</small>
                  </label>
                </AdminGroup>

                <AdminGroup title="The road behind us" step={1}>
                  {data.timeline.map((item, index) => (
                    <div className="admin-entry" key={item.id}>
                      <p className="entry-number">MOMENT {String(index + 1).padStart(2, '0')}</p>
                      <Field
                        label="Heading"
                        value={item.title}
                        onChange={(value) => updateTimeline(item.id, 'title', value)}
                      />
                      <Field
                        label="Date or prompt"
                        value={item.date}
                        onChange={(value) => updateTimeline(item.id, 'date', value)}
                      />
                      <Field
                        label="Your words"
                        value={item.body}
                        placeholder="Only add a memory you know is true."
                        multiline
                        onChange={(value) => updateTimeline(item.id, 'body', value)}
                      />
                      <RemoveButton
                        label="Remove moment"
                        onClick={() =>
                          updateData((previous) => ({
                            ...previous,
                            timeline: previous.timeline.filter((entry) => entry.id !== item.id),
                          }))
                        }
                      />
                    </div>
                  ))}
                  <AddButton
                    onClick={() =>
                      updateData((previous) => ({
                        ...previous,
                        timeline: [
                          ...previous.timeline,
                          {
                            id: makeId(),
                            title: 'A moment to name',
                            date: 'A time, if you remember it',
                            body: '',
                          },
                        ],
                      }))
                    }
                  >
                    Add a timeline moment
                  </AddButton>
                </AdminGroup>

                <AdminGroup title="The constellation" step={2}>
                  {data.constellations.map((constellation, index) => (
                    <div className="admin-entry" key={constellation.id}>
                      <p className="entry-number">CATEGORY {String(index + 1).padStart(2, '0')}</p>
                      <Field
                        label="Category"
                        value={constellation.name}
                        onChange={(value) =>
                          updateConstellation(constellation.id, (item) => ({ ...item, name: value }))
                        }
                      />
                      <Field
                        label="Meaning"
                        value={constellation.note}
                        multiline
                        onChange={(value) =>
                          updateConstellation(constellation.id, (item) => ({ ...item, note: value }))
                        }
                      />
                      {constellation.stars.map((star, starIndex) => (
                        <Field
                          key={star.id}
                          label={`Star ${starIndex + 1}`}
                          value={star.label}
                          placeholder="A real detail, in a few words"
                          onChange={(value) =>
                            updateConstellation(constellation.id, (item) => ({
                              ...item,
                              stars: item.stars.map((entry) =>
                                entry.id === star.id ? { ...entry, label: value } : entry,
                              ),
                            }))
                          }
                        />
                      ))}
                      <RemoveButton
                        label="Remove category"
                        onClick={() => {
                          const next = data.constellations.filter((item) => item.id !== constellation.id)
                          updateData((previous) => ({ ...previous, constellations: next }))
                          if (selectedConstellation === constellation.id) {
                            setSelectedConstellation(next[0]?.id ?? '')
                          }
                        }}
                      />
                    </div>
                  ))}
                  <AddButton
                    onClick={() => {
                      const constellation: Constellation = {
                        id: makeId(),
                        name: 'A new constellation',
                        note: 'Name what belongs here, in your own words.',
                        stars: [{ id: makeId(), x: 50, y: 46, label: '' }],
                      }
                      updateData((previous) => ({
                        ...previous,
                        constellations: [...previous.constellations, constellation],
                      }))
                      setSelectedConstellation(constellation.id)
                    }}
                  >
                    Add a category
                  </AddButton>
                </AdminGroup>

                <AdminGroup title="Small things to keep" step={3}>
                  <p className="admin-help">
                    Add image or video files from this device. They stay in local browser storage.
                  </p>
                  <button className="upload-button" onClick={() => galleryInput.current?.click()}>
                    <ImagePlus size={16} /> Add photos or videos
                  </button>
                  {data.gallery.map((item) => (
                    <div className="admin-entry" key={item.id}>
                      <p className="entry-number">{item.fileName ?? 'MEMORY'}</p>
                      <Field
                        label="Title"
                        value={item.title}
                        onChange={(value) => updateGallery(item.id, 'title', value)}
                      />
                      <Field
                        label="Caption"
                        value={item.caption}
                        placeholder="A detail, if you want to add one."
                        multiline
                        onChange={(value) => updateGallery(item.id, 'caption', value)}
                      />
                      <Field
                        label="Date or moment"
                        value={item.date ?? ''}
                        placeholder="Optional"
                        onChange={(value) => updateGallery(item.id, 'date', value)}
                      />
                      <RemoveButton label="Remove media" onClick={() => void removeGalleryItem(item)} />
                    </div>
                  ))}
                  {data.gallery.length === 0 && <p className="empty-admin">No media added yet.</p>}
                  <div className="voice-editor">
                    <p className="entry-number">OPTIONAL VOICE NOTES</p>
                    <p className="admin-help">Record or choose audio to add as an optional listening moment. It never plays automatically.</p>
                    <button className="upload-button" onClick={() => voiceInput.current?.click()}>
                      <FileAudio2 size={16} /> Add a voice note
                    </button>
                    {(data.voiceNotes ?? []).map((note) => (
                      <div className="admin-entry" key={note.id}>
                        <Field
                          label="Voice note title"
                          value={note.title}
                          onChange={(value) =>
                            updateData((previous) => ({
                              ...previous,
                              voiceNotes: (previous.voiceNotes ?? []).map((entry) =>
                                entry.id === note.id ? { ...entry, title: value } : entry,
                              ),
                            }))
                          }
                        />
                        {mediaUrls[note.mediaId] && (
                          <audio controls preload="none" src={mediaUrls[note.mediaId]} aria-label={`Preview ${note.title}`} />
                        )}
                        <RemoveButton label="Remove voice note" onClick={() => void removeVoiceNote(note)} />
                      </div>
                    ))}
                    {(data.voiceNotes ?? []).length === 0 && <p className="empty-admin">No voice notes added.</p>}
                  </div>
                </AdminGroup>

                <AdminGroup title="A moment to be honest" step={4}>
                  {data.reflections.map((item) => (
                    <div className="admin-entry" key={item.id}>
                      <Field
                        label="Section"
                        value={item.title}
                        onChange={(value) => updateReflection('reflections', item.id, 'title', value)}
                      />
                      <Field
                        label="Your reflection"
                        value={item.body}
                        placeholder="Write only what you can stand behind."
                        multiline
                        onChange={(value) => updateReflection('reflections', item.id, 'body', value)}
                      />
                    </div>
                  ))}
                  <AddButton
                    onClick={() =>
                      updateData((previous) => ({
                        ...previous,
                        reflections: [
                          ...previous.reflections,
                          { id: makeId(), title: 'A thought to sit with', body: '' },
                        ],
                      }))
                    }
                  >
                    Add a reflection
                  </AddButton>
                </AdminGroup>

                <AdminGroup title="If the road continues" step={5}>
                  {data.possibilities.map((item) => (
                    <div className="admin-entry" key={item.id}>
                      <Field
                        label="Possibility"
                        value={item.title}
                        onChange={(value) => updateReflection('possibilities', item.id, 'title', value)}
                      />
                      <Field
                        label="Details"
                        value={item.body}
                        multiline
                        onChange={(value) => updateReflection('possibilities', item.id, 'body', value)}
                      />
                    </div>
                  ))}
                  <AddButton
                    onClick={() =>
                      updateData((previous) => ({
                        ...previous,
                        possibilities: [
                          ...previous.possibilities,
                          { id: makeId(), title: 'A possibility', body: '' },
                        ],
                      }))
                    }
                  >
                    Add a possibility
                  </AddButton>
                </AdminGroup>

                <AdminGroup title="Nighttime playlist" step={6}>
                  <Field
                    label="Playlist title"
                    value={data.playlistTitle}
                    onChange={(value) =>
                      updateData((previous) => ({ ...previous, playlistTitle: value }))
                    }
                  />
                  <Field
                    label="Introduction"
                    value={data.playlistIntro}
                    multiline
                    onChange={(value) =>
                      updateData((previous) => ({ ...previous, playlistIntro: value }))
                    }
                  />
                  <button className="upload-button" onClick={() => audioInput.current?.click()}>
                    <FileAudio2 size={16} /> Add local audio
                  </button>
                  <form className="link-form" onSubmit={addPlaylistLink}>
                    <p className="entry-number">OR ADD AN AUDIO LINK</p>
                    <label className="editor-field">
                      <span>Link</span><input name="url" type="url" placeholder="https://…" required />
                    </label>
                    <label className="editor-field">
                      <span>Track name</span><input name="title" placeholder="Optional" />
                    </label>
                    <label className="editor-field">
                      <span>Artist</span><input name="artist" placeholder="Optional" />
                    </label>
                    <button className="text-button" type="submit"><Plus size={14} /> Add link</button>
                  </form>
                  {data.playlist.map((item) => (
                    <div className="admin-entry" key={item.id}>
                      <p className="entry-number">{item.fileName ?? item.url ?? 'PLAYLIST ITEM'}</p>
                      <Field
                        label="Track name"
                        value={item.title}
                        onChange={(value) => updatePlaylist(item.id, 'title', value)}
                      />
                      <Field
                        label="Artist"
                        value={item.artist}
                        onChange={(value) => updatePlaylist(item.id, 'artist', value)}
                      />
                      <RemoveButton label="Remove track" onClick={() => void removePlaylistItem(item)} />
                    </div>
                  ))}
                </AdminGroup>

                <AdminGroup title="An open envelope" step={7}>
                  <Field
                    label="Letter heading"
                    value={data.letterTitle}
                    onChange={(value) => updateData((previous) => ({ ...previous, letterTitle: value }))}
                  />
                  <Field
                    label="Letter"
                    value={data.letter}
                    multiline
                    rows={7}
                    onChange={(value) => updateData((previous) => ({ ...previous, letter: value }))}
                  />
                </AdminGroup>

                <AdminGroup title="The final destination" step={8}>
                  <Field
                    label="Closing words"
                    value={data.destinationPrompt}
                    multiline
                    rows={5}
                    onChange={(value) =>
                      updateData((previous) => ({ ...previous, destinationPrompt: value }))
                    }
                  />
                </AdminGroup>

                <AdminGroup title="Drafts & backup" icon={<Save size={13} />}>
                  <p className="admin-help">
                    Keep an extra copy before switching browsers or devices. JSON backups include uploaded media.
                  </p>
                  <div className="backup-actions">
                    <button className="admin-action-button" onClick={() => void exportBackup()}>
                      <Download size={15} /> Export JSON
                    </button>
                    <button className="admin-action-button" onClick={() => importInput.current?.click()}>
                      <Upload size={15} /> Restore JSON
                    </button>
                  </div>
                  <input
                    ref={importInput}
                    className="visually-hidden"
                    type="file"
                    accept="application/json,.json"
                    onChange={importBackup}
                    aria-label="Choose a JSON backup to restore"
                  />
                  <div className="draft-list">
                    {drafts.length === 0 ? (
                      <p className="empty-admin">Saved drafts will appear here.</p>
                    ) : (
                      drafts.map((draft) => (
                        <div className="draft-row" key={draft.id}>
                          <span>{new Date(draft.savedAt).toLocaleString()}</span>
                          <button onClick={() => restoreDraft(draft)}>Restore</button>
                          <button
                            className="draft-delete"
                            onClick={() => deleteDraft(draft.id)}
                            aria-label="Delete saved draft"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </AdminGroup>
              </div>

              <div className="admin-footer">
                <p><LockKeyhole size={13} /> {exportInfo}</p>
                <p>Deployment note: there is no sign-in. Restrict access to this page and device; back up before clearing browser data.</p>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {notice && (
          <motion.div
            className="toast"
            role="status"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
          >
            <Check size={15} /> {notice}
          </motion.div>
        )}
      </AnimatePresence>
      <span className="visually-hidden" aria-live="polite">
        {storageReady ? 'Your latest changes are stored on this device.' : 'Local storage unavailable.'}
      </span>
    </div>
  )
}

function AdminGroup({
  title,
  step,
  icon,
  children,
}: {
  title: string
  step?: number
  icon?: ReactNode
  children: ReactNode
}) {
  return (
    <details className="admin-group" open={step === 0 || step === 1}>
      <summary>
        <span className="admin-group__left">
          {icon ?? <span className="admin-stop-number">{String(step ?? 0).padStart(2, '0')}</span>}
          {title}
        </span>
        <ChevronDown size={15} className="admin-chevron" />
      </summary>
      <div className="admin-group__content">{children}</div>
    </details>
  )
}

function AddButton({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button className="add-button" onClick={onClick}>
      <Plus size={14} /> {children}
    </button>
  )
}

function RemoveButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button className="remove-button" onClick={onClick}>
      <Trash2 size={13} /> {label}
    </button>
  )
}

function GalleryStop({
  gallery,
  mediaUrls,
  onUpload,
}: {
  gallery: GalleryItem[]
  mediaUrls: Record<string, string>
  onUpload: () => void
}) {
  if (gallery.length === 0) {
    return (
      <div className="gallery-empty">
        <div className="empty-orbit"><ImagePlus size={25} strokeWidth={1.2} /></div>
        <h3>A place for the little things.</h3>
        <p>There are no memories here yet. Add only images or videos you have the right to keep.</p>
        <button className="subtle-button" onClick={onUpload}><ImagePlus size={15} /> Add a photo or video</button>
        <p className="micro-note">Media remains in this browser’s private storage.</p>
      </div>
    )
  }
  return (
    <div className="gallery-wrap">
      <p className="intro-copy gallery-intro">No captions needed. Keep what feels kind to remember.</p>
      <div className="memory-gallery">
        {gallery.map((item, index) => (
          <article className={`memory-tile memory-tile--${index % 4}`} key={item.id}>
            {item.mediaId && mediaUrls[item.mediaId] ? (
              item.mediaType?.startsWith('video/') ? (
                <video src={mediaUrls[item.mediaId]} controls preload="metadata" />
              ) : (
                <img src={mediaUrls[item.mediaId]} alt={item.title || 'A personal memory'} />
              )
            ) : (
              <div className="media-missing"><ImagePlus size={20} /><span>Media is not available</span></div>
            )}
            <div className="memory-caption">
              <h3>{item.title || 'Untitled memory'}</h3>
              {item.date && <time>{item.date}</time>}
              {item.caption && <p>{item.caption}</p>}
            </div>
          </article>
        ))}
      </div>
      <button className="subtle-button gallery-add-more" onClick={onUpload}>
        <ImagePlus size={15} /> Add more
      </button>
    </div>
  )
}

function ReflectionStop({ reflection }: { reflection?: Reflection }) {
  return (
    <div className="reflection-layout">
      <div className="reflection-intro">
        <p className="reflection-lead">Not an apology that asks to be accepted. Just a moment to be honest.</p>
        <p>Take what is useful. Leave what is not.</p>
      </div>
      {reflection ? (
        <div className="reflection-list">
          <article className="reflection-item">
            <span className="reflection-index" aria-hidden="true" />
            <div>
              <h3>{reflection.title}</h3>
              <p>{reflection.body || 'A quiet space for a truthful thought. Add your words in the private editor.'}</p>
            </div>
          </article>
        </div>
      ) : (
        <div className="reflection-list">
          <p className="quiet-empty">A quiet space for a truthful thought. Add words in the private editor only when ready.</p>
        </div>
      )}
      <div className="reflection-signoff"><span /> No defense required. No answer owed.</div>
    </div>
  )
}

function PossibilitiesStop({ possibility }: { possibility?: Reflection }) {
  return (
    <div className="possibility-layout">
      <p className="intro-copy possibility-intro">
        These aren’t plans or promises. They’re possibilities to consider, only if they feel right to both of us.
      </p>
      {possibility ? (
        <div className="possibility-list">
          <article className="possibility-item">
            <div className="possibility-symbol"><Sparkles size={16} /></div>
            <div>
              <span className="possibility-index">A THOUGHT, NOT A PROMISE</span>
              <h3>{possibility.title}</h3>
              <p>{possibility.body}</p>
            </div>
          </article>
        </div>
      ) : (
        <div className="possibility-list">
          <p className="quiet-empty">Leave this possibility open, or add one in the private editor.</p>
        </div>
      )}
      <p className="small-note"><LockKeyhole size={13} /> The kindest possibility may be a different one.</p>
    </div>
  )
}

function PlaylistStop({
  title,
  intro,
  playlist,
  trackIndex = 0,
  mediaUrls,
}: {
  title: string
  intro: string
  playlist: PlaylistItem[]
  trackIndex?: number
  mediaUrls: Record<string, string>
}) {
  return (
    <div className="playlist-layout">
      <div className="playlist-intro">
        <div className="record-mark"><Music2 size={19} /></div>
        <div><h3>{title}</h3><p>{intro}</p></div>
      </div>
      {playlist.length ? (
        <ol className="track-list">
          {playlist.map((track, index) => (
            <li key={track.id} className="track-row">
              <span className="track-number">{String(index + trackIndex + 1).padStart(2, '0')}</span>
              <div className="track-meta">
                <strong>{track.title}</strong>
                <span>{track.artist || ' '}</span>
              </div>
              {track.type === 'audio' && track.mediaId && mediaUrls[track.mediaId] ? (
                <audio controls preload="none" src={mediaUrls[track.mediaId]} aria-label={`Play ${track.title}`} />
              ) : track.url ? (
                <a className="track-link" href={track.url} target="_blank" rel="noreferrer">
                  Open link <ArrowRight size={14} />
                </a>
              ) : (
                <span className="track-unavailable">File unavailable</span>
              )}
            </li>
          ))}
        </ol>
      ) : (
        <div className="playlist-empty">
          <p>It’s quiet here for now.</p>
          <span>Add a link or local audio file in the private editor.</span>
        </div>
      )}
      <p className="small-note"><Music2 size={13} /> Nothing starts on its own. You’re always in control.</p>
    </div>
  )
}

function LetterStop({ title, letter }: { title: string; letter: string }) {
  return (
    <div className="letter-copy">
      <span className="letter-date">A NOTE, WITHOUT AN EXPECTATION</span>
      <h3>{title}</h3>
      <div className="letter-body">
        {letter.split('\n').filter(Boolean).map((paragraph, index) => <p key={index}>{paragraph}</p>)}
      </div>
      <p className="letter-signature">— with care, and room to choose</p>
      <p className="small-note"><LockKeyhole size={13} /> This is a draft space. It is not sent to anyone.</p>
    </div>
  )
}

function DestinationStop({
  prompt,
  selectedReply,
  setSelectedReply,
  acknowledgement,
  setAcknowledgement,
}: {
  prompt: string
  selectedReply: string
  setSelectedReply: (reply: string) => void
  acknowledgement: string
  setAcknowledgement: (ack: string) => void
}) {
  const choices = [
    { key: 'later', label: 'I need time', description: 'No rush. Take all the space you need.' },
    { key: 'talk', label: 'I’m open to talking', description: 'Only when and if it feels right.' },
    { key: 'not-now', label: 'Not right now', description: 'That choice will be respected.' },
  ]
  return (
    <div className="destination">
      <div className="destination-moon" aria-hidden="true"><span /></div>
      <p className="eyebrow">THE ROAD ENDS HERE. THE CHOICE IS YOURS.</p>
      <h2>Wherever you go<br /><em>from here.</em></h2>
      <p className="destination-copy">{prompt}</p>
      <div className="reply-choices" role="group" aria-label="Optional private reflection">
        {choices.map((choice) => (
          <button
            key={choice.key}
            className={`reply-choice ${selectedReply === choice.key ? 'is-chosen' : ''}`}
            onClick={() => {
              setSelectedReply(choice.key)
              setAcknowledgement('')
            }}
          >
            <span className="choice-radio">{selectedReply === choice.key && <i />}</span>
            <span><strong>{choice.label}</strong><small>{choice.description}</small></span>
          </button>
        ))}
      </div>
      {selectedReply && !acknowledgement && (
        <button
          className="acknowledge-button"
          onClick={() =>
            setAcknowledgement('Noted here, on this device only. Nothing has been sent.')
          }
        >
          Keep this choice here <ArrowRight size={14} />
        </button>
      )}
      {acknowledgement && <p className="local-ack"><Check size={15} />{acknowledgement}</p>}
      <p className="no-pressure-note">A choice here stays here. It does not send a message or notify anyone.</p>
      <div className="destination-horizon"><span /><i /></div>
    </div>
  )
}

export default App
