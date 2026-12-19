import { useEffect, useState } from 'react'
import { defaults, type Content } from './defaults'

const KEY = 'skies.night-drive.v1'
const MAX_MEDIA = 32 * 1024 * 1024
const mime = /^(image\/(png|jpeg|webp|gif|avif)|audio\/(mpeg|mp3|mp4|x-m4a|wav|x-wav|ogg|webm|aac|flac|x-flac))$/i
function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Invalid content format.')
  return value as Record<string, unknown>
}
function text(value: unknown, fallback = '', max = 24000): string {
  if (value === undefined) return fallback
  if (typeof value !== 'string' || value.length > max) throw new Error('A text field is invalid or too long.')
  return value
}
function mediaKey(value: unknown) {
  const key = text(value, '', 100)
  if (key && !/^[\w-]+$/.test(key)) throw new Error('Invalid media identifier.')
  return key
}
function list<T extends { id: string }>(value: unknown, fallback: T[], make: (entry: Record<string, unknown>) => T) {
  if (value === undefined) return fallback
  if (!Array.isArray(value) || value.length > 100) throw new Error('Invalid collection.')
  const result = value.map(item => make(record(item)))
  if (result.some(x => !x.id) || new Set(result.map(x => x.id)).size !== result.length) throw new Error('Entries need unique identifiers.')
  return result
}
export function validate(value: unknown): Content {
  const o = record(value)
  if (!Object.keys(o).some(key => Object.hasOwn(defaults, key))) throw new Error('No recognized drive content was found.')
  if (o.rain !== undefined && typeof o.rain !== 'boolean') throw new Error('Invalid rain setting.')
  const rawLinks = o.constellationLinks === undefined ? defaults.constellationLinks : o.constellationLinks
  if (!Array.isArray(rawLinks) || rawLinks.length > 500) throw new Error('Invalid constellation connections.')
  const constellationLinks = rawLinks.map(item => {
    const link = record(item)
    return { from: text(link.from, '', 120), to: text(link.to, '', 120) }
  })
  if (constellationLinks.some(link => !link.from || !link.to || link.from === link.to)) throw new Error('Invalid constellation connection.')
  const discoveredObjects = o.discoveredObjects === undefined ? defaults.discoveredObjects : o.discoveredObjects
  if (!Array.isArray(discoveredObjects) || discoveredObjects.length > 100 || discoveredObjects.some(item => typeof item !== 'string' || item.length > 80)) throw new Error('Invalid astronomy discoveries.')
  return {
    constellationName: text(o.constellationName, defaults.constellationName, 80),
    constellationLinks,
    discoveredObjects: [...new Set(discoveredObjects as string[])],
    opening: text(o.opening, defaults.opening, 500), city: text(o.city, defaults.city, 500), special: text(o.special, defaults.special), admiration: text(o.admiration, defaults.admiration),
    reflections: text(o.reflections, defaults.reflections), accountability: text(o.accountability, defaults.accountability), future: text(o.future, defaults.future),
    letter: text(o.letter, defaults.letter), signature: text(o.signature, defaults.signature, 500),
    rain: o.rain === true, background: mediaKey(o.background), overlook: mediaKey(o.overlook),
    memories: list(o.memories, defaults.memories, m => ({ id: mediaKey(m.id), title: text(m.title, '', 160), date: text(m.date, '', 160), message: text(m.message), detail: text(m.detail), media: mediaKey(m.media) })),
    stars: list(o.stars, defaults.stars, s => ({ id: mediaKey(s.id), title: text(s.title, '', 160), message: text(s.message) })),
    tracks: list(o.tracks, defaults.tracks, t => {
      const kind = t.kind ?? 'Song'
      if (kind !== 'Song' && kind !== 'Voice note' && kind !== 'Recording' && kind !== 'Ambient') throw new Error('Invalid audio category.')
      return { id: mediaKey(t.id), title: text(t.title, '', 160), artist: text(t.artist, '', 160), kind, media: mediaKey(t.media) }
    }),
  }
}
export function load(): Content {
  try { const raw = localStorage.getItem(KEY); return raw ? validate(JSON.parse(raw)) : defaults }
  catch { return defaults }
}
export function save(content: Content) { localStorage.setItem(KEY, JSON.stringify(validate(content))) }

async function db(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('skies.night-drive.media', 1)
    request.onupgradeneeded = () => request.result.createObjectStore('files')
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(new Error('Media storage is unavailable.'))
  })
}
async function getMedia(id: string): Promise<Blob | undefined> {
  const store = await db()
  return new Promise((resolve, reject) => {
    const tx = store.transaction('files', 'readonly')
    const request = tx.objectStore('files').get(id)
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(new Error('Could not read media.'))
    tx.oncomplete = tx.onabort = () => store.close()
  })
}
async function putMedia(entries: [string, Blob][]) {
  if (!entries.length) return
  const store = await db()
  await new Promise<void>((resolve, reject) => {
    const tx = store.transaction('files', 'readwrite')
    for (const [key, file] of entries) tx.objectStore('files').put(file, key)
    tx.oncomplete = () => { store.close(); resolve() }
    tx.onabort = () => { store.close(); reject(new Error('Could not save media. Check available device space.')) }
  })
}
export async function upload(file: File, kind: 'image' | 'audio') {
  if (!file.size || file.size > MAX_MEDIA || !mime.test(file.type) || !file.type.startsWith(`${kind}/`)) throw new Error(`Choose a supported ${kind} file under 32 MB.`)
  const id = crypto.randomUUID()
  await putMedia([[id, file]])
  return id
}
export function useMedia(id: string) {
  const [loaded, setLoaded] = useState<{ id: string; url: string } | null>(null)
  useEffect(() => {
    if (!id) return
    let cancelled = false
    let url = ''
    getMedia(id).then(file => {
      if (!file || cancelled) return
      url = URL.createObjectURL(file)
      setLoaded({ id, url })
    }).catch(() => {})
    return () => { cancelled = true; if (url) URL.revokeObjectURL(url) }
  }, [id])
  return loaded?.id === id ? loaded.url : ''
}
function references(content: Content) {
  return new Map([...([content.background, content.overlook, ...content.memories.map(x => x.media)].filter(Boolean).map(id => [id, 'image'] as const)), ...content.tracks.filter(x => x.media).map(x => [x.media, 'audio'] as const)])
}
function dataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error('Could not read the attached file.'))
    reader.readAsDataURL(blob)
  })
}
export async function exportBackup(content: Content) {
  const media: Record<string, string> = Object.create(null)
  let total = 0
  for (const [id] of references(content)) {
    const file = await getMedia(id)
    if (!file) throw new Error('An attached file is missing. Reattach it or remove its reference before exporting.')
    total += file.size
    if (total > 60 * 1024 * 1024) throw new Error('The backup exceeds the 60 MB combined media limit.')
    media[id] = await dataUrl(file)
  }
  const url = URL.createObjectURL(new Blob([JSON.stringify({ version: 1, content, media }, null, 2)], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url; link.download = 'skies-backup.json'; link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
export async function importBackup(file: File) {
  if (file.size > 85 * 1024 * 1024) throw new Error('This backup is too large.')
  const raw = record(JSON.parse(await file.text()))
  if (raw.version !== 1 && raw.version !== undefined) throw new Error('This backup version is not supported.')
  const content = validate(raw.content ?? raw)
  const files = raw.media === undefined ? null : record(raw.media)
  const entries: [string, Blob][] = []
  const remap = new Map<string, string>()
  for (const [id, kind] of references(content)) {
    if (!files) {
      const existing = await getMedia(id)
      if (!existing?.type.startsWith(`${kind}/`)) throw new Error('A required media file is missing.')
      continue
    }
    const data = text(files[id], '', MAX_MEDIA * 1.4)
    const match = /^data:([^;]+);base64,([a-z\d+/=]+)$/i.exec(data)
    if (!match || !mime.test(match[1]) || !match[1].startsWith(`${kind}/`)) throw new Error('Invalid or missing media in backup.')
    const bytes = Uint8Array.from(atob(match[2]), c => c.charCodeAt(0))
    if (bytes.length > MAX_MEDIA) throw new Error('An attachment in the backup is too large.')
    const fresh = crypto.randomUUID()
    remap.set(id, fresh)
    entries.push([fresh, new Blob([bytes], { type: match[1] })])
  }
  const mapped = (id: string) => remap.get(id) ?? id
  const result = { ...content, background: mapped(content.background), overlook: mapped(content.overlook), memories: content.memories.map(m => ({ ...m, media: mapped(m.media) })), tracks: content.tracks.map(t => ({ ...t, media: mapped(t.media) })) }
  await putMedia(entries)
  return result
}