import type { Draft, JourneyData, MediaRecord } from './types'

const DATA_KEY = 'same-stars-journey-v1'
const DRAFTS_KEY = 'same-stars-drafts-v1'
const DB_NAME = 'same-stars-private-media'
const STORE_NAME = 'media'

export function readJourney(fallback: JourneyData): JourneyData {
  try {
    const saved = localStorage.getItem(DATA_KEY)
    if (!saved) return fallback
    const parsed: unknown = JSON.parse(saved)
    return isJourneyData(parsed) ? parsed : fallback
  } catch {
    return fallback
  }
}

export function writeJourney(data: JourneyData): boolean {
  try {
    localStorage.setItem(DATA_KEY, JSON.stringify(data))
    return true
  } catch {
    return false
  }
}

export function readDrafts(): Draft[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(DRAFTS_KEY) ?? '[]')
    return Array.isArray(parsed) ? parsed.filter(isDraft) : []
  } catch {
    return []
  }
}

export function writeDrafts(drafts: Draft[]): boolean {
  try {
    localStorage.setItem(DRAFTS_KEY, JSON.stringify(drafts))
    return true
  } catch {
    return false
  }
}

export function isJourneyData(value: unknown): value is JourneyData {
  if (!value || typeof value !== 'object') return false
  const candidate = value as Partial<JourneyData>
  return (
    typeof candidate.title === 'string' &&
    typeof candidate.subtitle === 'string' &&
    typeof candidate.playlistTitle === 'string' &&
    typeof candidate.playlistIntro === 'string' &&
    typeof candidate.letterTitle === 'string' &&
    typeof candidate.letter === 'string' &&
    typeof candidate.destinationPrompt === 'string' &&
    Array.isArray(candidate.timeline) &&
    candidate.timeline.every(
      (item) =>
        isObject(item) &&
        isString(item.id) &&
        isString(item.title) &&
        isString(item.body) &&
        isString(item.date),
    ) &&
    Array.isArray(candidate.constellations) &&
    candidate.constellations.every(
      (item) =>
        isObject(item) &&
        isString(item.id) &&
        isString(item.name) &&
        isString(item.note) &&
        Array.isArray(item.stars) &&
        item.stars.every(
          (star) =>
            isObject(star) &&
            isString(star.id) &&
            isString(star.label) &&
            typeof star.x === 'number' &&
            Number.isFinite(star.x) &&
            typeof star.y === 'number' &&
            Number.isFinite(star.y),
        ),
    ) &&
    Array.isArray(candidate.gallery) &&
    candidate.gallery.every(
      (item) =>
        isObject(item) &&
        isString(item.id) &&
        isString(item.title) &&
        isString(item.caption) &&
        (item.date === undefined || isString(item.date)) &&
        (item.mediaId === undefined || isString(item.mediaId)) &&
        (item.mediaType === undefined || isString(item.mediaType)) &&
        (item.fileName === undefined || isString(item.fileName)),
    ) &&
    Array.isArray(candidate.reflections) &&
    candidate.reflections.every(isReflection) &&
    Array.isArray(candidate.possibilities) &&
    candidate.possibilities.every(isReflection) &&
    Array.isArray(candidate.playlist) &&
    candidate.playlist.every(
      (item) =>
        isObject(item) &&
        isString(item.id) &&
        isString(item.title) &&
        isString(item.artist) &&
        (item.url === undefined || (isString(item.url) && isSafeHttpUrl(item.url))) &&
        (item.mediaId === undefined || isString(item.mediaId)) &&
        (item.fileName === undefined || isString(item.fileName)) &&
        (item.type === 'audio' || item.type === 'link'),
    ) &&
    (candidate.voiceNotes === undefined ||
      (Array.isArray(candidate.voiceNotes) &&
        candidate.voiceNotes.every(
          (item) =>
            isObject(item) &&
            isString(item.id) &&
            isString(item.title) &&
            isString(item.mediaId) &&
            (item.mediaType === undefined || isString(item.mediaType)) &&
            (item.fileName === undefined || isString(item.fileName)),
        ))) &&
    (candidate.scenery === undefined ||
      candidate.scenery === 'mountain' ||
      candidate.scenery === 'coastal' ||
      candidate.scenery === 'open-highway') &&
    (candidate.duration === undefined ||
      (typeof candidate.duration === 'number' &&
        Number.isFinite(candidate.duration) &&
        candidate.duration >= 6 &&
        candidate.duration <= 12))
  )
}

function isObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === 'object')
}

function isString(value: unknown): value is string {
  return typeof value === 'string'
}

function isSafeHttpUrl(value: string): boolean {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:'
  } catch {
    return false
  }
}

function isReflection(value: unknown): boolean {
  return (
    isObject(value) &&
    isString(value.id) &&
    isString(value.title) &&
    isString(value.body)
  )
}

function isDraft(value: unknown): value is Draft {
  if (!value || typeof value !== 'object') return false
  const draft = value as Partial<Draft>
  return (
    typeof draft.id === 'string' &&
    typeof draft.savedAt === 'string' &&
    isJourneyData(draft.data)
  )
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1)
    request.onupgradeneeded = () => {
      const database = request.result
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME, { keyPath: 'id' })
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

export async function saveMedia(record: MediaRecord): Promise<void> {
  const database = await openDatabase()
  await new Promise<void>((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readwrite')
    transaction.objectStore(STORE_NAME).put(record)
    transaction.oncomplete = () => resolve()
    transaction.onerror = () => reject(transaction.error)
  })
  database.close()
}

export async function getMedia(id: string): Promise<MediaRecord | undefined> {
  const database = await openDatabase()
  const result = await new Promise<MediaRecord | undefined>((resolve, reject) => {
    const request = database.transaction(STORE_NAME).objectStore(STORE_NAME).get(id)
    request.onsuccess = () => resolve(request.result as MediaRecord | undefined)
    request.onerror = () => reject(request.error)
  })
  database.close()
  return result
}

export async function removeMedia(id: string): Promise<void> {
  const database = await openDatabase()
  await new Promise<void>((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readwrite')
    transaction.objectStore(STORE_NAME).delete(id)
    transaction.oncomplete = () => resolve()
    transaction.onerror = () => reject(transaction.error)
  })
  database.close()
}

export async function replaceMedia(records: MediaRecord[]): Promise<void> {
  const database = await openDatabase()
  await new Promise<void>((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readwrite')
    const store = transaction.objectStore(STORE_NAME)
    store.clear()
    records.forEach((record) => store.put(record))
    transaction.oncomplete = () => resolve()
    transaction.onerror = () => reject(transaction.error)
  })
  database.close()
}

export async function getAllMedia(): Promise<MediaRecord[]> {
  const database = await openDatabase()
  const result = await new Promise<MediaRecord[]>((resolve, reject) => {
    const request = database.transaction(STORE_NAME).objectStore(STORE_NAME).getAll()
    request.onsuccess = () => resolve(request.result as MediaRecord[])
    request.onerror = () => reject(request.error)
  })
  database.close()
  return result
}

export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}

export async function dataUrlToMedia(
  value: { id: string; name: string; type: string; dataUrl: string },
): Promise<MediaRecord> {
  if (
    !isString(value.id) ||
    !value.id.trim() ||
    !isString(value.name) ||
    !isString(value.type) ||
    !isString(value.dataUrl)
  ) {
    throw new Error('Invalid media backup record.')
  }
  const match = value.dataUrl.match(/^data:(image|video|audio)\/([a-z0-9.+-]+)(?:;[^,]*)?,/i)
  const expectedType = match ? `${match[1].toLowerCase()}/${match[2].toLowerCase()}` : ''
  if (!match || value.type.toLowerCase() !== expectedType) {
    throw new Error('Unsupported media backup format.')
  }
  const response = await fetch(value.dataUrl)
  if (!response.ok) throw new Error('Could not read media backup record.')
  const blob = await response.blob()
  if (!blob.type.toLowerCase().startsWith(`${match[1].toLowerCase()}/`)) {
    throw new Error('Media type does not match its backup data.')
  }
  return { id: value.id, name: value.name, type: blob.type || value.type, blob }
}
